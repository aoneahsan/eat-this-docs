---
title: Eat This API
description: "Eat ThisのREST API。ベースURL、Authorizationヘッダー、dataの形、エラー、カーソルによるページ送り、レート制限を、お気に入りと食品のcurlの例つきで説明します。"
---

# Eat This API

APIのベースURLはひとつです。`Authorization`ヘッダーで[アクセスキー](./access-keys.md)を受け取り、JSONで応答します。機械向けの完全な説明は[OpenAPIドキュメント](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json)にあり、このページは同じ内容を人向けに書いたものです。

```bash
BASE=https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1
EATTHIS_KEY=et_pat_your_key_here
```

下の例は、すべてこの2つを使います。OpenAPIドキュメントにキーは要りません。

```bash
curl -s "$BASE/openapi.json"
```

## リクエストの認証 {#signing-requests}

キーをベアラートークンとして送ります。

```bash
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"
```

Eat This自身のログインページから接続したアプリも、同じ方法でOAuthトークンを送ります。APIはサーバーとスクリプトのためのもので、ほかのサイトのウェブページには応答しません。

## 応答の形 {#what-comes-back}

1件の記録は`data`に入ります。一覧には`meta`が加わります。

```json
{
  "data": [
    { "id": "…", "food_slug": "almonds", "food_name": "Almonds", "created_at": "2026-11-21T08:02:11.401Z" }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

アクセスキーによる削除には、本文なしの`204`を返します。送る本文は`Content-Type: application/json`のJSONオブジェクトで、最大64 KBです。

## エラー {#errors}

エラーは、すべて同じ形です。お問い合わせの際に`correlation_id`があれば、私たちのログからそのリクエストを探せます。

```json
{
  "error": {
    "code": "invalid_token",
    "message": "The credential is missing, invalid, expired or revoked.",
    "correlation_id": "req_091c4318fbce525c"
  }
}
```

これは実物で、キーなしの`curl -s "$BASE/foods"`への応答です。

| コード | ステータス | 起きたこと |
|---|---|---|
| `invalid_request` | 400 | フィールド、絞り込み、並べ替え、件数、カーソルのどれかが正しくありません。`details.issues`に該当するフィールド名が入ります |
| `invalid_token` | 401 | キーがない、打ち間違いがある、期限切れ、交換から24時間を過ぎている、または削除されています |
| `scope_required` | 403 | キーにその権限がありません。`details.scope`に必要なチェック項目が入ります |
| `not_found` | 404 | このキーで見られるものは、このアドレスにありません。ほかの人の記録でも同じ応答です |
| `method_not_allowed` | 405 | このアドレスではできない操作です。ファミリーへの書き込みなど |
| `conflict` | 409 | プランの決まりによるものです。「That's all 3 reminder times on Free.」（無料プランのリマインダーは3つまで）など |
| `payload_too_large` | 413 | 本文が64 KBを超えています |
| `rate_limited` | 429 | このキーで1分間に120回を超えたか、プランの1日のリクエスト数を超えました |
| `internal` | 500 | 私たちの側の問題です。もう一度お試しください。続くようなら`correlation_id`を添えてご連絡ください |

## 結果のページ送り {#pages-of-results}

一覧は、`limit`で1〜50件を指定しないかぎり、20件を返します。続きがあれば、`meta.next_cursor`にカーソルが入ります。同じ`sort`と絞り込みのまま、それを`cursor`として送ると、次のページが返ります。`null`は最後のページという意味です。条件に合わないカーソルや期限切れのカーソルには`400`を返すので、カーソルなしで最初からやり直してください。

```bash
curl -s "$BASE/favourites?limit=50&sort=created_at" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/favourites?limit=50&sort=created_at&cursor=CURSOR_FROM_META" -H "Authorization: Bearer $EATTHIS_KEY"
```

## レート制限 {#rate-limits}

どの応答にも、いちばん上限に近い制限についての`RateLimit-Limit`、`RateLimit-Remaining`、`RateLimit-Reset`（リセットまでの秒数）がつきます。`429`には`Retry-After`も加わります。キーごとに1分間120回まで、1人あたり1日に無料は5,000回、Plusは50,000回、ファミリーは100,000回までです。1日の回数は、すべてのキーとアシスタントの合計で、UTCの午前0時にリセットされます。

## お気に入り {#favourites}

保存した食品を、新しい順に返します。お気に入りの`id`は、その食品のIDです。食品は、Eat Thisのアドレスにある名前で保存します（`eatthis.aoneahsan.com/food/almonds` → `almonds`）。すでに保存した食品をもう一度保存すると、同じお気に入りが返ります。お気に入りに変更できる項目はないため、更新の操作はありません。

| フィールド | |
|---|---|
| `id` | 食品のID |
| `food_slug` | アドレスにある食品の名前。送るフィールドはこれだけです |
| `food_name` | 食品の名前 |
| `created_at` | 保存した日時 |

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

## リマインダーの時刻 {#reminder-times}

Eat Thisが食事をお知らせする時刻です。自分の時計の時刻を24時間表記の`HH:MM`で送ると、`HH:MM:SS`で返ります。どの時間帯に入るかはEat Thisが判断し、リマインダーそのものは、これまでどおり端末の通知として届きます。

| フィールド | |
|---|---|
| `id` | リマインダーの時刻のID |
| `at_local` | 時刻。`13:30`など |
| `slot` | 時刻から判断した時間帯：`early-morning` 04:00〜06:59、`breakfast` 07:00〜09:59、`mid-morning` 10:00〜11:59、`lunch` 12:00〜14:59、`afternoon` 15:00〜17:59、`evening` 18:00〜20:59、`late-night`はそれ以外 |
| `is_on` | `false`なら時刻は残りますが、リマインダーは届きません。新しい時刻は、`false`を送らないかぎりオンです |
| `created_at`、`updated_at` | 追加した日時と、最後に変更した日時 |

リマインダーの時刻は、無料で3つ、Plusとファミリーで8つまでです。それを超えて追加すると、`409`を返します。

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

## 食事の設定 {#food-settings}

記録は1件で、Eat Thisのすべてのリストが従う設定です。どの項目も`PATCH`で変更できます。

| フィールド | 値 |
|---|---|
| `diet` | `everything`、`pescatarian`、`eggetarian`、`vegetarian`、`vegan` |
| `exclude_allergens` | 除く食品。`dairy`、`eggs`、`fish`、`gluten`、`peanuts`、`sesame`、`shellfish`、`soy`、`tree-nuts`からいくつでも |
| `region_code` | 食品を買う地域。`PK`など |
| `units` | `metric`または`us` |
| `quiet_from`、`quiet_to` | 通知しない時間帯。`HH:MM` |
| `id`、`updated_at` | 読み取りのみ |

```bash
# read: preferences:read (a list of one)
curl -s "$BASE/preferences" -H "Authorization: Bearer $EATTHIS_KEY"

