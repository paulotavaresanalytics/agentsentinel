import json
from pathlib import Path

from app import storage


def _events(audit: Path):
    text = audit.read_text(encoding="utf-8").strip()
    return [json.loads(line) for line in text.splitlines()] if text else []


def test_chain_links_events_and_verifies(tmp_path, monkeypatch):
    audit = tmp_path / "audit_log.jsonl"
    audit.write_text("", encoding="utf-8")
    monkeypatch.setattr(storage, "AUDIT_FILE", audit)

    first = storage.append_audit({"agent_id": "a1", "decision": "ALLOW"})
    second = storage.append_audit({"agent_id": "a1", "decision": "BLOCK"})
    third = storage.append_audit({"agent_id": "a2", "decision": "ALLOW"})

    assert first["seq"] == 1
    assert second["seq"] == 2
    assert third["seq"] == 3
    assert first["prev_hash"] == storage.GENESIS_HASH
    assert second["prev_hash"] == first["event_hash"]
    assert third["prev_hash"] == second["event_hash"]
    assert len({e["event_id"] for e in (first, second, third)}) == 3

    result = storage.verify_audit_chain()
    assert result == {"valid": True, "events": 3, "errors": []}


def test_tampering_is_detected(tmp_path, monkeypatch):
    audit = tmp_path / "audit_log.jsonl"
    audit.write_text("", encoding="utf-8")
    monkeypatch.setattr(storage, "AUDIT_FILE", audit)

    storage.append_audit({"agent_id": "a1", "decision": "ALLOW"})
    storage.append_audit({"agent_id": "a1", "decision": "BLOCK"})

    # Adultera o primeiro evento: ALLOW vira BLOCK no arquivo.
    events = _events(audit)
    events[0]["decision"] = "BLOCK"
    audit.write_text(
        "\n".join(json.dumps(e, ensure_ascii=False) for e in events) + "\n",
        encoding="utf-8",
    )

    result = storage.verify_audit_chain()
    assert result["valid"] is False
    assert result["events"] == 2
    assert result["errors"]


def test_deletion_is_detected(tmp_path, monkeypatch):
    audit = tmp_path / "audit_log.jsonl"
    audit.write_text("", encoding="utf-8")
    monkeypatch.setattr(storage, "AUDIT_FILE", audit)

    storage.append_audit({"agent_id": "a1", "decision": "ALLOW"})
    storage.append_audit({"agent_id": "a1", "decision": "BLOCK"})
    storage.append_audit({"agent_id": "a1", "decision": "ALLOW"})

    # Apaga o evento do meio.
    events = _events(audit)
    audit.write_text(
        "\n".join(
            json.dumps(e, ensure_ascii=False) for e in (events[0], events[2])
        )
        + "\n",
        encoding="utf-8",
    )

    result = storage.verify_audit_chain()
    assert result["valid"] is False


def test_empty_log_is_valid(tmp_path, monkeypatch):
    audit = tmp_path / "audit_log.jsonl"
    audit.write_text("", encoding="utf-8")
    monkeypatch.setattr(storage, "AUDIT_FILE", audit)
    assert storage.verify_audit_chain() == {"valid": True, "events": 0, "errors": []}


def test_legacy_event_without_hash_is_reported(tmp_path, monkeypatch):
    audit = tmp_path / "audit_log.jsonl"
    audit.write_text('{"agent_id": "a1", "decision": "ALLOW"}\n', encoding="utf-8")
    monkeypatch.setattr(storage, "AUDIT_FILE", audit)
    result = storage.verify_audit_chain()
    assert result["valid"] is False
    assert any("sem event_hash" in e for e in result["errors"])


def test_append_does_not_mutate_caller_dict(tmp_path, monkeypatch):
    audit = tmp_path / "audit_log.jsonl"
    audit.write_text("", encoding="utf-8")
    monkeypatch.setattr(storage, "AUDIT_FILE", audit)
    event = {"agent_id": "a1", "decision": "ALLOW"}
    storage.append_audit(event)
    assert event == {"agent_id": "a1", "decision": "ALLOW"}
