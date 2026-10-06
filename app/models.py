from typing import List, Optional
from pydantic import BaseModel, Field


class AgentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    objective: str = Field(min_length=5, max_length=500)


class AgentCreated(BaseModel):
    agent_id: str
    agent_token: str
    objective: str


class PolicyCreate(BaseModel):
    agent_id: str
    allowed_actions: List[str]
    allowed_targets: List[str]


class ActionRequest(BaseModel):
    agent_id: str
    action: str
    target: str
    details: Optional[dict] = None


class Decision(BaseModel):
    decision: str
    risk: str
    reason: str
