---
title: "Connexion en deux étapes"
description: "Activez la connexion en deux étapes avec une appli d'authentification, gardez dix codes de secours, mémorisez un navigateur 30 jours, et gérez un téléphone perdu."
---

# Connexion en deux étapes

Quand elle est activée, la connexion à Eat This demande Google, puis un code à six chiffres d'une appli de votre téléphone : même avec votre mot de passe Google, personne d'autre ne peut entrer. Elle est facultative, comprise dans toutes les formules, et se configure en deux minutes environ dans [Réglages → Sécurité](https://eatthis.aoneahsan.com/settings/security).

## La configurer {#setting-it-up}

1. Appuyez sur **Configurer la connexion en deux étapes**.
2. Scannez le QR code avec une appli d'authentification : Google Authenticator, Microsoft Authenticator, 2FAS ou toute appli qui affiche des codes à six chiffres. Impossible de scanner ? Tapez plutôt la clé de configuration.
3. Tapez les six chiffres affichés par l'appli.
4. Gardez les dix codes de secours : **Copier les dix** ou **Télécharger en fichier**, cochez **J'ai enregistré ces codes en lieu sûr**, et appuyez sur **Terminer**. Ils ne s'affichent que cette fois-là.

À partir de là, les clés, les secrets de webhook et les adresses d'agenda demandent un code en plus d'une connexion récente avant de s'afficher de nouveau ([la règle des 10 minutes](./access-keys.md#showing-a-key-again)).

Cinq codes erronés de suite suspendent les codes pendant dix minutes. Si les codes continuent d'échouer, vérifiez que l'heure de votre téléphone est réglée automatiquement.

## Codes de secours {#recovery-codes}

Chaque code sert une seule fois, à la place des six chiffres. Réglages → Sécurité montre combien des dix il vous reste et vous avertit quand il n'en reste que trois ou moins. **Créer de nouveaux codes de secours** demande un code de votre appli, puis remplace toute la série : les anciens cessent de fonctionner aussitôt. Gardez-les ailleurs que sur votre téléphone. Nous vous envoyons un e-mail chaque fois que l'un d'eux sert.

## Mémoriser un navigateur {#remembering-a-browser}

Après un code, cochez **Mémoriser ce navigateur pendant 30 jours** et ce navigateur se connecte avec Google seul jusqu'à la date affichée. À cocher seulement sur votre propre téléphone ou ordinateur. Les 30 jours courent à partir de cette connexion et vos visites ne les prolongent pas. Afficher une clé ou un secret, modifier la connexion en deux étapes et ouvrir les écrans d'administration demandent toujours un code.

Réglages → Sécurité liste tous les navigateurs mémorisés, signale celui que vous utilisez, et vous laisse en **Oublier** un ou **Oublier tous les navigateurs**. Se déconnecter fait oublier le navigateur que vous quittez. Désactiver la connexion en deux étapes les fait tous oublier.

## Un nouveau téléphone, ou un téléphone perdu {#a-new-phone-or-a-lost-one}

- **Vous avez encore l'ancien téléphone :** Réglages → Sécurité → **Configurer un nouveau téléphone**, tapez un code de l'ancien, puis scannez le nouveau code avec le nouveau téléphone. Vos codes de secours restent les mêmes.
- **Le téléphone est perdu ou réinitialisé :** connectez-vous avec Google, choisissez **Utiliser plutôt un code de secours** et tapez l'un de vos dix codes. C'est ouvert, et la connexion en deux étapes reste activée. Appuyez immédiatement sur **Configurer le nouveau téléphone** ; vous avez dix minutes pour scanner le nouveau code, après quoi il vous faudrait un autre code de secours.

## La désactiver {#turning-it-off}

Réglages → Sécurité → **Désactiver la connexion en deux étapes**, puis tapez un code de votre appli. La connexion ne demande alors plus que Google. Les comptes de l'équipe qui gèrent les écrans d'administration d'Eat This ne peuvent pas la désactiver : ces écrans restent fermés sans elle.

## Téléphone et codes perdus {#lost-both-the-phone-and-the-codes}

Écrivez à [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com) depuis l'adresse e-mail de votre compte Eat This. Avant tout changement, l'assistance vérifie que c'est bien vous avec au moins deux de ces éléments :

- vous avez écrit depuis la propre adresse e-mail du compte ;
- vous avez indiqué votre formule et le mois où elle a commencé ;
- vous avez cité deux aliments que vous avez enregistrés.

L'assistance désactive ensuite la connexion en deux étapes pour votre compte, ce qui efface aussi vos codes de secours et vos navigateurs mémorisés, et nous vous envoyons un e-mail pour vous le dire. Connectez-vous avec Google et configurez-la de nouveau.

Ce que l'assistance **ne peut pas** faire : voir vos codes de secours (nous ne gardons qu'une copie brouillée de chacun), voir une clé, un secret ou une adresse d'agenda en entier (l'assistance voit les noms et les premiers caractères), ou sauter les vérifications ci-dessus. Chaque réinitialisation est enregistrée avec la demande d'aide dont elle vient.

## Connexions récentes {#recent-sign-ins}

Réglages → Sécurité montre aussi les dix dernières connexions à votre compte, et comment elles se sont faites : Google, Google et un code, un navigateur mémorisé, ou un code de secours. L'une d'elles ne vous dit rien ? Appuyez sur **Déconnecter tous les autres appareils**, puis activez la connexion en deux étapes.
