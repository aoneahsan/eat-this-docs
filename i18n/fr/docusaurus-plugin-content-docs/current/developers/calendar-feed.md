---
title: "Vos heures de rappel dans votre agenda"
description: "Une adresse d'agenda privée qui montre chaque heure de rappel Eat This comme un événement quotidien dans Google Agenda ou Calendrier d'Apple, et rien d'autre."
---

# Vos heures de rappel dans votre agenda

Eat This peut vous donner une adresse d'agenda privée que votre appli d'agenda consulte d'elle-même. Chaque heure de rappel activée y apparaît comme un événement quotidien, à l'heure de votre région. L'adresse donne accès à vos heures de rappel et à rien d'autre dans votre compte.

## Créer l'adresse {#making-the-address}

1. Ouvrez [Réglages → Autres applis → Vos heures de rappel dans votre agenda](https://eatthis.aoneahsan.com/settings/other-apps).
2. Appuyez sur **Créer une adresse d'agenda** et copiez-la. Nous vous envoyons un e-mail pour vous dire qu'une adresse a été créée.
3. Collez-la dans votre appli d'agenda :
   - **Google Agenda :** Autres agendas, puis **À partir de l'URL**.
   - **Calendrier d'Apple :** Fichier, puis **Nouvel abonnement à un calendrier**.

Créer une adresse, et la réafficher plus tard, suit la [règle des 10 minutes](./access-keys.md#showing-a-key-again). Gratuit permet 2 adresses, Plus 10 et Famille 20.

L'adresse ressemble à ceci, avec votre propre identifiant de flux et une clé `et_cal_` à la place des majuscules :

```text
https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/calendar/FEED_ID.ics?k=et_cal_KEY
```

## Ce qu'elle montre {#what-it-shows}

- Un événement par jour pour chaque heure de rappel activée, d'une semaine en arrière à huit semaines en avant.
- Chaque événement commence à l'heure du rappel, dure 15 minutes et porte le nom de son moment de la journée, en anglais, comme « Breakfast · Eat This » (petit-déjeuner) ou « Lunch · Eat This » (déjeuner).
- Les heures suivent le fuseau horaire de la région choisie dans vos réglages alimentaires.

Déplacez, ajoutez ou désactivez une heure de rappel dans Eat This, et l'agenda suit à la prochaine consultation de votre appli. Ce sont les applis d'agenda qui choisissent leur rythme, et certaines attendent des heures entre deux consultations. Les rappels eux-mêmes arrivent toujours en notifications sur votre téléphone ([comment marchent les rappels](../reminders.md)) ; l'agenda est un autre endroit où les voir.

## La garder privée {#keeping-it-private}

Toute personne qui a l'adresse voit vos heures de rappel : gardez-la pour vous. Si elle circule, appuyez sur **Retirer** : les agendas qui l'utilisent cessent de se mettre à jour, et vous pouvez en créer une nouvelle.
