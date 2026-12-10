from datetime import datetime, timezone

from fastapi import FastAPI, Header, HTTPException

from app.identity import authenticate_agent, create_agent
from app.models import AgentCreate, AgentCreated, PolicyCreate, ActionRequest, Decision
from app.policy_engine import evaluate_action, save_policy
from app.storage import POLICIES_FILE, append_audit, read_json, sanitize_details, verify_audit_chain

app = FastAPI(
    title="AgentSentinel MVP",
    version="0.1.0",
    description="MVP de identidade, política, decisão ALLOW/BLOCK e auditoria.",
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "AgentSentinel", "version": "0.1.0"}


@app.get("/audit/verify")
def audit_verify():
    """Verifica a integridade da cadeia de hashes do log de auditoria."""
    return verify_audit_chain()


@app.post("/agents", response_model=AgentCreated)
def register_agent(payload: AgentCreate):
    created = create_agent(payload.name, payload.objective)
    # Auditoria: a criação de um agente é registrada, sem o token.
    append_audit({
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "event_type": "agent_created",
        "agent_id": created["agent_id"],
        "action": "create_agent",
        "target": created["agent_id"],
        "details": {"name": payload.name, "objective": payload.objective},
        "decision": "ALLOW",
        "risk": "LOW",
        "reason": "Agente criado.",
    })
    return created


@app.post("/policies")
def register_policy(payload: PolicyCreate):
    # Guarda a política anterior antes de sobrescrever, para o
    # evento de auditoria registrar o antes e o depois.
    previous = read_json(POLICIES_FILE).get(payload.agent_id)
    policy = save_policy(
        payload.agent_id,
        payload.allowed_actions,
        payload.allowed_targets,
    )
    append_audit({
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "event_type": "policy_created" if previous is None else "policy_updated",
        "agent_id": payload.agent_id,
        "action": "create_policy" if previous is None else "update_policy",
        "target": payload.agent_id,
        "details": {"previous": previous, "new": policy},
        "decision": "ALLOW",
        "risk": "LOW",
        "reason": (
            "Política criada."
            if previous is None
            else "Política atualizada (anterior substituída)."
        ),
    })
    return {"agent_id": payload.agent_id, "policy": policy}


@app.post("/evaluate", response_model=Decision)
def evaluate(
    payload: ActionRequest,
    x_agent_token: str = Header(..., alias="X-Agent-Token"),
):
    if not authenticate_agent(payload.agent_id, x_agent_token):
        # Auditoria: tentativas de autenticação negadas também são
        # registradas, para que força bruta no token não seja invisível.
        # O token tentado nunca é registrado.
        append_audit({
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "event_type": "auth_failed",
            "agent_id": payload.agent_id,
            "action": payload.action,
            "target": payload.target,
            "decision": "BLOCK",
            "risk": "HIGH",
            "reason": "Credencial do agente inválida.",
        })
        raise HTTPException(status_code=401, detail="Credencial do agente inválida.")

    decision = evaluate_action(
        agent_id=payload.agent_id,
        action=payload.action,
        target=payload.target,
    )

    append_audit({
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "event_type": "action_evaluated",
        "agent_id": payload.agent_id,
        "action": payload.action,
        "target": payload.target,
        "details": sanitize_details(payload.details),
        "decision": decision["decision"],
        "risk": decision["risk"],
        "reason": decision["reason"],
    })

    return decision
