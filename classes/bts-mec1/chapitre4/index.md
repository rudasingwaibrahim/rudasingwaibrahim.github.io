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
  contenu: "Points alignés · Combinaison de vecteurs · Barycentre de trois points · Levage d'une poutre équipée : centre de gravité, tensions des élingues"
  duree: "1 semaine"
  pdf: bts-mec1-ch4-dm-01-sujet.pdf
- num: 2
  contenu: "Produit scalaire dans un carré · Travail et puissance sur une rampe · Toiture à deux pans : produit vectoriel, aire, volume du comble, angle au faîtage"
  duree: "1 semaine"
  pdf: bts-mec1-ch4-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "CCF situation n° 1 · Levage par palonnier : barycentre, tensions des élingues · Palettes sur un plancher : barycentre partiel"
  duree: "55 min · /10"
  pdf: bts-mec1-ch4-dsblanc-01-sujet.pdf
  correction: bts-mec1-ch4-dsblanc-01-corrige.pdf
- num: 2
  contenu: "CCF situation n° 1 · Treuil de chantier : travail, puissance · Croupe de toiture : produit vectoriel, aire, angle"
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
- "Décomposer une force sur une pente en inversant sinus et cosinus : le long de la pente, c'est $P\\sin\\alpha$ ; perpendiculairement, $P\\cos\\alpha$"
- "Utiliser la calculatrice en mode radian : régler le mode degré avant sin, cos et $\\cos^{-1}$"
- "Barycentre : prendre le mauvais coefficient — $\\overrightarrow{AG} = \\dfrac{\\beta}{\\alpha + \\beta}\\overrightarrow{AB}$ utilise le coefficient de $B$, et $G$ est plus près du point le plus lourd"
- "Oublier de vérifier $\\alpha + \\beta \\neq 0$ avant de chercher un barycentre"
- "Coordonnées d'un barycentre : oublier les coefficients (moyenne simple) ou oublier de diviser par leur somme"
- "Barycentre partiel : oublier d'affecter au point intermédiaire la somme des coefficients"
- "Produit scalaire : oublier le signe moins quand le projeté est de sens contraire ; confondre le produit scalaire (un nombre) et le produit vectoriel (un vecteur)"
- "Calculer une longueur : développer $BC^2 = (\\overrightarrow{AC} - \\overrightarrow{AB})^2$ sans oublier le double produit $-2\\,\\overrightarrow{AB} \\cdot \\overrightarrow{AC}$"
- "Travail d'une force : oublier le cosinus de l'angle entre la force et le déplacement ; le travail est négatif (résistant) si cet angle dépasse $90°$"
- "Produit vectoriel : changer l'ordre des vecteurs ($\\vec v \\wedge \\vec u = -\\vec u \\wedge \\vec v$) ou se tromper sur la deuxième coordonnée $zx' - xz'$ ; contrôler par deux produits scalaires nuls"
- "Aire d'un triangle : oublier de diviser par 2 la norme du produit vectoriel ; volume d'une pyramide : oublier le $\\dfrac{1}{3}$"
python:
- titre: "Barycentre, produit scalaire et produit vectoriel"
  fichier: /assets/python/bts-mec1/ch4-barycentre-produits.ipynb
  module: /assets/python/bts-mec1/verif_bts_mec1_ch4.py
  duree: "40 min"
  contenu: "Barycentre de points pondérés · Centre de gravité d'un assemblage · Produit scalaire, travail · Produit vectoriel · Aire d'un triangle"
# Liens externes : au niveau du chapitre (bacheliers professionnels et technologiques), sans compte ; outils de calcul du carnet.
# Les exercices en ligne du chapitre sont le carnet numérique, les activités en ligne et les quiz de cette page.
liens:
- nom: GeoGebra — Calculatrice scientifique
  desc: "Calculatrice en ligne, à régler en degrés : composantes d'une force (cos, sin), angle par cos⁻¹, travail d'une force"
  url: "https://www.geogebra.org/scientific"
  ico: 🧮
  cat: calcul
- nom: GeoGebra — Suite Calculatrice
  desc: "Calculatrice graphique en ligne, avec un mode 3D : placer les points d'un pan de toiture, contrôler un barycentre, un produit scalaire ou un produit vectoriel, comme dans les activités"
  url: "https://www.geogebra.org/calculator"
  ico: 📐
  cat: calcul
---
{% include cours-cards.html %}
