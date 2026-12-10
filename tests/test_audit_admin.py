import json
from pathlib import Path

import pytest

from app import identity, main, policy_engine, storage
from app.models import AgentCreate, PolicyCreate


@pytest.fixture
def isolated(tmp_path, monkeypatch):
    audit = tmp_path / "audit_log.jsonl"
    audit.write_text("", encoding="utf-8")
    agents = tmp_path / "agents.json"
    agents.write_text("{}", encoding="utf-8")
    policies = tmp_path / "policies.json"
    policies.write_text("{}", encoding="utf-8")
    monkeypatch.setattr(storage, "AUDIT_FILE", audit)
    monkeypatch.setattr(storage, "AGENTS_FILE", agents)
    monkeypatch.setattr(storage, "POLICIES_FILE", policies)
    monkeypatch.setattr(identity, "AGENTS_FILE", agents)
    monkeypatch.setattr(policy_engine, "POLICIES_FILE", policies)
    monkeypatch.setattr(main, "POLICIES_FILE", policies)
    return audit


def _events(audit: Path):
    text = audit.read_text(encoding="utf-8").strip()
    return [json.loads(line) for line in text.splitlines()] if text else []


def test_agent_creation_is_audited_without_token(isolated):
    created = main.register_agent(
        AgentCreate(name="Agente CSV", objective="Editar somente o arquivo clientes.csv")
    )
    events = _events(isolated)
    assert len(events) == 1
    event = events[0]
    assert event["event_type"] == "agent_created"
    assert event["agent_id"] == created["agent_id"]
    assert event["decision"] == "ALLOW"
    assert event["details"]["name"] == "Agente CSV"
    # O token do agente nunca pode aparecer no log.
    assert created["agent_token"] not in isolated.read_text(encoding="utf-8")


def test_policy_creation_and_overwrite_are_audited_with_before_after(isolated):
    created = main.register_agent(
        AgentCreate(name="Agente CSV", objective="Editar somente o arquivo clientes.csv")
    )
    agent_id = created["agent_id"]

    main.register_policy(
        PolicyCreate(
            agent_id=agent_id,
            allowed_actions=["read_csv"],
            allowed_targets=["clientes.csv"],
        )
    )
    main.register_policy(
        PolicyCreate(
            agent_id=agent_id,
            allowed_actions=["read_csv", "update_rows"],
            allowed_targets=["clientes.csv", "pedidos.csv"],
        )
    )

    events = _events(isolated)
    policy_events = [e for e in events if e["event_type"].startswith("policy_")]
    assert len(policy_events) == 2

    first, second = policy_events
    assert first["event_type"] == "policy_created"
    assert first["details"]["previous"] is None
    assert first["details"]["new"]["allowed_actions"] == ["read_csv"]

    assert second["event_type"] == "policy_updated"
    assert second["details"]["previous"]["allowed_actions"] == ["read_csv"]
    assert second["details"]["new"]["allowed_actions"] == ["read_csv", "update_rows"]
    assert second["details"]["new"]["allowed_targets"] == [
        "clientes.csv",
        "pedidos.csv",
    ]
