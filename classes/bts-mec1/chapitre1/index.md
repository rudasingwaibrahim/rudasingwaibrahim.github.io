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
  contenu: "Évolutions successives et réciproques · Couleurs codées : hexadécimal, binaire, chiffres romains"
  duree: "1 semaine"
  pdf: bts-mec1-ch1-dm-01-sujet.pdf
- num: 2
  contenu: "Proportion et évolutions au tableur · Évolutions successives et réciproques · Python"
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
- "En binaire, lire les restes des divisions successives de la première à la dernière : on les lit de la dernière vers la première"
- "Former les paquets de 4 bits à partir de la gauche : on les forme à partir de la droite, en complétant à gauche par des 0"
- "En binaire, oublier la retenue : $1 + 1 = 10_2$, on pose $0$ et on retient $1$"
- "Écrire IIII ou VV en chiffres romains : on écrit IV et X"
- "Oublier de diviser par 100 : une hausse de 6 % correspond au coefficient $1{,}06$, pas $1{,}6$"
- "Confondre proportion (une partie d'un tout) et évolution (comparaison de deux valeurs)"
- "Additionner des pourcentages qui ne portent pas sur la même population de référence"
- "Additionner des pourcentages d'évolution : deux hausses de 50 % donnent +125 %, pas +100 %"
- "Croire qu'une hausse de $t$ % puis une baisse de $t$ % se compensent : $1{,}5 \\times 0{,}5 = 0{,}75$"
- "Soustraire des indices pour obtenir un taux : de l'indice 120 à l'indice 132, le taux est $\\dfrac{132}{120} - 1 = 10$ %, pas 12 %"
# Liens externes : au niveau du chapitre (bacheliers professionnels et technologiques), sans compte ; outils de calcul du carnet.
# Les exercices en ligne du chapitre sont le carnet numérique, les activités en ligne et les quiz de cette page.
liens:
- nom: GeoGebra — Calculatrice scientifique
  desc: "Calculatrice en ligne : enchaîner des coefficients multiplicateurs (1,05 × 0,9), calculer un coefficient réciproque (1 ÷ 1,25), un taux moyen (√1,21)"
  url: "https://www.geogebra.org/scientific"
  ico: 🧮
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : contrôler une conversion avec bin(), hex() et int(…, 2), comme dans le cours"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
---
{% include cours-cards.html %}
