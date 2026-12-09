import json
from pathlib import Path

from app.storage import sanitize_details


def test_redacts_sensitive_keys():
    cleaned = sanitize_details(
        {
            "rows": [15, 16],
            "token": "segredo-123",
            "API_KEY": "chave-abc",
            "password": "senha",
            "nested": {"client_secret": "x", "ok": 1},
        }
    )
    assert cleaned["rows"] == [15, 16]
    assert cleaned["token"] == "[REDACTED]"
    assert cleaned["API_KEY"] == "[REDACTED]"
    assert cleaned["password"] == "[REDACTED]"
    assert cleaned["nested"]["client_secret"] == "[REDACTED]"
    assert cleaned["nested"]["ok"] == 1
    assert "segredo-123" not in json.dumps(cleaned)
    assert "chave-abc" not in json.dumps(cleaned)


def test_truncates_long_strings_and_does_not_mutate_original():
    long_text = "x" * 2000
    original = {"content": long_text, "note": "curto"}
    cleaned = sanitize_details(original)
    assert original["content"] == long_text
    assert len(cleaned["content"]) <= 520
    assert cleaned["content"].endswith("...[TRUNCATED]")
    assert cleaned["note"] == "curto"


def test_none_and_scalars_pass_through():
    assert sanitize_details(None) is None
    assert sanitize_details({"count": 3, "ok": True}) == {"count": 3, "ok": True}


def test_evaluate_logs_sanitized_details(tmp_path, monkeypatch):
    from app import identity, main, policy_engine, storage
    from app.models import ActionRequest, AgentCreate, PolicyCreate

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

    created = main.register_agent(
        AgentCreate(name="Agente CSV", objective="Editar somente o arquivo clientes.csv")
    )
    main.register_policy(
        PolicyCreate(
            agent_id=created["agent_id"],
            allowed_actions=["update_rows"],
            allowed_targets=["clientes.csv"],
        )
    )
    main.evaluate(
        ActionRequest(
            agent_id=created["agent_id"],
            action="update_rows",
            target="clientes.csv",
            details={"rows": [15], "api_key": "chave-secreta", "file": "conteudo"},
        ),
        x_agent_token=created["agent_token"],
    )
    event = json.loads(audit.read_text(encoding="utf-8").strip().splitlines()[-1])
    assert event["details"]["api_key"] == "[REDACTED]"
    assert event["details"]["rows"] == [15]
    assert "chave-secreta" not in audit.read_text(encoding="utf-8")
