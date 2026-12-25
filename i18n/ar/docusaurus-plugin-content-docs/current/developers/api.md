---
title: واجهة API في Eat This
description: "واجهة REST API في Eat This: العنوان الأساسي، وترويسة Authorization، وغلاف data، والأخطاء، والصفحات بالمؤشر، وحدود المعدل، مع مثال curl للمفضلة والأطعمة."
---

# واجهة API في Eat This

ترد الواجهة على عنوان أساسي واحد، وتأخذ [مفتاح وصول](./access-keys.md) في ترويسة `Authorization`، وترد بصيغة JSON. الوصف الآلي الكامل هو [مستند OpenAPI](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json)، وهذه الصفحة هي الشيء نفسه مكتوبًا للناس.

```bash
BASE=https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1
EATTHIS_KEY=et_pat_your_key_here
```

تستخدم كل الأمثلة أدناه هذين المتغيرين. ولا يحتاج مستند OpenAPI إلى مفتاح:

```bash
curl -s "$BASE/openapi.json"
```

## توثيق الطلبات {#signing-requests}

أرسل المفتاح على أنه bearer token:

```bash
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"
```

التطبيق الذي ربطته عبر صفحة تسجيل الدخول في Eat This يرسل رمز OAuth الخاص به بالطريقة نفسها. والواجهة للخوادم والسكربتات: لا ترد على صفحات الويب في المواقع الأخرى.

## شكل الرد {#what-comes-back}

يأتي السجل الواحد داخل `data`. وتضيف القائمة `meta`:

