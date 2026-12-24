---
title: Eat This API
description: "Eat This का REST API: बेस URL, Authorization हेडर, data वाली बनावट, गड़बड़ियाँ, कर्सर वाले पेज और सीमाएँ, पसंदीदा और खाने की चीज़ों के curl उदाहरण समेत।"
---

# Eat This API

API एक बेस URL पर जवाब देता है, `Authorization` हेडर में एक [एक्सेस की](./access-keys.md) लेता है और JSON में जवाब देता है। मशीनों के
लिए पूरा ब्योरा [OpenAPI दस्तावेज़](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json) में है; यह पेज वही बात
लोगों के लिए कहता है।

```bash
BASE=https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1
EATTHIS_KEY=et_pat_your_key_here
```

नीचे का हर उदाहरण इन्हीं दो को इस्तेमाल करता है। OpenAPI दस्तावेज़ के लिए एक्सेस की नहीं चाहिए:

```bash
curl -s "$BASE/openapi.json"
```

## अनुरोध के साथ एक्सेस की भेजना {#signing-requests}

एक्सेस की bearer टोकन की तरह भेजें:

```bash
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"
```

जो ऐप आपने Eat This के अपने साइन इन वाले पेज से जोड़ा, वह अपना OAuth टोकन इसी तरह भेजता है। API सर्वर और स्क्रिप्ट के लिए है: वह दूसरी
साइटों के वेब पेजों को जवाब नहीं देता।

## जवाब में क्या आता है {#what-comes-back}

एक रिकॉर्ड `data` के अंदर आता है। सूची में साथ में `meta` भी होता है:

