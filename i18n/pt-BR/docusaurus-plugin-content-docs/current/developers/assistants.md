---
title: "Conectar um assistente de IA ao Eat This"
sidebar_label: "Conectar Claude, ChatGPT, Claude Code ou Cursor"
description: "Adicione o servidor MCP do Eat This ao Claude, ChatGPT, Claude Code ou Cursor, escolha o que o assistente pode fazer, confirme remoções ou desconecte-o."
---

# Conectar Claude, ChatGPT, Claude Code ou Cursor

Adicione um endereço ao seu assistente, entre no Eat This quando ele pedir e marque o que ele pode fazer. Depois você pode pedir coisas como “salve paneer nos meus favoritos” ou “mude meu lembrete do almoço para 1:30”, e ele faz isso no seu Eat This. O endereço:

```text
https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
```

É o mesmo para todo mundo; o login é o que o liga à sua conta. Os passos também estão em [Configurações → Outros aplicativos → Conectar um assistente](https://eatthis.aoneahsan.com/settings/other-apps).

## Claude {#claude}

1. No Claude, abra **Settings**, depois **Connectors**, e escolha **Add custom connector**.
2. Dê o nome Eat This e cole o endereço acima.
3. Toque em **Connect**. O Eat This abre; marque o que o Claude pode fazer e toque em **Aprovar**.

## ChatGPT {#chatgpt}

1. No ChatGPT, abra **Settings**, depois **Apps & Connectors**, depois **Advanced**, e ative o **Developer mode**.
2. Escolha **Create**, dê o nome Eat This, cole o endereço e escolha **OAuth**.
3. Toque em **Create**. Entre no Eat This quando ele pedir, marque o que o ChatGPT pode fazer e aprove.

## Claude Code {#claude-code}

1. Em um terminal, execute:

   ```bash
   claude mcp add --transport http eat-this https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
   ```

2. Inicie o Claude Code, digite `/mcp`, escolha **eat-this** e depois **Authenticate**.
3. Seu navegador abre o Eat This. Marque o que ele pode fazer e aprove.

## Cursor {#cursor}

1. Abra **Cursor Settings**, depois **MCP**, e escolha **Add new MCP server**.
2. Inclua `eat-this` em `mcpServers`:

   ```json
   {
     "mcpServers": {
       "eat-this": { "url": "https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp" }
     }
   }
   ```

3. O Cursor mostra **Needs login** ao lado de eat-this. Toque ali e aprove no Eat This.

## O que você aprova {#what-you-approve}

A página do próprio Eat This mostra qual aplicativo está pedindo e para onde ele vai levar você de volta. A leitura já vem marcada; mudar e remover ficam por sua conta, na mesma lista das [chaves de acesso](./access-keys.md#what-a-key-may-do). O seu Família fica só para leitura. Seu plano, pagamento, e-mail e login em duas etapas nunca são acessíveis. Você pode dar um nome próprio em **Nome desta conexão**, e a página mostra quantas conexões restam no seu plano (3 no Grátis, 10 no Plus, 25 no Família). Enviamos um e-mail quando um aplicativo se conecta.

O assistente vê só as ferramentas que as suas marcas permitem, mais o catálogo público de alimentos. Cada tipo de registro tem ferramentas `list_` e `get_`, como `list_favourites` ou `get_reminders`; onde você permitiu mudanças, há `create_favourites`, `create_reminders`, `update_reminders` e `update_preferences`; onde você permitiu remover, há `prepare_delete_favourites` e `prepare_delete_reminders`. Uma lista traz até 50 itens, com um cursor para os seguintes.

## Remover espera por você {#removing-things-waits-for-you}

Um assistente nunca remove nada sozinho. Quando ele pede para remover um alimento salvo ou um horário de lembrete, o Eat This cria um link, `eatthis.aoneahsan.com/developers/confirm/…`, que o assistente entrega a você. O pedido também aparece em **Configurações → Outros aplicativos → Aplicativos conectados → Esperando você**.

A página mostra o que sairia: um alimento salvo (a página dele continua, e você pode salvá-lo de novo) ou um horário de lembrete (seu celular para de lembrar naquele horário; os outros continuam). Nada acontece a menos que você toque em **Remover**. **Manter** deixa tudo como está, e o pedido expira sozinho 10 minutos depois que o assistente pediu. Um pedido expirado não remove nada.

O mesmo vale para qualquer aplicativo que você conectou pela página de login do Eat This e que usa a API: ao pedir uma remoção, ele recebe `202` com um `confirm_url` e um `expires_at`, em vez de remover.

## Desconectar {#disconnecting}

Abra **Configurações → Outros aplicativos → Aplicativos conectados** e toque em **Remover** ao lado do assistente. A partir desse momento ele não acessa mais o seu Eat This, nem com um token que já tenha. **Renomear** muda o nome que você vê ali.

As solicitações dos assistentes contam nas [solicitações por dia](./index.md#limits-on-each-plan) do seu plano, junto com as das suas chaves de acesso.
