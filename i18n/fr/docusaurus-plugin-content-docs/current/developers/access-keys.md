---
title: "Clés d'accès pour l'API d'Eat This"
sidebar_label: "Clés d'accès"
description: "Créez une clé et_pat_ pour votre propre script, cochez ses droits et sa date de fin, réaffichez-la dans les 10 minutes d'une connexion, remplacez-la ou retirez-la."
---

# Clés d'accès

Une clé d'accès permet à votre propre script ou appli d'utiliser vos données Eat This comme vous le feriez, et elle ne fait que ce que vous avez coché en la créant. Les clés commencent par `et_pat_` et se créent dans [Réglages → Autres applis → Clés d'accès](https://eatthis.aoneahsan.com/settings/other-apps).

## Créer une clé {#making-a-key}

1. Appuyez sur **Créer une clé**.
2. Sous **À quoi sert-elle ?**, donnez-lui le nom de l'endroit où elle servira : « Tablette de la cuisine », « Script des courses ».
3. Sous **Ce qu'elle peut faire**, cochez ce qu'elle peut lire et modifier (le tableau ci-dessous).
4. Sous **Expire après**, choisissez 30, 90 ou 365 jours, ou **Jamais** pour une clé qui ne fait que lire.
5. Appuyez sur **Créer la clé** et copiez-la. Nous vous envoyons un e-mail pour vous dire qu'une clé a été créée.

Si votre dernière connexion date de plus de 10 minutes, Eat This vous demande d'abord de vous reconnecter. Quand la [connexion en deux étapes](./two-step-sign-in.md) est activée, il demande aussi un code.

Une clé, c'est `et_pat_` suivi de 43 lettres, chiffres, `-` ou `_`, puis `_` et un contrôle de 8 caractères. Une clé qui contient une faute de frappe est refusée avant toute autre chose.

## Ce qu'une clé peut faire {#what-a-key-may-do}

| Vous cochez | Droit | Il permet à la clé de |
|---|---|---|
| Favoris : lire | `favourites:read` | lister les aliments que vous avez enregistrés |
| Favoris : modifier | `favourites:write` | enregistrer un aliment |
| Retirer un aliment enregistré | `favourites:delete` | retirer un aliment enregistré |
| Heures de rappel : lire | `reminders:read` | lister vos heures de rappel, et les lire comme événements quotidiens |
| Heures de rappel : modifier | `reminders:write` | ajouter ou déplacer une heure, en activer ou en désactiver une |
| Retirer une heure | `reminders:delete` | retirer une heure de rappel |
| Réglages alimentaires : lire | `preferences:read` | lire votre régime, les aliments exclus, les unités, la région et les heures calmes |
| Réglages alimentaires : modifier | `preferences:write` | les modifier |
| Formule et utilisation : lire | `account:read` | lire votre formule, vos formules passées et les questions posées chaque jour |
| Famille : lire | `household:read` | lire votre formule Famille et qui en fait partie, par le nom que chacun affiche |
| (rien à cocher) | `catalogue:read` | lire les aliments, les nutriments et les ressentis. Toutes les clés l'ont |

Les deux cases **Retirer** sont vides tant que vous ne les cochez pas. Votre Famille n'a qu'une case de lecture : d'autres personnes en font partie.

## Quand une clé expire {#when-a-key-runs-out}

Une clé qui modifie quoi que ce soit expire après 30, 90 ou 365 jours, pour qu'une clé oubliée s'arrête d'elle-même. Seule une clé qui ne fait que lire peut être réglée sur **Jamais**. Dans la liste, chaque clé montre sa date d'expiration et sa dernière utilisation.

## Réafficher une clé {#showing-a-key-again}

La clé s'affiche d'elle-même une seule fois, à sa création. Ensuite, **Afficher la clé** ne marche que dans les 10 minutes qui suivent une connexion et, si la connexion en deux étapes est activée, cette connexion doit avoir comporté le code (un navigateur mémorisé ne compte pas). En dehors de ces 10 minutes, le bouton devient **Reconnectez-vous pour l'afficher**. C'est ainsi qu'Eat This sait que la personne devant l'écran est toujours vous. Les secrets de signature des webhooks et les adresses d'agenda suivent la même règle.

## Remplacer une clé {#replacing-a-key}

Appuyez sur **Remplacer** quand quelqu'un d'autre a pu voir une clé, ou pour en changer régulièrement. Vous recevez une nouvelle clé avec le même nom et les mêmes cases cochées. L'ancienne fonctionne encore 24 heures, puis s'arrête : vous avez donc un jour pour changer. Si l'ancienne clé avait une date de fin, la nouvelle dure 90 jours ; une clé **Jamais** reste sur **Jamais**. Remplacer suit la règle des 10 minutes, comme créer.

## Retirer une clé {#removing-a-key}

Appuyez sur **Retirer**, puis appuyez encore. Tout ce qui utilise la clé cesse de fonctionner aussitôt.

## Contrôler une clé {#checking-a-key}

`GET /v1/token` vous dit ce qu'est la clé envoyée et ce qu'elle peut faire :

```bash
curl -s https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/token \
  -H "Authorization: Bearer $EATTHIS_KEY"
```

```json
{
  "data": {
    "kind": "pat",
    "user_id": "your account id",
    "client_id": null,
    "scopes": ["catalogue:read", "favourites:read", "favourites:write"]
  }
}
```

## La garder en sécurité {#keeping-it-safe}

Une clé agit en votre nom. Gardez-la sur votre propre serveur ou ordinateur, dans une variable d'environnement plutôt que dans du code que vous partagez. L'API d'Eat This ne répond pas aux pages web d'autres sites : une clé n'a donc jamais à se trouver dans un navigateur.
