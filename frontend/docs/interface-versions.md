# Agent Sentinel — versões da interface

## Identidade original

A interface inicial, de nome Sentinel, com paleta clara em tons naturais,
calendário de atividade e auditoria por agentes, está preservada na versão 1
do histórico do Make, commit `1286bc0e3bff1c2304226f754d165e67aec77380`.

## Identidade Agent Sentinel

- Nome oficial da interface: Agent Sentinel.
- Versão do produto: v0.1.0 — MVP em validação.
- Paleta de referência: #2078CF, #0E4EB2, #011F65, #020C47, #000521.
- Tema escuro inicial e opção de tema claro.
- Símbolo vetorial original de monitor com pulso, inspirado no conceito
  da referência, sem reutilizar a imagem com marca-d'água.
- Escopo alinhado ao aplicativo local que acompanha somente sessões do
  Codex iniciadas pelo próprio aplicativo, uma por vez.
- Produto independente, não oficial da OpenAI. Nenhuma licença pública adicionada.

## Limite desta implementação

Somente frontend. Não há backend, integração com Codex, acesso ao filesystem
ou execução de comandos. Os registros iniciais são exemplos. A simulação
mantém tarefas e eventos apenas em memória e usa horários atuais para ações
interativas. Recarregar descarta o estado. Não usa localStorage nem telemetria.

A validação de caminho no formulário é apenas sintática. Existência,
permissões, confinamento ao workspace, segurança de Host/Origin, autenticação
local, sandbox e confirmações reais dependem do backend descrito no leia-me.

Fluxos disponíveis: início simulado com autorização de diretório, aprovação
ou recusa explícita de um comando, solicitação de interrupção e confirmação
simulada separada, conclusão simulada e falha por perda de conexão simulada.
Nenhum desses controles envia comandos ao Codex.
