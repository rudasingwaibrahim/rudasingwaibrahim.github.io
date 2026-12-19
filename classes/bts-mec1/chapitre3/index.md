---
title: "Chapitre 3 — Configurations géométriques"
permalink: /classes/bts-mec1/chapitre3/
hero_title: Chapitre 3
hero_subtitle: "Configurations géométriques"
activites:
- titre: Activités — Version élève
  pdf: bts-mec1-ch3-activites.pdf
- titre: Activités — Version professeur
  pdf: bts-mec1-ch3-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: bts-mec1-ch3-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: bts-mec1-ch3-cours-prof.pdf
planches:
- num: 1
  themes: "Triangles · Projeté orthogonal · Aires et métrés · Distances et angles"
  pdf: bts-mec1-ch3-planche-01.pdf
  correction: bts-mec1-ch3-planche-01-corrige.pdf
- num: 2
  themes: "Volumes · Échelles · Positions relatives · Sections · Repérage"
  pdf: bts-mec1-ch3-planche-02.pdf
  correction: bts-mec1-ch3-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Volume d'un cylindre · Métré d'un logement · Toiture"
  duree: "1 semaine"
  pdf: bts-mec1-ch3-dm-01-sujet.pdf
- num: 2
  contenu: "Terrassement · Positions relatives dans un cube · Implantation en coordonnées polaires"
  duree: "1 semaine"
  pdf: bts-mec1-ch3-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "CCF situation n° 1 · Métrés, triangles, figure plane extraite d'un solide"
  duree: "55 min · /10"
  pdf: bts-mec1-ch3-dsblanc-01-sujet.pdf
  correction: bts-mec1-ch3-dsblanc-01-corrige.pdf
- num: 2
  contenu: "CCF situation n° 1 · Volumes, réduction"
  duree: "55 min · /10"
  pdf: bts-mec1-ch3-dsblanc-02-sujet.pdf
  correction: bts-mec1-ch3-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: bts-mec1-ch3-ds-01-sujet.pdf
- num: 2
  pdf: bts-mec1-ch3-ds-02-sujet.pdf
- num: 3
  pdf: bts-mec1-ch3-ds-03-sujet.pdf
python:
- titre: "Métrés, volumes de béton et toitures"
  fichier: /assets/python/bts-mec1/ch3-metres-volumes.ipynb
  module: /assets/python/bts-mec1/verif_bts_mec1_ch3.py
  duree: "40 min"
  contenu: "Aire d'un trapèze · Surface de murs (ouvertures déduites) · Poteaux cylindriques · Tronc de cône · Chevron et angle de pente"
erreurs:
- "Mélanger les unités : tout convertir dans la même unité avant de calculer ($15$ cm $= 0{,}15$ m)"
- "Oublier de déduire les ouvertures (portes, fenêtres) d'une surface de murs"
- "Prendre le diamètre pour le rayon : $r = \\dfrac{d}{2}$ avant de calculer $\\pi r^2$ ou $\\pi r^2 h$"
- "Confondre pente en % et angle en degrés : une pente de 100 % correspond à 45°, car $\\tan\\alpha = 1$"
- "Calculatrice en mode radian au lieu du mode degré ; en Python, oublier radians() : cos et sin attendent des radians"
- "Appliquer Pythagore dans un triangle qui n'est pas rectangle (c'est la relation d'Al-Kashi, donnée dans l'énoncé, qui s'applique)"
- "Oublier le facteur $\\dfrac{1}{3}$ dans le volume d'une pyramide ou d'un cône"
- "Multiplier une aire par $k$ au lieu de $k^2$, ou un volume par $k$ ou $k^2$ au lieu de $k^3$, dans un agrandissement de rapport $k$"
- "Utiliser une échelle sans convertir : longueur réelle = longueur sur le plan ÷ échelle, les deux longueurs dans la même unité"
- "Calculer une longueur dans un solide sur la perspective : on isole une figure plane (souvent un triangle rectangle) et on la redessine en vraie grandeur"
- "Arrondir une commande par défaut : on arrondit toujours par excès (plaques, pots, toupies de béton)"
# Liens externes : au niveau du chapitre (bacheliers professionnels et technologiques), sans compte ; outils de calcul du carnet.
# Les exercices en ligne du chapitre sont le carnet numérique, les activités en ligne et les quiz de cette page.
liens:
- nom: GeoGebra — Calculatrice scientifique
  desc: "Calculatrice en ligne, en mode degré : calculer un rampant (√(3,75² + 1,05²)), un angle de pente (arctan 0,28), un volume de béton (6 × π × 0,125² × 3)"
  url: "https://www.geogebra.org/scientific"
  ico: 🧮
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : contrôler un calcul avec from math import *, sqrt(), cos(radians(52)), comme dans le cours"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
---
{% include cours-cards.html %}
