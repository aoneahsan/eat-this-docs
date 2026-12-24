---
title: "Webhooks: eventos enviados a tu servidor"
sidebar_label: Webhooks
description: "Eat This avisa a tu servidor cuando se guarda un alimento, se mueve una hora o empieza un plan: eventos, datos, comprobar la firma, reintentos y desactivación."
---

# Webhooks

Eat This envía a tu servidor un `POST` firmado en cuanto algo cambia: se guardó un alimento, se movió un recordatorio, empezó un
plan. Añade la dirección de tu servidor en
[Ajustes → Otras aplicaciones → Webhooks](https://eatthis.aoneahsan.com/settings/other-apps), marca los eventos que quieres recibir y
comprueba cada firma con el secreto que te da Eat This.

## Añadir una dirección {#adding-an-address}

1. Pulsa **Añadir una dirección** y pega la dirección de tu servidor.
2. En **Enviarme esto**, marca los eventos que quieres.
3. Pulsa **Añadir la dirección** y copia el **secreto de firma** en tu servidor. Empieza por `whsec_`. Te enviamos un correo
   para avisarte de que se añadió una dirección.

La dirección tiene que ser `https://`, en el puerto 443 o 8443, sin nombre ni contraseña en ella, y pública: se rechaza una dirección de
tu propia red, una dirección privada o el propio Eat This. Añadir una dirección, y volver a mostrar su secreto más
tarde, siguen la [regla de los 10 minutos](./access-keys.md#showing-a-key-again). Gratis guarda 3 direcciones, Plus 20 y Familia 40.

## Lo que enviamos {#what-we-send}

Todas las entregas tienen el mismo cuerpo:

```json
{
  "type": "favourite.added",
  "timestamp": "2026-11-21T08:02:11.401Z",
  "data": {
    "id": "…",
    "food_slug": "almonds",
    "food_name": "Almonds",
    "created_at": "2026-11-21T08:02:11.401Z"
  }
}
```

`data` lleva los mismos campos que da la [API](./api.md) para ese registro, y ninguno más. Los eventos de la aplicación y los de la API
son iguales: un alimento guardado en tu teléfono envía `favourite.added`, igual que uno guardado por un script.

| Evento | Cuándo | `data` |
|---|---|---|
| `favourite.added` | Se guarda un alimento | `id` (el del alimento), `food_slug`, `food_name`, `created_at` |
| `favourite.removed` | Se quita un alimento guardado | lo mismo |
| `reminder.created` | Se añade una hora | `id`, `slot`, `at_local`, `is_on`, `created_at`, `updated_at` |
| `reminder.updated` | Se mueve, activa o desactiva una hora | lo mismo |
| `reminder.deleted` | Se quita una hora | lo mismo |
| `preferences.updated` | Cambia la dieta, lo que dejas fuera, las unidades, la región o las horas de silencio | solo `id` |
| `plan.started` | Empieza Plus o Familia | `id`, `plan`, `source`, `starts_at`, `ends_at`, `renews`, `created_at` |
| `plan.ended` | Termina un plan, también si es antes de tiempo | lo mismo |
| `household.member_joined` | Alguien se une a tu Familia | `id` (el de la persona), `household_id`, `display_name`, `role`, `joined_at` |
| `household.member_left` | Alguien sale de tu Familia | lo mismo |
| `webhook.test` | Pulsas **Enviar un evento de prueba** | `{ "message": "Test event" }` |

`preferences.updated` lleva solo el `id`: los alimentos que dejas fuera son información sobre alergias, así que tu servidor los lee
con su propia clave (`GET /v1/preferences`) en vez de encontrarlos en cada registro de entrega. Cuando alguien se une a una Familia o sale
de ella, el aviso va a todas las personas de esa Familia y a quien se unió o salió.

## Comprobar la firma {#checking-the-signature}

Cada entrega lleva tres cabeceras, según [Standard Webhooks](https://www.standardwebhooks.com/):

| Cabecera | Contiene |
|---|---|
| `webhook-id` | el id del evento, `msg_…`, el mismo en cada reintento |
| `webhook-timestamp` | cuándo se envió este intento, en segundos Unix |
| `webhook-signature` | `v1,` y un HMAC-SHA256 en base64; dos, separados por un espacio, mientras se reemplaza un secreto |

La firma es el HMAC-SHA256 de `webhook-id`, `.`, `webhook-timestamp`, `.` y el cuerpo sin procesar, con el secreto que va
después de `whsec_`, decodificado de base64, como clave. Compruébala con el cuerpo exactamente como llegó, antes de interpretar el JSON, y rechaza una
marca de tiempo con más de cinco minutos de diferencia.

### Node {#node}

```js
import { createHmac, timingSafeEqual } from 'node:crypto';

/** True when the request really came from Eat This. `rawBody` is the body exactly as received. */
export function verifyEatThis(secret, headers, rawBody) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;

  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${rawBody}`).digest();

  return signatures.split(' ').some((part) => {
    const [version, value] = part.split(',');
    if (version !== 'v1' || !value) return false;
    const given = Buffer.from(value, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
```

Con Express, toma el cuerpo sin procesar para que no se vuelva a serializar:

```js
app.post('/eat-this', express.raw({ type: 'application/json' }), (req, res) => {
  if (!verifyEatThis(process.env.EATTHIS_WEBHOOK_SECRET, req.headers, req.body.toString('utf8'))) {
    return res.status(401).end();
  }
  const event = JSON.parse(req.body.toString('utf8'));
  res.status(204).end();
  console.log(event.type, event.data);
});
```

### Python {#python}

```python
import base64
import hashlib
import hmac
import time


def verify_eat_this(secret: str, headers, raw_body: bytes) -> bool:
    """True when the request really came from Eat This. raw_body is the body exactly as received."""
    msg_id = headers.get("webhook-id")
    timestamp = headers.get("webhook-timestamp")
    signatures = headers.get("webhook-signature")
    if not (msg_id and timestamp and signatures and timestamp.isdigit()):
        return False
    if abs(time.time() - int(timestamp)) > 300:
        return False

    key = base64.b64decode(secret.removeprefix("whsec_"))
    signed = f"{msg_id}.{timestamp}.".encode() + raw_body
    expected = base64.b64encode(hmac.new(key, signed, hashlib.sha256).digest()).decode()

    for part in signatures.split(" "):
        version, _, value = part.partition(",")
        if version == "v1" and hmac.compare_digest(value, expected):
            return True
    return False
```

En Flask, pasa `request.headers` y `request.get_data()`. Los dos ejemplos se comprobaron con firmas hechas como las
hace Eat This, incluido el caso de dos secretos. Las bibliotecas oficiales de Standard Webhooks también sirven.

## Responder {#answering}

Responde con cualquier `2xx` en menos de 10 segundos y haz el trabajo después. Eat This no sigue redirecciones y lee solo el principio
de tu respuesta. Guarda los `webhook-id` que ya procesaste: un reintento, o **Reenviar**, repite el mismo id, y así tu servidor
sabe que es una repetición.

## Reintentos y desactivación {#retries-and-turning-off}

Un intento falla cuando tu servidor responde algo que no es `2xx`, o no responde nada en 10 segundos. Cada evento tiene ocho intentos:
el primero al momento y los siguientes 5 segundos, 5 minutos, 30 minutos, 2 horas, 5 horas, 10 horas y 10 horas después del anterior,
unas 27 horas en total. Después del octavo, ese evento se detiene, y puedes reenviarlo desde **Lo que enviamos**.

Eat This desactiva la dirección, y te envía un correo, cuando tu servidor responde `410 Gone` o cuando las entregas llevan fallando
5 días sin interrupción. Arregla el servidor y pulsa **Volver a activar**; los eventos nuevos se envían desde entonces, y no se pierde
nada de **Lo que enviamos**, que guarda 30 días.

## Gestionar una dirección {#managing-an-address}

- **Enviar un evento de prueba** envía `webhook.test` solo a esa dirección. Su respuesta aparece en **Lo que enviamos**.
- **Lo que enviamos** muestra cada evento, la respuesta de tu servidor, cuánto tardó y qué intento era. **Reenviar**
  repite uno.
- **Pausar** retiene los eventos; esperan y salen cuando pulsas **Reanudar**.
- **Reemplazar el secreto** crea uno nuevo. Durante 24 horas firman cada evento tanto el secreto antiguo como el nuevo, así que puedes
  cambiarlo sin perder ninguno.
- **Quitar** detiene todo lo que va a esa dirección.
