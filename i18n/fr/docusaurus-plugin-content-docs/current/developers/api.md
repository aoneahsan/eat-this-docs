---
title: "L'API d'Eat This"
description: "L'API REST d'Eat This : adresse de base, en-tête Authorization, format des réponses, erreurs, curseurs et limites, avec des exemples curl pour les favoris."
---

# L'API d'Eat This

L'API répond à une seule adresse de base, prend une [clé d'accès](./access-keys.md) dans l'en-tête `Authorization` et répond en JSON. La description complète pour les machines est le [document OpenAPI](https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/openapi.json) ; cette page dit la même chose pour les humains.

```bash
BASE=https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1
EATTHIS_KEY=et_pat_your_key_here
```

Tous les exemples ci-dessous utilisent ces deux variables. Le document OpenAPI ne demande pas de clé :

```bash
curl -s "$BASE/openapi.json"
```

## Signer les requêtes {#signing-requests}

Envoyez la clé comme jeton bearer :

```bash
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"
```

Une appli connectée par la propre page de connexion d'Eat This envoie son jeton OAuth de la même façon. L'API est faite pour les serveurs et les scripts : elle ne répond pas aux pages web d'autres sites.

## Ce que vous recevez {#what-comes-back}

Une fiche seule est placée dans `data`. Une liste ajoute `meta` :

```json
{
  "data": [
    { "id": "…", "food_slug": "almonds", "food_name": "Almonds", "created_at": "2026-11-21T08:02:11.401Z" }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

Un retrait avec une clé d'accès reçoit `204`, sans corps. Les corps que vous envoyez sont des objets JSON avec `Content-Type: application/json`, 64 Ko au maximum.

## Erreurs {#errors}

Toutes les erreurs ont la même forme, et `correlation_id` nous permet de retrouver la requête dans nos journaux si vous nous écrivez :

```json
{
  "error": {
    "code": "invalid_token",
    "message": "The credential is missing, invalid, expired or revoked.",
    "correlation_id": "req_091c4318fbce525c"
  }
}
```

Celle-ci est réelle : c'est ce que répond `curl -s "$BASE/foods"` sans clé.

| Code | Statut | Ce qui s'est passé |
|---|---|---|
| `invalid_request` | 400 | Un champ, un filtre, un tri, une limite ou un curseur n'est pas valide. `details.issues` nomme les champs |
| `invalid_token` | 401 | Pas de clé, ou elle est mal tapée, expirée, remplacée depuis plus de 24 heures, ou retirée |
| `scope_required` | 403 | La clé n'a pas reçu ce droit. `details.scope` nomme la case qu'il lui faut |
| `not_found` | 404 | Rien à cette adresse pour cette clé. La fiche de quelqu'un d'autre donne la même réponse |
| `method_not_allowed` | 405 | Cette adresse ne fait pas cela, comme écrire dans votre Famille |
| `conflict` | 409 | Une règle de votre formule, comme les 3 heures de rappel de Gratuit, déjà toutes utilisées |
| `payload_too_large` | 413 | Le corps dépasse 64 Ko |
| `rate_limited` | 429 | Plus de 120 par minute pour cette clé, ou les requêtes par jour de votre formule |
| `internal` | 500 | Le problème vient de nous. Réessayez ; citez le `correlation_id` si cela continue |

## Pages de résultats {#pages-of-results}

Une liste renvoie 20 fiches, sauf si vous en demandez entre 1 et 50 avec `limit`. S'il y en a d'autres, `meta.next_cursor` contient un curseur ; renvoyez-le comme `cursor`, avec les mêmes `sort` et filtres, pour la page suivante. `null` veut dire dernière page. Un curseur qui ne correspond pas à sa requête, ou qui a expiré, reçoit `400` : recommencez sans lui.

```bash
curl -s "$BASE/favourites?limit=50&sort=created_at" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/favourites?limit=50&sort=created_at&cursor=CURSOR_FROM_META" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Limites de débit {#rate-limits}

