---
title: Eat This API
description: "Eat This کا REST API: بنیادی پتہ، Authorization ہیڈر، data کا لفافہ، خرابیاں، cursor والے صفحے اور درخواستوں کی حد، پسندیدہ اور غذاؤں کی curl مثالوں کے ساتھ۔"
---

# Eat This API

API ایک ہی بنیادی پتے پر جواب دیتا ہے، `Authorization` ہیڈر میں [رسائی کی کلید](./access-keys.md) لیتا ہے اور JSON میں جواب دیتا ہے۔ مشینوں کے لیے پوری تفصیل [OpenAPI دستاویز](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json) میں ہے؛ یہ صفحہ وہی بات لوگوں کے لیے ہے۔

```bash
BASE=https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1
EATTHIS_KEY=et_pat_your_key_here
```

نیچے کی ہر مثال یہی دو استعمال کرتی ہے۔ OpenAPI دستاویز کے لیے کلید نہیں چاہیے:

```bash
curl -s "$BASE/openapi.json"
```

## درخواست کے ساتھ کلید بھیجنا {#signing-requests}

کلید کو bearer ٹوکن کے طور پر بھیجیں:

```bash
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"
```

جو ایپ آپ نے Eat This کے اپنے سائن اِن کے صفحے سے جوڑی ہو وہ اپنا OAuth ٹوکن اسی طرح بھیجتی ہے۔ API سرور اور اسکرپٹ کے لیے ہے: یہ دوسری سائٹوں کے ویب صفحوں کو جواب نہیں دیتا۔

## جواب میں کیا آتا ہے {#what-comes-back}

ایک ریکارڈ `data` میں لپٹا ہوا آتا ہے۔ فہرست کے ساتھ `meta` بھی ہوتا ہے:

