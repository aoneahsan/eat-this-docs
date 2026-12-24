---
title: "Eat This para desenvolvedores"
description: "Use seus favoritos, horários de lembrete e preferências de comida do Eat This em um script, no Claude ou ChatGPT, no seu servidor ou na sua agenda, em todo plano."
---

# Eat This para desenvolvedores

**Seus alimentos salvos, horários de lembrete e preferências de comida podem ser usados de fora do Eat This.** Um script pode salvar a lista de compras da semana como favoritos, o Claude pode mudar seu lembrete do almoço para 1:30, seu servidor pode saber na hora em que você salva um alimento, e sua agenda pode mostrar seus horários de lembrete. Tudo isso fica em [Configurações → Outros aplicativos](https://eatthis.aoneahsan.com/settings/other-apps), em todos os planos, inclusive no Grátis.

## Quatro entradas {#four-ways-in}

| Entrada | Para que serve | Leia |
|---|---|---|
| Chave de acesso e a API | Seu próprio script ou aplicativo lê e muda seus dados, como você faria | [Chaves de acesso](./access-keys.md), [A API](./api.md) |
| Um assistente | Peça ao Claude, ChatGPT, Claude Code ou Cursor: “salve paneer nos meus favoritos” | [Assistentes](./assistants.md) |
| Webhooks | O Eat This avisa seu servidor quando algo muda | [Webhooks](./webhooks.md) |
| Agenda | Seus horários de lembrete como eventos diários no Google Agenda ou no Calendário da Apple | [Agenda de lembretes](./calendar-feed.md) |

## O que um aplicativo de fora pode acessar {#what-an-outside-app-can-reach}

| | O quê | Por quê |
|---|---|---|
| **Ler e mudar** | Seus favoritos, horários de lembrete e preferências de comida | São seus; um aplicativo faz o que você poderia fazer no Eat This |
| **Só ler** | Seu plano e o uso de hoje, e o seu Família | Há outras pessoas em um Família, então só o próprio Eat This muda isso |
| **Qualquer pessoa** | Alimentos, nutrientes e sensações | São públicos. Toda chave e todo assistente podem ler |
| **Nunca** | Seu plano ou pagamento, seu e-mail, o login em duas etapas, a conta de outra pessoa | Não há nada para marcar neles |

Remover fica desativado até você marcar, e só seus próprios alimentos salvos e horários de lembrete podem ser removidos de fora. Quando um assistente pede para remover um deles, nada sai até você tocar em **Remover** no Eat This ([como isso funciona](./assistants.md#removing-things-waits-for-you)).

A API entrega só campos com nome definido. Um campo que o Eat This adicionar depois continua privado até alguém decidir o contrário, então um aplicativo de fora nunca vê o e-mail de quem está no seu Família, seu código de convite, quanto você pagou ou o texto das suas perguntas.

## Limites de cada plano {#limits-on-each-plan}

| | Grátis | Plus | Família |
|---|---|---|---|
| Chaves de acesso | 5 | 25 | 50 |
| Solicitações por dia | 5.000 | 50.000 | 100.000 |
| Endereços de webhook | 3 | 20 | 40 |
| Conexões de assistentes | 3 | 10 | 25 |
| Agendas | 2 | 10 | 20 |

Os números do Família valem para cada pessoa dele. As solicitações por dia somam todas as suas chaves e assistentes, e recomeçam à meia-noite UTC. Cada chave também tem o limite de 120 solicitações por minuto, então um script preso em um ciclo para sozinho. Veja quanto você já usou em **Configurações → Outros aplicativos → Uso em relação ao seu plano**.

## Para máquinas {#for-machines}

- OpenAPI: [`/v1/openapi.json`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json), e o mesmo conteúdo em Markdown em [`/v1/openapi.md`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.md).
- Servidor MCP: `https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp`, com os detalhes de login em [`/.well-known/oauth-protected-resource`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp/.well-known/oauth-protected-resource).

Tudo aqui que responde sobre sensações ou alimentos é uma sugestão, não um diagnóstico, como no aplicativo.
