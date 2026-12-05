---
title: "Chapitre 5 — Lois discrètes 2/2 : loi binomiale et loi géométrique"
permalink: /classes/terminale-maths-complementaires/chapitre5/
hero_title: Chapitre 5
hero_subtitle: "Lois discrètes 2/2 — Loi binomiale et loi géométrique"
description: "Terminale maths complémentaires, chapitre 5 : loi binomiale (calculs à la calculatrice, espérance, écart type, intervalle I tel que P(X ∈ I) ≥ 1 − α), loi géométrique (expression, espérance, absence de mémoire), simulation en Python, thèmes 7 et 8."
dossier_pdf: terminale-maths-complementaires
activites:
- titre: Activités — Version élève
  pdf: terminale-comp-ch5-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-comp-ch5-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: terminale-comp-ch5-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-comp-ch5-cours-prof.pdf
planches:
- num: 1
  themes: "Loi binomiale · Calculs · Espérance · Intervalles"
  pdf: terminale-comp-ch5-planche-01.pdf
- num: 2
  themes: "Loi géométrique · Absence de mémoire · Simulation"
  pdf: terminale-comp-ch5-planche-02.pdf
dm:
- num: 1
  contenu: "Surréservation (thème 7) · Planche de Galton (Python)"
  duree: "1 semaine"
  pdf: terminale-comp-ch5-dm-01-sujet.pdf
- num: 2
  contenu: "Contrôle de qualité · Deux stratégies de jeu"
  duree: "1 semaine"
  pdf: terminale-comp-ch5-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Réservations (thème 7) · Loi géométrique"
  duree: "55 min"
  pdf: terminale-comp-ch5-dsblanc-01-sujet.pdf
- num: 2
  contenu: "Intervalle et affirmation · Absence de mémoire · Python"
  duree: "55 min"
  pdf: terminale-comp-ch5-dsblanc-02-sujet.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-comp-ch5-ds-01-sujet.pdf
- num: 2
  pdf: terminale-comp-ch5-ds-02-sujet.pdf
- num: 3
  pdf: terminale-comp-ch5-ds-03-sujet.pdf
erreurs:
- "Confondre les deux lois : la loi binomiale compte les succès en $n$ essais, la loi géométrique donne le rang du premier succès"
- "Oublier de justifier : épreuve de Bernoulli (succès et $p$), répétitions identiques et indépendantes"
- "Écrire $P(X<5)=P(X\\leqslant5)$ : pour une variable à valeurs entières, $P(X<5)=P(X\\leqslant4)$"
- "Calculer $P(X\\geqslant k)$ comme $1-P(X\\leqslant k)$ : c'est $1-P(X\\leqslant k-1)$"
- "Compter les échecs avec le paramètre $p$ du succès : le nombre d'échecs suit $\\mathcal{B}(n\\,;1-p)$"
- "Prendre le plus grand entier au lieu du plus petit dans la recherche d'un intervalle $[0\\,;b]$"
- "Écrire $P(X=k)=p^k$ pour une loi géométrique : c'est $(1-p)^{k-1}p$"
- "Mal utiliser l'absence de mémoire : $P_{X>s}(X>s+t)=P(X>t)$, et non $P(X>s+t)$"
---
{% include cours-cards.html %}
