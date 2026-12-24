---
title: "Eat This API"
description: "Eat This 的 REST API：基础地址、Authorization 请求头、data 结构、错误、游标分页和频率上限，并用 curl 演示收藏和食物。"
---

# Eat This API

API 在一个基础地址上提供服务，在 `Authorization` 请求头里接收[访问密钥](./access-keys.md)，并以 JSON 回应。完整的机器描述是 [OpenAPI 文档](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json)；这个页面讲的是同样的内容，写给人看。

```bash
BASE=https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1
EATTHIS_KEY=et_pat_your_key_here
```

下面每个例子都用到这两个变量。OpenAPI 文档不需要密钥：

```bash
curl -s "$BASE/openapi.json"
```

## 发送请求 {#signing-requests}

把密钥作为 bearer 令牌发送：

```bash
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"
```

你通过 Eat This 自己的登录页面连接的应用，用同样的方式发送它的 OAuth 令牌。API 供服务器和脚本使用：它不回应其他网站的网页。

## 返回什么 {#what-comes-back}

单条记录放在 `data` 里。列表还会加上 `meta`：

```json
{
  "data": [
    { "id": "…", "food_slug": "almonds", "food_name": "Almonds", "created_at": "2026-11-21T08:02:11.401Z" }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

用访问密钥移除内容时，返回 `204`，没有正文。你发送的正文是 JSON 对象，带 `Content-Type: application/json`，最大 64 KB。

## 错误 {#errors}

每个错误的结构都一样。如果你写信给我们，`correlation_id` 能让我们在日志里找到那次请求：

```json
{
  "error": {
    "code": "invalid_token",
    "message": "The credential is missing, invalid, expired or revoked.",
    "correlation_id": "req_091c4318fbce525c"
  }
}
```

这是真实的：不带密钥运行 `curl -s "$BASE/foods"`，得到的就是它。

| 代码 | 状态 | 发生了什么 |
|---|---|---|
| `invalid_request` | 400 | 某个字段、筛选、排序、数量或游标无效。`details.issues` 会列出字段 |
| `invalid_token` | 401 | 没有密钥，或者密钥打错、到期、更换后超过 24 小时，或已被移除 |
| `scope_required` | 403 | 密钥没有这项权限。`details.scope` 会写明需要勾选哪一项 |
| `not_found` | 404 | 对这个密钥来说，这个地址什么都没有。别人的记录也是同样的回应 |
| `method_not_allowed` | 405 | 这个地址不支持这样做，比如写入你的家庭版 |
| `conflict` | 409 | 方案的某条规则，比如 "That's all 3 reminder times on Free."（免费版的 3 个提醒时间已用完） |
| `payload_too_large` | 413 | 正文超过 64 KB |
| `rate_limited` | 429 | 这个密钥每分钟超过 120 次，或超过方案每天的请求数 |
| `internal` | 500 | 是我们这边的问题。请重试；如果一直出现，请附上 `correlation_id` |

## 分页 {#pages-of-results}

列表默认返回 20 条记录，也可以用 `limit` 要求 1 到 50 条。还有更多时，`meta.next_cursor` 里有一个游标；把它作为 `cursor` 发回来，并保持同样的 `sort` 和筛选，就能得到下一页。`null` 表示最后一页。游标和查询不匹配，或已经过期，会返回 `400`：去掉它，重新开始。

```bash
curl -s "$BASE/favourites?limit=50&sort=created_at" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/favourites?limit=50&sort=created_at&cursor=CURSOR_FROM_META" -H "Authorization: Bearer $EATTHIS_KEY"
```

## 频率上限 {#rate-limits}

每个回应都带有 `RateLimit-Limit`、`RateLimit-Remaining` 和 `RateLimit-Reset`（距离窗口重置的秒数），对应最接近用完的那个上限。`429` 还会加上 `Retry-After`。每个密钥每分钟可以发 120 次请求；每个人每天的上限是免费版 5,000 次、Plus 50,000 次、家庭版 100,000 次，所有密钥和助手合计，在 UTC 午夜重置。

## 收藏 {#favourites}

你收藏的食物，最新的在前。收藏的 `id` 就是那种食物的 id。用食物在 Eat This 地址里的名称来收藏（`eatthis.aoneahsan.com/food/almonds` → `almonds`）；收藏一种已收藏的食物，会返回同一条收藏。收藏没有可更改的内容，所以没有更新操作。

| 字段 | |
|---|---|
| `id` | 食物的 id |
| `food_slug` | 食物在地址里的名称；你只需要发送这个字段 |
| `food_name` | 食物的名称 |
| `created_at` | 你收藏它的时间 |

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

## 提醒时间 {#reminder-times}

Eat This 提醒你吃东西的时间。你按自己时钟上的时间发送，用 24 小时制 `HH:MM`；返回的时间是 `HH:MM:SS`。Eat This 会算出它属于哪个时段，提醒本身仍然以通知的形式出现在你的手机上。

| 字段 | |
|---|---|
| `id` | 提醒时间的 id |
| `at_local` | 一天中的时间，比如 `13:30` |
| `slot` | 由时间算出：`early-morning` 04:00–06:59，`breakfast` 07:00–09:59，`mid-morning` 10:00–11:59，`lunch` 12:00–14:59，`afternoon` 15:00–17:59，`evening` 18:00–20:59，其余是 `late-night` |
| `is_on` | `false` 保留时间但不发提醒；新时间默认开启，除非你发送 `false` |
| `created_at`、`updated_at` | 添加的时间和最近更改的时间 |

免费版可以有 3 个提醒时间，Plus 和家庭版 8 个。超出时再添加，会返回 `409`。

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

## 饮食设置 {#food-settings}

只有一条记录：Eat This 每份清单都遵循的设置。用 `PATCH` 更改其中任何一项。

| 字段 | 取值 |
|---|---|
| `diet` | `everything`、`pescatarian`、`eggetarian`、`vegetarian`、`vegan` |
| `exclude_allergens` | 你不吃的食物，可以是 `dairy`、`eggs`、`fish`、`gluten`、`peanuts`、`sesame`、`shellfish`、`soy`、`tree-nuts` 中的任意几个 |
| `region_code` | 你在哪里买食物，比如 `PK` |
| `units` | `metric` 或 `us` |
| `quiet_from`、`quiet_to` | 安静时段，`HH:MM` |
| `id`、`updated_at` | 只能读取 |

```bash
# read: preferences:read (a list of one)
curl -s "$BASE/preferences" -H "Authorization: Bearer $EATTHIS_KEY"