```json
{
  "data": [
    { "id": "…", "food_slug": "almonds", "food_name": "Almonds", "created_at": "2026-11-21T08:02:11.401Z" }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

رسائی کی کلید سے کچھ ہٹائیں تو جواب `204` ہوتا ہے، بغیر کسی مواد کے۔ آپ جو مواد بھیجیں وہ `Content-Type: application/json` کے ساتھ JSON object ہو، زیادہ سے زیادہ ‎64 KB۔

## خرابیاں {#errors}

ہر خرابی کی شکل ایک ہی ہے، اور آپ ہمیں لکھیں تو `correlation_id` سے ہم وہ درخواست اپنے لاگ میں ڈھونڈ لیتے ہیں:

```json
{
  "error": {
    "code": "invalid_token",
    "message": "The credential is missing, invalid, expired or revoked.",
    "correlation_id": "req_091c4318fbce525c"
  }
}
```

یہ جواب اصلی ہے: کلید کے بغیر `curl -s "$BASE/foods"` یہی جواب دیتا ہے۔

| کوڈ | اسٹیٹس | کیا ہوا |
|---|---|---|
| `invalid_request` | 400 | کوئی فیلڈ، فلٹر، ترتیب، limit یا cursor درست نہیں۔ `details.issues` ان فیلڈز کے نام بتاتا ہے |
| `invalid_token` | 401 | کلید نہیں ہے، یا غلط لکھی گئی، ختم ہو چکی، بدلے ہوئے 24 گھنٹے گزر چکے، یا ہٹا دی گئی |
| `scope_required` | 403 | کلید کو اس کی اجازت نہیں دی گئی۔ `details.scope` بتاتا ہے کہ کون سا نشان چاہیے |
| `not_found` | 404 | اس کلید کے لیے اس پتے پر کچھ نہیں۔ کسی اور کے ریکارڈ پر بھی یہی جواب آتا ہے |
| `method_not_allowed` | 405 | یہ پتہ یہ کام نہیں کرتا، جیسے آپ کی فیملی میں کچھ لکھنا |
| `conflict` | 409 | آپ کے پلان کا کوئی اصول، جیسے "That's all 3 reminder times on Free." |
| `payload_too_large` | 413 | بھیجا ہوا مواد ‎64 KB سے زیادہ ہے |
| `rate_limited` | 429 | اس کلید سے ایک منٹ میں 120 سے زیادہ، یا آپ کے پلان کی دن کی درخواستوں سے زیادہ |
| `internal` | 500 | خرابی ہماری طرف ہے۔ پھر کوشش کریں؛ بار بار ہو تو ہمیں `correlation_id` بتائیں |

## نتائج کے صفحے {#pages-of-results}

فہرست میں 20 ریکارڈ آتے ہیں، جب تک آپ `limit` سے 1 سے 50 تک کوئی اور تعداد نہ مانگیں۔ اور ریکارڈ باقی ہوں تو `meta.next_cursor` میں ایک cursor ہوتا ہے؛ اگلے صفحے کے لیے اسے `cursor` میں واپس بھیجیں، اسی `sort` اور انہی فلٹروں کے ساتھ۔ `null` کا مطلب ہے کہ یہ آخری صفحہ ہے۔ جو cursor اپنی درخواست سے میل نہ کھائے، یا ختم ہو چکا ہو، اس پر جواب `400` ہے: اس کے بغیر نئے سرے سے شروع کریں۔

```bash
curl -s "$BASE/favourites?limit=50&sort=created_at" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/favourites?limit=50&sort=created_at&cursor=CURSOR_FROM_META" -H "Authorization: Bearer $EATTHIS_KEY"
```

## درخواستوں کی حد {#rate-limits}

ہر جواب میں `RateLimit-Limit`،‏ `RateLimit-Remaining` اور `RateLimit-Reset` (حد کے نئے سرے سے شروع ہونے میں باقی سیکنڈ) ہوتے ہیں، اس حد کے لیے جو سب سے قریب ہو۔ `429` کے ساتھ `Retry-After` بھی آتا ہے۔ ہر کلید ایک منٹ میں 120 درخواستیں کر سکتی ہے؛ ہر فرد دن میں مفت پلان پر 5,000،‏ Plus پر 50,000 اور فیملی پر 100,000، تمام کلیدیں اور اسسٹنٹ ملا کر، اور گنتی UTC کی آدھی رات کو نئے سرے سے شروع ہوتی ہے۔

## پسندیدہ {#favourites}

آپ کی محفوظ کی ہوئی غذائیں، تازہ ترین پہلے۔ پسندیدہ کی `id` وہی ہے جو اس غذا کی ہے۔ غذا اس نام سے محفوظ کریں جو اس کے Eat This پتے میں ہے (`eatthis.aoneahsan.com/food/almonds` ← `almonds`)؛ پہلے سے محفوظ غذا دوبارہ محفوظ کریں تو وہی پسندیدہ واپس ملتا ہے۔ پسندیدہ میں بدلنے کو کچھ نہیں، اس لیے اسے بدلنے کی درخواست بھی نہیں ہے۔

| فیلڈ | |
|---|---|
| `id` | غذا کی id |
| `food_slug` | غذا کا وہ نام جو اس کے پتے میں ہے؛ آپ صرف یہی فیلڈ بھیجتے ہیں |
| `food_name` | غذا کا نام |
| `created_at` | آپ نے اسے کب محفوظ کیا |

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

## یاد دہانی کے اوقات {#reminder-times}

Eat This آپ کو کھانے کی یاد کب دلاتا ہے۔ آپ وقت اپنی گھڑی کے مطابق بھیجتے ہیں، 24 گھنٹے کی شکل میں `HH:MM`؛ جواب میں وقت `HH:MM:SS` کی شکل میں آتا ہے۔ یہ دن کے کس حصے میں آتا ہے، یہ Eat This خود نکالتا ہے، اور خود یاد دہانی آپ کے فون پر نوٹیفکیشن کے طور پر ہی آتی ہے۔

| فیلڈ | |
|---|---|
| `id` | یاد دہانی کا وقت |
| `at_local` | دن کا وقت، جیسے `13:30` |
| `slot` | وقت سے نکلتا ہے: `early-morning` ‎04:00–06:59،‏ `breakfast` ‎07:00–09:59،‏ `mid-morning` ‎10:00–11:59،‏ `lunch` ‎12:00–14:59،‏ `afternoon` ‎15:00–17:59،‏ `evening` ‎18:00–20:59،‏ `late-night` باقی وقت |
| `is_on` | `false` سے وقت رہتا ہے مگر یاد دہانی نہیں آتی؛ نیا وقت چالو ہوتا ہے، جب تک آپ `false` نہ بھیجیں |
| `created_at`،‏ `updated_at` | کب شامل ہوا اور آخری بار کب بدلا |

مفت پلان میں یاد دہانی کے 3 اوقات رکھے جا سکتے ہیں، Plus اور فیملی میں 8۔ اس سے آگے نیا وقت بھیجیں تو جواب `409` ہے۔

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

## غذا کی ترتیبات {#food-settings}

ایک ہی ریکارڈ: وہ ترتیبات جن پر Eat This کی ہر فہرست چلتی ہے۔ ان میں سے کوئی بھی `PATCH` سے بدلیں۔

| فیلڈ | قدریں |
|---|---|
| `diet` | `everything`،‏ `pescatarian`،‏ `eggetarian`،‏ `vegetarian`،‏ `vegan` |
| `exclude_allergens` | وہ غذائیں جو آپ نہیں کھاتے، ان میں سے کوئی بھی: `dairy`،‏ `eggs`،‏ `fish`،‏ `gluten`،‏ `peanuts`،‏ `sesame`،‏ `shellfish`،‏ `soy`،‏ `tree-nuts` |
| `region_code` | آپ غذا کہاں سے خریدتے ہیں، جیسے `PK` |
| `units` | `metric` یا `us` |
| `quiet_from`،‏ `quiet_to` | خاموشی کا وقت، `HH:MM` |
| `id`،‏ `updated_at` | صرف پڑھنے کے لیے |

```bash
# read: preferences:read (a list of one)
curl -s "$BASE/preferences" -H "Authorization: Bearer $EATTHIS_KEY"

