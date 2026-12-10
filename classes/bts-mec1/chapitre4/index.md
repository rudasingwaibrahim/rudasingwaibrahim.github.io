---
title: "Chapitre 4 — Calcul vectoriel"
permalink: /classes/bts-mec1/chapitre4/
hero_title: Chapitre 4
hero_subtitle: "Calcul vectoriel"
activites:
- titre: Activités — Version élève
  pdf: bts-mec1-ch4-activites.pdf
- titre: Activités — Version professeur
  pdf: bts-mec1-ch4-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: bts-mec1-ch4-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: bts-mec1-ch4-cours-prof.pdf
planches:
- num: 1
  themes: "Décomposition dans une base · Forces · Barycentre de deux et trois points · Barycentre partiel"
  pdf: bts-mec1-ch4-planche-01.pdf
  correction: bts-mec1-ch4-planche-01-corrige.pdf
- num: 2
  themes: "Produit scalaire · Angles · Travail · Produit vectoriel · Aires et volumes"
  pdf: bts-mec1-ch4-planche-02.pdf
  correction: bts-mec1-ch4-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Décomposition · Barycentres · Levage d'une poutre"
  duree: "1 semaine"
  pdf: bts-mec1-ch4-dm-01-sujet.pdf
- num: 2
  contenu: "Produit scalaire · Travail · Toiture à deux pans"
  duree: "1 semaine"
  pdf: bts-mec1-ch4-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Format CCF · Palonnier, palettes sur un plancher"
  duree: "55 min · /10"
  pdf: bts-mec1-ch4-dsblanc-01-sujet.pdf
  correction: bts-mec1-ch4-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Format CCF · Treuil, croupe de toiture"
  duree: "55 min · /10"
  pdf: bts-mec1-ch4-dsblanc-02-sujet.pdf
  correction: bts-mec1-ch4-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: bts-mec1-ch4-ds-01-sujet.pdf
- num: 2
  pdf: bts-mec1-ch4-ds-02-sujet.pdf
- num: 3
  pdf: bts-mec1-ch4-ds-03-sujet.pdf
erreurs:
- "Barycentre : prendre le mauvais coefficient — $\\vec{AG} = \\dfrac{\\beta}{\\alpha + \\beta}\\vec{AB}$ utilise le coefficient de $B$, et $G$ est plus près du point le plus lourd"
- "Oublier de vérifier $\\alpha + \\beta \\neq 0$ avant de chercher un barycentre"
- "Barycentre partiel : oublier d'affecter au point intermédiaire la somme des coefficients"
- "Décomposer une force sur une pente en inversant sinus et cosinus : la composante selon la pente est $P\\sin\\alpha$"
- "Calculer une longueur : développer $BC^2 = (\\vec{AC} - \\vec{AB})^2$ sans oublier le double produit $-2\\,\\vec{AB} \\cdot \\vec{AC}$"
- "Produit scalaire : oublier le signe moins quand le projeté est de sens contraire"
- "Oublier de régler la calculatrice en mode degré avant d'utiliser $\\cos^{-1}$"
- "Produit vectoriel : changer l'ordre des vecteurs ($\\vec v \\wedge \\vec u = -\\vec u \\wedge \\vec v$) ou oublier de diviser par 2 pour l'aire d'un triangle"
python:
- titre: "Barycentre, produit scalaire et produit vectoriel"
  fichier: /assets/python/bts-mec1/ch4-barycentre-produits.ipynb
  module: /assets/python/bts-mec1/verif_bts_mec1_ch4.py
  duree: "40 min"
  contenu: "Barycentre de points pondérés · Centre de gravité d'un assemblage · Produit scalaire, travail · Produit vectoriel · Aire d'un triangle"
---
{% include cours-cards.html %}
