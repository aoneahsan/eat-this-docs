---
title: La API de Eat This
description: "La API REST de Eat This: URL base, cabecera Authorization, el sobre data, errores, páginas con cursor y límites, con ejemplos de curl para favoritos y alimentos."
---

# La API de Eat This

La API responde en una sola URL base, acepta una [clave de acceso](./access-keys.md) en la cabecera `Authorization` y contesta en
JSON. La descripción completa para máquinas es el
[documento OpenAPI](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json); esta página es lo mismo,
para personas.

```bash
BASE=https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1
EATTHIS_KEY=et_pat_your_key_here
```

Todos los ejemplos de abajo usan esos dos valores. El documento OpenAPI no necesita clave:

```bash
curl -s "$BASE/openapi.json"
```

## Firmar las solicitudes {#signing-requests}

Envía la clave como token bearer:

```bash
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"
```

Una aplicación que conectaste en la página de inicio de sesión del propio Eat This envía su token OAuth de la misma forma. La API es para
servidores y scripts: no responde a páginas web de otros sitios.

## Qué devuelve {#what-comes-back}

Un registro va dentro de `data`. Una lista añade `meta`:

```json
{
  "data": [
    { "id": "…", "food_slug": "almonds", "food_name": "Almonds", "created_at": "2026-11-21T08:02:11.401Z" }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

Quitar algo con una clave de acceso responde `204`, sin cuerpo. Los cuerpos que envías son objetos JSON con
`Content-Type: application/json`, de 64 KB como mucho.

## Errores {#errors}

Todos los errores tienen la misma forma, y con `correlation_id` podemos encontrar la solicitud en nuestros registros si nos escribes:

```json
{
  "error": {
    "code": "invalid_token",
    "message": "The credential is missing, invalid, expired or revoked.",
    "correlation_id": "req_091c4318fbce525c"
  }
}
```

Ese es real: es lo que responde `curl -s "$BASE/foods"` sin una clave.

| Código | Estado | Qué pasó |
|---|---|---|
| `invalid_request` | 400 | Un campo, filtro, orden, límite o cursor no es válido. `details.issues` dice qué campos |
| `invalid_token` | 401 | No hay clave, o tiene una errata, caducó, se reemplazó hace más de 24 horas o se quitó |
| `scope_required` | 403 | La clave no tiene ese permiso. `details.scope` dice qué casilla necesita |
| `not_found` | 404 | No hay nada en esta dirección para esta clave. El registro de otra persona responde lo mismo |
| `method_not_allowed` | 405 | Esta dirección no hace eso, como escribir en tu Familia |
| `conflict` | 409 | Una regla de tu plan, como haber usado ya las 3 horas de recordatorio de Gratis |
| `payload_too_large` | 413 | El cuerpo pasa de 64 KB |
| `rate_limited` | 429 | Más de 120 por minuto con esta clave, o más solicitudes al día de las de tu plan |
| `internal` | 500 | Es cosa nuestra. Inténtalo de nuevo; si se repite, indica el `correlation_id` |

## Páginas de resultados {#pages-of-results}

Una lista devuelve 20 registros, salvo que pidas entre 1 y 50 con `limit`. Cuando hay más, `meta.next_cursor`
trae un cursor; envíalo como `cursor`, con el mismo `sort` y los mismos filtros, para la página siguiente. `null` significa que es la última
página. Un cursor que no corresponde a su consulta, o que caducó, responde `400`: empieza otra vez sin él.

```bash
curl -s "$BASE/favourites?limit=50&sort=created_at" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/favourites?limit=50&sort=created_at&cursor=CURSOR_FROM_META" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Límites de uso {#rate-limits}

Todas las respuestas llevan `RateLimit-Limit`, `RateLimit-Remaining` y `RateLimit-Reset` (segundos hasta que se reinicia la
ventana) del límite que esté más cerca. Un `429` añade `Retry-After`. Cada clave puede hacer 120 solicitudes por minuto; cada
persona puede hacer 5000 al día con Gratis, 50 000 con Plus y 100 000 con Familia, sumando todas sus claves y asistentes, y la cuenta
vuelve a cero a medianoche UTC.

