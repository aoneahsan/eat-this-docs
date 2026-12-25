---
title: "ويب هوك: أحداث تُرسل إلى خادمك"
sidebar_label: ويب هوك
description: "اجعل Eat This يخبر خادمك حين يُحفظ طعام أو يُنقل وقت تذكير أو تبدأ خطة: كل حدث ومحتواه، والتحقق من التوقيع، وإعادة المحاولة، والإيقاف."
---

# ويب هوك

يرسل Eat This إلى خادمك طلب `POST` موقّعًا لحظة يتغير شيء: حُفظ طعام، أو نُقل تذكير، أو بدأت خطة. أضف عنوان خادمك من [الإعدادات ← تطبيقات أخرى ← ويب هوك](https://eatthis.aoneahsan.com/settings/other-apps)، وحدد الأحداث التي تريد إرسالها، وتحقق من كل توقيع بالسر الذي يعطيك إياه Eat This.

## إضافة عنوان {#adding-an-address}

1. اضغط **إضافة عنوان** والصق عنوان خادمك.
2. تحت **أرسل إليّ هذه** حدد الأحداث التي تريدها.
3. اضغط **إضافة العنوان** وانسخ **سر التوقيع** إلى خادمك. يبدأ بـ `whsec_`. ونرسل إليك بريدًا إلكترونيًا يفيد بإضافة عنوان.

يجب أن يكون العنوان `https://` على المنفذ 443 أو 8443، من دون اسم أو كلمة مرور فيه، ويجب أن يكون عامًا: يُرفض العنوان الموجود على شبكتك الخاصة، والعنوان الخاص، وعنوان Eat This نفسه. وتتبع إضافة العنوان وإظهار سره لاحقًا [قاعدة الدقائق الـ10](./access-keys.md#showing-a-key-again). يتسع المجاني لـ3 عناوين، وPlus لـ20، والعائلة لـ40.

## ما نرسله {#what-we-send}

لكل عملية إرسال المحتوى نفسه شكلًا:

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

يحمل `data` الحقول نفسها التي تعطيها [واجهة API](./api.md) لذلك السجل، ولا شيء أكثر. والأحداث من التطبيق ومن الواجهة واحدة: الطعام الذي تحفظه على هاتفك يرسل `favourite.added` كما يفعل الطعام الذي يحفظه سكربت.

| الحدث | متى | `data` |
|---|---|---|
| `favourite.added` | حُفظ طعام | `id` (للطعام)،‏ `food_slug`،‏ `food_name`،‏ `created_at` |
| `favourite.removed` | أُزيل طعام محفوظ | الحقول نفسها |
| `reminder.created` | أُضيف وقت | `id`،‏ `slot`،‏ `at_local`،‏ `is_on`،‏ `created_at`،‏ `updated_at` |
| `reminder.updated` | نُقل وقت أو شُغّل أو أُوقف | الحقول نفسها |
| `reminder.deleted` | أُزيل وقت | الحقول نفسها |
| `preferences.updated` | تغيّر النظام الغذائي أو الأطعمة المستبعدة أو الوحدات أو المنطقة أو ساعات الهدوء | `id` فقط |
| `plan.started` | بدأت خطة Plus أو العائلة | `id`،‏ `plan`،‏ `source`،‏ `starts_at`،‏ `ends_at`،‏ `renews`،‏ `created_at` |
| `plan.ended` | انتهت خطة، ولو قبل موعدها | الحقول نفسها |
| `household.member_joined` | انضم شخص إلى عائلتك | `id` (للشخص)،‏ `household_id`،‏ `display_name`،‏ `role`،‏ `joined_at` |
| `household.member_left` | غادر شخص عائلتك | الحقول نفسها |
| `webhook.test` | ضغطت **إرسال حدث تجريبي** | `{ "message": "Test event" }` |

لا يحمل `preferences.updated` إلا `id`: الأطعمة التي تستبعدها معلومات عن الحساسية، لذلك يقرؤها خادمك بمفتاحه الخاص (`GET /v1/preferences`) بدل أن يجدها في كل سجل إرسال. ويصل حدث الانضمام إلى العائلة أو مغادرتها إلى كل من فيها، وإلى الشخص الذي انضم أو غادر.

## التحقق من التوقيع {#checking-the-signature}

تحمل كل عملية إرسال ثلاث ترويسات، وفق [Standard Webhooks](https://www.standardwebhooks.com/):

| الترويسة | ما فيها |
|---|---|
| `webhook-id` | معرّف الحدث، `msg_…`، وهو نفسه في كل إعادة محاولة |
| `webhook-timestamp` | متى أُرسلت هذه المحاولة، بثواني Unix |
| `webhook-signature` | `v1,` ثم توقيع HMAC-SHA256 بترميز base64، أو توقيعان تفصل بينهما مسافة أثناء استبدال السر |

التوقيع هو HMAC-SHA256 لما يلي بالترتيب: `webhook-id` ثم `.` ثم `webhook-timestamp` ثم `.` ثم المحتوى الخام، ومفتاحه السر الذي يلي `whsec_` بعد فك ترميز base64. تحقق منه على المحتوى كما وصل تمامًا، قبل أي تحليل لـJSON، وارفض أي طابع زمني يبتعد أكثر من خمس دقائق.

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

مع Express، خذ المحتوى خامًا كي لا تُعاد كتابته:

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

في Flask، مرّر `request.headers` و`request.get_data()`. راجعنا المثالين على توقيعات أُنشئت بالطريقة التي ينشئها بها Eat This، ومنها حالة السرّين. وتعمل أيضًا مكتبات Standard Webhooks الرسمية.

## الرد {#answering}

رد بأي رمز `2xx` خلال 10 ثوانٍ، ثم نفّذ العمل. لا يتبع Eat This عمليات إعادة التوجيه، ولا يقرأ إلا بداية ردك. احتفظ بقيم `webhook-id` التي عالجتها: تكرر إعادة المحاولة، أو **إرسال مرة أخرى**، المعرّف نفسه، فيعرف خادمك أنه تكرار.

## إعادة المحاولة والإيقاف {#retries-and-turning-off}

تفشل المحاولة حين يرد خادمك بأي شيء غير `2xx`، أو لا يرد خلال 10 ثوانٍ. ولكل حدث ثماني محاولات: الأولى على الفور، ثم بعد 5 ثوانٍ، ثم 5 دقائق، ثم 30 دقيقة، ثم ساعتين (2)، ثم 5 ساعات، ثم 10 ساعات، ثم 10 ساعات، كل منها بعد المحاولة التي قبلها، أي نحو 27 ساعة في المجموع. وبعد الثامنة يتوقف ذلك الحدث، ويمكنك إرساله مرة أخرى من **ما أرسلناه**.

يوقف Eat This العنوان ويرسل إليك بريدًا إلكترونيًا حين يرد خادمك بـ `410 Gone`، أو حين يفشل الإرسال من دون انقطاع طوال 5 أيام. أصلح الخادم، ثم اضغط **تشغيل من جديد**. تُرسل الأحداث الجديدة من تلك اللحظة، ولا يضيع شيء من **ما أرسلناه** الذي يحتفظ بـ30 يومًا.

## إدارة عنوان {#managing-an-address}

- يرسل **إرسال حدث تجريبي** الحدث `webhook.test` إلى ذلك العنوان وحده. ويظهر رده تحت **ما أرسلناه**.
- يعرض **ما أرسلناه** كل حدث ورد خادمك عليه وكم استغرق وأي محاولة كانت. ويكرر **إرسال مرة أخرى** واحدًا منها.
- يحتجز **إيقاف مؤقت** الأحداث، فتنتظر وتُرسل حين تضغط **استئناف**.
- ينشئ **استبدال السر** سرًا جديدًا. وعلى مدى 24 ساعة يوقّع السر القديم والجديد كل حدث، فيمكنك التبديل من دون أن يفوتك حدث.
- يوقف **إزالة** كل شيء إلى ذلك العنوان.
