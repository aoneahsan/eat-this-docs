---
title: Eat This para desarrolladores
description: Usa tus favoritos, horas de recordatorio y ajustes de comida de Eat This desde un script, Claude o ChatGPT, tu servidor o tu calendario, en todos los planes.
---

# Eat This para desarrolladores

**Tus alimentos guardados, tus horas de recordatorio y tus ajustes de comida se pueden usar desde fuera de Eat This.** Un script puede guardar
la lista de la compra de la semana en favoritos, Claude puede mover tu recordatorio del almuerzo a la 1:30, tu servidor puede enterarse en
cuanto guardas un alimento y tu calendario puede mostrar tus horas de recordatorio. Todo está en
[Ajustes → Otras aplicaciones](https://eatthis.aoneahsan.com/settings/other-apps), en todos los planes, también en Gratis.

## Cuatro formas de entrar {#four-ways-in}

| Forma | Para qué sirve | Leer |
|---|---|---|
| Clave de acceso y la API | Tu propio script o aplicación lee y cambia tus datos, igual que lo harías tú | [Claves de acceso](./access-keys.md), [La API](./api.md) |
| Un asistente | Pídele a Claude, ChatGPT, Claude Code o Cursor: “guarda el paneer en mis favoritos” | [Asistentes](./assistants.md) |
| Webhooks | Eat This avisa a tu servidor cuando algo cambia | [Webhooks](./webhooks.md) |
| Dirección de calendario | Tus horas de recordatorio como eventos diarios en Google Calendar o en el Calendario de Apple | [El calendario](./calendar-feed.md) |

## A qué puede llegar una aplicación externa {#what-an-outside-app-can-reach}

| | Qué | Por qué |
|---|---|---|
| **Leer y cambiar** | Tus favoritos, tus horas de recordatorio y tus ajustes de comida | Son tuyos; una aplicación hace lo que tú podrías hacer en Eat This |
| **Solo leer** | Tu plan y el uso de hoy, y tu Familia | En una Familia hay otras personas, así que solo la cambia el propio Eat This |
| **Cualquiera** | Alimentos, nutrientes y malestares | Son públicos. Todas las claves y todos los asistentes pueden leerlos |
| **Nunca** | Tu plan o tu pago, tu correo, el inicio de sesión en dos pasos, la cuenta de otra persona | No hay ninguna casilla que marcar para eso |

Quitar está desactivado salvo que lo marques, y desde fuera solo se pueden quitar tus propios alimentos guardados y horas de recordatorio. Cuando
un asistente pide quitar uno, no se quita nada hasta que pulses **Quitar** en Eat This
([cómo funciona](./assistants.md#removing-things-waits-for-you)).

La API entrega solo campos con nombre. Un campo que Eat This añada más adelante es privado hasta que alguien decida lo contrario, así que una
aplicación externa nunca ve el correo de alguien de tu Familia, tu código de invitación, lo que pagaste ni el texto de tus preguntas.

## Límites de cada plan {#limits-on-each-plan}

| | Gratis | Plus | Familia |
|---|---|---|---|
| Claves de acceso | 5 | 25 | 50 |
| Solicitudes al día | 5000 | 50 000 | 100 000 |
| Direcciones de webhook | 3 | 20 | 40 |
| Conexiones de asistentes | 3 | 10 | 25 |
| Direcciones de calendario | 2 | 10 | 20 |

Los números de Familia son para cada persona. Las solicitudes al día suman todas tus claves y asistentes, y vuelven
a cero a medianoche UTC. Cada clave tiene además un límite de 120 solicitudes por minuto, para que un script atrapado en un bucle se detenga solo.
Mira cuántas has usado en **Ajustes → Otras aplicaciones → Uso de tu plan**.

## Para máquinas {#for-machines}

- OpenAPI: [`/v1/openapi.json`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json), y lo
  mismo en Markdown en [`/v1/openapi.md`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.md).
- Servidor MCP: `https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp`, con los detalles de su inicio de sesión en
  [`/.well-known/oauth-protected-resource`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp/.well-known/oauth-protected-resource).

Todo lo que aquí responde sobre malestares o alimentos es una sugerencia, no un diagnóstico, igual que en la aplicación.
