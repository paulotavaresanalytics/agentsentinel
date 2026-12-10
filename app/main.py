from datetime import datetime, timezone

from fastapi import FastAPI, Header, HTTPException

from app.identity import authenticate_agent, create_agent
from app.models import AgentCreate, AgentCreated, PolicyCreate, ActionRequest, Decision
from app.policy_engine import evaluate_action, save_policy
from app.storage import append_audit, sanitize_details, verify_audit_chain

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
    return create_agent(payload.name, payload.objective)


@app.post("/policies")
def register_policy(payload: PolicyCreate):
    policy = save_policy(
        payload.agent_id,
        payload.allowed_actions,
        payload.allowed_targets,
    )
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
