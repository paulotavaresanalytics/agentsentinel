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


def append_audit(event: dict) -> None:
    _ensure_files()
    with _lock:
        with AUDIT_FILE.open("a", encoding="utf-8") as f:
            f.write(json.dumps(event, ensure_ascii=False) + "\n")
