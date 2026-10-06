from app.storage import POLICIES_FILE, read_json, write_json


def save_policy(agent_id: str, allowed_actions: list[str], allowed_targets: list[str]) -> dict:
    policies = read_json(POLICIES_FILE)
    policies[agent_id] = {
        "allowed_actions": sorted(set(allowed_actions)),
        "allowed_targets": sorted(set(allowed_targets)),
    }
    write_json(POLICIES_FILE, policies)
    return policies[agent_id]


def evaluate_action(agent_id: str, action: str, target: str) -> dict:
    policies = read_json(POLICIES_FILE)
    policy = policies.get(agent_id)

    if not policy:
        return {
            "decision": "BLOCK",
            "risk": "HIGH",
            "reason": "Nenhuma política foi cadastrada para este agente.",
        }

    if action not in policy["allowed_actions"]:
        return {
            "decision": "BLOCK",
            "risk": "HIGH",
            "reason": f"A ação '{action}' não está autorizada.",
        }

    if target not in policy["allowed_targets"]:
        return {
            "decision": "BLOCK",
            "risk": "HIGH",
            "reason": f"O alvo '{target}' não está autorizado.",
        }

    return {
        "decision": "ALLOW",
        "risk": "LOW",
        "reason": "A ação e o alvo correspondem à política autorizada.",
    }
