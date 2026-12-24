---
title: "开发者更新日志"
description: "使用 Eat This 的脚本、助手、Webhook 和日历订阅有哪些变化，最新的在前，从 2026年11月21日的开放平台开始。"
---

# 开发者更新日志

## 2026-11-21：开放平台 {#2026-11-21-the-open-platform}

Eat This 现在可以在应用之外使用，每个方案都可以。

- **API v1** 位于 `https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1`：可以读取和更改收藏、提醒时间和饮食设置；可以读取方案、使用情况和家庭版；任何密钥都能读取食物、营养素和感觉。OpenAPI 在 `/v1/openapi.json`。见 [API](./api.md)。
- **访问密钥**（`et_pat_…`）可以勾选各自能做什么，有到期日，更换时新旧重叠 24 小时，再次显示遵循 10 分钟规则。见[访问密钥](./access-keys.md)。
- **MCP 服务器**，用于 Claude、ChatGPT、Claude Code 和 Cursor，移除内容要等你同意。见[助手](./assistants.md)。
- **Webhook** 覆盖十种事件，按 Standard Webhooks 签名。见 [Webhook](./webhooks.md)。
- **日历订阅**，显示你的提醒时间。见[日历订阅](./calendar-feed.md)。
- **两步登录**，对所有人可选，工作人员必须开启。见[两步登录](./two-step-sign-in.md)。
