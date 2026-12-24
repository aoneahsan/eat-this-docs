---
title: "A API do Eat This"
description: "\"A API REST do Eat This: URL base, cabeçalho Authorization, envelope data, erros, páginas com cursor e limites, com exemplos em curl para favoritos e alimentos.\""
---

# A API do Eat This

A API responde em uma só URL base, recebe uma [chave de acesso](./access-keys.md) no cabeçalho `Authorization` e responde em JSON. A descrição completa para máquinas é o [documento OpenAPI](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json); esta página é a mesma coisa para pessoas.

```bash
BASE=https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1
EATTHIS_KEY=et_pat_your_key_here
```

Todos os exemplos abaixo usam essas duas variáveis. O documento OpenAPI não precisa de chave:

```bash
curl -s "$BASE/openapi.json"
```

## Autorizar as solicitações {#signing-requests}

Envie a chave como bearer token:

```bash
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"
```

Um aplicativo que você conectou pela página de login do próprio Eat This envia o token OAuth dele do mesmo jeito. A API é para servidores e scripts: ela não responde a páginas de outros sites.

## O que volta {#what-comes-back}

Um registro vem dentro de `data`. Uma lista acrescenta `meta`:

```json
{
  "data": [
    { "id": "…", "food_slug": "almonds", "food_name": "Almonds", "created_at": "2026-11-21T08:02:11.401Z" }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

Uma remoção com chave de acesso responde `204`, sem corpo. Os corpos que você envia são objetos JSON com `Content-Type: application/json`, de até 64 KB.

## Erros {#errors}

Todo erro tem a mesma forma, e o `correlation_id` nos ajuda a achar a solicitação nos nossos registros se você nos escrever:

```json
{
  "error": {
    "code": "invalid_token",
    "message": "The credential is missing, invalid, expired or revoked.",
    "correlation_id": "req_091c4318fbce525c"
  }
}
```

Esse é real: é o que `curl -s "$BASE/foods"` responde sem chave.

| Código | Status | O que aconteceu |
|---|---|---|
| `invalid_request` | 400 | Um campo, filtro, ordem, limite ou cursor não é válido. `details.issues` diz quais campos |
| `invalid_token` | 401 | Não há chave, ou ela tem erro de digitação, expirou, foi substituída há mais de 24 horas ou foi removida |
| `scope_required` | 403 | A chave não recebeu essa permissão. `details.scope` diz qual marca falta |
| `not_found` | 404 | Não há nada neste endereço para esta chave. O registro de outra pessoa responde igual |
| `method_not_allowed` | 405 | Este endereço não faz isso, como escrever no seu Família |
| `conflict` | 409 | Uma regra do seu plano, como o aviso de que os 3 horários de lembrete do Grátis já estão em uso |
| `payload_too_large` | 413 | O corpo passa de 64 KB |
| `rate_limited` | 429 | Mais de 120 por minuto com esta chave, ou o limite de solicitações por dia do seu plano |
| `internal` | 500 | O problema é do nosso lado. Tente de novo; se continuar, informe o `correlation_id` |

## Páginas de resultados {#pages-of-results}

Uma lista traz 20 registros, a menos que você peça de 1 a 50 com `limit`. Quando há mais, `meta.next_cursor` traz um cursor; envie-o de volta como `cursor`, com o mesmo `sort` e os mesmos filtros, para a próxima página. `null` significa a última página. Um cursor que não combina com a consulta, ou que expirou, responde `400`: recomece sem ele.

```bash
curl -s "$BASE/favourites?limit=50&sort=created_at" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/favourites?limit=50&sort=created_at&cursor=CURSOR_FROM_META" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Limites de solicitações {#rate-limits}

Toda resposta traz `RateLimit-Limit`, `RateLimit-Remaining` e `RateLimit-Reset` (segundos até a janela recomeçar) do limite que estiver mais perto. Um `429` acrescenta `Retry-After`. Cada chave pode fazer 120 solicitações por minuto; cada pessoa pode fazer 5.000 por dia no Grátis, 50.000 no Plus e 100.000 no Família, somando todas as chaves e assistentes, e a conta recomeça à meia-noite UTC.

## Favoritos {#favourites}

Os alimentos que você salvou, do mais novo ao mais antigo. O `id` de um favorito é o id do alimento. Salve um alimento pelo nome que aparece no endereço dele no Eat This (`eatthis.aoneahsan.com/food/almonds` → `almonds`); salvar um que já está salvo devolve o mesmo favorito. Não há nada para mudar em um favorito, então não há atualização.

| Campo | |
|---|---|
| `id` | o id do alimento |
| `food_slug` | o nome do alimento no endereço; o único campo que você envia |
| `food_name` | o nome do alimento |
| `created_at` | quando você salvou |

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

## Horários de lembrete {#reminder-times}

Quando o Eat This lembra você de comer. Você envia o horário do seu próprio relógio, `HH:MM` em 24 horas; os horários voltam como `HH:MM:SS`. O Eat This calcula em que momento do dia ele cai, e o lembrete em si continua chegando como notificação no seu celular.

