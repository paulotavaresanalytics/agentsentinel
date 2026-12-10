import hashlib
import json
import os
import uuid
from pathlib import Path
from threading import Lock

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
AGENTS_FILE = DATA_DIR / "agents.json"
POLICIES_FILE = DATA_DIR / "policies.json"
AUDIT_FILE = DATA_DIR / "audit_log.jsonl"

GENESIS_HASH = "0" * 64

_lock = Lock()


def _ensure_files():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not AGENTS_FILE.exists():
        AGENTS_FILE.write_text("{}", encoding="utf-8")
    if not POLICIES_FILE.exists():
        POLICIES_FILE.write_text("{}", encoding="utf-8")
    if not AUDIT_FILE.exists():
        AUDIT_FILE.write_text("", encoding="utf-8")


def read_json(path: Path) -> dict:
    _ensure_files()
    with _lock:
        return json.loads(path.read_text(encoding="utf-8") or "{}")


def write_json(path: Path, data: dict) -> None:
    _ensure_files()
    with _lock:
        path.write_text(
            json.dumps(data, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )


SENSITIVE_KEYS = {
    "token",
    "password",
    "passwd",
    "secret",
    "api_key",
    "apikey",
    "access_token",
    "refresh_token",
    "authorization",
    "private_key",
    "client_secret",
}

_MAX_STRING_LEN = 500
_MAX_ITEMS = 50


def sanitize_details(details):
    """Devolve uma cópia de ``details`` segura para o log de auditoria.

    - Chaves sensíveis (token, senha, segredo, chave de API etc.) são
      substituídas por "[REDACTED]", sem registrar o valor.
    - Strings longas são truncadas, para o log não virar vazamento de
      conteúdo de arquivo.
    - O dicionário original não é alterado.
    """
    if details is None:
        return None
    return _sanitize_value(details, depth=0)


def _sanitize_value(value, depth: int):
    if depth > 4:
        return "[TRUNCATED]"
    if isinstance(value, dict):
        items = list(value.items())[:_MAX_ITEMS]
        return {
            str(key): (
                "[REDACTED]"
                if str(key).lower() in SENSITIVE_KEYS
                else _sanitize_value(item, depth + 1)
            )
            for key, item in items
        }
    if isinstance(value, (list, tuple)):
        return [_sanitize_value(item, depth + 1) for item in list(value)[:_MAX_ITEMS]]
    if isinstance(value, str):
        if len(value) > _MAX_STRING_LEN:
            return value[:_MAX_STRING_LEN] + "...[TRUNCATED]"
        return value
    if isinstance(value, (int, float, bool)) or value is None:
        return value
    return str(value)[:_MAX_STRING_LEN]


def _event_hash(event: dict) -> str:
    """Hash canônico de um evento, sem o próprio campo ``event_hash``."""
    payload = {k: v for k, v in event.items() if k != "event_hash"}
    canonical = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def _read_audit_events_locked() -> list[dict]:
    """Lê os eventos do log. Chamar somente com ``_lock`` adquirido."""
    if not AUDIT_FILE.exists():
        return []
    events = []
    for line_no, line in enumerate(
        AUDIT_FILE.read_text(encoding="utf-8").splitlines(), start=1
    ):
        if not line.strip():
            continue
        try:
            events.append(json.loads(line))
        except json.JSONDecodeError as exc:
            raise ValueError(f"audit log corrompido na linha {line_no}: {exc}") from exc
    return events


def read_audit_events() -> list[dict]:
    _ensure_files()
    with _lock:
        return _read_audit_events_locked()


def append_audit(event: dict) -> dict:
    """Acrescenta um evento ao log com hash encadeado (tamper-evidence).

    Cada evento ganha ``event_id``, ``seq`` (1, 2, 3, ...) e ``prev_hash``
    (o hash do evento anterior, ou zeros no primeiro), e ``event_hash``
    é o SHA-256 do evento canônico. Apagar, reordenar ou alterar um
    evento quebra a cadeia e é detectado por ``verify_audit_chain()``.
    Devolve o evento registrado. O dicionário original não é alterado.
    """
    _ensure_files()
    recorded = dict(event)
    with _lock:
        events = _read_audit_events_locked()
        last = events[-1] if events else None
        recorded["event_id"] = uuid.uuid4().hex
        recorded["seq"] = (last.get("seq", 0) + 1) if last else 1
        recorded["prev_hash"] = last.get("event_hash", GENESIS_HASH) if last else GENESIS_HASH
        recorded["event_hash"] = _event_hash(recorded)
        with AUDIT_FILE.open("a", encoding="utf-8") as f:
            f.write(json.dumps(recorded, ensure_ascii=False) + "\n")
            f.flush()
            os.fsync(f.fileno())
    return recorded


def verify_audit_chain() -> dict:
    """Verifica a cadeia de hashes do log de auditoria.

    Devolve ``{"valid": bool, "events": int, "errors": [...]}``.
    Um log vazio é válido. Eventos antigos, sem ``event_hash``,
    são reportados como erro, não silenciosamente aceitos.
    """
    _ensure_files()
    with _lock:
        try:
            events = _read_audit_events_locked()
        except ValueError as exc:
            return {"valid": False, "events": 0, "errors": [str(exc)]}

    errors: list[str] = []
    expected_prev = GENESIS_HASH
    for index, event in enumerate(events, start=1):
        if not isinstance(event, dict):
            errors.append(f"evento {index}: não é um objeto JSON")
            continue
        if event.get("seq") != index:
            errors.append(
                f"evento {index}: seq esperado {index}, encontrado {event.get('seq')!r}"
            )
        if event.get("prev_hash") != expected_prev:
            errors.append(f"evento {index}: prev_hash não confere com o evento anterior")
        if "event_hash" not in event:
            errors.append(f"evento {index}: sem event_hash (evento legado, sem cadeia)")
        elif event["event_hash"] != _event_hash(event):
            errors.append(f"evento {index}: event_hash não confere (evento alterado?)")
        expected_prev = event.get("event_hash", expected_prev)
    return {"valid": not errors, "events": len(events), "errors": errors}