```json
{
  "data": [
    { "id": "…", "food_slug": "almonds", "food_name": "Almonds", "created_at": "2026-11-21T08:02:11.401Z" }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

ترد الإزالة بمفتاح وصول بـ `204` من دون محتوى. وما ترسله من محتوى يكون كائنات JSON مع `Content-Type: application/json`، بحجم 64 KB على الأكثر.

## الأخطاء {#errors}

لكل الأخطاء الشكل نفسه، ويتيح لنا `correlation_id` العثور على الطلب في سجلاتنا إذا كتبت إلينا:

```json
{
  "error": {
    "code": "invalid_token",
    "message": "The credential is missing, invalid, expired or revoked.",
    "correlation_id": "req_091c4318fbce525c"
  }
}
```

هذا خطأ حقيقي: هو ما يرد به `curl -s "$BASE/foods"` من دون مفتاح.

| الرمز | الحالة | ما حدث |
|---|---|---|
| `invalid_request` | 400 | حقل أو تصفية أو ترتيب أو حد أو مؤشر غير صالح. يسمّي `details.issues` الحقول |
| `invalid_token` | 401 | لا يوجد مفتاح، أو فيه خطأ في الكتابة، أو انتهت مدته، أو استُبدل ومضت ساعاته الـ24، أو أُزيل |
| `scope_required` | 403 | لم يُمنح المفتاح هذه الصلاحية. يسمّي `details.scope` ما يحتاج إليه |
| `not_found` | 404 | لا شيء على هذا العنوان لهذا المفتاح. وسجل شخص آخر يعطي الرد نفسه |
| `method_not_allowed` | 405 | هذا العنوان لا يفعل ذلك، مثل الكتابة في العائلة |
| `conflict` | 409 | قاعدة في خطتك، مثل بلوغ حد أوقات التذكير: "That's all 3 reminder times on Free." |
| `payload_too_large` | 413 | المحتوى أكبر من 64 KB |
| `rate_limited` | 429 | أكثر من 120 طلبًا في الدقيقة لهذا المفتاح، أو تجاوز عدد الطلبات في اليوم في خطتك |
| `internal` | 500 | الخطأ من جهتنا. جرّب مرة أخرى، واذكر لنا `correlation_id` إذا تكرر |

## صفحات النتائج {#pages-of-results}

تعيد القائمة 20 سجلًا ما لم تطلب عددًا بين 1 و50 عبر `limit`. وحين يوجد المزيد، يكون في `meta.next_cursor` مؤشر، فأعد إرساله في `cursor`، مع `sort` والتصفية نفسيهما، لتحصل على الصفحة التالية. وتعني `null` أنها الصفحة الأخيرة. والمؤشر الذي لا يطابق استعلامه، أو انتهت مدته، يرد بـ `400`: ابدأ من جديد من دونه.

```bash
curl -s "$BASE/favourites?limit=50&sort=created_at" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/favourites?limit=50&sort=created_at&cursor=CURSOR_FROM_META" -H "Authorization: Bearer $EATTHIS_KEY"
```

## حدود المعدل {#rate-limits}

يحمل كل رد `RateLimit-Limit` و`RateLimit-Remaining` و`RateLimit-Reset` (الثواني الباقية حتى يتجدد الحد) لأقرب الحدود إليك. ويضيف الرد `429` ترويسة `Retry-After`. لكل مفتاح 120 طلبًا في الدقيقة، ولكل شخص 5,000 في اليوم في المجاني، و50,000 في Plus، و100,000 في العائلة، موزعة على كل المفاتيح والمساعدات، وتتجدد عند منتصف الليل بتوقيت UTC.

## المفضلة {#favourites}

الأطعمة التي حفظتها، الأحدث أولًا. الحقل `id` في المفضلة هو معرّف الطعام نفسه. احفظ الطعام بالاسم الموجود في عنوانه في Eat This (`eatthis.aoneahsan.com/food/almonds` ← `almonds`)، وحفظ طعام محفوظ أصلًا يعيد السجل نفسه. ولا شيء يتغير في سجل المفضلة، لذلك لا يوجد تعديل.

| الحقل | |
|---|---|
| `id` | معرّف الطعام |
| `food_slug` | اسم الطعام في عنوانه، وهو الحقل الوحيد الذي ترسله |
| `food_name` | اسم الطعام |
| `created_at` | متى حفظته |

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

## أوقات التذكير {#reminder-times}

متى يذكّرك Eat This بالأكل. ترسل الوقت حسب ساعتك أنت، بصيغة `HH:MM` على 24 ساعة، وتعود الأوقات بصيغة `HH:MM:SS`. يحدد Eat This الجزء الذي يقع فيه الوقت من اليوم، أما التذكير نفسه فما زال يصل إشعارًا على هاتفك.

| الحقل | |
|---|---|
| `id` | وقت التذكير |
| `at_local` | الوقت من اليوم، مثل `13:30` |
| `slot` | يُستنتج من الوقت: `early-morning` ‏04:00–06:59، و`breakfast` ‏07:00–09:59، و`mid-morning` ‏10:00–11:59، و`lunch` ‏12:00–14:59، و`afternoon` ‏15:00–17:59، و`evening` ‏18:00–20:59، و`late-night` لما بقي |
| `is_on` | تُبقي `false` الوقت ولا ترسل تذكيرًا، والأوقات الجديدة مفعّلة ما لم ترسل `false` |
| `created_at`،‏ `updated_at` | متى أُضيف ومتى تغيّر آخر مرة |

يتسع المجاني لـ3 أوقات تذكير، وPlus والعائلة لـ8. والوقت الجديد الذي يتجاوز ذلك يرد بـ `409`.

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

## إعدادات الطعام {#food-settings}

سجل واحد: الإعدادات التي تتبعها كل قائمة في Eat This. غيّر أيًا منها عبر `PATCH`.

| الحقل | القيم |
|---|---|
| `diet` | `everything`،‏ `pescatarian`،‏ `eggetarian`،‏ `vegetarian`،‏ `vegan` |
| `exclude_allergens` | الأطعمة المستبعدة، أي من `dairy`،‏ `eggs`،‏ `fish`،‏ `gluten`،‏ `peanuts`،‏ `sesame`،‏ `shellfish`،‏ `soy`،‏ `tree-nuts` |
| `region_code` | أين تشتري الطعام، مثل `PK` |
| `units` | `metric` أو `us` |
| `quiet_from`،‏ `quiet_to` | ساعات الهدوء، `HH:MM` |
| `id`،‏ `updated_at` | للقراءة فقط |

```bash
# read: preferences:read (a list of one)
curl -s "$BASE/preferences" -H "Authorization: Bearer $EATTHIS_KEY"

