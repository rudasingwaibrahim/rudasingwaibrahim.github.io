---
title: "Chapitre 1 — Intégration (1) : intégrale et aire"
permalink: /classes/tale-techno-spe/chapitre1/
hero_title: Chapitre 1
hero_subtitle: "Intégration (1) : intégrale et aire"
cours:
- titre: Cours — Version élève
  pdf: tale-techno-spe/tale-techno-spe-ch1-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: tale-techno-spe/tale-techno-spe-ch1-cours-prof.pdf
- titre: Cours complet
  fichier: /assets/pdf/tale-techno-spe/tale-techno-spe-ch1-cours.pdf
activites:
- titre: Activités — Version élève
  pdf: tale-techno-spe/tale-techno-spe-ch1-activites.pdf
- titre: Activités — Version professeur
  pdf: tale-techno-spe/tale-techno-spe-ch1-activites-prof.pdf
planches:
- num: 1
  themes: "Intégrale et aire, signe, bornes, énergie"
  pdf: tale-techno-spe/tale-techno-spe-ch1-planche-01.pdf
- num: 2
  themes: "Rectangles, propriétés, Monte-Carlo, Python"
  pdf: tale-techno-spe/tale-techno-spe-ch1-planche-02.pdf
dm:
- num: 1
  contenu: "Énergie et aires · Signe et propriétés"
  duree: "1 semaine"
  pdf: tale-techno-spe/tale-techno-spe-ch1-dm-01-sujet.pdf
- num: 2
  contenu: "Rectangles et Python · Monte-Carlo"
  duree: "1 semaine"
  pdf: tale-techno-spe/tale-techno-spe-ch1-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Automatismes · Lecture graphique · Énergie"
  duree: "55 min"
  pdf: tale-techno-spe/tale-techno-spe-ch1-dsblanc-01-sujet.pdf
- num: 2
  contenu: "Automatismes · Rectangles · Propriétés et Monte-Carlo"
  duree: "55 min"
  pdf: tale-techno-spe/tale-techno-spe-ch1-dsblanc-02-sujet.pdf
ds_published: false
ds:
- num: 1
  pdf: tale-techno-spe/tale-techno-spe-ch1-ds-01-sujet.pdf
- num: 2
  pdf: tale-techno-spe/tale-techno-spe-ch1-ds-02-sujet.pdf
- num: 3
  pdf: tale-techno-spe/tale-techno-spe-ch1-ds-03-sujet.pdf
erreurs:
- "Oublier que l'intégrale d'une fonction négative est négative : $\\int_1^3(-5)\\,\\mathrm dx=-10$, pas $10$"
- "Confondre intégrale et aire quand la fonction change de signe : l'intégrale est une aire algébrique (aires au-dessus moins aires au-dessous)"
- "Inverser les bornes sans changer le signe : $\\int_b^a f(x)\\,\\mathrm dx=-\\int_a^b f(x)\\,\\mathrm dx$"
- "Se tromper de largeur dans la méthode des rectangles : $\\Delta x=\\dfrac{b-a}{n}$, et non $\\dfrac1n$ quand l'intervalle n'est pas $[0\\,;1]$"
- "Prendre $n+1$ rectangles au lieu de $n$ : avec les rectangles à droite, $i$ va de $1$ à $n$"
- "Oublier l'unité d'aire : si $1$ u.a. vaut $6$ cm², une intégrale égale à $2$ correspond à $12$ cm²"
- "Dans la méthode de Monte-Carlo, oublier de multiplier la fréquence $\\dfrac kN$ par l'aire du rectangle"
- "Additionner des puissances au lieu de calculer une aire : l'énergie est $\\int P(t)\\,\\mathrm dt$, en W·s (J) ou en kWh"
---
{% include cours-cards.html %}
