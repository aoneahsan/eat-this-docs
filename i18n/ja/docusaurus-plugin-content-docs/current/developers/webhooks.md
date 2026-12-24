---
title: "Webhook：サーバーに届くイベント"
sidebar_label: Webhook
description: "食品の保存、リマインダーの変更、プランの開始などを、Eat Thisがサーバーに知らせます。イベントの種類、中身、署名の確認、再送、停止のしくみを説明します。"
---

# Webhook

食品が保存された、リマインダーが変わった、プランが始まった。何かが変わった瞬間に、Eat Thisが署名つきの`POST`をサーバーへ送ります。[設定 → ほかのアプリ → Webhook](https://eatthis.aoneahsan.com/settings/other-apps)でサーバーのアドレスを追加し、送ってほしいイベントにチェックを入れ、Eat Thisが発行するシークレットで署名を確かめてください。

## アドレスを追加する {#adding-an-address}

1. **アドレスを追加**を押し、サーバーのアドレスを貼り付けます。
2. **送ってほしいもの**で、受け取りたいイベントにチェックを入れます。
3. **アドレスを追加**を押し、**署名シークレット**をサーバーにコピーします。`whsec_`で始まります。アドレスが追加されたことをメールでお知らせします。

アドレスは`https://`で始まり、ポートは443か8443、名前やパスワードを含まない公開のものでなければなりません。ご自身のネットワーク内のアドレス、非公開のアドレス、Eat This自身のアドレスは受けつけません。アドレスを追加するときも、あとでシークレットをもう一度表示するときも、[10分のルール](./access-keys.md#showing-a-key-again)が当てはまります。使えるアドレスは、無料で3つ、Plusで20、ファミリーで40です。

## 送る内容 {#what-we-send}

どの送信も、本文は同じ形です。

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

`data`に入るのは、その記録について[API](./api.md)が返すものと同じフィールドだけです。アプリからの操作でもAPIからの操作でも、イベントは変わりません。スマートフォンで食品を保存しても、スクリプトで保存しても、同じ`favourite.added`が届きます。

| イベント | いつ | `data` |
|---|---|---|
| `favourite.added` | 食品が保存された | `id`（食品のID）、`food_slug`、`food_name`、`created_at` |
| `favourite.removed` | 保存した食品が削除された | 同上 |
| `reminder.created` | 時刻が追加された | `id`、`slot`、`at_local`、`is_on`、`created_at`、`updated_at` |
| `reminder.updated` | 時刻が変更された、またはオン・オフが切り替わった | 同上 |
| `reminder.deleted` | 時刻が削除された | 同上 |
| `preferences.updated` | 食事スタイル、除く食品、単位、地域、通知しない時間帯のどれかが変わった | `id`のみ |
| `plan.started` | Plusかファミリーが始まった | `id`、`plan`、`source`、`starts_at`、`ends_at`、`renews`、`created_at` |
| `plan.ended` | プランが終わった（途中で終わった場合も） | 同上 |
| `household.member_joined` | ファミリーに誰かが加わった | `id`（その人のID）、`household_id`、`display_name`、`role`、`joined_at` |
| `household.member_left` | ファミリーから誰かが抜けた | 同上 |
| `webhook.test` | **テストイベントを送る**を押した | `{ "message": "Test event" }` |

`preferences.updated`で送るのは`id`だけです。除く食品はアレルギーに関わる情報なので、送信の記録に毎回残すのではなく、サーバーが自分のキーで読み取るようにしています（`GET /v1/preferences`）。ファミリーへの参加と脱退は、そのファミリーの全員と、参加または脱退した本人に送ります。

## 署名を確かめる {#checking-the-signature}

どの送信にも、[Standard Webhooks](https://www.standardwebhooks.com/)に沿った3つのヘッダーがつきます。

| ヘッダー | 内容 |
|---|---|
| `webhook-id` | イベントのID。`msg_…`の形で、再送しても変わりません |
| `webhook-timestamp` | この送信を行った時刻（Unix秒） |
| `webhook-signature` | `v1,`とbase64のHMAC-SHA256。シークレットの交換中は、空白区切りで2つ入ります |

署名は、`webhook-id`、`.`、`webhook-timestamp`、`.`、受け取ったままの本文をつなげたもののHMAC-SHA256です。鍵には、`whsec_`より後ろをbase64でデコードしたものを使います。JSONとして解析する前に、届いたままの本文で確かめ、時刻が5分を超えてずれているものは拒否してください。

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

Expressでは、本文が組み直されないように、加工前のまま受け取ります。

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

Flaskでは、`request.headers`と`request.get_data()`を渡します。どちらの例も、シークレットが2つある場合を含め、Eat Thisと同じ方法で作った署名で確認済みです。公式のStandard Webhooksライブラリも使えます。

## 応答する {#answering}

10秒以内に`2xx`で応答し、処理はそのあとに行ってください。Eat Thisはリダイレクトをたどらず、応答は最初の部分だけを読みます。処理した`webhook-id`は記録しておいてください。再送でも**送り直す**でも同じIDが届くので、サーバー側で重複だとわかります。

## 再送と停止 {#retries-and-turning-off}

サーバーが`2xx`以外で応答したとき、または10秒以内に応答しないとき、その送信は失敗になります。イベントごとに8回まで送ります。最初はすぐに、その後は前回から5秒、5分、30分、2時間、5時間、10時間、10時間の間隔で、全部で約27時間です。8回目のあと、そのイベントの送信は止まりますが、**送信の記録**から送り直せます。

サーバーが`410 Gone`で応答したとき、または5日間途切れずに失敗が続いたとき、Eat Thisはアドレスをオフにしてメールでお知らせします。サーバーを直したら、**もう一度オンにする**を押してください。それ以降の新しいイベントが送られます。**送信の記録**は30日間残り、失われるものはありません。

## アドレスを管理する {#managing-an-address}

- **テストイベントを送る**：`webhook.test`をそのアドレスだけに送ります。応答は**送信の記録**に表示されます。
- **送信の記録**：イベントごとに、サーバーの応答、かかった時間、何回目の送信かがわかります。**送り直す**で、もう一度送れます。
- **一時停止**：イベントを止めておきます。**再開**を押すと、待っていた分が送られます。
- **シークレットを交換**：新しいシークレットを作ります。24時間は、古いシークレットと新しいシークレットの両方ですべてのイベントに署名するので、取りこぼしなく差し替えられます。
- **削除**：そのアドレスへの送信をすべて止めます。