| Campo | |
|---|---|
| `id` | o horário de lembrete |
| `at_local` | a hora do dia, como `13:30` |
| `slot` | calculado pela hora: `early-morning` 04:00–06:59, `breakfast` 07:00–09:59, `mid-morning` 10:00–11:59, `lunch` 12:00–14:59, `afternoon` 15:00–17:59, `evening` 18:00–20:59, `late-night` o restante |
| `is_on` | `false` guarda o horário mas não envia lembrete; horários novos ficam ativos, a menos que você envie `false` |
| `created_at`, `updated_at` | quando foi adicionado e mudado pela última vez |

O Grátis tem 3 horários de lembrete; o Plus e o Família, 8. Um horário novo além disso responde `409`.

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

## Preferências de comida {#food-settings}

Um registro: as preferências que todas as listas do Eat This seguem. Mude qualquer uma com `PATCH`.

| Campo | Valores |
|---|---|
| `diet` | `everything`, `pescatarian`, `eggetarian`, `vegetarian`, `vegan` |
| `exclude_allergens` | alimentos que você deixa de fora, qualquer um de `dairy`, `eggs`, `fish`, `gluten`, `peanuts`, `sesame`, `shellfish`, `soy`, `tree-nuts` |
| `region_code` | onde você compra comida, como `PK` |
| `units` | `metric` ou `us` |
| `quiet_from`, `quiet_to` | horário de silêncio, `HH:MM` |
| `id`, `updated_at` | só leitura |

```bash
# read: preferences:read (a list of one)
curl -s "$BASE/preferences" -H "Authorization: Bearer $EATTHIS_KEY"

# one, by its id from the list: preferences:read
curl -s "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# change: preferences:write
curl -s -X PATCH "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"diet":"vegetarian","exclude_allergens":["peanuts","sesame"]}'
```

## Plano e uso {#plan-and-usage}

Os três precisam de `account:read` e são só para leitura.

- **`account`**, um registro: `plan`, `plan_name`, `plan_source` (`polar`, `admin` ou `referral`), `plan_ends_at`, `renews`, `limits` (o que o seu plano permite), `ai_questions_today`, `ai_questions_per_day`, e seus convites: `invites_confirmed`, `invites_pending`, `invites_needed`.
- **`plans`**, todos os planos que você já teve, do mais novo ao mais antigo: `plan`, `source`, `starts_at`, `ends_at`, `renews`, `created_at`.
- **`ai_usage`**, perguntas feitas em cada dia, do mais novo ao mais antigo: `day`, `questions`. Filtre com `day.gte` e `day.lt`.

```bash
curl -s "$BASE/account" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/account/ACCOUNT_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans/PLAN_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage?day.gte=2026-11-01&day.lt=2026-12-01" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage/USAGE_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Família {#family}

Só leitura, com `household:read`, porque há outras pessoas nele: nenhuma chave e nenhum assistente pode convidar, entrar ou sair. Uma escrita responde `405`.

- **`household`**: `seats`, `members`, `my_role` (`owner` ou `member`), `created_at`.
- **`household_members`**: todas as pessoas dele, pelo nome que cada uma mostra: `household_id`, `display_name`, `role`, `joined_at`. Nunca um e-mail.

```bash
curl -s "$BASE/household" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household/HOUSEHOLD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members/MEMBER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Dias de lembrete {#reminder-days}

Seus horários de lembrete ativos, como um evento por dia de uma semana atrás até oito semanas à frente, no horário da sua região: `reminder_id`, `title` (como “Café da manhã · Eat This”), `starts_at`, `ends_at` (15 minutos depois), `updated_at`. Precisa de `reminders:read`. A [agenda de lembretes](./calendar-feed.md) mostra os mesmos eventos.

```bash
curl -s "$BASE/reminder_days?limit=50" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/reminder_days/REMINDER_DAY_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## O catálogo de alimentos {#the-food-catalogue}

Alimentos, nutrientes e sensações são públicos, e toda chave e todo assistente podem lê-los sem nenhuma marca. Só alimentos publicados, como o site mostra.

- **`foods`**: `slug`, `name`, `food_group`, `diet` (`plant`, `dairy`, `egg`, `fish`, `shellfish`, `meat`), `allergens`, `prep` (`ready`, `cook`, `soak`, `grind`), `serving_grams`, `serving_label`. Filtre com `slug.eq`.
- **`nutrients`**: os dez nutrientes que o Eat This mede, cada um com `id` (como `magnesium`), `name`, `unit` e `daily_value`.
- **`food_nutrients`**: quanto de um nutriente um alimento tem por 100 g (`per_100g`), com o registro público de onde vem (`source_ref`, `source_checked_on`). Vazio significa não medido. Filtre com `food_id.eq` e `nutrient_key.eq`.
- **`feelings`**: `slug`, `name`, `nutrients_of_interest` e `red_flags`: sinais que pedem um médico ou atendimento de emergência, não comida, do mais grave ao menos grave.
- **`feeling_foods`**: os alimentos sugeridos para uma sensação, com `evidence` (`strong`, `some` ou `traditional`), `basis` e `citation_refs`. Filtre com `feeling_id.eq`.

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

O que o catálogo diz sobre uma sensação é uma sugestão, não um diagnóstico. Mostre os `red_flags` antes dos alimentos, como o Eat This faz.
