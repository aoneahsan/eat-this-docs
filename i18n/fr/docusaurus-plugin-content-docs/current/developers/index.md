---
title: "Eat This pour les développeurs"
description: "Vos favoris, heures de rappel et réglages alimentaires Eat This depuis un script, Claude ou ChatGPT, votre serveur ou votre agenda, avec toutes les formules."
---

# Eat This pour les développeurs

**Vos aliments enregistrés, vos heures de rappel et vos réglages alimentaires peuvent être utilisés en dehors d'Eat This.** Un script peut enregistrer la liste de courses de la semaine dans vos favoris, Claude peut déplacer votre rappel du déjeuner à 13 h 30, votre serveur peut être prévenu dès que vous enregistrez un aliment, et votre agenda peut montrer vos heures de rappel. Tout se trouve dans [Réglages → Autres applis](https://eatthis.aoneahsan.com/settings/other-apps), avec toutes les formules, Gratuit compris.

## Quatre entrées {#four-ways-in}

| Entrée | À quoi elle sert | À lire |
|---|---|---|
| Clé d'accès et API | Votre propre script ou appli lit et modifie vos données, comme vous le feriez | [Clés d'accès](./access-keys.md), [L'API](./api.md) |
| Un assistant | Demander à Claude, ChatGPT, Claude Code ou Cursor « ajoute le paneer à mes favoris » | [Assistants](./assistants.md) |
| Webhooks | Eat This prévient votre serveur quand quelque chose change | [Webhooks](./webhooks.md) |
| Flux d'agenda | Vos heures de rappel comme événements quotidiens dans Google Agenda ou Calendrier d'Apple | [Flux d'agenda](./calendar-feed.md) |

## Ce qu'une appli externe peut atteindre {#what-an-outside-app-can-reach}

| | Quoi | Pourquoi |
|---|---|---|
| **Lire et modifier** | Vos favoris, vos heures de rappel et vos réglages alimentaires | Ils sont à vous ; une appli fait ce que vous pourriez faire dans Eat This |
| **Lecture seule** | Votre formule et l'utilisation du jour, et votre Famille | D'autres personnes font partie d'une Famille, donc seul Eat This lui-même la modifie |
| **Tout le monde** | Les aliments, les nutriments et les ressentis | Ils sont publics. Chaque clé et chaque assistant peut les lire |
| **Jamais** | Votre formule ou votre paiement, votre e-mail, la connexion en deux étapes, le compte de quelqu'un d'autre | Il n'y a aucune case à cocher pour cela |

Retirer est désactivé tant que vous ne le cochez pas, et seuls vos propres aliments enregistrés et heures de rappel peuvent être retirés de l'extérieur. Quand un assistant demande à en retirer un, rien ne part tant que vous n'appuyez pas sur **Retirer** dans Eat This ([comment cela marche](./assistants.md#removing-things-waits-for-you)).

L'API ne donne que des champs nommés. Un champ qu'Eat This ajoute plus tard reste privé jusqu'à ce que quelqu'un en décide autrement : une appli externe ne voit donc jamais l'e-mail d'un membre de la Famille, votre code d'invitation, ce que vous avez payé, ni les mots de vos questions.

## Les limites de chaque formule {#limits-on-each-plan}

| | Gratuit | Plus | Famille |
|---|---|---|---|
| Clés d'accès | 5 | 25 | 50 |
| Requêtes par jour | 5 000 | 50 000 | 100 000 |
| Adresses de webhook | 3 | 20 | 40 |
| Connexions d'assistants | 3 | 10 | 25 |
| Flux d'agenda | 2 | 10 | 20 |

Les chiffres de Famille valent pour chaque personne qui en fait partie. Les requêtes par jour comptent ensemble toutes vos clés et tous vos assistants, et repartent à minuit UTC. Chaque clé est aussi limitée à 120 requêtes par minute, pour qu'un script pris dans une boucle s'arrête de lui-même. Voyez combien vous en avez utilisé dans **Réglages → Autres applis → Utilisation de votre formule**.

## Pour les machines {#for-machines}

- OpenAPI : [`/v1/openapi.json`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json), et la même chose en Markdown à [`/v1/openapi.md`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.md).
- Serveur MCP : `https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp`, avec ses informations de connexion à [`/.well-known/oauth-protected-resource`](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp/.well-known/oauth-protected-resource).

Tout ce qui répond ici sur les ressentis ou les aliments est une suggestion, pas un diagnostic, comme dans l'application.
