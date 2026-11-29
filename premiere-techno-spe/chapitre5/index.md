---
title: "Chapitre 5 — Primitives"
permalink: /classes/premiere-techno-spe/chapitre5/
hero_title: Chapitre 5
hero_subtitle: "Primitives"
activites:
- titre: Activités — Version élève
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-activites.pdf
- titre: Activités — Version professeur
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-cours-prof.pdf
planches:
- num: 1
  themes: "Primitives, conditions initiales, problèmes de physique"
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-planche-01.pdf
- num: 2
  themes: "Méthode d'Euler à la main et en Python"
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-planche-02.pdf
dm:
- num: 1
  contenu: "Lancer vertical · Primitives et conditions"
  duree: "1 semaine"
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-dm-01-sujet.pdf
- num: 2
  contenu: "Méthode d'Euler · Primitives d'une sinusoïde"
  duree: "1 semaine"
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Automatismes · Conditions initiales · Cinématique"
  duree: "55 min"
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-dsblanc-01-sujet.pdf
  correction: /assets/pdf/premiere-techno-spe/premiere-techno-spe-ch5-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Méthode d'Euler · Signal et primitive"
  duree: "55 min"
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-dsblanc-02-sujet.pdf
  correction: /assets/pdf/premiere-techno-spe/premiere-techno-spe-ch5-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-ds-01-sujet.pdf
- num: 2
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-ds-02-sujet.pdf
- num: 3
  pdf: premiere-techno-spe/premiere-techno-spe-ch5-ds-03-sujet.pdf
erreurs:
- "Dériver au lieu de chercher une primitive : une primitive de $x^2$ est $\\frac{x^3}{3}$, pas $2x$"
- "Oublier la constante $C$, puis oublier d'utiliser la condition initiale pour la déterminer"
- "Se tromper de signe : une primitive de $\\sin$ est $-\\cos$"
- "Multiplier par $\\omega$ au lieu de diviser : une primitive de $\\cos(5t)$ est $\\frac15\\sin(5t)$"
- "Dans la méthode d'Euler, utiliser $f(t_{k+1})$ au lieu de $f(t_k)$"
- "Oublier d'avancer $t$ de $h$ à chaque étape dans le programme Python"
---
{% include cours-cards.html %}
