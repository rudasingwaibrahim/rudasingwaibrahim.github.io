---
title: "Chapitre 5 — Composition de fonctions"
permalink: /classes/tale-techno-spe/chapitre5/
hero_title: Chapitre 5
hero_subtitle: "Composition de fonctions"
cours:
- titre: Cours — Version élève
  pdf: tale-techno-spe/tale-techno-spe-ch5-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: tale-techno-spe/tale-techno-spe-ch5-cours-prof.pdf
- titre: Cours complet
  fichier: /assets/pdf/tale-techno-spe/tale-techno-spe-ch5-cours.pdf
activites:
- titre: Activités — Version élève
  pdf: tale-techno-spe/tale-techno-spe-ch5-activites.pdf
- titre: Activités — Version professeur
  pdf: tale-techno-spe/tale-techno-spe-ch5-activites-prof.pdf
planches:
- num: 1
  themes: "Fonctions composées, dérivées des composées usuelles, tangentes et variations"
  pdf: tale-techno-spe/tale-techno-spe-ch5-planche-01.pdf
- num: 2
  themes: "Primitives de fonctions composées, intégrales, aires, valeurs moyennes, problèmes"
  pdf: tale-techno-spe/tale-techno-spe-ch5-planche-02.pdf
dm:
- num: 1
  contenu: "Dériver des fonctions composées · Étude d'une fonction"
  duree: "1 semaine"
  pdf: tale-techno-spe/tale-techno-spe-ch5-dm-01-sujet.pdf
- num: 2
  contenu: "Primitives · Remplissage d'une cuve"
  duree: "1 semaine"
  pdf: tale-techno-spe/tale-techno-spe-ch5-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Automatismes · Dériver · Étude d'une fonction"
  duree: "55 min"
  pdf: tale-techno-spe/tale-techno-spe-ch5-dsblanc-01-sujet.pdf
- num: 2
  contenu: "Automatismes · Primitives · Aire et valeur moyenne"
  duree: "55 min"
  pdf: tale-techno-spe/tale-techno-spe-ch5-dsblanc-02-sujet.pdf
ds_published: false
ds:
- num: 1
  pdf: tale-techno-spe/tale-techno-spe-ch5-ds-01-sujet.pdf
- num: 2
  pdf: tale-techno-spe/tale-techno-spe-ch5-ds-02-sujet.pdf
- num: 3
  pdf: tale-techno-spe/tale-techno-spe-ch5-ds-03-sujet.pdf
erreurs:
- "Oublier le facteur $u'$ : $\\left(\\mathrm e^{x^2}\\right)'=2x\\,\\mathrm e^{x^2}$, et non $\\mathrm e^{x^2}$"
- "Confondre $v\\circ u$ et $u\\circ v$ : dans $(v\\circ u)(x)=v(u(x))$, on applique d'abord $u$"
- "Écrire $(\\cos u)'=u'\\sin u$ : le signe moins manque, $(\\cos u)'=-u'\\sin u$"
- "Dériver $\\ln(u)$ en $\\dfrac1u$ : la dérivée est $\\dfrac{u'}{u}$, et il faut $u>0$"
- "Dériver $u^n$ en $nu^{n-1}$ sans multiplier par $u'$"
- "Oublier d'ajuster la constante : une primitive de $x(x^2+6)^3$ est $\\dfrac{(x^2+6)^4}{8}$, et non $\\dfrac{(x^2+6)^4}{4}$"
- "Appliquer $\\dfrac{u^{n+1}}{n+1}$ pour $n=-1$ : une primitive de $\\dfrac{u'}{u}$ est $\\ln u$ (avec $u>0$)"
- "Oublier de vérifier une primitive en la dérivant"
---
{% include cours-cards.html %}
