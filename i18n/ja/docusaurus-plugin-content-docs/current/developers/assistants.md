---
title: AIアシスタントをEat Thisに接続する
sidebar_label: Claude、ChatGPT、Claude Code、Cursorを接続
description: Eat ThisのMCPサーバーをClaude、ChatGPT、Claude Code、Cursorに追加し、アシスタントに許可することを選びます。削除の依頼の確認と、接続の解除も説明します。
---

# Claude、ChatGPT、Claude Code、Cursorを接続

アシスタントにアドレスをひとつ追加し、求められたらEat Thisにログインして、許可することにチェックを入れます。そのあとは「パニールをお気に入りに保存して」「昼のリマインダーを1:30に変えて」のように頼むと、Eat Thisに反映してくれます。アドレスはこちらです。

```text
https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
```

アドレスは誰でも同じで、ログインすることで自分のアカウントに結びつきます。手順は[設定 → ほかのアプリ → アシスタントを接続](https://eatthis.aoneahsan.com/settings/other-apps)にもあります。

## Claude {#claude}

1. Claudeで**Settings**、**Connectors**の順に開き、**Add custom connector**を選びます。
2. 名前をEat Thisにして、上のアドレスを貼り付けます。
3. **Connect**を押すとEat Thisが開きます。Claudeに許可することにチェックを入れて、**許可**を押します。

## ChatGPT {#chatgpt}

1. ChatGPTで**Settings**、**Apps & Connectors**、**Advanced**の順に開き、**Developer mode**をオンにします。
2. **Create**を選び、名前をEat Thisにして、アドレスを貼り付け、**OAuth**を選びます。
3. **Create**を押します。求められたらEat Thisにログインし、ChatGPTに許可することにチェックを入れて許可します。

## Claude Code {#claude-code}

1. ターミナルで次を実行します。

   ```bash
   claude mcp add --transport http eat-this https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
   ```

2. Claude Codeを起動して`/mcp`と入力し、**eat-this**を選んで**Authenticate**を選びます。
3. ブラウザでEat Thisが開きます。許可することにチェックを入れて許可します。

## Cursor {#cursor}

1. **Cursor Settings**、**MCP**の順に開き、**Add new MCP server**を選びます。
2. `mcpServers`の下に`eat-this`を追加します。

   ```json
   {
     "mcpServers": {
       "eat-this": { "url": "https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp" }
     }
   }
   ```

3. Cursorでeat-thisの横に**Needs login**と表示されます。それを押し、Eat Thisで許可します。

## 許可する内容 {#what-you-approve}

Eat This自身のページに、どのアプリが求めているか、許可のあとにどこへ戻るかが表示されます。読み取りにはチェックが入っています。変更と削除を許可するかどうかは、[アクセスキー](./access-keys.md#what-a-key-may-do)と同じ一覧から、ご自身で決めます。ファミリーは読み取りのみです。プラン、お支払い、メールアドレス、2段階ログインには決してアクセスできません。**この接続の名前**で好きな名前をつけられ、プランで使える接続の残りの数も表示されます（無料は3件、Plusは10件、ファミリーは25件）。アプリが接続されると、メールでお知らせします。

アシスタントに見えるのは、許可したツールと公開の食品カタログだけです。記録の種類ごとに、`list_favourites`や`get_reminders`のような`list_`と`get_`のツールがあります。変更を許可すると`create_favourites`、`create_reminders`、`update_reminders`、`update_preferences`が、削除を許可すると`prepare_delete_favourites`と`prepare_delete_reminders`が加わります。一覧は一度に最大50件で、続きはカーソルで取得します。

## 削除は確認を待つ {#removing-things-waits-for-you}

アシスタントが自分だけで何かを削除することは決してありません。保存した食品やリマインダーの時刻の削除を求めると、Eat Thisがリンク`eatthis.aoneahsan.com/developers/confirm/…`を作り、アシスタントがそれを渡します。リクエストは**設定 → ほかのアプリ → 接続中のアプリ → 確認待ち**にも表示されます。

ページには、何がなくなるかが表示されます。保存した食品ひとつ（食品のページは残り、保存し直せます）か、リマインダーの時刻ひとつ（その時刻のお知らせが届かなくなり、ほかはそのまま残ります）です。**削除**を押さないかぎり、何も起きません。**残す**を押せば、すべてそのままです。リクエストは、アシスタントが求めてから10分後に自動で期限が切れ、期限切れのリクエストで何かが削除されることはありません。

Eat Thisのログインページから接続してAPIを使うアプリも同じです。削除を求めると、削除する代わりに`202`と、`confirm_url`、`expires_at`を返します。

## 接続を解除する {#disconnecting}

**設定 → ほかのアプリ → 接続中のアプリ**を開き、アシスタントの横の**削除**を押します。その瞬間から、すでに持っているトークンを使っても、Eat Thisにはアクセスできません。**名前を変更**を使うと、そこに表示される名前を変えられます。

アシスタントのリクエストは、アクセスキーの分と合わせて、プランの[1日のリクエスト数](./index.md#limits-on-each-plan)に数えます。