## Favoritos {#favourites}

Los alimentos que guardaste, primero los más recientes. El `id` de un favorito es el id de su alimento. Guarda un alimento con el nombre que
lleva en su dirección de Eat This (`eatthis.aoneahsan.com/food/almonds` → `almonds`); si ya estaba guardado, devuelve el mismo favorito.
En un favorito no hay nada que cambiar, así que no existe la actualización.

| Campo | |
|---|---|
| `id` | el id del alimento |
| `food_slug` | el nombre del alimento en su dirección; el único campo que envías |
| `food_name` | el nombre del alimento |
| `created_at` | cuándo lo guardaste |

```bash
# list: favourites:read
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"

# one: favourites:read
curl -s "$BASE/favourites/FOOD_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# save: favourites:write, answers 201
curl -s -X POST "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"food_slug":"almonds"}'

# remove: favourites:delete, answers 204
curl -s -X DELETE "$BASE/favourites/FOOD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Horas de recordatorio {#reminder-times}

Cuándo te recuerda Eat This que comas. Envías la hora de tu propio reloj, `HH:MM` en 24 horas; las horas vuelven como
`HH:MM:SS`. Eat This calcula en qué parte del día cae, y el recordatorio en sí sigue llegando como
notificación a tu teléfono.

| Campo | |
|---|---|
| `id` | la hora de recordatorio |
| `at_local` | la hora del día, como `13:30` |
| `slot` | se calcula a partir de la hora: `early-morning` 04:00–06:59, `breakfast` 07:00–09:59, `mid-morning` 10:00–11:59, `lunch` 12:00–14:59, `afternoon` 15:00–17:59, `evening` 18:00–20:59, `late-night` el resto |
| `is_on` | `false` conserva la hora, pero no envía el recordatorio; las horas nuevas están activadas salvo que envíes `false` |
| `created_at`, `updated_at` | cuándo se añadió y cuándo se cambió por última vez |

Gratis guarda 3 horas de recordatorio; Plus y Familia, 8. Una hora nueva por encima de eso responde `409`.

```bash
# list, earliest first: reminders:read
curl -s "$BASE/reminders" -H "Authorization: Bearer $EATTHIS_KEY"

# one: reminders:read
curl -s "$BASE/reminders/REMINDER_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# add: reminders:write, answers 201
curl -s -X POST "$BASE/reminders" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"at_local":"13:30"}'

# move, or turn off: reminders:write
curl -s -X PATCH "$BASE/reminders/REMINDER_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"at_local":"14:00","is_on":false}'

# remove: reminders:delete, answers 204
curl -s -X DELETE "$BASE/reminders/REMINDER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Ajustes de comida {#food-settings}

Un solo registro: los ajustes que siguen todas las listas de Eat This. Cambia cualquiera con `PATCH`.

| Campo | Valores |
|---|---|
| `diet` | `everything`, `pescatarian`, `eggetarian`, `vegetarian`, `vegan` |
| `exclude_allergens` | los alimentos que dejas fuera, cualquiera de `dairy`, `eggs`, `fish`, `gluten`, `peanuts`, `sesame`, `shellfish`, `soy`, `tree-nuts` |
| `region_code` | dónde compras la comida, como `PK` |
| `units` | `metric` o `us` |
| `quiet_from`, `quiet_to` | horas de silencio, `HH:MM` |
| `id`, `updated_at` | solo lectura |

```bash
# read: preferences:read (a list of one)
curl -s "$BASE/preferences" -H "Authorization: Bearer $EATTHIS_KEY"

# one, by its id from the list: preferences:read
curl -s "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# change: preferences:write
curl -s -X PATCH "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"diet":"vegetarian","exclude_allergens":["peanuts","sesame"]}'
```

## Plan y uso {#plan-and-usage}

Los tres necesitan `account:read` y son de solo lectura.