# one, by its id from the list: preferences:read
curl -s "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# change: preferences:write
curl -s -X PATCH "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"diet":"vegetarian","exclude_allergens":["peanuts","sesame"]}'
```

## الخطة والاستخدام {#plan-and-usage}

تحتاج الثلاثة كلها إلى `account:read` وهي للقراءة فقط.

- **`account`**، سجل واحد: `plan` و`plan_name` و`plan_source` (`polar` أو `admin` أو `referral`) و`plan_ends_at` و`renews` و`limits` (ما تسمح به خطتك) و`ai_questions_today` و`ai_questions_per_day`، ودعواتك: `invites_confirmed` و`invites_pending` و`invites_needed`.
- **`plans`**، كل خطة كانت لديك، الأحدث أولًا: `plan` و`source` و`starts_at` و`ends_at` و`renews` و`created_at`.
- **`ai_usage`**، الأسئلة المطروحة كل يوم، الأحدث أولًا: `day` و`questions`. صفِّ النتائج بـ `day.gte` و`day.lt`.

```bash
curl -s "$BASE/account" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/account/ACCOUNT_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans/PLAN_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage?day.gte=2026-11-01&day.lt=2026-12-01" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage/USAGE_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## العائلة {#family}

للقراءة فقط، مع `household:read`، لأن فيها أشخاصًا آخرين: لا يستطيع أي مفتاح أو مساعد أن يدعو أو ينضم أو يغادر. وأي كتابة ترد بـ `405`.

- **`household`**: `seats` و`members` و`my_role` (`owner` أو `member`) و`created_at`.
- **`household_members`**: كل من فيها، بالاسم الذي يعرضه كل منهم: `household_id` و`display_name` و`role` و`joined_at`. ولا يظهر بريد إلكتروني أبدًا.

```bash
curl -s "$BASE/household" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household/HOUSEHOLD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members/MEMBER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## أيام التذكير {#reminder-days}

أوقات تذكيرك المفعّلة، حدثًا واحدًا في اليوم، من أسبوع مضى إلى ثمانية أسابيع مقبلة، بتوقيت منطقتك: `reminder_id` و`title` (مثل "Breakfast · Eat This") و`starts_at` و`ends_at` (بعد 15 دقيقة) و`updated_at`. تحتاج إلى `reminders:read`. ويقدّم [عنوان التقويم](./calendar-feed.md) الأحداث نفسها.

```bash
curl -s "$BASE/reminder_days?limit=50" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/reminder_days/REMINDER_DAY_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## دليل الأطعمة {#the-food-catalogue}

الأطعمة والعناصر الغذائية والحالات عامة، ويستطيع كل مفتاح ومساعد قراءتها من دون أن تحدد شيئًا. وهي الأطعمة المنشورة فقط، كما يعرضها الموقع.

- **`foods`**: `slug` و`name` و`food_group` و`diet` (`plant` أو `dairy` أو `egg` أو `fish` أو `shellfish` أو `meat`) و`allergens` و`prep` (`ready` أو `cook` أو `soak` أو `grind`) و`serving_grams` و`serving_label`. صفِّ النتائج بـ `slug.eq`.
- **`nutrients`**: العناصر الغذائية العشرة التي يقيسها Eat This، ولكل منها `id` (مثل `magnesium`) و`name` و`unit` و`daily_value`.
- **`food_nutrients`**: كم في الطعام من عنصر غذائي لكل ‎100 g (`per_100g`)، مع السجل العام الذي جاء منه (`source_ref` و`source_checked_on`). والقيمة الفارغة تعني غير مقيس. صفِّ النتائج بـ `food_id.eq` و`nutrient_key.eq`.
- **`feelings`**: `slug` و`name` و`nutrients_of_interest` و`red_flags`: علامات تستدعي الطبيب أو رعاية الطوارئ لا الطعام، الأخطر أولًا.
- **`feeling_foods`**: الأطعمة المقترحة لحالة ما، مع `evidence` (`strong` أو `some` أو `traditional`) و`basis` و`citation_refs`. صفِّ النتائج بـ `feeling_id.eq`.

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

ما يقوله الدليل عن أي حالة اقتراح وليس تشخيصًا. اعرض `red_flags` قبل الأطعمة، كما يفعل Eat This.