```json
{
  "data": [
    { "id": "…", "food_slug": "almonds", "food_name": "Almonds", "created_at": "2026-11-21T08:02:11.401Z" }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

एक्सेस की से कुछ हटाने पर जवाब `204` आता है, बिना बॉडी के। जो बॉडी आप भेजते हैं वह JSON ऑब्जेक्ट होती है,
`Content-Type: application/json` के साथ, ज़्यादा से ज़्यादा 64 KB।

## गड़बड़ियाँ {#errors}

हर गड़बड़ी की बनावट एक ही है, और आप हमें लिखें तो `correlation_id` से हम अपने लॉग में वह अनुरोध ढूँढ लेते हैं:

```json
{
  "error": {
    "code": "invalid_token",
    "message": "The credential is missing, invalid, expired or revoked.",
    "correlation_id": "req_091c4318fbce525c"
  }
}
```

यह असली है: एक्सेस की के बिना `curl -s "$BASE/foods"` यही जवाब देता है।

| कोड | स्टेटस | क्या हुआ |
|---|---|---|
| `invalid_request` | 400 | कोई फ़ील्ड, फ़िल्टर, क्रम, लिमिट या कर्सर सही नहीं है। `details.issues` उन फ़ील्ड के नाम बताता है |
| `invalid_token` | 401 | एक्सेस की नहीं है, या ग़लत लिखी है, ख़त्म हो चुकी है, बदले जाने के बाद 24 घंटे बीत चुके हैं, या हटा दी गई है |
| `scope_required` | 403 | एक्सेस की को इसकी इजाज़त नहीं दी गई। `details.scope` बताता है कि कौन-सा निशान चाहिए |
| `not_found` | 404 | इस एक्सेस की के लिए इस पते पर कुछ नहीं है। किसी और के रिकॉर्ड पर भी यही जवाब आता है |
| `method_not_allowed` | 405 | यह पता वह काम नहीं करता, जैसे परिवार में कुछ लिखना |
| `conflict` | 409 | आपके प्लान का कोई नियम, जैसे "That's all 3 reminder times on Free." |
| `payload_too_large` | 413 | बॉडी 64 KB से बड़ी है |
| `rate_limited` | 429 | इस एक्सेस की के एक मिनट में 120 से ज़्यादा, या आपके प्लान के दिन के अनुरोध पूरे |
| `internal` | 500 | गड़बड़ी हमारी तरफ़ है। फिर कोशिश करें; बार-बार हो तो `correlation_id` लिखकर भेजें |

## नतीजों के पेज {#pages-of-results}

सूची में 20 रिकॉर्ड आते हैं, जब तक आप `limit` से 1 और 50 के बीच कुछ न माँगें। और रिकॉर्ड हों, तो `meta.next_cursor` में एक कर्सर होता है;
अगले पेज के लिए उसे उसी `sort` और उन्हीं फ़िल्टर के साथ `cursor` में वापस भेजें। `null` का मतलब है आख़िरी पेज। जो कर्सर अपनी क्वेरी से मेल न
खाए, या ख़त्म हो चुका हो, उस पर `400` आता है: उसके बिना नए सिरे से शुरू करें।

```bash
curl -s "$BASE/favourites?limit=50&sort=created_at" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/favourites?limit=50&sort=created_at&cursor=CURSOR_FROM_META" -H "Authorization: Bearer $EATTHIS_KEY"
```

## अनुरोधों की सीमा {#rate-limits}

हर जवाब में उस सीमा के लिए, जो सबसे पास हो, `RateLimit-Limit`, `RateLimit-Remaining` और `RateLimit-Reset` (गिनती नए सिरे से शुरू होने में
कितने सेकंड हैं) होते हैं। `429` के साथ `Retry-After` भी आता है। हर एक्सेस की एक मिनट में 120 अनुरोध कर सकती है; हर व्यक्ति दिन में मुफ़्त
प्लान पर 5,000, Plus पर 50,000 और परिवार प्लान पर 100,000, अपनी सारी एक्सेस की और असिस्टेंट मिलाकर, और गिनती UTC की आधी रात को
नए सिरे से शुरू होती है।

## पसंदीदा {#favourites}

आपकी सहेजी हुई चीज़ें, सबसे नई पहले। पसंदीदा की `id` उसी चीज़ की id है। चीज़ को उस नाम से सहेजें जो उसके Eat This पते में है
(`eatthis.aoneahsan.com/food/almonds` → `almonds`); जो पहले से सहेजी हुई है उसे फिर सहेजने पर वही पसंदीदा वापस मिलती है। पसंदीदा में बदलने
को कुछ नहीं है, इसलिए उसका अपडेट भी नहीं है।

| फ़ील्ड | |
|---|---|
| `id` | चीज़ की id |
| `food_slug` | चीज़ का वह नाम जो उसके पते में है; बस यही फ़ील्ड आप भेजते हैं |
| `food_name` | चीज़ का नाम |
| `created_at` | आपने उसे कब सहेजा |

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

## रिमाइंडर के समय {#reminder-times}

Eat This आपको खाने की याद कब दिलाता है। समय आप अपनी घड़ी के हिसाब से भेजते हैं, 24 घंटे वाले `HH:MM` में; वापस वह `HH:MM:SS` में आता है।
दिन का कौन-सा हिस्सा है, यह Eat This ख़ुद निकालता है, और असली रिमाइंडर अब भी आपके फ़ोन पर नोटिफ़िकेशन बनकर आता है।

| फ़ील्ड | |
|---|---|
| `id` | रिमाइंडर का समय |
| `at_local` | दिन का समय, जैसे `13:30` |
| `slot` | समय से निकला हुआ: `early-morning` 04:00–06:59, `breakfast` 07:00–09:59, `mid-morning` 10:00–11:59, `lunch` 12:00–14:59, `afternoon` 15:00–17:59, `evening` 18:00–20:59, `late-night` बाक़ी समय |
| `is_on` | `false` में समय बना रहता है पर रिमाइंडर नहीं आता; नए समय चालू रहते हैं, जब तक आप `false` न भेजें |
| `created_at`, `updated_at` | कब जुड़ा और आख़िरी बार कब बदला |

मुफ़्त में रिमाइंडर के 3 समय रखे जा सकते हैं, Plus और परिवार प्लान में 8। उसके बाद नया समय जोड़ने पर `409` आता है।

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

## खाने की सेटिंग {#food-settings}

एक ही रिकॉर्ड: वे सेटिंग जिन्हें Eat This की हर सूची मानती है। इनमें से कुछ भी `PATCH` से बदलें।

| फ़ील्ड | मान |
|---|---|
| `diet` | `everything`, `pescatarian`, `eggetarian`, `vegetarian`, `vegan` |
| `exclude_allergens` | जो चीज़ें हटानी हैं, इनमें से कोई भी: `dairy`, `eggs`, `fish`, `gluten`, `peanuts`, `sesame`, `shellfish`, `soy`, `tree-nuts` |
| `region_code` | आप खाने का सामान कहाँ ख़रीदते हैं, जैसे `PK` |
| `units` | `metric` या `us` |
| `quiet_from`, `quiet_to` | शांत समय, `HH:MM` |
| `id`, `updated_at` | सिर्फ़ पढ़ने के लिए |

```bash
# read: preferences:read (a list of one)
curl -s "$BASE/preferences" -H "Authorization: Bearer $EATTHIS_KEY"

