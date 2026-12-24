---
title: Conectar un asistente de IA a Eat This
sidebar_label: Conectar Claude, ChatGPT, Claude Code o Cursor
description: Añade el servidor MCP de Eat This a Claude, ChatGPT, Claude Code o Cursor, elige qué puede hacer el asistente, confirma lo que pida quitar o desconéctalo.
---

# Conectar Claude, ChatGPT, Claude Code o Cursor

Añade una dirección a tu asistente, inicia sesión en Eat This cuando te lo pida y marca lo que puede hacer. Después puedes pedirle cosas
como “guarda el paneer en mis favoritos” o “mueve mi recordatorio del almuerzo a la 1:30”, y lo hace en tu Eat This. La dirección:

```text
https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
```

Es la misma para todo el mundo; lo que la une a tu cuenta es iniciar sesión. Los pasos están también en
[Ajustes → Otras aplicaciones → Conectar un asistente](https://eatthis.aoneahsan.com/settings/other-apps).

## Claude {#claude}

1. En Claude, abre **Settings**, después **Connectors**, y elige **Add custom connector**.
2. Llámalo Eat This y pega la dirección de arriba.
3. Pulsa **Connect**. Se abre Eat This; marca lo que puede hacer Claude y pulsa **Aprobar**.

## ChatGPT {#chatgpt}

1. En ChatGPT, abre **Settings**, después **Apps & Connectors**, después **Advanced**, y activa **Developer mode**.
2. Elige **Create**, llámalo Eat This, pega la dirección y elige **OAuth**.
3. Pulsa **Create**. Inicia sesión en Eat This cuando te lo pida, marca lo que puede hacer ChatGPT y aprueba.

## Claude Code {#claude-code}

1. En una terminal, ejecuta:

   ```bash
   claude mcp add --transport http eat-this https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
   ```

2. Abre Claude Code, escribe `/mcp`, selecciona **eat-this** y elige **Authenticate**.
3. Tu navegador abre Eat This. Marca lo que puede hacer y aprueba.

## Cursor {#cursor}

1. Abre **Cursor Settings**, después **MCP**, y elige **Add new MCP server**.
2. Añade `eat-this` dentro de `mcpServers`:

   ```json
   {
     "mcpServers": {
       "eat-this": { "url": "https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp" }
     }
   }
   ```

3. Cursor muestra **Needs login** junto a eat-this. Púlsalo y aprueba en Eat This.

## Lo que apruebas {#what-you-approve}

La página del propio Eat This muestra qué aplicación lo pide y adónde te llevará después. Leer ya viene marcado; cambiar y
quitar los decides tú, con la misma lista que las [claves de acceso](./access-keys.md#what-a-key-may-do). Tu Familia sigue siendo de solo
lectura. A tu plan, tu pago, tu correo y el inicio de sesión en dos pasos no se puede llegar nunca. Puedes ponerle tu propio nombre a la conexión
en **Nombre de esta conexión**, y la página muestra cuántas conexiones le quedan a tu plan (3 con Gratis, 10 con Plus, 25
con Familia). Te enviamos un correo cuando se conecta una aplicación.

El asistente ve solo las herramientas que permiten tus casillas, más el catálogo público de alimentos. Cada tipo de registro tiene herramientas `list_` y
`get_`, como `list_favourites` o `get_reminders`; donde permitiste cambios están `create_favourites`,
`create_reminders`, `update_reminders` y `update_preferences`; donde permitiste quitar están
`prepare_delete_favourites` y `prepare_delete_reminders`. Una lista devuelve hasta 50 elementos, con un cursor para ver más.

## Quitar algo espera tu respuesta {#removing-things-waits-for-you}

Un asistente nunca quita nada por su cuenta. Cuando pide quitar un alimento guardado o una hora de recordatorio, Eat This crea un
enlace, `eatthis.aoneahsan.com/developers/confirm/…`, que el asistente te pasa. La solicitud aparece también en
**Ajustes → Otras aplicaciones → Aplicaciones conectadas → A la espera de tu respuesta**.

La página muestra qué se quitaría: un alimento guardado (su página sigue ahí, y puedes guardarlo otra vez) o una hora de recordatorio (tu
teléfono deja de avisarte a esa hora; las demás se quedan). No pasa nada hasta que pulses **Quitar**. **Conservar**
deja todo como está, y la solicitud caduca sola 10 minutos después de que el asistente la hiciera. Una solicitud caducada
no quita nada.

Lo mismo vale para cualquier aplicación que conectaste en la página de inicio de sesión de Eat This y que usa la API: al pedir quitar algo, la respuesta es
`202` con un `confirm_url` y un `expires_at`, y no se quita nada todavía.

## Desconectar {#disconnecting}

Abre **Ajustes → Otras aplicaciones → Aplicaciones conectadas** y pulsa **Quitar** junto al asistente. Desde ese momento no puede llegar a tu Eat This,
ni siquiera con un token que ya tenga. **Cambiar nombre** cambia el nombre que ves ahí.

Las solicitudes de un asistente cuentan para las [solicitudes al día](./index.md#limits-on-each-plan) de tu plan, junto con las de tus claves de acceso.
