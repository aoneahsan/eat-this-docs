---
title: "Connecter un assistant IA à Eat This"
sidebar_label: "Connecter Claude, ChatGPT, Claude Code ou Cursor"
description: "Ajoutez le serveur MCP d'Eat This à Claude, ChatGPT, Claude Code ou Cursor, choisissez ses droits, confirmez chaque retrait demandé, ou déconnectez-le."
---

# Connecter Claude, ChatGPT, Claude Code ou Cursor

Ajoutez une adresse à votre assistant, connectez-vous à Eat This quand il le demande, et cochez ce qu'il peut faire. Vous pouvez ensuite lui demander « ajoute le paneer à mes favoris » ou « déplace mon rappel du déjeuner à 13 h 30 », et c'est fait dans votre Eat This. L'adresse :

```text
https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
```

Elle est la même pour tout le monde ; c'est la connexion qui la relie à votre compte. Les étapes sont aussi dans [Réglages → Autres applis → Connecter un assistant](https://eatthis.aoneahsan.com/settings/other-apps).

## Claude {#claude}

1. Dans Claude, ouvrez **Settings**, puis **Connectors**, et choisissez **Add custom connector**.
2. Nommez-le Eat This et collez l'adresse ci-dessus.
3. Appuyez sur **Connect**. Eat This s'ouvre ; cochez ce que Claude peut faire et appuyez sur **Autoriser**.

## ChatGPT {#chatgpt}

1. Dans ChatGPT, ouvrez **Settings**, puis **Apps & Connectors**, puis **Advanced**, et activez **Developer mode**.
2. Choisissez **Create**, nommez-le Eat This, collez l'adresse et sélectionnez **OAuth**.
3. Appuyez sur **Create**. Connectez-vous à Eat This quand il le demande, cochez ce que ChatGPT peut faire et autorisez.

## Claude Code {#claude-code}

1. Dans un terminal, lancez :

   ```bash
   claude mcp add --transport http eat-this https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp
   ```

2. Démarrez Claude Code, tapez `/mcp`, choisissez **eat-this** puis **Authenticate**.
3. Votre navigateur ouvre Eat This. Cochez ce qu'il peut faire et autorisez.

## Cursor {#cursor}

1. Ouvrez **Cursor Settings**, puis **MCP**, et choisissez **Add new MCP server**.
2. Ajoutez `eat-this` sous `mcpServers` :

   ```json
   {
     "mcpServers": {
       "eat-this": { "url": "https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/mcp" }
     }
   }
   ```

3. Cursor affiche **Needs login** à côté de eat-this. Appuyez dessus et autorisez dans Eat This.

## Ce que vous autorisez {#what-you-approve}

La propre page d'Eat This montre quelle appli fait la demande et où elle vous renverra. La lecture est déjà cochée ; modifier et retirer dépendent de vous, dans la même liste que pour les [clés d'accès](./access-keys.md#what-a-key-may-do). Votre Famille reste en lecture seule. Votre formule, votre paiement, votre e-mail et la connexion en deux étapes ne sont jamais accessibles. Vous pouvez donner votre propre nom à la connexion sous **Nom de cette connexion**, et la page montre combien il en reste avec votre formule (3 avec Gratuit, 10 avec Plus, 25 avec Famille). Nous vous envoyons un e-mail quand une appli se connecte.

L'assistant ne voit que les outils que vos cases permettent, plus le catalogue public d'aliments. Chaque type de fiche a des outils `list_` et `get_`, comme `list_favourites` ou `get_reminders` ; là où vous avez permis de modifier, il y a `create_favourites`, `create_reminders`, `update_reminders` et `update_preferences` ; là où vous avez permis de retirer, il y a `prepare_delete_favourites` et `prepare_delete_reminders`. Une liste renvoie jusqu'à 50 éléments, avec un curseur pour la suite.

## Tout retrait attend votre réponse {#removing-things-waits-for-you}

Un assistant ne retire jamais rien de lui-même. Quand il demande à retirer un aliment enregistré ou une heure de rappel, Eat This crée un lien, `eatthis.aoneahsan.com/developers/confirm/…`, que l'assistant vous transmet. La demande apparaît aussi dans **Réglages → Autres applis → Applis connectées → En attente de votre réponse**.

La page montre ce qui partirait : un seul aliment enregistré (sa page reste, et vous pouvez l'enregistrer de nouveau), ou une seule heure de rappel (votre téléphone ne vous envoie plus de rappel à cette heure ; les autres restent). Rien ne se passe tant que vous n'appuyez pas sur **Retirer**. **Garder** laisse tout tel quel, et la demande expire d'elle-même 10 minutes après celle de l'assistant. Une demande expirée ne retire rien.

Il en va de même pour toute appli connectée par la page de connexion d'Eat This et qui utilise l'API : sa demande de retrait reçoit `202` avec un `confirm_url` et un `expires_at`, et rien n'est retiré.

## Déconnecter {#disconnecting}

Ouvrez **Réglages → Autres applis → Applis connectées** et appuyez sur **Retirer** à côté de l'assistant. Dès cet instant, il n'a plus accès à votre Eat This, même avec un jeton qu'il détient déjà. **Renommer** change le nom que vous voyez à cet endroit.

Les requêtes d'un assistant comptent dans les [requêtes par jour](./index.md#limits-on-each-plan) de votre formule, avec vos clés d'accès.