# one, by its id from the list: preferences:read
curl -s "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# change: preferences:write
curl -s -X PATCH "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"diet":"vegetarian","exclude_allergens":["peanuts","sesame"]}'
```

## प्लान और इस्तेमाल {#plan-and-usage}

तीनों के लिए `account:read` चाहिए, और तीनों सिर्फ़ पढ़ने के लिए हैं।

- **`account`**, एक रिकॉर्ड: `plan`, `plan_name`, `plan_source` (`polar`, `admin` या `referral`), `plan_ends_at`,
  `renews`, `limits` (आपके प्लान में क्या-क्या मिलता है), `ai_questions_today`, `ai_questions_per_day`, और आपके न्योते:
  `invites_confirmed`, `invites_pending`, `invites_needed`।
- **`plans`**, आपका हर प्लान, सबसे नया पहले: `plan`, `source`, `starts_at`, `ends_at`, `renews`, `created_at`।
- **`ai_usage`**, हर दिन पूछे गए सवाल, सबसे नए पहले: `day`, `questions`। `day.gte` और `day.lt` से छाँटें।

```bash
curl -s "$BASE/account" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/account/ACCOUNT_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans/PLAN_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage?day.gte=2026-11-01&day.lt=2026-12-01" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage/USAGE_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## परिवार {#family}

`household:read` के साथ, सिर्फ़ पढ़ने के लिए, क्योंकि इसमें और लोग भी हैं: कोई एक्सेस की या असिस्टेंट न किसी को बुला सकता है, न जुड़ सकता
है, न छोड़ सकता है। कुछ लिखने पर `405` आता है।

- **`household`**: `seats`, `members`, `my_role` (`owner` या `member`), `created_at`।
- **`household_members`**: उसमें शामिल हर व्यक्ति, उस नाम से जो वह दिखाता है: `household_id`, `display_name`, `role`,
  `joined_at`। ईमेल कभी नहीं।

```bash
curl -s "$BASE/household" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household/HOUSEHOLD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members/MEMBER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## रिमाइंडर के दिन {#reminder-days}

आपके रिमाइंडर के चालू समय, दिन में एक इवेंट की तरह, एक हफ़्ता पहले से आठ हफ़्ते आगे तक, आपके इलाक़े के समय में:
`reminder_id`, `title` (जैसे "Breakfast · Eat This"), `starts_at`, `ends_at` (15 मिनट बाद), `updated_at`। इसके लिए
`reminders:read` चाहिए। [कैलेंडर फ़ीड](./calendar-feed.md) यही इवेंट देता है।

```bash
curl -s "$BASE/reminder_days?limit=50" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/reminder_days/REMINDER_DAY_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## भोजन सूची {#the-food-catalogue}

खाने की चीज़ें, पोषक तत्व और एहसास सार्वजनिक हैं, और हर एक्सेस की और असिस्टेंट इन्हें बिना किसी निशान के पढ़ सकता है। सिर्फ़ प्रकाशित
चीज़ें, जैसी वे साइट पर दिखती हैं।

- **`foods`**: `slug`, `name`, `food_group`, `diet` (`plant`, `dairy`, `egg`, `fish`, `shellfish`, `meat`),
  `allergens`, `prep` (`ready`, `cook`, `soak`, `grind`), `serving_grams`, `serving_label`। `slug.eq` से छाँटें।
- **`nutrients`**: वे दस पोषक तत्व जो Eat This नापता है, हर एक अपनी `id` (जैसे `magnesium`), `name`, `unit` और
  `daily_value` के साथ।
- **`food_nutrients`**: किसी चीज़ के 100 g में कोई पोषक तत्व कितना है (`per_100g`), साथ में वह सार्वजनिक रिकॉर्ड जहाँ से वह आया
  (`source_ref`, `source_checked_on`)। ख़ाली का मतलब है नापा नहीं गया। `food_id.eq` और `nutrient_key.eq` से छाँटें।
- **`feelings`**: `slug`, `name`, `nutrients_of_interest`, और `red_flags`: वे संकेत जिनमें खाने की नहीं, डॉक्टर या आपातकालीन मदद की
  ज़रूरत है, सबसे गंभीर पहले।
- **`feeling_foods`**: किसी एहसास के लिए सुझाई गई चीज़ें, `evidence` (`strong`, `some` या `traditional`), `basis`
  और `citation_refs` के साथ। `feeling_id.eq` से छाँटें।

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

एहसास के बारे में भोजन सूची जो कहती है वह सुझाव है, निदान नहीं। उसकी चीज़ों से पहले उसके `red_flags` दिखाएँ, जैसा Eat This करता है।
