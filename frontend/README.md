# Agent Sentinel — Frontend (Auditoria de IA)

Interface do Agent Sentinel, exportada do Figma Make (projeto "Auditoria de IA", versão 10).

## O que é

Dashboard de auditoria de sessões de agentes de IA: visão geral, sessões, trilha de auditoria, relatórios e configurações.

**Estado atual: demonstração (MVP v0.1.0).** Não há nenhum agente conectado. Os dados são exemplos e ficam só na memória do navegador — recarregar a página descarta o estado. A conexão real com agentes ainda não foi implementada e depende do backend em `../app/`.

## Stack

React 19 + Vite 8 + Tailwind CSS v4 + TypeScript 5.7.

## Como rodar

```bash
cd frontend
pnpm install
pnpm dev
```

Build de produção (testado em 2026-12-09, gera `dist/index.html` funcional):

```bash
pnpm build
pnpm preview
```

## Origem

Código gerado/exportado do Figma Make em 2026-12-09 (`Auditoria_de_IA.zip`, 33 arquivos). Os arquivos em `.figma/` são os metadados do Figma Make e devem ser mantidos no repositório para reimportação.
