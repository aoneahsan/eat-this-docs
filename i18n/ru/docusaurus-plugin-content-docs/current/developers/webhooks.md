---
title: "\"Вебхуки: события на ваш сервер\""
sidebar_label: "Вебхуки"
description: "\"Eat This сообщает вашему серверу, что продукт сохранён, время напоминания перенесено или начался план: события, данные, проверка подписи, повторы и отключение.\""
---

# Вебхуки

Eat This отправляет вашему серверу подписанный `POST` в тот момент, когда что-то меняется: сохранён продукт, перенесено напоминание, начался план. Добавьте адрес сервера в разделе [Настройки → Другие приложения → Вебхуки](https://eatthis.aoneahsan.com/settings/other-apps), отметьте события и проверяйте каждую подпись секретом, который даёт Eat This.

## Как добавить адрес {#adding-an-address}

1. Нажмите **Добавить адрес** и вставьте адрес своего сервера.
2. В разделе **Присылать мне** отметьте нужные события.
3. Нажмите **Добавить адрес** и скопируйте **секрет подписи** на свой сервер. Он начинается с `whsec_`. Мы сообщим по почте, что адрес добавлен.

Адрес должен начинаться с `https://`, на порту 443 или 8443, без имени и пароля внутри, и быть публичным: адрес в вашей собственной сети, частный адрес или сам Eat This не принимаются. Для добавления адреса и для повторного показа секрета действует [правило 10 минут](./access-keys.md#showing-a-key-again). В бесплатном плане 3 адреса, в Plus 20, в «Семье» 40.

## Что мы отправляем {#what-we-send}

У каждой отправки одно и то же тело:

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

В `data` те же поля, которые [API](./api.md) отдаёт для этой записи, и ничего больше. События из приложения и из API одинаковы: продукт, сохранённый на телефоне, отправляет `favourite.added` точно так же, как сохранённый скриптом.

| Событие | Когда | `data` |
|---|---|---|
| `favourite.added` | Продукт сохранён | `id` (продукта), `food_slug`, `food_name`, `created_at` |
| `favourite.removed` | Сохранённый продукт убран | то же самое |
| `reminder.created` | Время добавлено | `id`, `slot`, `at_local`, `is_on`, `created_at`, `updated_at` |
| `reminder.updated` | Время перенесено, включено или выключено | то же самое |
| `reminder.deleted` | Время убрано | то же самое |
| `preferences.updated` | Изменились питание, исключённые продукты, единицы, регион или тихие часы | только `id` |
| `plan.started` | Начался Plus или «Семья» | `id`, `plan`, `source`, `starts_at`, `ends_at`, `renews`, `created_at` |
| `plan.ended` | План закончился, в том числе раньше срока | то же самое |
| `household.member_joined` | Кто-то присоединился к вашей «Семье» | `id` (человека), `household_id`, `display_name`, `role`, `joined_at` |
| `household.member_left` | Кто-то покинул вашу «Семью» | то же самое |
| `webhook.test` | Вы нажали **Отправить тестовое событие** | `{ "message": "Test event" }` |

`preferences.updated` несёт только `id`: исключённые продукты — это сведения об аллергии, поэтому ваш сервер читает их своим ключом (`GET /v1/preferences`), а не находит в каждом журнале отправок. Событие о том, что кто-то присоединился к «Семье» или покинул её, получают все в этой «Семье» и сам этот человек.

## Как проверить подпись {#checking-the-signature}

У каждой отправки три заголовка, по [Standard Webhooks](https://www.standardwebhooks.com/):

| Заголовок | Что в нём |
|---|---|
| `webhook-id` | id события, `msg_…`, одинаковый при каждом повторе |
| `webhook-timestamp` | когда отправлена эта попытка, в секундах Unix |
| `webhook-signature` | `v1,` и HMAC-SHA256 в base64; две подписи через пробел, пока секрет заменяется |

Подпись — это HMAC-SHA256 от `webhook-id`, `.`, `webhook-timestamp`, `.` и необработанного тела; ключ — секрет после `whsec_`, декодированный из base64. Проверяйте её по телу ровно в том виде, в каком оно пришло, до любого разбора JSON, и отклоняйте метку времени, которая расходится больше чем на пять минут.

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

С Express берите тело необработанным, чтобы оно не сериализовалось заново:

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

Во Flask передайте `request.headers` и `request.get_data()`. Оба примера проверены на подписях, сделанных так же, как их делает Eat This, включая случай с двумя секретами. Официальные библиотеки Standard Webhooks тоже подходят.

## Как отвечать {#answering}

Ответьте любым `2xx` за 10 секунд, а потом делайте работу. Eat This не следует перенаправлениям и читает только начало вашего ответа. Храните обработанные `webhook-id`: повтор или **Отправить ещё раз** приходит с тем же id, и ваш сервер поймёт, что это повтор.

## Повторы и отключение {#retries-and-turning-off}

Попытка не удалась, если ваш сервер ответил чем угодно, кроме `2xx`, или не ответил за 10 секунд. У каждого события восемь попыток: сразу, а затем через 5 секунд, 5 минут, 30 минут, 2 часа, 5 часов, 10 часов и 10 часов после предыдущей, всего около 27 часов. После восьмой это событие останавливается, и отправить его снова можно из раздела **Что мы отправили**.

Eat This выключает адрес и пишет вам на почту, если ваш сервер ответил `410 Gone` или если отправки не удавались 5 дней без перерыва. Исправьте сервер и нажмите **Включить снова**: новые события пойдут с этого момента, и ничего не пропадёт из раздела **Что мы отправили**, где хранятся 30 дней.

## Управление адресом {#managing-an-address}

- **Отправить тестовое событие** отправляет `webhook.test` только на этот адрес. Ответ появится в разделе **Что мы отправили**.
- **Что мы отправили** перечисляет каждое событие, ответ вашего сервера, сколько он занял и какая это была попытка. **Отправить ещё раз** повторяет одно событие.
- **Пауза** удерживает события; они ждут и уходят, когда вы нажмёте **Продолжить**.
- **Заменить секрет** создаёт новый. 24 часа каждое событие подписывают оба секрета, старый и новый, поэтому заменить его можно, ничего не пропустив.
- **Убрать** останавливает всё на этот адрес.
