from pathlib import Path

from app import policy_engine
from app.storage import POLICIES_FILE


def test_allow_and_block(tmp_path, monkeypatch):
    test_file = tmp_path / "policies.json"
    test_file.write_text("{}", encoding="utf-8")

    monkeypatch.setattr(policy_engine, "POLICIES_FILE", test_file)

    policy_engine.save_policy(
        agent_id="agent-test",
        allowed_actions=["read_csv", "update_rows"],
        allowed_targets=["clientes.csv"],
    )

    allowed = policy_engine.evaluate_action(
        "agent-test",
        "update_rows",
        "clientes.csv",
    )
    assert allowed["decision"] == "ALLOW"

    blocked_action = policy_engine.evaluate_action(
        "agent-test",
        "delete_file",
        "clientes.csv",
    )
    assert blocked_action["decision"] == "BLOCK"

    blocked_target = policy_engine.evaluate_action(
        "agent-test",
        "read_csv",
        "segredos.csv",
    )
    assert blocked_target["decision"] == "BLOCK"
