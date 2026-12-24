---
title: "वेबहुक: आपके सर्वर तक इवेंट"
sidebar_label: वेबहुक
description: "चीज़ सहेजी जाए, रिमाइंडर बदले या प्लान शुरू हो, तो Eat This आपके सर्वर को बताए: हर इवेंट, उसका डेटा, हस्ताक्षर की जाँच, दोबारा कोशिशें और बंद होना।"
---

# वेबहुक

कुछ भी बदलते ही Eat This आपके सर्वर को हस्ताक्षर वाला `POST` भेजता है: चीज़ सहेजी गई, रिमाइंडर बदला, प्लान शुरू हुआ। अपने सर्वर का पता
[सेटिंग → दूसरे ऐप → वेबहुक](https://eatthis.aoneahsan.com/settings/other-apps) में जोड़ें, जो इवेंट भेजने हैं उन पर निशान लगाएँ, और
हर हस्ताक्षर को Eat This के दिए सीक्रेट से जाँचें।

## पता जोड़ना {#adding-an-address}

1. **पता जोड़ें** दबाएँ और अपने सर्वर का पता पेस्ट करें।
2. **मुझे ये भेजें** में उन इवेंट पर निशान लगाएँ जो चाहिए।
3. **पता जोड़ दें** दबाएँ और **साइनिंग सीक्रेट** अपने सर्वर में कॉपी करें। वह `whsec_` से शुरू होता है। हम आपको ईमेल से
   बताते हैं कि पता जुड़ा।

पता `https://` पर, पोर्ट 443 या 8443 का होना चाहिए, उसमें नाम या पासवर्ड न हो, और वह सार्वजनिक हो: आपके अपने नेटवर्क का पता, निजी
पता या ख़ुद Eat This का पता नहीं लिया जाता। पता जोड़ने और बाद में उसका सीक्रेट फिर देखने पर
[10 मिनट वाला नियम](./access-keys.md#showing-a-key-again) लागू है। मुफ़्त में 3 पते रखे जा सकते हैं, Plus में 20 और परिवार प्लान में 40।

## हम क्या भेजते हैं {#what-we-send}

हर बार भेजे जाने वाले डेटा की बनावट एक ही है:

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

`data` में वही फ़ील्ड होते हैं जो [API](./api.md) उस रिकॉर्ड के लिए देता है, उससे ज़्यादा नहीं। ऐप और API से आने वाले इवेंट एक जैसे हैं:
फ़ोन पर सहेजी गई चीज़ भी `favourite.added` भेजती है, ठीक जैसे स्क्रिप्ट से सहेजी गई।

| इवेंट | कब | `data` |
|---|---|---|
| `favourite.added` | कोई चीज़ सहेजी जाए | `id` (चीज़ की), `food_slug`, `food_name`, `created_at` |
| `favourite.removed` | सहेजी हुई चीज़ हटाई जाए | वही |
| `reminder.created` | कोई समय जुड़े | `id`, `slot`, `at_local`, `is_on`, `created_at`, `updated_at` |
| `reminder.updated` | कोई समय बदले, चालू हो या बंद हो | वही |
| `reminder.deleted` | कोई समय हटे | वही |
| `preferences.updated` | खान-पान, हटाई हुई चीज़ें, इकाइयाँ, इलाक़ा या शांत समय बदले | सिर्फ़ `id` |
| `plan.started` | Plus या परिवार प्लान शुरू हो | `id`, `plan`, `source`, `starts_at`, `ends_at`, `renews`, `created_at` |
| `plan.ended` | कोई प्लान ख़त्म हो, समय से पहले भी | वही |
| `household.member_joined` | कोई आपके परिवार प्लान में जुड़े | `id` (व्यक्ति की), `household_id`, `display_name`, `role`, `joined_at` |
| `household.member_left` | कोई आपका परिवार प्लान छोड़े | वही |
| `webhook.test` | आप **टेस्ट इवेंट भेजें** दबाएँ | `{ "message": "Test event" }` |

`preferences.updated` में सिर्फ़ `id` होती है: हटाई हुई चीज़ें एलर्जी की जानकारी हैं, इसलिए वे हर डिलीवरी के लॉग में मिलने की जगह आपका सर्वर
उन्हें अपनी एक्सेस की से पढ़ता है (`GET /v1/preferences`)। परिवार प्लान में किसी के जुड़ने या छोड़ने की ख़बर उस परिवार के हर व्यक्ति को
जाती है, और उसे भी जो जुड़ा या जिसने छोड़ा।

## हस्ताक्षर जाँचना {#checking-the-signature}

हर डिलीवरी में तीन हेडर होते हैं, [Standard Webhooks](https://www.standardwebhooks.com/) के मुताबिक़:

| हेडर | उसमें क्या है |
|---|---|
| `webhook-id` | इवेंट की id, `msg_…`, जो हर दोबारा कोशिश में वही रहती है |
| `webhook-timestamp` | यह कोशिश कब भेजी गई, Unix सेकंड में |
| `webhook-signature` | `v1,` और base64 HMAC-SHA256; सीक्रेट बदलते समय दो, बीच में ख़ाली जगह के साथ |

हस्ताक्षर `webhook-id`, `.`, `webhook-timestamp`, `.` और कच्ची बॉडी का HMAC-SHA256 है, जिसकी कुंजी सीक्रेट का `whsec_` के बाद वाला
हिस्सा है, base64 से डिकोड किया हुआ। इसे JSON में बदलने से पहले, ठीक उसी बॉडी से मिलाएँ जो आई है, और पाँच मिनट से ज़्यादा इधर-उधर का
टाइमस्टैम्प न लें।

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

Express में बॉडी कच्ची लें, ताकि वह दोबारा न लिखी जाए:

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

Flask में `request.headers` और `request.get_data()` दें। दोनों नमूने उन हस्ताक्षरों से जाँचे गए हैं जो ठीक Eat This की तरह बनाए गए थे,
दो सीक्रेट वाली हालत समेत। Standard Webhooks की आधिकारिक लाइब्रेरी भी चलती हैं।

## जवाब देना {#answering}

10 सेकंड के भीतर कोई भी `2xx` जवाब दें, फिर अपना काम करें। Eat This रीडायरेक्ट के पीछे नहीं जाता और आपके जवाब का सिर्फ़ शुरुआती हिस्सा
पढ़ता है। जो `webhook-id` निपटा चुके हैं उन्हें याद रखें: दोबारा कोशिश, या **फिर भेजें**, उसी id को दोहराती है, ताकि आपका सर्वर पहचान
ले कि यह दोहराव है।

## दोबारा कोशिशें और बंद होना {#retries-and-turning-off}

कोशिश तब नाकाम मानी जाती है जब आपका सर्वर `2xx` के अलावा कुछ भी जवाब दे, या 10 सेकंड में कोई जवाब न दे। हर इवेंट के लिए आठ कोशिशें
होती हैं: तुरंत, फिर पिछली के 5 सेकंड, 5 मिनट, 30 मिनट, 2 घंटे, 5 घंटे, 10 घंटे और 10 घंटे बाद, कुल क़रीब 27 घंटे में। आठवीं के बाद वह
इवेंट रुक जाता है, और उसे **हमने क्या भेजा** से फिर भेजा जा सकता है।

आपका सर्वर `410 Gone` जवाब दे, या 5 दिन तक लगातार हर डिलीवरी नाकाम हो, तो Eat This पता बंद कर देता है और आपको ईमेल करता है। सर्वर ठीक
करें, फिर **वापस चालू करें** दबाएँ; नए इवेंट तभी से जाने लगते हैं, और **हमने क्या भेजा** से कुछ नहीं खोता, जो 30 दिन का रिकॉर्ड रखता है।

## पता सँभालना {#managing-an-address}

- **टेस्ट इवेंट भेजें** सिर्फ़ उसी पते पर `webhook.test` भेजता है। उसका जवाब **हमने क्या भेजा** में दिखता है।
- **हमने क्या भेजा** में हर इवेंट, आपके सर्वर का जवाब, कितना समय लगा और वह कौन-सी कोशिश थी, यह सब लिखा होता है। **फिर भेजें**
  किसी एक को दोहराता है।
- **रोकें** इवेंट को रोक रखता है; वे इंतज़ार करते हैं और **फिर शुरू करें** दबाने पर जाते हैं।
- **सीक्रेट बदलें** नया सीक्रेट बनाता है। 24 घंटे तक हर इवेंट पर पुराने और नए, दोनों सीक्रेट से हस्ताक्षर होता है, ताकि बदलते समय
  एक भी इवेंट न छूटे।
- **हटाएँ** उस पते पर सब कुछ बंद कर देता है।