Chaque réponse porte `RateLimit-Limit`, `RateLimit-Remaining` et `RateLimit-Reset` (en secondes, jusqu'à la remise à zéro) pour la limite la plus proche. Un `429` ajoute `Retry-After`. Chaque clé peut faire 120 requêtes par minute ; chaque personne peut en faire 5 000 par jour avec Gratuit, 50 000 avec Plus et 100 000 avec Famille, toutes clés et tous assistants réunis, avec une remise à zéro à minuit UTC.

## Favoris {#favourites}

Les aliments que vous avez enregistrés, les plus récents d'abord. L'`id` d'un favori est celui de son aliment. Enregistrez un aliment par le nom qu'il porte dans son adresse Eat This (`eatthis.aoneahsan.com/food/almonds` → `almonds`) ; en enregistrer un qui l'est déjà renvoie le même favori. Il n'y a rien à modifier dans un favori : la modification n'existe donc pas.

| Champ | |
|---|---|
| `id` | l'identifiant de l'aliment |
| `food_slug` | le nom de l'aliment dans son adresse ; le seul champ que vous envoyez |
| `food_name` | le nom de l'aliment |
| `created_at` | quand vous l'avez enregistré |

```bash
# list: favourites:read
curl -s "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY"

# one: favourites:read
curl -s "$BASE/favourites/FOOD_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# save: favourites:write, answers 201
curl -s -X POST "$BASE/favourites" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"food_slug":"almonds"}'

# remove: favourites:delete, answers 204
curl -s -X DELETE "$BASE/favourites/FOOD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Heures de rappel {#reminder-times}

Quand Eat This vous rappelle de manger. Vous envoyez l'heure de votre propre horloge, `HH:MM` sur 24 heures ; les heures reviennent en `HH:MM:SS`. Eat This trouve le moment de la journée où elle tombe, et le rappel lui-même arrive toujours en notification sur votre téléphone.

| Champ | |
|---|---|
| `id` | l'heure de rappel |
| `at_local` | l'heure de la journée, comme `13:30` |
| `slot` | déduit de l'heure : `early-morning` 04:00–06:59, `breakfast` 07:00–09:59, `mid-morning` 10:00–11:59, `lunch` 12:00–14:59, `afternoon` 15:00–17:59, `evening` 18:00–20:59, `late-night` le reste |
| `is_on` | `false` garde l'heure mais n'envoie pas de rappel ; les nouvelles heures sont activées sauf si vous envoyez `false` |
| `created_at`, `updated_at` | quand elle a été ajoutée et modifiée pour la dernière fois |

Gratuit permet 3 heures de rappel, Plus et Famille 8. Une heure de plus reçoit `409`.

```bash
# list, earliest first: reminders:read
curl -s "$BASE/reminders" -H "Authorization: Bearer $EATTHIS_KEY"

# one: reminders:read
curl -s "$BASE/reminders/REMINDER_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# add: reminders:write, answers 201
curl -s -X POST "$BASE/reminders" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"at_local":"13:30"}'

# move, or turn off: reminders:write
curl -s -X PATCH "$BASE/reminders/REMINDER_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"at_local":"14:00","is_on":false}'

# remove: reminders:delete, answers 204
curl -s -X DELETE "$BASE/reminders/REMINDER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Réglages alimentaires {#food-settings}

Une seule fiche : les réglages que suivent toutes les listes d'Eat This. Modifiez n'importe lequel avec `PATCH`.

| Champ | Valeurs |
|---|---|
| `diet` | `everything`, `pescatarian`, `eggetarian`, `vegetarian`, `vegan` |
| `exclude_allergens` | les aliments que vous excluez, parmi `dairy`, `eggs`, `fish`, `gluten`, `peanuts`, `sesame`, `shellfish`, `soy`, `tree-nuts` |
| `region_code` | où vous achetez vos aliments, comme `PK` |
| `units` | `metric` ou `us` |
| `quiet_from`, `quiet_to` | heures calmes, `HH:MM` |
| `id`, `updated_at` | lecture seule |

```bash
# read: preferences:read (a list of one)
curl -s "$BASE/preferences" -H "Authorization: Bearer $EATTHIS_KEY"

# one, by its id from the list: preferences:read
curl -s "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY"

# change: preferences:write
curl -s -X PATCH "$BASE/preferences/PREFERENCES_ID" -H "Authorization: Bearer $EATTHIS_KEY" \
  -H "Content-Type: application/json" -d '{"diet":"vegetarian","exclude_allergens":["peanuts","sesame"]}'
```

## Formule et utilisation {#plan-and-usage}

Les trois demandent `account:read` et sont en lecture seule.

