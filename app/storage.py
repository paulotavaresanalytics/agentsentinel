import json
from pathlib import Path
from threading import Lock

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
AGENTS_FILE = DATA_DIR / "agents.json"
POLICIES_FILE = DATA_DIR / "policies.json"
AUDIT_FILE = DATA_DIR / "audit_log.jsonl"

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


def append_audit(event: dict) -> None:
    _ensure_files()
    with _lock:
        with AUDIT_FILE.open("a", encoding="utf-8") as f:
            f.write(json.dumps(event, ensure_ascii=False) + "\n")
