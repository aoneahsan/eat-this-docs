---
title: "把 AI 助手连接到 Eat This"
sidebar_label: "连接 Claude、ChatGPT、Claude Code 或 Cursor"
description: "把 Eat This 的 MCP 服务器添加到 Claude、ChatGPT、Claude Code 或 Cursor，选择助手可以做什么，确认它请求的移除，或断开连接。"
---

# 连接 Claude、ChatGPT、Claude Code 或 Cursor

在助手里添加一个地址，它要求时登录 Eat This，再勾选它可以做什么。之后你就可以对它说“把印度奶酪加入收藏”或“把午餐提醒改到 1:30”，它会在你的 Eat This 里完成。地址是：

```text
https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
```

每个人用的都是同一个地址；登录才会把它和你的账户连起来。步骤也在[设置 → 其他应用 → 连接助手](https://eatthis.aoneahsan.com/settings/other-apps)里。

## Claude {#claude}

1. 在 Claude 里打开 **Settings**，进入 **Connectors**，选择 **Add custom connector**。
2. 取名 Eat This，粘贴上面的地址。
3. 按 **Connect**。Eat This 会打开；勾选 Claude 可以做的事，再按**批准**。

## ChatGPT {#chatgpt}

1. 在 ChatGPT 里打开 **Settings**，进入 **Apps & Connectors**，再到 **Advanced**，打开 **Developer mode**。
2. 选择 **Create**，取名 Eat This，粘贴地址，选 **OAuth**。
3. 按 **Create**。它要求时登录 Eat This，勾选 ChatGPT 可以做的事，然后批准。

## Claude Code {#claude-code}

1. 在终端里运行：

   ```bash
   claude mcp add --transport http eat-this https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
   ```

2. 启动 Claude Code，输入 `/mcp`，选 **eat-this**，再选 **Authenticate**。
3. 浏览器会打开 Eat This。勾选它可以做的事，然后批准。

## Cursor {#cursor}

1. 打开 **Cursor Settings**，进入 **MCP**，选择 **Add new MCP server**。
2. 在 `mcpServers` 下添加 `eat-this`：

   ```json
   {
     "mcpServers": {
       "eat-this": { "url": "https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp" }
     }
   }
   ```

3. Cursor 会在 eat-this 旁边显示 **Needs login**。按它，然后在 Eat This 里批准。

## 你批准的是什么 {#what-you-approve}

Eat This 自己的页面会显示是哪个应用在请求，以及之后会带你回到哪里。读取已经替你勾选；更改和移除由你决定，选项和[访问密钥](./access-keys.md#what-a-key-may-do)的一样。家庭版始终只能读取。你的方案、付款、邮箱和两步登录永远接触不到。你可以在**这个连接的名称**里给它取名，页面也会显示你的方案还剩几个连接（免费版 3 个，Plus 10 个，家庭版 25 个）。有应用连接时，我们会发邮件告诉你。

助手只能看到你勾选所允许的工具，以及公开的食物目录。每种记录都有 `list_` 和 `get_` 工具，比如 `list_favourites` 或 `get_reminders`；你允许更改的地方，有 `create_favourites`、`create_reminders`、`update_reminders` 和 `update_preferences`；你允许移除的地方，有 `prepare_delete_favourites` 和 `prepare_delete_reminders`。列表一次最多返回 50 项，并附上游标用来取更多。

## 移除内容要等你确认 {#removing-things-waits-for-you}

助手从不会自己移除任何东西。当它请求移除一种收藏的食物或一个提醒时间时，Eat This 会生成一个链接 `eatthis.aoneahsan.com/developers/confirm/…`，由助手交给你。这个请求也会显示在**设置 → 其他应用 → 已连接的应用 → 等你决定**里。

页面会显示将要移除的内容：一种收藏的食物（它的页面还在，你可以再次收藏），或一个提醒时间（手机不再在那个时间提醒你，其他的保留）。除非你按**移除**，否则什么都不会发生。按**保留**，一切照旧；助手发出请求 10 分钟后，请求会自动过期。过期的请求不会移除任何东西。

你通过 Eat This 登录页面连接、并使用 API 的任何应用也一样：它的移除请求会得到 `202`，附带 `confirm_url` 和 `expires_at`，而不会直接移除。

## 断开连接 {#disconnecting}

打开**设置 → 其他应用 → 已连接的应用**，按助手旁边的**移除**。从那一刻起，它就接触不到你的 Eat This，即使手里还有令牌也不行。**重命名**可以更改你在那里看到的名称。

助手的请求和你的访问密钥一起，计入方案[每天的请求](./index.md#limits-on-each-plan)。