# one, by its id from the list: preferences:read
curl -s "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# change: preferences:write
curl -s -X PATCH "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"diet":"vegetarian","exclude_allergens":["peanuts","sesame"]}'
```

## プランと利用状況 {#plan-and-usage}

3つとも`account:read`が必要で、読み取りのみです。

- **`account`**、1件：`plan`、`plan_name`、`plan_source`（`polar`、`admin`、`referral`のどれか）、`plan_ends_at`、`renews`、`limits`（プランで使える範囲）、`ai_questions_today`、`ai_questions_per_day`、そして招待の状況：`invites_confirmed`、`invites_pending`、`invites_needed`。
- **`plans`**、これまでのすべてのプランを新しい順に：`plan`、`source`、`starts_at`、`ends_at`、`renews`、`created_at`。
- **`ai_usage`**、日ごとの質問回数を新しい順に：`day`、`questions`。`day.gte`と`day.lt`で絞り込めます。

```bash
curl -s "$BASE/account" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/account/ACCOUNT_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans/PLAN_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage?day.gte=2026-11-01&day.lt=2026-12-01" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage/USAGE_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## ファミリー {#family}

`household:read`での読み取りのみです。ほかの人も入っているため、キーやアシスタントから招待、参加、脱退はできません。書き込みには`405`を返します。

- **`household`**：`seats`、`members`、`my_role`（`owner`か`member`）、`created_at`。
- **`household_members`**：メンバー全員を、それぞれの表示名で：`household_id`、`display_name`、`role`、`joined_at`。メールアドレスは決して含まれません。

```bash
curl -s "$BASE/household" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household/HOUSEHOLD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members/MEMBER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## リマインダーの予定 {#reminder-days}

オンになっているリマインダーの時刻を、1日1件の予定として、1週間前から8週間先まで、地域の時刻で返します。`reminder_id`、`title`（「Breakfast · Eat This」など）、`starts_at`、`ends_at`（15分後）、`updated_at`。`reminders:read`が必要です。[カレンダーフィード](./calendar-feed.md)も同じ予定を配信します。

```bash
curl -s "$BASE/reminder_days?limit=50" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/reminder_days/REMINDER_DAY_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## 食品カタログ {#the-food-catalogue}

食品、栄養素、不調は公開情報で、どのキーもアシスタントも、チェックなしで読み取れます。サイトと同じように、公開済みの食品だけが対象です。

- **`foods`**：`slug`、`name`、`food_group`、`diet`（`plant`、`dairy`、`egg`、`fish`、`shellfish`、`meat`）、`allergens`、`prep`（`ready`、`cook`、`soak`、`grind`）、`serving_grams`、`serving_label`。`slug.eq`で絞り込めます。
- **`nutrients`**：Eat Thisが扱う10の栄養素。それぞれに`id`（`magnesium`など）、`name`、`unit`、`daily_value`があります。
- **`food_nutrients`**：食品100 gあたりの栄養素の量（`per_100g`）と、もとになった公的な記録（`source_ref`、`source_checked_on`）。空の値は「測定なし」です。`food_id.eq`と`nutrient_key.eq`で絞り込めます。
- **`feelings`**：`slug`、`name`、`nutrients_of_interest`、そして`red_flags`（食べ物ではなく、医師の診察や救急の対応が必要な症状。深刻なものから順に並びます）。
- **`feeling_foods`**：不調に合わせて提案する食品。`evidence`（`strong`、`some`、`traditional`のどれか）、`basis`、`citation_refs`がつきます。`feeling_id.eq`で絞り込めます。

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

不調についてカタログに書いてあることは、提案であり、診断ではありません。Eat Thisと同じように、食品より先に`red_flags`を表示してください。
