---
title: 開発者向けEat This
description: Eat Thisのお気に入り、リマインダーの時刻、食事の設定を、スクリプト、ClaudeやChatGPT、自分のサーバー、カレンダーから使えます。すべてのプランに対応しています。
---

# 開発者向けEat This

**保存した食品、リマインダーの時刻、食事の設定を、Eat Thisの外から使えます。** スクリプトで1週間分の買い物リストをお気に入りに保存する。Claudeに昼のリマインダーを1:30に変えてもらう。食品を保存した瞬間を自分のサーバーで受け取る。リマインダーの時刻をカレンダーに表示する。どれも[設定 → ほかのアプリ](https://eatthis.aoneahsan.com/settings/other-apps)にあり、無料を含むすべてのプランで使えます。

## 4つの方法 {#four-ways-in}

| 方法 | できること | 読む |
|---|---|---|
| アクセスキーとAPI | 自作のスクリプトやアプリから、自分のデータを自分と同じように読み取り、変更します | [アクセスキー](./access-keys.md)、[API](./api.md) |
| アシスタント | Claude、ChatGPT、Claude Code、Cursorに「パニールをお気に入りに保存して」と頼みます | [アシスタント](./assistants.md) |
| Webhook | 何かが変わると、Eat Thisが自分のサーバーに知らせます | [Webhook](./webhooks.md) |
| カレンダーフィード | リマインダーの時刻を、Google カレンダーかApple カレンダーに毎日の予定として表示します | [カレンダーフィード](./calendar-feed.md) |

## 外部のアプリが使える範囲 {#what-an-outside-app-can-reach}

| | 対象 | 理由 |
|---|---|---|
| **読み取りと変更** | お気に入り、リマインダーの時刻、食事の設定 | ご自身のものだからです。アプリは、ご自身がEat Thisでできることをします |
| **読み取りのみ** | プランと今日の利用状況、ファミリー | ファミリーにはほかの人も入っているため、変更できるのはEat This自身だけです |
| **誰でも** | 食品、栄養素、不調 | 公開情報です。どのキーもアシスタントも読み取れます |
| **使えないもの** | プランやお支払い、メールアドレス、2段階ログイン、ほかの人のアカウント | これらを許可するチェック項目はありません |

削除は、チェックを入れないかぎりオフです。外部から削除できるのは、自分が保存した食品とリマインダーの時刻だけです。アシスタントが削除を求めたときは、Eat Thisで**削除**を押すまで何もなくなりません（[そのしくみ](./assistants.md#removing-things-waits-for-you)）。

APIが返すのは、決められたフィールドだけです。あとからEat Thisに加わったフィールドは、公開すると決めるまで非公開のままです。そのため、ファミリーのメンバーのメールアドレス、招待コード、支払った金額、質問の文面が外部のアプリに見えることは決してありません。

## プランごとの上限 {#limits-on-each-plan}

| | 無料 | Plus | ファミリー |
|---|---|---|---|
| アクセスキー | 5 | 25 | 50 |
| 1日のリクエスト | 5,000 | 50,000 | 100,000 |
| Webhookのアドレス | 3 | 20 | 40 |
| アシスタントの接続 | 3 | 10 | 25 |
| カレンダーフィード | 2 | 10 | 20 |

ファミリーの数値は、メンバー1人あたりです。1日のリクエストは、すべてのキーとアシスタントの合計で数え、UTCの午前0時にリセットされます。キーごとに1分間120回までの制限もあるので、ループから抜けられなくなったスクリプトは自動で止まります。使った数は、**設定 → ほかのアプリ → プランの使用状況**で確認できます。

## 機械向けの情報 {#for-machines}

- OpenAPI：[`/v1/openapi.json`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json)。同じ内容のMarkdown版は[`/v1/openapi.md`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.md)にあります。
- MCPサーバー：`https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp`。ログインの詳細は[`/.well-known/oauth-protected-resource`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp/.well-known/oauth-protected-resource)にあります。

不調や食品についてここから返る内容は、アプリと同じく、提案であり、診断ではありません。
