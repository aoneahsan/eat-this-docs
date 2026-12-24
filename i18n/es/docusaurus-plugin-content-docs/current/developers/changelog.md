---
title: Registro de cambios para desarrolladores
description: Qué cambió para los scripts, asistentes, webhooks y calendarios que usan Eat This, lo más reciente primero, desde la plataforma abierta del 21 de noviembre de 2026.
---

# Registro de cambios para desarrolladores

## 2026-11-21: la plataforma abierta {#2026-11-21-the-open-platform}

Eat This ya se puede usar desde fuera de la aplicación, en todos los planes.

- **API v1** en `https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1`: favoritos, horas de recordatorio y ajustes de
  comida para leer y cambiar; plan, uso y Familia para leer; alimentos, nutrientes y malestares para cualquier clave. OpenAPI en
  `/v1/openapi.json`. Mira [La API](./api.md).
- **Claves de acceso** (`et_pat_…`) con casillas para lo que puede hacer cada una, fecha de caducidad, 24 horas de margen al reemplazarlas y la
  regla de los 10 minutos para volver a mostrarlas. Mira [Claves de acceso](./access-keys.md).
- **Un servidor MCP** para Claude, ChatGPT, Claude Code y Cursor, en el que quitar algo espera tu sí. Mira
  [Asistentes](./assistants.md).
- **Webhooks** para diez eventos, firmados con Standard Webhooks. Mira [Webhooks](./webhooks.md).
- **Una dirección de calendario** con tus horas de recordatorio. Mira [El calendario](./calendar-feed.md).
- **Inicio de sesión en dos pasos**, opcional para todo el mundo y obligatorio para el equipo. Mira [Inicio de sesión en dos pasos](./two-step-sign-in.md).
