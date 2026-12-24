---
title: "Journal des changements pour les développeurs"
description: "Ce qui a changé pour les scripts, assistants, webhooks et flux d'agenda qui utilisent Eat This, le plus récent d'abord, depuis l'ouverture du 21 novembre 2026."
---

# Journal des changements pour les développeurs

## 2026-11-21 : la plateforme ouverte {#2026-11-21-the-open-platform}

Eat This peut maintenant être utilisé en dehors de l'application, avec toutes les formules.

- **API v1** à l'adresse `https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1` : favoris, heures de rappel et réglages alimentaires à lire et à modifier ; formule, utilisation et Famille à lire ; aliments, nutriments et ressentis pour toutes les clés. OpenAPI à `/v1/openapi.json`. Voir [L'API](./api.md).
- **Clés d'accès** (`et_pat_…`) avec des cases pour ce que chacune peut faire, une date de fin, un recouvrement de 24 heures lors d'un remplacement, et la règle des 10 minutes pour en réafficher une. Voir [Clés d'accès](./access-keys.md).
- **Un serveur MCP** pour Claude, ChatGPT, Claude Code et Cursor, où tout retrait attend votre accord. Voir [Assistants](./assistants.md).
- **Des webhooks** pour dix événements, signés avec Standard Webhooks. Voir [Webhooks](./webhooks.md).
- **Un flux d'agenda** de vos heures de rappel. Voir [Flux d'agenda](./calendar-feed.md).
- **La connexion en deux étapes**, facultative pour tout le monde et obligatoire pour l'équipe. Voir [Connexion en deux étapes](./two-step-sign-in.md).
