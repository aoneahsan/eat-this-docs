---
title: "给开发者的 Eat This"
description: "在脚本、Claude 或 ChatGPT、你的服务器或你的日历里，使用你在 Eat This 的收藏、提醒时间和饮食设置，每个方案都可以。"
---

# 给开发者的 Eat This

**你收藏的食物、提醒时间和饮食设置，可以在 Eat This 之外使用。** 脚本可以把一周的购物清单存为收藏，Claude 可以把午餐提醒改到 1:30，你的服务器可以在你收藏食物的那一刻得到通知，你的日历可以显示你的提醒时间。这些都在[设置 → 其他应用](https://eatthis.aoneahsan.com/settings/other-apps)里，每个方案都有，包括免费版。

## 四种接入方式 {#four-ways-in}

| 方式 | 用来做什么 | 阅读 |
|---|---|---|
| 访问密钥和 API | 你自己的脚本或应用读取和更改你的数据，就像你本人操作 | [访问密钥](./access-keys.md)、[API](./api.md) |
| 助手 | 对 Claude、ChatGPT、Claude Code 或 Cursor 说“把印度奶酪加入收藏” | [助手](./assistants.md) |
| Webhook | 有内容变动时，Eat This 通知你的服务器 | [Webhook](./webhooks.md) |
| 日历订阅 | 在 Google 日历或 Apple 日历里，把提醒时间显示为每天的日程 | [日历订阅](./calendar-feed.md) |

## 外部应用能接触到什么 {#what-an-outside-app-can-reach}

| | 内容 | 原因 |
|---|---|---|
| **读取和更改** | 你的收藏、提醒时间和饮食设置 | 它们是你的；应用做的，都是你在 Eat This 里能做的 |
| **只能读取** | 你的方案和今天的使用情况，以及你的家庭版 | 家庭版里还有其他人，所以只有 Eat This 自己能更改 |
| **任何人** | 食物、营养素和感觉 | 它们是公开的，每个密钥和助手都能读取 |
| **永远不行** | 你的方案或付款、你的邮箱、两步登录、任何其他人的账户 | 这些根本没有可以勾选的选项 |

移除默认关闭，除非你勾选；从外部只能移除你自己收藏的食物和提醒时间。当助手请求移除其中一项时，在你在 Eat This 里按下**移除**之前，什么都不会消失（[具体怎么运作](./assistants.md#removing-things-waits-for-you)）。

API 只返回明确列出的字段。Eat This 以后新增的字段，在有人决定公开之前都是私密的，所以外部应用永远看不到家庭版成员的邮箱、你的邀请码、你付了多少钱，或你问题的文字。

## 每个方案的上限 {#limits-on-each-plan}

| | 免费版 | Plus | 家庭版 |
|---|---|---|---|
| 访问密钥 | 5 | 25 | 50 |
| 每天的请求 | 5,000 | 50,000 | 100,000 |
| Webhook 地址 | 3 | 20 | 40 |
| 助手连接 | 3 | 10 | 25 |
| 日历订阅 | 2 | 10 | 20 |

家庭版的数字按每位成员计算。每天的请求把你所有的密钥和助手合在一起计数，在 UTC 午夜重新开始。每个密钥每分钟最多 120 次请求，所以陷入死循环的脚本会自己停下来。已经用了多少，见**设置 → 其他应用 → 方案用量**。

## 给机器读的 {#for-machines}

- OpenAPI：[`/v1/openapi.json`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json)，以及同样内容的 Markdown 版本 [`/v1/openapi.md`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.md)。
- MCP 服务器：`https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp`，登录信息在 [`/.well-known/oauth-protected-resource`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp/.well-known/oauth-protected-resource)。

这里任何关于感觉或食物的回答都是建议，不是诊断，和应用里一样。
