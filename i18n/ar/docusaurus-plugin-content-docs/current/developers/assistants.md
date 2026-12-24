---
title: ربط مساعد ذكاء اصطناعي بـEat This
sidebar_label: ربط Claude أو ChatGPT أو Claude Code أو Cursor
description: أضف خادم MCP الخاص بـEat This إلى Claude أو ChatGPT أو Claude Code أو Cursor، واختر ما يجوز للمساعد فعله، وأكّد أي إزالة يطلبها، أو افصله.
---

# ربط Claude أو ChatGPT أو Claude Code أو Cursor

أضف عنوانًا واحدًا إلى مساعدك، وسجّل الدخول إلى Eat This حين يطلب ذلك، وحدد ما يجوز له فعله. بعدها يمكنك أن تطلب منه أشياء مثل «احفظ البانير في مفضلتي» أو «انقل تذكير الغداء إلى 13:30»، فينفّذها في Eat This الخاص بك. العنوان:

```text
https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
```

هو نفسه للجميع، وتسجيل الدخول هو ما يربطه بحسابك. والخطوات موجودة أيضًا في [الإعدادات ← تطبيقات أخرى ← ربط مساعد](https://eatthis.aoneahsan.com/settings/other-apps).

## Claude {#claude}

1. في Claude، افتح **Settings** ثم **Connectors** واختر **Add custom connector**.
2. سمّه Eat This والصق العنوان أعلاه.
3. اضغط **Connect**. يُفتح Eat This، فحدد ما يجوز لـClaude فعله واضغط **موافقة**.

## ChatGPT {#chatgpt}

1. في ChatGPT، افتح **Settings** ثم **Apps & Connectors** ثم **Advanced** وشغّل **Developer mode**.
2. اختر **Create** وسمّه Eat This والصق العنوان واختر **OAuth**.
3. اضغط **Create**. سجّل الدخول إلى Eat This حين يطلب ذلك، وحدد ما يجوز لـChatGPT فعله ووافق.

## Claude Code {#claude-code}

1. في الطرفية، شغّل:

   ```bash
   claude mcp add --transport http eat-this https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
   ```

2. شغّل Claude Code واكتب `/mcp` واختر **eat-this** ثم **Authenticate**.
3. يفتح متصفحك Eat This. حدد ما يجوز له فعله ووافق.

## Cursor {#cursor}

1. افتح **Cursor Settings** ثم **MCP** واختر **Add new MCP server**.
2. أضف `eat-this` تحت `mcpServers`:

   ```json
   {
     "mcpServers": {
       "eat-this": { "url": "https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp" }
     }
   }
   ```

3. يعرض Cursor عبارة **Needs login** بجانب eat-this. اضغط عليها ووافق في Eat This.

## ما توافق عليه {#what-you-approve}

تعرض صفحة Eat This نفسها أي تطبيق يطلب وإلى أين سيعيدك. القراءة محددة لك مسبقًا، أما التغيير والإزالة فأمرهما إليك، من القائمة نفسها التي في [مفاتيح الوصول](./access-keys.md#what-a-key-may-do). وتبقى العائلة للقراءة فقط. ولا يمكن أبدًا الوصول إلى خطتك أو دفعك أو بريدك الإلكتروني أو تسجيل الدخول بخطوتين. يمكنك أن تعطي الاتصال اسمًا من عندك تحت **سمِّ هذا الاتصال**، وتعرض الصفحة كم اتصالًا بقي في خطتك (3 في المجاني، و10 في Plus، و25 في العائلة). ونرسل إليك بريدًا إلكترونيًا حين يُربط تطبيق.

لا يرى المساعد إلا الأدوات التي تتيحها اختياراتك، ومعها دليل الأطعمة العام. لكل نوع من السجلات أداتان تبدآن بـ `list_` و`get_`، مثل `list_favourites` أو `get_reminders`. وحيث سمحت بالتغيير تجد `create_favourites` و`create_reminders` و`update_reminders` و`update_preferences`. وحيث سمحت بالإزالة تجد `prepare_delete_favourites` و`prepare_delete_reminders`. تعيد القائمة حتى 50 عنصرًا، مع مؤشر للمزيد.

## الإزالة تنتظرك {#removing-things-waits-for-you}

لا يزيل المساعد أي شيء من تلقاء نفسه أبدًا. حين يطلب إزالة طعام محفوظ أو وقت تذكير، ينشئ Eat This رابطًا، `eatthis.aoneahsan.com/developers/confirm/…`، ويسلّمك المساعد إياه. ويظهر الطلب أيضًا في **الإعدادات ← تطبيقات أخرى ← التطبيقات المرتبطة ← في انتظارك**.

تعرض الصفحة ما سيذهب: طعام محفوظ واحد (تبقى صفحته، ويمكنك حفظه من جديد)، أو وقت تذكير واحد (يتوقف هاتفك عن تذكيرك في ذلك الوقت، وتبقى الأوقات الأخرى). لا يحدث شيء ما لم تضغط **إزالة**. ويترك **أبقِه** كل شيء كما هو، وتنتهي مدة الطلب وحدها بعد 10 دقائق من طلب المساعد. والطلب الذي انتهت مدته لا يزيل شيئًا.

ينطبق الأمر نفسه على أي تطبيق ربطته عبر صفحة تسجيل الدخول في Eat This ويستخدم واجهة API: يأتي الرد على طلب الإزالة منه `202` مع `confirm_url` و`expires_at` بدل الإزالة.

## الفصل {#disconnecting}

افتح **الإعدادات ← تطبيقات أخرى ← التطبيقات المرتبطة** واضغط **إزالة** بجانب المساعد. من تلك اللحظة لا يستطيع الوصول إلى Eat This الخاص بك، حتى برمز مميز (token) ما زال لديه. ويغيّر **إعادة تسمية** الاسم الذي تراه هناك.

تُحتسب طلبات المساعد ضمن [الطلبات في اليوم](./index.md#limits-on-each-plan) في خطتك، مع مفاتيح الوصول.
