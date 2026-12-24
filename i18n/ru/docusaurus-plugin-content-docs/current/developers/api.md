---
title: "API Eat This"
description: "\"REST API Eat This: базовый адрес, заголовок Authorization, формат ответов, ошибки, страницы с курсором и лимиты, с примерами curl для избранного и продуктов.\""
---

# API Eat This

API отвечает по одному базовому адресу, принимает [ключ доступа](./access-keys.md) в заголовке `Authorization` и отвечает в JSON. Полное описание для программ — [документ OpenAPI](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json); эта страница — то же самое для людей.

```bash
BASE=https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1
EATTHIS_KEY=et_pat_your_key_here
```

Все примеры ниже используют эти две переменные. Для документа OpenAPI ключ не нужен:

```bash
curl -s "$BASE/openapi.json"
```

## Как подписывать запросы {#signing-requests}

Отправляйте ключ как bearer-токен:

```bash
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"
```

Приложение, которое вы подключили через страницу входа самого Eat This, отправляет свой токен OAuth так же. API сделан для серверов и скриптов: страницам других сайтов он не отвечает.

## Что приходит в ответ {#what-comes-back}

Одна запись лежит в `data`. У списка есть ещё `meta`:

```json
{
  "data": [
    { "id": "…", "food_slug": "almonds", "food_name": "Almonds", "created_at": "2026-11-21T08:02:11.401Z" }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

Удаление с ключом доступа отвечает `204` без тела. Тела, которые отправляете вы, — это объекты JSON с `Content-Type: application/json`, не больше 64 КБ.

## Ошибки {#errors}

У всех ошибок одна форма, а по `correlation_id` мы найдём запрос в своих журналах, если вы нам напишете:

```json
{
  "error": {
    "code": "invalid_token",
    "message": "The credential is missing, invalid, expired or revoked.",
    "correlation_id": "req_091c4318fbce525c"
  }
}
```

Это настоящий ответ: именно его даёт `curl -s "$BASE/foods"` без ключа.

| Код | Статус | Что случилось |
|---|---|---|
| `invalid_request` | 400 | Неверное поле, фильтр, порядок, лимит или курсор. Поля названы в `details.issues` |
| `invalid_token` | 401 | Ключа нет, в нём опечатка, он истёк, заменён больше 24 часов назад или убран |
| `scope_required` | 403 | У ключа нет такого разрешения. Какой отметки не хватает, сказано в `details.scope` |
| `not_found` | 404 | По этому адресу для этого ключа ничего нет. На чужую запись ответ такой же |
| `method_not_allowed` | 405 | Этот адрес такого не делает, например не пишет в вашу «Семью» |
| `conflict` | 409 | Правило вашего плана, например все 3 времени напоминаний бесплатного плана уже заняты |
| `payload_too_large` | 413 | Тело больше 64 КБ |
| `rate_limited` | 429 | Больше 120 запросов в минуту с этим ключом или исчерпан дневной лимит плана |
| `internal` | 500 | Ошибка у нас. Попробуйте снова; если повторяется, сообщите `correlation_id` |

## Страницы результатов {#pages-of-results}

Список отдаёт 20 записей, если вы не попросите от 1 до 50 через `limit`. Когда есть ещё, в `meta.next_cursor` лежит курсор; отправьте его обратно как `cursor`, с тем же `sort` и теми же фильтрами, чтобы получить следующую страницу. `null` означает последнюю страницу. На курсор, который не подходит к запросу или истёк, ответ — `400`: начните заново без него.

```bash
curl -s "$BASE/favourites?limit=50&sort=created_at" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/favourites?limit=50&sort=created_at&cursor=CURSOR_FROM_META" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Лимиты запросов {#rate-limits}

В каждом ответе есть `RateLimit-Limit`, `RateLimit-Remaining` и `RateLimit-Reset` (секунды до обнуления) для того лимита, который ближе. К `429` добавляется `Retry-After`. Каждый ключ может делать 120 запросов в минуту; каждый человек — 5000 в день в бесплатном плане, 50 000 в Plus и 100 000 в «Семье», по всем ключам и ассистентам вместе, счёт обнуляется в полночь по UTC.

## Избранное {#favourites}

Продукты, которые вы сохранили, сначала новые. `id` записи избранного — это id её продукта. Сохраняйте продукт по имени из его адреса в Eat This (`eatthis.aoneahsan.com/food/almonds` → `almonds`); если он уже сохранён, вернётся та же запись. Менять в избранном нечего, поэтому обновления нет.

| Поле | |
|---|---|
| `id` | id продукта |
| `food_slug` | имя продукта в его адресе; единственное поле, которое отправляете вы |
| `food_name` | название продукта |
| `created_at` | когда вы его сохранили |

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

## Времена напоминаний {#reminder-times}

Когда Eat This напоминает вам поесть. Вы отправляете время по своим часам, `HH:MM` в 24-часовом формате; обратно время приходит как `HH:MM:SS`. К какой части дня оно относится, решает Eat This, а само напоминание по-прежнему приходит уведомлением на телефон.

