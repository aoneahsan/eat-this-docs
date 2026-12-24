---
title: "Novidades para desenvolvedores"
description: "O que mudou para scripts, assistentes, webhooks e agendas que usam o Eat This, do mais novo ao mais antigo, desde a plataforma aberta de 21 de novembro de 2026."
---

# Novidades para desenvolvedores

## 2026-11-21: a plataforma aberta {#2026-11-21-the-open-platform}

O Eat This agora pode ser usado de fora do aplicativo, em todos os planos.

- **API v1** em `https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1`: favoritos, horários de lembrete e preferências de comida para ler e mudar; plano, uso e Família para ler; alimentos, nutrientes e sensações para qualquer chave. OpenAPI em `/v1/openapi.json`. Veja [A API](./api.md).
- **Chaves de acesso** (`et_pat_…`) com marcas para o que cada uma pode fazer, data de fim, 24 horas de sobreposição ao substituir e a regra dos 10 minutos para mostrar uma de novo. Veja [Chaves de acesso](./access-keys.md).
- **Um servidor MCP** para Claude, ChatGPT, Claude Code e Cursor, em que uma remoção espera o seu sim. Veja [Assistentes](./assistants.md).
- **Webhooks** para dez eventos, assinados com Standard Webhooks. Veja [Webhooks](./webhooks.md).
- **Uma agenda** com seus horários de lembrete. Veja [Agenda de lembretes](./calendar-feed.md).
- **Login em duas etapas**, opcional para todos e obrigatório para a equipe. Veja [Login em duas etapas](./two-step-sign-in.md).
