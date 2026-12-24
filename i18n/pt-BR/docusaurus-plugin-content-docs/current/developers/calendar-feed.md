---
title: "Horários de lembrete na sua agenda"
description: "Um endereço de agenda privado que mostra cada horário de lembrete do Eat This como evento diário no Google Agenda ou no Calendário da Apple, e nada mais."
---

# Horários de lembrete na sua agenda

O Eat This pode dar a você um endereço de agenda privado, que o seu aplicativo de agenda consulta sozinho. Cada horário de lembrete ativo aparece como um evento diário, no horário da sua região. O endereço dá acesso aos seus horários de lembrete e a nada mais na sua conta.

## Criar o endereço {#making-the-address}

1. Abra [Configurações → Outros aplicativos → Horários de lembrete na sua agenda](https://eatthis.aoneahsan.com/settings/other-apps).
2. Toque em **Criar um endereço de agenda** e copie. Enviamos um e-mail para avisar que um endereço foi criado.
3. Cole no seu aplicativo de agenda:
   - **Google Agenda:** Outras agendas, depois **Do URL**.
   - **Calendário da Apple:** Arquivo, depois **Nova Assinatura de Calendário**.

Criar um endereço, e mostrá-lo de novo depois, segue a [regra dos 10 minutos](./access-keys.md#showing-a-key-again). O Grátis tem 2 endereços, o Plus 10 e o Família 20.

O endereço tem esta forma, com o id da sua agenda e uma chave `et_cal_` no lugar das maiúsculas:

```text
https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/calendar/FEED_ID.ics?k=et_cal_KEY
```

## O que ela mostra {#what-it-shows}

- Um evento por dia para cada horário de lembrete ativo, de uma semana atrás até oito semanas à frente.
- Cada evento começa no horário do lembrete, dura 15 minutos e leva o nome do momento do dia, como “Café da manhã · Eat This” ou “Almoço · Eat This”.
- Os horários seguem o fuso da região definida nas suas preferências de comida.

Mude, adicione ou desative um horário de lembrete no Eat This, e a agenda acompanha na próxima vez que o seu aplicativo consultar. Cada aplicativo de agenda decide com que frequência faz isso, e alguns esperam horas entre as consultas. Os lembretes em si continuam chegando como notificações no seu celular ([como os lembretes funcionam](../reminders.md)); a agenda é mais um lugar para vê-los.

## Como manter o endereço privado {#keeping-it-private}

Quem tem o endereço vê seus horários de lembrete, então guarde-o só para você. Se ele vazar, toque em **Remover**: as agendas que o usam deixam de atualizar, e você pode criar um novo.