| Поле | |
|---|---|
| `id` | время напоминания |
| `at_local` | время суток, например `13:30` |
| `slot` | определяется по времени: `early-morning` 04:00–06:59, `breakfast` 07:00–09:59, `mid-morning` 10:00–11:59, `lunch` 12:00–14:59, `afternoon` 15:00–17:59, `evening` 18:00–20:59, `late-night` остальное |
| `is_on` | `false` сохраняет время, но не присылает напоминание; новые времена включены, если вы не отправите `false` |
| `created_at`, `updated_at` | когда время добавлено и когда изменено последний раз |

В бесплатном плане 3 времени напоминаний, в Plus и «Семье» — 8. На новое время сверх этого ответ — `409`.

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

## Настройки еды {#food-settings}

Одна запись: настройки, которым следует каждый список в Eat This. Любую можно изменить через `PATCH`.

| Поле | Значения |
|---|---|
| `diet` | `everything`, `pescatarian`, `eggetarian`, `vegetarian`, `vegan` |
| `exclude_allergens` | что вы исключаете, любые из: `dairy`, `eggs`, `fish`, `gluten`, `peanuts`, `sesame`, `shellfish`, `soy`, `tree-nuts` |
| `region_code` | где вы покупаете еду, например `PK` |
| `units` | `metric` или `us` |
| `quiet_from`, `quiet_to` | тихие часы, `HH:MM` |
| `id`, `updated_at` | только чтение |

```bash
# read: preferences:read (a list of one)
curl -s "$BASE/preferences" -H "Authorization: Bearer $EATTHIS_KEY"

# one, by its id from the list: preferences:read
curl -s "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# change: preferences:write
curl -s -X PATCH "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"diet":"vegetarian","exclude_allergens":["peanuts","sesame"]}'
```

## План и использование {#plan-and-usage}

Для всех трёх нужно `account:read`, и все только для чтения.

- **`account`**, одна запись: `plan`, `plan_name`, `plan_source` (`polar`, `admin` или `referral`), `plan_ends_at`, `renews`, `limits` (что позволяет ваш план), `ai_questions_today`, `ai_questions_per_day` и ваши приглашения: `invites_confirmed`, `invites_pending`, `invites_needed`.
- **`plans`**, все планы, которые у вас были, сначала новые: `plan`, `source`, `starts_at`, `ends_at`, `renews`, `created_at`.
- **`ai_usage`**, вопросы за каждый день, сначала новые: `day`, `questions`. Фильтры: `day.gte` и `day.lt`.

```bash
curl -s "$BASE/account" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/account/ACCOUNT_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans/PLAN_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage?day.gte=2026-11-01&day.lt=2026-12-01" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage/USAGE_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Семья {#family}

Только чтение, с `household:read`, потому что в ней другие люди: ни один ключ или ассистент не может пригласить, присоединиться или выйти. На запись ответ — `405`.

- **`household`**: `seats`, `members`, `my_role` (`owner` или `member`), `created_at`.
- **`household_members`**: все, кто в ней, по имени, которое показывает каждый: `household_id`, `display_name`, `role`, `joined_at`. Почты там нет никогда.

```bash
curl -s "$BASE/household" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household/HOUSEHOLD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members/MEMBER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Дни напоминаний {#reminder-days}

Ваши включённые времена напоминаний, по одному событию в день, от недели назад до восьми недель вперёд, по времени вашего региона: `reminder_id`, `title` (например, «Завтрак · Eat This»), `starts_at`, `ends_at` (через 15 минут), `updated_at`. Нужно `reminders:read`. Те же события отдаёт [лента календаря](./calendar-feed.md).

```bash
curl -s "$BASE/reminder_days?limit=50" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/reminder_days/REMINDER_DAY_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Каталог продуктов {#the-food-catalogue}

Продукты, нутриенты и самочувствие открыты, и любой ключ или ассистент может читать их без отметки. Только опубликованные продукты, такие, какими их показывает сайт.

- **`foods`**: `slug`, `name`, `food_group`, `diet` (`plant`, `dairy`, `egg`, `fish`, `shellfish`, `meat`), `allergens`, `prep` (`ready`, `cook`, `soak`, `grind`), `serving_grams`, `serving_label`. Фильтр: `slug.eq`.
- **`nutrients`**: десять нутриентов, которые измеряет Eat This, у каждого `id` (например, `magnesium`), `name`, `unit` и `daily_value`.
- **`food_nutrients`**: сколько нутриента в 100 г продукта (`per_100g`) и публичная запись, откуда это взято (`source_ref`, `source_checked_on`). Пусто — значит не измерено. Фильтры: `food_id.eq` и `nutrient_key.eq`.
- **`feelings`**: `slug`, `name`, `nutrients_of_interest` и `red_flags`: признаки, с которыми нужен врач или экстренная помощь, а не еда, сначала самые серьёзные.
- **`feeling_foods`**: продукты, предложенные для самочувствия, с полями `evidence` (`strong`, `some` или `traditional`), `basis` и `citation_refs`. Фильтр: `feeling_id.eq`.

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

То, что каталог говорит о самочувствии, — это рекомендация, а не диагноз. Показывайте `red_flags` раньше продуктов, как это делает Eat This.
