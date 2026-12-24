---
title: "Webhooks : des événements envoyés à votre serveur"
sidebar_label: "Webhooks"
description: "Eat This prévient votre serveur quand un aliment est enregistré, un rappel déplacé ou une formule démarrée : événements, contenu, signature, nouveaux essais."
---

# Webhooks

Eat This envoie à votre serveur un `POST` signé dès que quelque chose change : un aliment enregistré, un rappel déplacé, une formule démarrée. Ajoutez l'adresse de votre serveur dans [Réglages → Autres applis → Webhooks](https://eatthis.aoneahsan.com/settings/other-apps), cochez les événements à envoyer, et vérifiez chaque signature avec le secret que vous donne Eat This.

## Ajouter une adresse {#adding-an-address}

1. Appuyez sur **Ajouter une adresse** et collez l'adresse de votre serveur.
2. Sous **M'envoyer ceci**, cochez les événements que vous voulez.
3. Appuyez sur **Ajouter l'adresse** et copiez le **secret de signature** dans votre serveur. Il commence par `whsec_`. Nous vous envoyons un e-mail pour vous dire qu'une adresse a été ajoutée.

L'adresse doit être en `https://` sur le port 443 ou 8443, sans nom ni mot de passe dedans, et elle doit être publique : une adresse de votre propre réseau, une adresse privée ou Eat This lui-même est refusée. Ajouter une adresse, et réafficher son secret plus tard, suit la [règle des 10 minutes](./access-keys.md#showing-a-key-again). Gratuit permet 3 adresses, Plus 20 et Famille 40.

## Ce que nous envoyons {#what-we-send}

Chaque envoi a le même corps :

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

`data` contient les mêmes champs que l'[API](./api.md) donne pour cette fiche, rien de plus. Les événements venus de l'application et de l'API sont identiques : un aliment enregistré sur votre téléphone envoie `favourite.added` tout comme un aliment enregistré par un script.

| Événement | Quand | `data` |
|---|---|---|
| `favourite.added` | Un aliment est enregistré | `id` (celui de l'aliment), `food_slug`, `food_name`, `created_at` |
| `favourite.removed` | Un aliment enregistré est retiré | les mêmes |
| `reminder.created` | Une heure est ajoutée | `id`, `slot`, `at_local`, `is_on`, `created_at`, `updated_at` |
| `reminder.updated` | Une heure est déplacée, activée ou désactivée | les mêmes |
| `reminder.deleted` | Une heure est retirée | les mêmes |
| `preferences.updated` | Le régime, les aliments exclus, les unités, la région ou les heures calmes changent | `id` uniquement |
| `plan.started` | Plus ou Famille démarre | `id`, `plan`, `source`, `starts_at`, `ends_at`, `renews`, `created_at` |
| `plan.ended` | Une formule prend fin, même avant la date prévue | les mêmes |
| `household.member_joined` | Quelqu'un rejoint votre Famille | `id` (celui de la personne), `household_id`, `display_name`, `role`, `joined_at` |
| `household.member_left` | Quelqu'un quitte votre Famille | les mêmes |
| `webhook.test` | Vous appuyez sur **Envoyer un événement de test** | `{ "message": "Test event" }` |

`preferences.updated` ne contient que l'`id` : les aliments que vous excluez sont des informations d'allergie, donc votre serveur les lit avec sa propre clé (`GET /v1/preferences`) au lieu de les retrouver dans chaque journal d'envoi. L'arrivée ou le départ d'un membre est envoyé à toutes les personnes de cette Famille, et à la personne arrivée ou partie.

## Vérifier la signature {#checking-the-signature}

Chaque envoi porte trois en-têtes, selon [Standard Webhooks](https://www.standardwebhooks.com/) :

| En-tête | Contenu |
|---|---|
| `webhook-id` | l'identifiant de l'événement, `msg_…`, le même à chaque nouvel essai |
| `webhook-timestamp` | le moment de cet essai, en secondes Unix |
| `webhook-signature` | `v1,` et un HMAC-SHA256 en base64 ; deux, séparés par une espace, pendant le remplacement d'un secret |

La signature est le HMAC-SHA256 de `webhook-id`, `.`, `webhook-timestamp`, `.` et du corps brut, avec pour clé le secret après `whsec_`, décodé en base64. Vérifiez-la sur le corps exactement tel qu'il est arrivé, avant toute analyse du JSON, et refusez un horodatage décalé de plus de cinq minutes.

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

Avec Express, prenez le corps brut pour qu'il ne soit pas sérialisé de nouveau :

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

Avec Flask, passez `request.headers` et `request.get_data()`. Les deux exemples ont été contrôlés avec des signatures faites comme les fait Eat This, y compris dans le cas de deux secrets. Les bibliothèques officielles de Standard Webhooks marchent aussi.

## Répondre {#answering}

Répondez avec n'importe quel `2xx` dans les 10 secondes, puis faites le travail. Eat This ne suit pas les redirections et ne lit que le début de votre réponse. Gardez les `webhook-id` déjà traités : un nouvel essai, ou **Renvoyer**, reprend le même identifiant, pour que votre serveur voie que c'est une répétition.

## Nouveaux essais et désactivation {#retries-and-turning-off}

Un essai échoue quand votre serveur répond autre chose que `2xx`, ou rien dans les 10 secondes. Chaque événement a droit à huit essais : immédiatement, puis 5 secondes, 5 minutes, 30 minutes, 2 heures, 5 heures, 10 heures et 10 heures après le précédent, soit environ 27 heures en tout. Après le huitième, cet événement s'arrête, et vous pouvez le renvoyer depuis **Nos envois**.

Eat This désactive l'adresse, et vous envoie un e-mail, quand votre serveur répond `410 Gone`, ou quand les envois échouent sans interruption depuis 5 jours. Corrigez le serveur, puis appuyez sur **Réactiver** ; les nouveaux événements partent à partir de là, et rien n'est perdu dans **Nos envois**, qui garde 30 jours.

## Gérer une adresse {#managing-an-address}

- **Envoyer un événement de test** envoie `webhook.test` à cette adresse uniquement. Sa réponse s'affiche sous **Nos envois**.
- **Nos envois** liste chaque événement, la réponse de votre serveur, le temps qu'elle a pris et le numéro de l'essai. **Renvoyer** en répète un.
- **Mettre en pause** retient les événements ; ils attendent et partent quand vous appuyez sur **Reprendre**.
- **Remplacer le secret** en crée un nouveau. Pendant 24 heures, l'ancien et le nouveau secret signent tous deux chaque événement, pour que vous puissiez changer sans en manquer un.
- **Retirer** arrête tout envoi vers cette adresse.
