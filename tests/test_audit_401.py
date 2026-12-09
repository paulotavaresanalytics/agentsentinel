import json
from pathlib import Path

import pytest
from fastapi import HTTPException

from app import main, storage
from app.models import ActionRequest


@pytest.fixture
def audit_file(tmp_path, monkeypatch):
    audit = tmp_path / "audit_log.jsonl"
    audit.write_text("", encoding="utf-8")
    monkeypatch.setattr(storage, "AUDIT_FILE", audit)
    return audit


def _events(audit: Path):
    text = audit.read_text(encoding="utf-8").strip()
    if not text:
        return []
    return [json.loads(line) for line in text.splitlines()]


def test_failed_auth_is_audited(audit_file, tmp_path, monkeypatch):
    # O agente nem precisa existir: token errado / agente desconhecido
    # deve gerar um evento de auditoria antes do 401.
    with pytest.raises(HTTPException) as exc:
        main.evaluate(
            ActionRequest(
                agent_id="agent-inexistente",
                action="update_rows",
                target="clientes.csv",
            ),
            x_agent_token="token-errado",
        )
    assert exc.value.status_code == 401

    events = _events(audit_file)
    assert len(events) == 1
    event = events[0]
    assert event["event_type"] == "auth_failed"
    assert event["agent_id"] == "agent-inexistente"
    assert event["action"] == "update_rows"
    assert event["target"] == "clientes.csv"
    assert event["decision"] == "BLOCK"
    assert event["risk"] == "HIGH"
    # O token tentado nunca pode aparecer no log.
    assert "token-errado" not in audit_file.read_text(encoding="utf-8")
    assert "token" not in json.dumps(event).lower().replace("agent_id", "")


def test_successful_evaluate_still_logs_once(audit_file, tmp_path, monkeypatch):
    agents = tmp_path / "agents.json"
    agents.write_text("{}", encoding="utf-8")
    policies = tmp_path / "policies.json"
    policies.write_text("{}", encoding="utf-8")
    monkeypatch.setattr(storage, "AGENTS_FILE", agents)
    monkeypatch.setattr(storage, "POLICIES_FILE", policies)
    # storage.py usa AGENTS_FILE/POLICIES_FILE de app.storage e de
    # app.identity/app.policy_engine; aponta os três para os temporários.
    from app import identity, policy_engine

    monkeypatch.setattr(identity, "AGENTS_FILE", agents)
    monkeypatch.setattr(policy_engine, "POLICIES_FILE", policies)

    created = main.register_agent(
        __import__("app.models", fromlist=["AgentCreate"]).AgentCreate(
            name="Agente CSV", objective="Editar somente o arquivo clientes.csv"
        )
    )
    main.register_policy(
        __import__("app.models", fromlist=["PolicyCreate"]).PolicyCreate(
            agent_id=created["agent_id"],
            allowed_actions=["update_rows"],
            allowed_targets=["clientes.csv"],
        )
    )
    decision = main.evaluate(
        ActionRequest(
            agent_id=created["agent_id"],
            action="update_rows",
            target="clientes.csv",
        ),
        x_agent_token=created["agent_token"],
    )
    assert decision["decision"] == "ALLOW"

    # Com a branch audit-admin-actions mesclada, o mesmo log também
    # contém agent_created e policy_created; filtra só a avaliação.
    evaluated = [
        e for e in _events(audit_file) if e.get("event_type") == "action_evaluated"
    ]
    assert len(evaluated) == 1
    assert evaluated[0]["decision"] == "ALLOW"
