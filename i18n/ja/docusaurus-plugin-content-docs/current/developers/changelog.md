---
title: 開発者向けの変更履歴
description: Eat Thisを使うスクリプト、アシスタント、Webhook、カレンダーフィードに関わる変更を、新しい順に載せています。最初の記録は、2026年11月21日の外部アプリ対応です。
---

# 開発者向けの変更履歴

## 2026-11-21：外部アプリへの対応 {#2026-11-21-the-open-platform}

Eat Thisを、すべてのプランで、アプリの外からも使えるようになりました。

- **API v1**（`https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1`）：お気に入り、リマインダーの時刻、食事の設定は読み取りと変更、プラン、利用状況、ファミリーは読み取り、食品、栄養素、不調はどのキーでも読み取れます。OpenAPIは`/v1/openapi.json`にあります。[API](./api.md)をご覧ください。
- **アクセスキー**（`et_pat_…`）：キーごとにできることを選べ、期限があり、交換時は古いキーも24時間使えます。もう一度表示できるのは、10分のルールの範囲です。[アクセスキー](./access-keys.md)をご覧ください。
- **MCPサーバー**：Claude、ChatGPT、Claude Code、Cursorに対応。削除は、ご本人の確認を待ちます。[アシスタント](./assistants.md)をご覧ください。
- **Webhook**：イベントは10種類で、Standard Webhooksで署名します。[Webhook](./webhooks.md)をご覧ください。
- **カレンダーフィード**：リマインダーの時刻を配信します。[カレンダーフィード](./calendar-feed.md)をご覧ください。
- **2段階ログイン**：誰でも選べ、スタッフには必須です。[2段階ログイン](./two-step-sign-in.md)をご覧ください。