- **`account`**, une seule fiche : `plan`, `plan_name`, `plan_source` (`polar`, `admin` ou `referral`), `plan_ends_at`, `renews`, `limits` (ce que permet votre formule), `ai_questions_today`, `ai_questions_per_day`, et vos invitations : `invites_confirmed`, `invites_pending`, `invites_needed`.
- **`plans`**, toutes les formules que vous avez eues, les plus récentes d'abord : `plan`, `source`, `starts_at`, `ends_at`, `renews`, `created_at`.
- **`ai_usage`**, les questions posées chaque jour, les plus récentes d'abord : `day`, `questions`. Filtrez avec `day.gte` et `day.lt`.

```bash
curl -s "$BASE/account" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/account/ACCOUNT_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/plans/PLAN_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage?day.gte=2026-11-01&day.lt=2026-12-01" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/ai_usage/USAGE_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Famille {#family}

En lecture seule, avec `household:read`, parce que d'autres personnes en font partie : aucune clé, aucun assistant ne peut inviter, rejoindre ou quitter. Une écriture reçoit `405`.

- **`household`** : `seats`, `members`, `my_role` (`owner` ou `member`), `created_at`.
- **`household_members`** : toutes les personnes qui en font partie, par le nom que chacune affiche : `household_id`, `display_name`, `role`, `joined_at`. Jamais un e-mail.

```bash
curl -s "$BASE/household" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household/HOUSEHOLD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/household_members/MEMBER_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Jours de rappel {#reminder-days}

Vos heures de rappel activées, à raison d'un événement par jour, d'une semaine en arrière à huit semaines en avant, à l'heure de votre région : `reminder_id`, `title` (comme « Breakfast · Eat This »), `starts_at`, `ends_at` (15 minutes plus tard), `updated_at`. Il faut `reminders:read`. Le [flux d'agenda](./calendar-feed.md) sert les mêmes événements.

```bash
curl -s "$BASE/reminder_days?limit=50" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/reminder_days/REMINDER_DAY_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

## Le catalogue d'aliments {#the-food-catalogue}

Les aliments, les nutriments et les ressentis sont publics : chaque clé et chaque assistant peut les lire sans case à cocher. Uniquement les aliments publiés, tels que le site les montre.

- **`foods`** : `slug`, `name`, `food_group`, `diet` (`plant`, `dairy`, `egg`, `fish`, `shellfish`, `meat`), `allergens`, `prep` (`ready`, `cook`, `soak`, `grind`), `serving_grams`, `serving_label`. Filtrez avec `slug.eq`.
- **`nutrients`** : les dix nutriments que mesure Eat This, chacun avec son `id` (comme `magnesium`), `name`, `unit` et `daily_value`.
- **`food_nutrients`** : la quantité d'un nutriment dans 100 g d'un aliment (`per_100g`), avec la fiche publique d'où elle vient (`source_ref`, `source_checked_on`). Vide veut dire non mesuré. Filtrez avec `food_id.eq` et `nutrient_key.eq`.
- **`feelings`** : `slug`, `name`, `nutrients_of_interest`, et `red_flags` : les signes qui demandent un médecin ou des soins d'urgence, pas un aliment, les plus graves d'abord.
- **`feeling_foods`** : les aliments suggérés pour un ressenti, avec `evidence` (`strong`, `some` ou `traditional`), `basis` et `citation_refs`. Filtrez avec `feeling_id.eq`.

```bash
curl -s "$BASE/foods?slug.eq=almonds" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/foods/FOOD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/nutrients" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/nutrients/magnesium" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/food_nutrients?food_id.eq=FOOD_ID&nutrient_key.eq=magnesium" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/food_nutrients/FOOD_ID:magnesium" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/feelings" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/feelings/FEELING_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/feeling_foods?feeling_id.eq=FEELING_ID" -H "Authorization: Bearer $EATTHIS_KEY"
curl -s "$BASE/feeling_foods/FEELING_FOOD_ID" -H "Authorization: Bearer $EATTHIS_KEY"
```

```json
{
  "data": [
    {
      "id": "…",
      "slug": "almonds",
      "name": "Almonds",
      "food_group": "nuts",
      "diet": "plant",
      "allergens": ["tree-nuts"],
      "prep": "ready",
      "serving_grams": 28.35,
      "serving_label": "1 oz (23 almonds)"
    }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

Ce que dit le catalogue sur un ressenti est une suggestion, pas un diagnostic. Montrez ses `red_flags` avant ses aliments, comme le fait Eat This.
