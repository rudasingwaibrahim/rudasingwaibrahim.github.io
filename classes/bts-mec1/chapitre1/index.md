---
title: "Chapitre 1 — Calcul et numération"
permalink: /classes/bts-mec1/chapitre1/
hero_title: Chapitre 1
hero_subtitle: "Calcul et numération"
activites:
- titre: Activités — Version élève
  pdf: bts-mec1-ch1-activites.pdf
- titre: Activités — Version professeur
  pdf: bts-mec1-ch1-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: bts-mec1-ch1-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: bts-mec1-ch1-cours-prof.pdf
planches:
- num: 1
  themes: "Numération · Base 60 et romain · Fractions · Puissances"
  pdf: bts-mec1-ch1-planche-01.pdf
  correction: bts-mec1-ch1-planche-01-corrige.pdf
- num: 2
  themes: "Proportions · Pourcentages · Évolutions · Indices"
  pdf: bts-mec1-ch1-planche-02.pdf
  correction: bts-mec1-ch1-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Évolutions successives et réciproques · Hexadécimal"
  duree: "1 semaine"
  pdf: bts-mec1-ch1-dm-01-sujet.pdf
- num: 2
  contenu: "Tableur · Évolutions · Python"
  duree: "1 semaine"
  pdf: bts-mec1-ch1-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "CCF situation n° 1 · Numération, fractions, puissances"
  duree: "55 min · /10"
  pdf: bts-mec1-ch1-dsblanc-01-sujet.pdf
  correction: bts-mec1-ch1-dsblanc-01-corrige.pdf
- num: 2
  contenu: "CCF situation n° 1 · Proportions, évolutions, indices"
  duree: "55 min · /10"
  pdf: bts-mec1-ch1-dsblanc-02-sujet.pdf
  correction: bts-mec1-ch1-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: bts-mec1-ch1-ds-01-sujet.pdf
- num: 2
  pdf: bts-mec1-ch1-ds-02-sujet.pdf
- num: 3
  pdf: bts-mec1-ch1-ds-03-sujet.pdf
python:
- titre: "Conversions binaires, évolutions et indices"
  fichier: /assets/python/bts-mec1/ch1-numeration-evolutions.ipynb
  module: /assets/python/bts-mec1/verif_bts_mec1_ch1.py
  duree: "35 min"
  contenu: "Binaire → décimal · Décimal → binaire (divisions par 2) · Coefficient multiplicateur · Taux global · Taux réciproque · Indice base 100"
erreurs:
- "Additionner des pourcentages d'évolution : deux hausses de 50 % donnent +125 %, pas +100 %"
- "Croire qu'une hausse de $t$ % puis une baisse de $t$ % se compensent : $1{,}5 \\times 0{,}5 = 0{,}75$"
- "Additionner des pourcentages qui ne portent pas sur la même population de référence"
- "Confondre proportion (une partie d'un tout) et évolution (comparaison de deux valeurs)"
- "Oublier de diviser par 100 : une hausse de 4 % correspond au coefficient $1{,}04$, pas $1{,}4$"
- "En binaire, oublier la retenue : $1 + 1 = 10$"
- "Écrire IIII ou VV en chiffres romains : on écrit IV et X"
---
{% include cours-cards.html %}
