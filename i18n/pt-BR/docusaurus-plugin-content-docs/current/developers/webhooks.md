---
title: "\"Webhooks: eventos enviados ao seu servidor\""
sidebar_label: "Webhooks"
description: "\"O Eat This avisa seu servidor quando um alimento é salvo, um lembrete muda ou um plano começa: eventos, conteúdo, assinaturas, novas tentativas e desativação.\""
---

# Webhooks

O Eat This envia ao seu servidor um `POST` assinado no momento em que algo muda: um alimento salvo, um lembrete mudado, um plano iniciado. Adicione o endereço do seu servidor em [Configurações → Outros aplicativos → Webhooks](https://eatthis.aoneahsan.com/settings/other-apps), marque os eventos a enviar e confira cada assinatura com o segredo que o Eat This dá a você.

## Adicionar um endereço {#adding-an-address}

1. Toque em **Adicionar um endereço** e cole o endereço do seu servidor.
2. Em **Enviar para mim**, marque os eventos que você quer.
3. Toque em **Adicionar o endereço** e copie o **segredo de assinatura** para o seu servidor. Ele começa com `whsec_`. Enviamos um e-mail para avisar que um endereço foi adicionado.

O endereço precisa ser `https://` na porta 443 ou 8443, sem nome nem senha nele, e precisa ser público: um endereço da sua própria rede, um endereço privado ou o próprio Eat This são recusados. Adicionar um endereço, e mostrar o segredo dele de novo depois, segue a [regra dos 10 minutos](./access-keys.md#showing-a-key-again). O Grátis tem 3 endereços, o Plus 20 e o Família 40.

## O que enviamos {#what-we-send}

Toda entrega tem o mesmo corpo:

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

`data` traz os mesmos campos que a [API](./api.md) dá para aquele registro, nada além disso. Os eventos do aplicativo e da API são iguais: um alimento salvo no seu celular envia `favourite.added`, do mesmo jeito que um salvo por um script.

| Evento | Quando | `data` |
|---|---|---|
| `favourite.added` | Um alimento é salvo | `id` (do alimento), `food_slug`, `food_name`, `created_at` |
| `favourite.removed` | Um alimento salvo é removido | os mesmos |
| `reminder.created` | Um horário é adicionado | `id`, `slot`, `at_local`, `is_on`, `created_at`, `updated_at` |
| `reminder.updated` | Um horário muda, ou é ativado ou desativado | os mesmos |
| `reminder.deleted` | Um horário é removido | os mesmos |
| `preferences.updated` | Mudam a dieta, os alimentos deixados de fora, as unidades, a região ou o horário de silêncio | só `id` |
| `plan.started` | O Plus ou o Família começa | `id`, `plan`, `source`, `starts_at`, `ends_at`, `renews`, `created_at` |
| `plan.ended` | Um plano termina, inclusive antes da hora | os mesmos |
| `household.member_joined` | Alguém entra no seu Família | `id` (da pessoa), `household_id`, `display_name`, `role`, `joined_at` |
| `household.member_left` | Alguém sai do seu Família | os mesmos |
| `webhook.test` | Você toca em **Enviar um evento de teste** | `{ "message": "Test event" }` |

`preferences.updated` traz só o `id`: os alimentos que você deixa de fora são informação sobre alergias, então seu servidor os lê com a própria chave (`GET /v1/preferences`) em vez de encontrá-los em todo registro de entrega. Quando alguém entra ou sai do Família, o evento vai para todas as pessoas daquele Família e para quem entrou ou saiu.

## Conferir a assinatura {#checking-the-signature}

Cada entrega leva três cabeçalhos, conforme os [Standard Webhooks](https://www.standardwebhooks.com/):

| Cabeçalho | Contém |
|---|---|
| `webhook-id` | o id do evento, `msg_…`, o mesmo em cada nova tentativa |
| `webhook-timestamp` | quando esta tentativa foi enviada, em segundos Unix |
| `webhook-signature` | `v1,` e um HMAC-SHA256 em base64; dois deles, separados por espaço, enquanto um segredo está sendo substituído |

A assinatura é o HMAC-SHA256 de `webhook-id`, `.`, `webhook-timestamp`, `.` e o corpo bruto, com a chave sendo o segredo depois de `whsec_`, decodificado de base64. Confira com o corpo exatamente como chegou, antes de interpretar o JSON, e recuse um horário com mais de cinco minutos de diferença.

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

Com Express, receba o corpo bruto para que ele não seja serializado de novo:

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

No Flask, passe `request.headers` e `request.get_data()`. Os dois exemplos foram conferidos com assinaturas feitas do jeito que o Eat This faz, incluindo o caso de dois segredos. As bibliotecas oficiais dos Standard Webhooks também funcionam.

## Como responder {#answering}

Responda com qualquer `2xx` em até 10 segundos e só depois faça o trabalho. O Eat This não segue redirecionamentos e lê só o começo da sua resposta. Guarde os `webhook-id` que você já tratou: uma nova tentativa, ou **Enviar de novo**, repete o mesmo id, então seu servidor consegue saber que é uma repetição.

## Novas tentativas e desativação {#retries-and-turning-off}

Uma tentativa falha quando seu servidor responde algo que não seja `2xx`, ou nada em 10 segundos. Cada evento tem oito tentativas: na hora, depois 5 segundos, 5 minutos, 30 minutos, 2 horas, 5 horas, 10 horas e 10 horas após a anterior, cerca de 27 horas no total. Depois da oitava, aquele evento para, e você pode enviá-lo de novo em **O que enviamos**.

O Eat This desativa o endereço, e avisa você por e-mail, quando seu servidor responde `410 Gone` ou quando as entregas falham sem interrupção por 5 dias. Conserte o servidor e toque em **Ativar de novo**; os novos eventos saem a partir daí, e nada se perde em **O que enviamos**, que guarda 30 dias.

## Gerenciar um endereço {#managing-an-address}

- **Enviar um evento de teste** envia `webhook.test` só para aquele endereço. A resposta aparece em **O que enviamos**.
- **O que enviamos** lista cada evento, a resposta do seu servidor, quanto tempo levou e qual foi a tentativa. **Enviar de novo** repete um deles.
- **Pausar** segura os eventos; eles esperam e saem quando você toca em **Retomar**.
- **Substituir o segredo** cria um novo. Por 24 horas, o segredo antigo e o novo assinam cada evento, então você pode trocar sem perder nenhum.
- **Remover** interrompe tudo para aquele endereço.