- **`account`**, un registro: `plan`, `plan_name`, `plan_source` (`polar`, `admin` o `referral`), `plan_ends_at`,
  `renews`, `limits` (lo que permite tu plan), `ai_questions_today`, `ai_questions_per_day` y tus invitaciones:
  `invites_confirmed`, `invites_pending`, `invites_needed`.
- **`plans`**, todos los planes que has tenido, primero los más recientes: `plan`, `source`, `starts_at`, `ends_at`, `renews`, `created_at`.
- **`ai_usage`**, las preguntas de cada día, primero las más recientes: `day`, `questions`. Filtra con `day.gte` y `day.lt`.

```bash
curl -s "$BASE/account" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/account/ACCOUNT_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans/PLAN_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage?day.gte=2026-11-01&day.lt=2026-12-01" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage/USAGE_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Familia {#family}

De solo lectura, con `household:read`, porque en ella hay otras personas: ninguna clave ni asistente puede invitar, unirse o salir. Una
escritura responde `405`.

- **`household`**: `seats`, `members`, `my_role` (`owner` o `member`), `created_at`.
- **`household_members`**: todas las personas que están en ella, por el nombre que muestra cada una: `household_id`, `display_name`, `role`,
  `joined_at`. Nunca un correo.

```bash
curl -s "$BASE/household" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household/HOUSEHOLD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members/MEMBER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Días de recordatorio {#reminder-days}

Tus horas de recordatorio activadas, como un evento al día desde hace una semana hasta dentro de ocho semanas, a la hora de tu región:
`reminder_id`, `title` (como “Breakfast · Eat This”), `starts_at`, `ends_at` (15 minutos después), `updated_at`.
Necesita `reminders:read`. La [dirección de calendario](./calendar-feed.md) sirve los mismos eventos.

```bash
curl -s "$BASE/reminder_days?limit=50" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/reminder_days/REMINDER_DAY_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## El catálogo de alimentos {#the-food-catalogue}

Los alimentos, los nutrientes y los malestares son públicos, y todas las claves y todos los asistentes pueden leerlos sin marcar nada. Solo los
alimentos publicados, tal como los muestra el sitio.

- **`foods`**: `slug`, `name`, `food_group`, `diet` (`plant`, `dairy`, `egg`, `fish`, `shellfish`, `meat`),
  `allergens`, `prep` (`ready`, `cook`, `soak`, `grind`), `serving_grams`, `serving_label`. Filtra con `slug.eq`.
- **`nutrients`**: los diez nutrientes que mide Eat This, cada uno con su `id` (como `magnesium`), `name`, `unit` y
  `daily_value`.
- **`food_nutrients`**: cuánto tiene un alimento de un nutriente por 100 g (`per_100g`), con el registro público de donde sale
  (`source_ref`, `source_checked_on`). Vacío significa sin medir. Filtra con `food_id.eq` y `nutrient_key.eq`.
- **`feelings`**: `slug`, `name`, `nutrients_of_interest` y `red_flags`: señales que piden un médico o atención de
  emergencia, no comida, primero las más graves.
- **`feeling_foods`**: los alimentos que se sugieren para un malestar, con `evidence` (`strong`, `some` o `traditional`), `basis`
  y `citation_refs`. Filtra con `feeling_id.eq`.

```bash
curl -s "$BASE/foods?slug.eq=almonds" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/foods/FOOD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/nutrients" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/nutrients/magnesium" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/food_nutrients?food_id.eq=FOOD_ID&nutrient_key.eq=magnesium" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/food_nutrients/FOOD_ID:magnesium" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/feelings" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/feelings/FEELING_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/feeling_foods?feeling_id.eq=FEELING_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/feeling_foods/FEELING_FOOD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

```json
{
  "data": [
    {
      "id": "…",
      "slug": "almonds",
      "name": "Almonds",
      "food_group": "nuts",
      "diet": "plant",
      "allergens": ["tree-nuts"],
      "prep": "ready",
      "serving_grams": 28.35,
      "serving_label": "1 oz (23 almonds)"
    }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

Lo que dice el catálogo sobre un malestar es una sugerencia, no un diagnóstico. Muestra sus `red_flags` antes que sus alimentos, como hace
Eat This.
