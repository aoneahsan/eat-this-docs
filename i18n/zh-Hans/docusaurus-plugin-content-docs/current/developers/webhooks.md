---
title: "Webhook：发送到你服务器的事件"
sidebar_label: "Webhook"
description: "食物被收藏、提醒时间被调整或方案开始时，让 Eat This 通知你的服务器：每种事件、内容、签名核验、重试和关闭。"
---

# Webhook

一有内容变动，Eat This 就向你的服务器发送一个签名的 `POST`：收藏了食物、调整了提醒、方案开始。在[设置 → 其他应用 → Webhook](https://eatthis.aoneahsan.com/settings/other-apps) 里添加你服务器的地址，勾选要发送的事件，并用 Eat This 给你的密钥核验每个签名。

## 添加地址 {#adding-an-address}

1. 按**添加地址**，粘贴你服务器的地址。
2. 在**发送这些事件**里，勾选你想要的事件。
3. 按**添加地址**，把**签名密钥**复制到你的服务器。它以 `whsec_` 开头。我们会发邮件告诉你添加了一个地址。

地址必须是 `https://`，端口 443 或 8443，里面不能带用户名或密码，而且必须是公开的：你自己网络里的地址、私有地址，或 Eat This 自己的地址，都会被拒绝。添加地址，以及之后再次显示它的密钥，都遵循 [10 分钟规则](./access-keys.md#showing-a-key-again)。免费版可以有 3 个地址，Plus 20 个，家庭版 40 个。

## 我们发送什么 {#what-we-send}

每次发送的正文结构都一样：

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

`data` 里的字段和 [API](./api.md) 对那条记录返回的一样，不会更多。来自应用和来自 API 的事件没有区别：在手机上收藏食物，和用脚本收藏一样，都会发送 `favourite.added`。

| 事件 | 什么时候 | `data` |
|---|---|---|
| `favourite.added` | 收藏了一种食物 | `id`（食物的）、`food_slug`、`food_name`、`created_at` |
| `favourite.removed` | 移除了收藏的食物 | 同上 |
| `reminder.created` | 添加了时间 | `id`、`slot`、`at_local`、`is_on`、`created_at`、`updated_at` |
| `reminder.updated` | 调整了时间，或者开启、关闭 | 同上 |
| `reminder.deleted` | 移除了时间 | 同上 |
| `preferences.updated` | 饮食、不吃的食物、单位、地区或安静时段有变动 | 只有 `id` |
| `plan.started` | Plus 或家庭版开始 | `id`、`plan`、`source`、`starts_at`、`ends_at`、`renews`、`created_at` |
| `plan.ended` | 方案结束，包括提前结束 | 同上 |
| `household.member_joined` | 有人加入你的家庭版 | `id`（那个人的）、`household_id`、`display_name`、`role`、`joined_at` |
| `household.member_left` | 有人离开你的家庭版 | 同上 |
| `webhook.test` | 你按了**发送测试事件** | `{ "message": "Test event" }` |

`preferences.updated` 只带 `id`：你不吃的食物属于过敏信息，所以由你的服务器用自己的密钥去读取（`GET /v1/preferences`），而不是出现在每条发送日志里。家庭版有人加入或离开时，会通知家庭版里的每个人，以及加入或离开的那个人。

## 核验签名 {#checking-the-signature}

每次发送都带有三个请求头，遵循 [Standard Webhooks](https://www.standardwebhooks.com/)：

| 请求头 | 内容 |
|---|---|
| `webhook-id` | 事件的 id，`msg_…`，每次重试都相同 |
| `webhook-timestamp` | 这次尝试的发送时间，Unix 秒 |
| `webhook-signature` | `v1,` 加上 base64 的 HMAC-SHA256；更换密钥期间有两个，用空格隔开 |

签名是对 `webhook-id`、`.`、`webhook-timestamp`、`.` 和原始正文计算的 HMAC-SHA256，密钥是 `whsec_` 之后的部分经 base64 解码得到的内容。请用收到的原样正文核验，在解析 JSON 之前进行，并拒绝相差超过五分钟的时间戳。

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

使用 Express 时，请取原始正文，以免它被重新序列化：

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

在 Flask 里，传入 `request.headers` 和 `request.get_data()`。两个示例都用按 Eat This 方式生成的签名核对过，包括同时有两个密钥的情况。官方的 Standard Webhooks 库也能用。

## 回应 {#answering}

在 10 秒内用任何 `2xx` 回应，然后再做处理。Eat This 不跟随重定向，也只读取你回应的开头。请保存处理过的 `webhook-id`：重试或**重新发送**会使用同一个 id，这样你的服务器就能认出重复的事件。

## 重试和关闭 {#retries-and-turning-off}

你的服务器返回 `2xx` 以外的任何结果，或 10 秒内没有回应，这次尝试就算失败。每个事件尝试八次：第一次立即发送，之后依次在前一次的 5 秒、5 分钟、30 分钟、2 小时、5 小时、10 小时和 10 小时后，总共约 27 小时。第八次之后，这个事件就停止了，你可以从**发送记录**里重新发送。

当你的服务器返回 `410 Gone`，或发送连续失败 5 天时，Eat This 会关闭这个地址，并发邮件告诉你。修好服务器，再按**重新开启**；新事件从那时起继续发送，**发送记录**里什么都不会丢，它保留 30 天。

## 管理地址 {#managing-an-address}

- **发送测试事件**只向那个地址发送 `webhook.test`。回应显示在**发送记录**里。
- **发送记录**列出每个事件、你服务器的回应、用了多长时间，以及是第几次尝试。**重新发送**会再发一次。
- **暂停**会留住事件；它们等着，你按**恢复**后就会发出。
- **更换密钥**会生成新的密钥。24 小时内，新旧两个密钥都会给每个事件签名，所以你可以从容替换，一个都不漏。
- **移除**会停止向那个地址发送任何内容。
