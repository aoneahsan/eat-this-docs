---
title: Tus horas de recordatorio en el calendario
description: Una dirección de calendario privada que muestra cada hora de recordatorio de Eat This como evento diario en Google Calendar o el Calendario de Apple, y nada más.
---

# Tus horas de recordatorio en el calendario

Eat This puede darte una dirección de calendario privada que tu aplicación de calendario consulta sola. Cada hora de recordatorio activada
aparece como un evento diario, a la hora de tu región. La dirección llega a tus horas de recordatorio y a nada más de tu
cuenta.

## Crear la dirección {#making-the-address}

1. Abre [Ajustes → Otras aplicaciones → Tus horas de recordatorio en el calendario](https://eatthis.aoneahsan.com/settings/other-apps).
2. Pulsa **Crear una dirección de calendario** y cópiala. Te enviamos un correo para avisarte de que se creó una dirección.
3. Pégala en tu aplicación de calendario:
   - **Google Calendar:** Otros calendarios, después **Desde URL**.
   - **Calendario de Apple:** Archivo, después **Nueva suscripción a calendario**.

Crear una dirección, y volver a mostrarla más tarde, siguen la [regla de los 10 minutos](./access-keys.md#showing-a-key-again). Gratis
guarda 2 direcciones, Plus 10 y Familia 20.

La dirección es así, con tu propio id de calendario y una clave `et_cal_` en lugar de las mayúsculas:

```text
https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/calendar/FEED_ID.ics?k=et_cal_KEY
```

## Qué muestra {#what-it-shows}

- Un evento al día por cada hora de recordatorio activada, desde hace una semana hasta dentro de ocho semanas.
- Cada evento empieza a la hora del recordatorio, dura 15 minutos y lleva el nombre de su parte del día, como
  “Breakfast · Eat This” o “Lunch · Eat This”.
- Las horas siguen la zona horaria de la región de tus ajustes de comida.

Mueve, añade o desactiva una hora de recordatorio en Eat This y el calendario lo recoge la próxima vez que tu aplicación consulte. Las aplicaciones
de calendario deciden cada cuánto lo hacen, y algunas esperan horas entre consultas. Los recordatorios en sí siguen llegando como
notificaciones a tu teléfono ([cómo funcionan los recordatorios](../reminders.md)); el calendario es otro lugar donde verlos.

## Mantenerla privada {#keeping-it-private}

Cualquiera que tenga la dirección ve tus horas de recordatorio, así que no la compartas. Si llega a otras manos, pulsa **Quitar**: los calendarios
que la usan dejan de actualizarse, y puedes crear una nueva.
