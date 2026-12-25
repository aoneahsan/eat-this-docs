---
title: "ویب ہُک: آپ کے سرور پر بھیجے جانے والے ایونٹ"
sidebar_label: ویب ہُک
description: "غذا محفوظ ہو، یاد دہانی کا وقت بدلے یا پلان شروع ہو تو Eat This آپ کے سرور کو بتائے: ہر ایونٹ، اس کا مواد، دستخط کی جانچ، دوبارہ کوششیں، اور بند ہونا۔"
---

# ویب ہُک

جیسے ہی کچھ بدلتا ہے، Eat This آپ کے سرور کو دستخط شدہ `POST` بھیجتا ہے: غذا محفوظ ہوئی، یاد دہانی کا وقت بدلا، پلان شروع ہوا۔ [ترتیبات ← دوسری ایپس ← ویب ہُک](https://eatthis.aoneahsan.com/settings/other-apps) میں اپنے سرور کا پتہ شامل کریں، جو ایونٹ بھیجنے ہیں ان پر نشان لگائیں، اور ہر دستخط اس سیکرٹ سے جانچیں جو Eat This آپ کو دیتا ہے۔

## پتہ شامل کرنا {#adding-an-address}

1. **پتہ شامل کریں** دبائیں اور اپنے سرور کا پتہ پیسٹ کریں۔
2. **مجھے یہ بھیجیں** میں اپنے مطلب کے ایونٹس پر نشان لگائیں۔
3. **پتہ شامل کریں** دبائیں اور **دستخطی سیکرٹ** اپنے سرور میں کاپی کریں۔ یہ `whsec_` سے شروع ہوتا ہے۔ ہم آپ کو ای میل سے بتاتے ہیں کہ پتہ شامل ہو گیا۔

پتہ `https://` والا ہو، پورٹ 443 یا 8443 پر، اس میں کوئی نام یا پاس ورڈ نہ ہو، اور وہ عوامی ہو: آپ کے اپنے نیٹ ورک کا پتہ، نجی پتہ، یا خود Eat This کا پتہ رد کر دیا جاتا ہے۔ پتہ شامل کرنا، اور بعد میں اس کا سیکرٹ دوبارہ دیکھنا، [10 منٹ کے اصول](./access-keys.md#showing-a-key-again) پر چلتا ہے۔ مفت پلان میں 3 پتے رکھے جا سکتے ہیں، Plus میں 20 اور فیملی میں 40۔

## ہم کیا بھیجتے ہیں {#what-we-send}

ہر بار بھیجے جانے والے مواد کی شکل ایک ہی ہے:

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

`data` میں وہی فیلڈ ہوتے ہیں جو [API](./api.md) اس ریکارڈ کے لیے دیتا ہے، اس سے زیادہ نہیں۔ ایپ سے آنے والے اور API سے آنے والے ایونٹ ایک جیسے ہیں: آپ کے فون پر محفوظ کی ہوئی غذا بھی `favourite.added` بھیجتی ہے، اور اسکرپٹ سے محفوظ کی ہوئی بھی۔

| ایونٹ | کب | `data` |
|---|---|---|
| `favourite.added` | غذا محفوظ ہوتی ہے | `id` (غذا کی)،‏ `food_slug`،‏ `food_name`،‏ `created_at` |
| `favourite.removed` | محفوظ غذا ہٹائی جاتی ہے | وہی |
| `reminder.created` | وقت شامل ہوتا ہے | `id`،‏ `slot`،‏ `at_local`،‏ `is_on`،‏ `created_at`،‏ `updated_at` |
| `reminder.updated` | وقت بدلتا ہے، یا چالو یا بند ہوتا ہے | وہی |
| `reminder.deleted` | وقت ہٹایا جاتا ہے | وہی |
| `preferences.updated` | خوراک، نہ کھانے والی غذائیں، اکائیاں، علاقہ یا خاموشی کا وقت بدلتا ہے | صرف `id` |
| `plan.started` | Plus یا فیملی شروع ہوتا ہے | `id`،‏ `plan`،‏ `source`،‏ `starts_at`،‏ `ends_at`،‏ `renews`،‏ `created_at` |
| `plan.ended` | پلان ختم ہوتا ہے، وقت سے پہلے بھی | وہی |
| `household.member_joined` | کوئی آپ کی فیملی میں شامل ہوتا ہے | `id` (اس فرد کی)،‏ `household_id`،‏ `display_name`،‏ `role`،‏ `joined_at` |
| `household.member_left` | کوئی آپ کی فیملی سے نکلتا ہے | وہی |
| `webhook.test` | آپ **آزمائشی ایونٹ بھیجیں** دباتے ہیں | `{ "message": "Test event" }` |

`preferences.updated` میں صرف `id` ہوتی ہے: آپ کی نہ کھانے والی غذائیں الرجی کی معلومات ہیں، اس لیے آپ کا سرور انہیں اپنی کلید سے پڑھتا ہے (`GET /v1/preferences`)، وہ ہر بھیجے گئے ایونٹ کے لاگ میں نہیں پڑی رہتیں۔ فیملی میں شامل ہونے یا نکلنے کا ایونٹ اس فیملی کے ہر فرد کو جاتا ہے، اور اسے بھی جو شامل ہوا یا نکلا۔

## دستخط جانچنا {#checking-the-signature}

ہر بار [Standard Webhooks](https://www.standardwebhooks.com/) کے مطابق تین ہیڈر آتے ہیں:

| ہیڈر | اس میں کیا ہے |
|---|---|
| `webhook-id` | ایونٹ کی id،‏ `msg_…`، ہر دوبارہ کوشش پر وہی |
| `webhook-timestamp` | یہ کوشش کب بھیجی گئی، Unix سیکنڈ میں |
| `webhook-signature` | `v1,` اور base64 میں HMAC-SHA256؛ سیکرٹ بدلا جا رہا ہو تو دو دستخط، بیچ میں خالی جگہ کے ساتھ |

دستخط `webhook-id`، `.`،‏ `webhook-timestamp`، `.` اور خام مواد کا HMAC-SHA256 ہے، جس کی کلید سیکرٹ کا `whsec_` کے بعد والا حصہ ہے، base64 سے کھولا ہوا۔ اسے مواد سے بالکل اسی حالت میں ملائیں جس میں وہ پہنچا، JSON پارس کرنے سے پہلے، اور جو timestamp پانچ منٹ سے زیادہ آگے یا پیچھے ہو اسے رد کر دیں۔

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

Express میں مواد خام حالت میں لیں تاکہ وہ دوبارہ JSON میں نہ ڈھلے:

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

Flask میں `request.headers` اور `request.get_data()` دیں۔ دونوں نمونے ایسے دستخطوں سے جانچے گئے ہیں جو ویسے ہی بنائے گئے جیسے Eat This بناتا ہے، دو سیکرٹ والی صورت سمیت۔ Standard Webhooks کی باضابطہ لائبریریاں بھی کام کرتی ہیں۔

## جواب دینا {#answering}

10 سیکنڈ کے اندر کوئی بھی `2xx` جواب دیں، پھر اپنا کام کریں۔ Eat This redirect کے پیچھے نہیں جاتا اور آپ کے جواب کا صرف شروع کا حصہ پڑھتا ہے۔ جو `webhook-id` آپ نمٹا چکے ہوں انہیں یاد رکھیں: دوبارہ کوشش، یا **دوبارہ بھیجیں**، وہی id دہراتی ہے، اس لیے آپ کا سرور پہچان سکتا ہے کہ یہ دہرائی ہوئی ہے۔

## دوبارہ کوششیں اور بند ہونا {#retries-and-turning-off}

کوشش ناکام تب ہوتی ہے جب آپ کا سرور `2xx` کے سوا کچھ جواب دے، یا 10 سیکنڈ میں کوئی جواب نہ دے۔ ہر ایونٹ کی آٹھ کوششیں ہوتی ہیں: ایک فوراً، پھر ہر پچھلی کوشش کے 5 سیکنڈ، 5 منٹ، 30 منٹ، 2 گھنٹے، 5 گھنٹے، 10 گھنٹے اور 10 گھنٹے بعد، کل ملا کر تقریباً 27 گھنٹے۔ آٹھویں کے بعد وہ ایونٹ رک جاتا ہے، اور آپ اسے **ہم نے کیا بھیجا** سے دوبارہ بھیج سکتے ہیں۔

جب آپ کا سرور `410 Gone` جواب دے، یا 5 دن تک لگاتار ہر کوشش ناکام رہے، تو Eat This وہ پتہ بند کر دیتا ہے اور آپ کو ای میل کرتا ہے۔ سرور ٹھیک کریں، پھر **دوبارہ چالو کریں** دبائیں؛ نئے ایونٹ اسی وقت سے جانے لگتے ہیں، اور **ہم نے کیا بھیجا** سے کچھ نہیں کھوتا، جو 30 دن کا ریکارڈ رکھتا ہے۔

## پتے کا انتظام {#managing-an-address}

- **آزمائشی ایونٹ بھیجیں** صرف اسی پتے پر `webhook.test` بھیجتا ہے۔ اس کا جواب **ہم نے کیا بھیجا** میں نظر آتا ہے۔
- **ہم نے کیا بھیجا** میں ہر ایونٹ، آپ کے سرور کا جواب، اس میں لگا وقت اور یہ کون سی کوشش تھی، سب درج ہوتا ہے۔ **دوبارہ بھیجیں** کسی ایک کو دہراتا ہے۔
- **روکیں** سے ایونٹ رکے رہتے ہیں؛ وہ انتظار کرتے ہیں اور **دوبارہ شروع کریں** دبانے پر چلے جاتے ہیں۔
- **سیکرٹ بدلیں** سے نیا سیکرٹ بنتا ہے۔ 24 گھنٹے تک پرانا اور نیا دونوں ہر ایونٹ پر دستخط کرتے ہیں، اس لیے آپ کوئی ایونٹ کھوئے بغیر اسے بدل سکتے ہیں۔
- **ہٹائیں** سے اس پتے پر سب کچھ جانا بند ہو جاتا ہے۔
