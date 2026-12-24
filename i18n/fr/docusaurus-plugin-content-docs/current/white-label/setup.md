---
title: "Mettre en place une copie en marque blanche"
description: "Quatre étapes, de l'envoi de votre domaine, nom, logo et couleurs à une copie d'Eat This en ligne et sous licence, et le contrôle de licence à chaque démarrage."
---

# Mise en place

1. **Vous envoyez** votre domaine, votre nom, votre logo et vos couleurs. Nous vous les demandons par e-mail après votre commande.
2. **Nous construisons** Eat This à vos couleurs, avec votre nom dans l'en-tête et dans le titre de l'application.
3. **Nous le déployons** sur notre hébergement et connectons votre domaine.
4. **Nous ajoutons votre fichier de licence** à l'adresse `/.well-known/eatthis-white-label-license.json`, avec son certificat à côté. N'importe qui peut alors contrôler votre copie sur la [page de vérification](https://eatthis.aoneahsan.com/fr/verify-license).

Votre copie contrôle sa licence une fois à chaque démarrage. Si la licence est révoquée, ou si la copie tourne sur un domaine que la licence ne couvre pas, elle affiche « Cette licence n'est pas active » à la place de l'application. Rien de ce que vos utilisateurs ont enregistré n'est supprimé. Si le service de licences est injoignable, la copie continue et vérifie de nouveau la fois suivante.