# one, by its id from the list: preferences:read
curl -s "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# change: preferences:write
curl -s -X PATCH "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"diet":"vegetarian","exclude_allergens":["peanuts","sesame"]}'
```

## پلان اور استعمال {#plan-and-usage}

ان تینوں کے لیے `account:read` چاہیے، اور یہ صرف پڑھے جا سکتے ہیں۔

- **`account`**، ایک ریکارڈ: `plan`،‏ `plan_name`،‏ `plan_source` (`polar`،‏ `admin` یا `referral`)،‏ `plan_ends_at`،‏ `renews`،‏ `limits` (آپ کا پلان کتنے کی اجازت دیتا ہے)،‏ `ai_questions_today`،‏ `ai_questions_per_day`، اور آپ کی دعوتیں: `invites_confirmed`،‏ `invites_pending`،‏ `invites_needed`۔
- **`plans`**، آپ کا ہر پلان، تازہ ترین پہلے: `plan`،‏ `source`،‏ `starts_at`،‏ `ends_at`،‏ `renews`،‏ `created_at`۔
- **`ai_usage`**، ہر دن کتنے سوال پوچھے گئے، تازہ ترین پہلے: `day`،‏ `questions`۔ `day.gte` اور `day.lt` سے فلٹر کریں۔

```bash
curl -s "$BASE/account" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/account/ACCOUNT_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans/PLAN_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage?day.gte=2026-11-01&day.lt=2026-12-01" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage/USAGE_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## فیملی {#family}

`household:read` کے ساتھ صرف پڑھی جا سکتی ہے، کیونکہ اس میں دوسرے لوگ بھی ہیں: کوئی کلید یا اسسٹنٹ نہ دعوت دے سکتا ہے، نہ شامل ہو سکتا ہے، نہ نکل سکتا ہے۔ کچھ لکھنے پر جواب `405` ہے۔

- **`household`**: `seats`،‏ `members`،‏ `my_role` (`owner` یا `member`)،‏ `created_at`۔
- **`household_members`**: اس میں شامل ہر فرد، اسی نام سے جو وہ دکھاتا ہے: `household_id`،‏ `display_name`،‏ `role`،‏ `joined_at`۔ ای میل کبھی نہیں۔

```bash
curl -s "$BASE/household" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household/HOUSEHOLD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members/MEMBER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## یاد دہانی کے دن {#reminder-days}

آپ کی یاد دہانی کے چالو اوقات، ہر دن کا ایک ایونٹ، ایک ہفتہ پہلے سے آٹھ ہفتے آگے تک، آپ کے علاقے کے وقت کے مطابق: `reminder_id`،‏ `title` (جیسے "Breakfast · Eat This")،‏ `starts_at`،‏ `ends_at` (15 منٹ بعد)،‏ `updated_at`۔ اس کے لیے `reminders:read` چاہیے۔ [کیلنڈر فیڈ](./calendar-feed.md) بھی یہی ایونٹ دیتی ہے۔

```bash
curl -s "$BASE/reminder_days?limit=50" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/reminder_days/REMINDER_DAY_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## غذاؤں کی فہرست {#the-food-catalogue}

غذائیں، غذائی اجزا اور کیفیات عوامی ہیں، اور ہر کلید اور اسسٹنٹ انہیں بغیر نشان کے پڑھ سکتا ہے۔ صرف شائع شدہ غذائیں آتی ہیں، جیسے سائٹ پر۔

- **`foods`**: `slug`،‏ `name`،‏ `food_group`،‏ `diet` (`plant`،‏ `dairy`،‏ `egg`،‏ `fish`،‏ `shellfish`،‏ `meat`)،‏ `allergens`،‏ `prep` (`ready`،‏ `cook`،‏ `soak`،‏ `grind`)،‏ `serving_grams`،‏ `serving_label`۔ `slug.eq` سے فلٹر کریں۔
- **`nutrients`**: وہ دس غذائی اجزا جو Eat This ناپتا ہے، ہر ایک اپنی `id` (جیسے `magnesium`)،‏ `name`،‏ `unit` اور `daily_value` کے ساتھ۔
- **`food_nutrients`**: غذا کے 100 گرام میں کوئی جزو کتنا ہے (`per_100g`)، ساتھ وہ عوامی ریکارڈ جہاں سے یہ آیا (`source_ref`،‏ `source_checked_on`)۔ خالی کا مطلب ہے کہ ناپا نہیں گیا۔ `food_id.eq` اور `nutrient_key.eq` سے فلٹر کریں۔
- **`feelings`**: `slug`،‏ `name`،‏ `nutrients_of_interest`، اور `red_flags`: وہ علامات جن میں غذا نہیں، ڈاکٹر یا ایمرجنسی کی مدد چاہیے، سب سے سنگین پہلے۔
- **`feeling_foods`**: کسی کیفیت کے لیے بتائی گئی غذائیں، ساتھ `evidence` (`strong`،‏ `some` یا `traditional`)،‏ `basis` اور `citation_refs`۔ `feeling_id.eq` سے فلٹر کریں۔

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

فہرست کسی کیفیت کے بارے میں جو کہتی ہے وہ مشورہ ہے، تشخیص نہیں۔ اس کے `red_flags` غذاؤں سے پہلے دکھائیں، جیسے Eat This دکھاتا ہے۔
