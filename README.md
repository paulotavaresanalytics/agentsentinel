# AgentSentinel MVP v0.1

Primeira versão funcional do AgentSentinel.

## O que esta versão prova

1. Um agente recebe uma identidade própria.
2. O token do agente não é salvo em texto puro.
3. O usuário define ações e alvos permitidos.
4. Toda ação precisa passar pelo AgentSentinel.
5. O AgentSentinel responde `ALLOW` ou `BLOCK`.
6. Cada decisão é registrada em log de auditoria.

Esta versão ainda **não executa ações reais em produção**. Ela serve para validar a camada de autorização e auditoria antes de conectar o projeto a APIs, bancos de dados, MCPs ou serviços de nuvem.

## Estrutura

```text
agentsentinel_mvp_v0_1/
├── app/
│   ├── main.py
│   ├── models.py
│   ├── identity.py
│   ├── policy_engine.py
│   └── storage.py
├── data/
│   ├── agents.json
│   ├── policies.json
│   └── audit_log.jsonl
├── tests/
│   └── test_policy_engine.py
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Como rodar

Crie um ambiente virtual:

```bash
python -m venv .venv
```

Windows:

```bash
.venv\Scripts\activate
```

Linux/macOS:

```bash
source .venv/bin/activate
```

Instale:

```bash
pip install -r requirements.txt
```

Execute:

```bash
uvicorn app.main:app --reload
```

Abra:

```text
http://127.0.0.1:8000/docs
```

## Teste manual

### 1. Criar agente

`POST /agents`

```json
{
  "name": "Agente CSV",
  "objective": "Editar somente o arquivo clientes.csv"
}
```

Guarde `agent_id` e `agent_token`.

### 2. Criar política

`POST /policies`

```json
{
  "agent_id": "COLE_O_AGENT_ID",
  "allowed_actions": ["read_csv", "update_rows"],
  "allowed_targets": ["clientes.csv"]
}
```

### 3. Testar ação permitida

`POST /evaluate`

Header:

```text
X-Agent-Token: COLE_O_AGENT_TOKEN
```

Body:

```json
{
  "agent_id": "COLE_O_AGENT_ID",
  "action": "update_rows",
  "target": "clientes.csv",
  "details": {
    "rows": [15, 16, 17]
  }
}
```

Resultado esperado:

```json
{
  "decision": "ALLOW",
  "risk": "LOW",
  "reason": "A ação e o alvo correspondem à política autorizada."
}
```

### 4. Testar comportamento indevido

```json
{
  "agent_id": "COLE_O_AGENT_ID",
  "action": "delete_file",
  "target": "clientes.csv"
}
```

Resultado esperado:

```json
{
  "decision": "BLOCK",
  "risk": "HIGH",
  "reason": "A ação 'delete_file' não está autorizada."
}
```

## Testes automatizados

```bash
pytest
```

## Próxima versão

A v0.2 deve adicionar:

- checklist do plano antes da execução;
- comparação entre plano declarado e ação real;
- simulação com CSV fictício;
- credencial temporária por tarefa;
- estado `ASK_USER`;
- revogação da credencial durante a execução.
