import hashlib
import secrets
import uuid

from app.storage import AGENTS_FILE, read_json, write_json


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def create_agent(name: str, objective: str) -> dict:
    agents = read_json(AGENTS_FILE)

    agent_id = f"agent-{uuid.uuid4().hex[:10]}"
    token = secrets.token_urlsafe(32)

    agents[agent_id] = {
        "name": name,
        "objective": objective,
        "token_hash": _hash_token(token),
        "active": True,
    }
    write_json(AGENTS_FILE, agents)

    return {
        "agent_id": agent_id,
        "agent_token": token,
        "objective": objective,
    }


def authenticate_agent(agent_id: str, token: str) -> bool:
    agents = read_json(AGENTS_FILE)
    agent = agents.get(agent_id)

    if not agent or not agent.get("active"):
        return False

    return secrets.compare_digest(
        agent["token_hash"],
        _hash_token(token),
    )