# one, by its id from the list: preferences:read
curl -s "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# change: preferences:write
curl -s -X PATCH "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"diet":"vegetarian","exclude_allergens":["peanuts","sesame"]}'
```

## 方案和使用情况 {#plan-and-usage}

三者都需要 `account:read`，而且只能读取。

- **`account`**，一条记录：`plan`、`plan_name`、`plan_source`（`polar`、`admin` 或 `referral`）、`plan_ends_at`、`renews`、`limits`（方案允许的数量）、`ai_questions_today`、`ai_questions_per_day`，以及你的邀请：`invites_confirmed`、`invites_pending`、`invites_needed`。
- **`plans`**，你用过的每个方案，最新的在前：`plan`、`source`、`starts_at`、`ends_at`、`renews`、`created_at`。
- **`ai_usage`**，每天问的问题数，最新的在前：`day`、`questions`。用 `day.gte` 和 `day.lt` 筛选。

```bash
curl -s "$BASE/account" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/account/ACCOUNT_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans/PLAN_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage?day.gte=2026-11-01&day.lt=2026-12-01" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage/USAGE_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## 家庭版 {#family}

用 `household:read` 只能读取，因为里面还有其他人：没有哪个密钥或助手能邀请、加入或退出。写入会返回 `405`。

- **`household`**：`seats`、`members`、`my_role`（`owner` 或 `member`）、`created_at`。
- **`household_members`**：其中的每个人，用各自显示的名称：`household_id`、`display_name`、`role`、`joined_at`。从不包含邮箱。

```bash
curl -s "$BASE/household" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household/HOUSEHOLD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members/MEMBER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## 提醒日程 {#reminder-days}

你已开启的提醒时间，每天一个日程，从一周前到未来八周，按你所在地区的时间：`reminder_id`、`title`（比如“早餐 · Eat This”）、`starts_at`、`ends_at`（15 分钟之后）、`updated_at`。需要 `reminders:read`。[日历订阅](./calendar-feed.md)提供的是同样的日程。

```bash
curl -s "$BASE/reminder_days?limit=50" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/reminder_days/REMINDER_DAY_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## 食物目录 {#the-food-catalogue}

食物、营养素和感觉是公开的，每个密钥和助手不用勾选就能读取。只包含已发布的食物，和网站上显示的一样。

- **`foods`**：`slug`、`name`、`food_group`、`diet`（`plant`、`dairy`、`egg`、`fish`、`shellfish`、`meat`）、`allergens`、`prep`（`ready`、`cook`、`soak`、`grind`）、`serving_grams`、`serving_label`。用 `slug.eq` 筛选。
- **`nutrients`**：Eat This 衡量的十种营养素，每种都有 `id`（比如 `magnesium`）、`name`、`unit` 和 `daily_value`。
- **`food_nutrients`**：一种食物每 100 g 含多少某种营养素（`per_100g`），以及它出自的公开记录（`source_ref`、`source_checked_on`）。空值表示未测。用 `food_id.eq` 和 `nutrient_key.eq` 筛选。
- **`feelings`**：`slug`、`name`、`nutrients_of_interest`，以及 `red_flags`：需要看医生或急救，而不是靠食物解决的症状，最严重的在前。
- **`feeling_foods`**：针对某种感觉推荐的食物，带有 `evidence`（`strong`、`some` 或 `traditional`）、`basis` 和 `citation_refs`。用 `feeling_id.eq` 筛选。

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

目录里关于感觉的内容是建议，不是诊断。请像 Eat This 一样，先显示 `red_flags`，再显示食物。
