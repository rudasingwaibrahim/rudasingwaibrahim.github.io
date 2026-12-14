---
title: "Chapitre 14 — Variations et extrémums d'une fonction"
permalink: /classes/seconde/chapitre14/
hero_title: Chapitre 14
hero_subtitle: "Variations et extrémums d'une fonction"
cours:
- titre: Cours — Version élève
  pdf: seconde-ch14-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch14-cours-prof.pdf
planches:
- num: 1
  pdf: seconde-ch14-planche-01.pdf
  correction: /assets/pdf/seconde-ch14-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch14-planche-02.pdf
  correction: /assets/pdf/seconde-ch14-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Tableau de variations · Piscine (fonction affine) · Production d'acier (bénéfice maximal)"
  duree: "1 semaine"
  pdf: seconde-ch14-dm-01-sujet.pdf
- num: 2
  contenu: "Deux triangles (optimisation) · Enchaînement de fonctions"
  duree: "1 semaine"
  pdf: seconde-ch14-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Périmètre d'un carré · Sens de variation · Fonctions de référence · Bénéfice et sens de variation"
  duree: "55 min"
  pdf: seconde-ch14-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch14-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Variations · Enchaînement de fonctions · Qui a raison ?"
  duree: "55 min"
  pdf: seconde-ch14-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch14-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch14-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch14-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch14-ds-01-sujet.pdf
  dossier: seconde
- num: 2
  pdf: seconde-ch14-ds-02-sujet.pdf
  dossier: seconde
- num: 3
  pdf: seconde-ch14-ds-03-sujet.pdf
  dossier: seconde
python:
- titre: "Approcher un maximum, mesurer une courbe"
  fichier: /assets/python/seconde/ch14-extremum-longueur-courbe.ipynb
  module: /assets/python/seconde/verif_2nde_ch14.py
  duree: "40 min"
  contenu: "Maximum par balayage · Valeur du maximum · Maximum par dichotomie · Longueur approchée d'un quart de cercle"
# Vidéos : celles des QR codes du cours (seconde-ch14-cours-eleve.pdf, version élève), titres des QR codes.
videos:
- titre: "Croissance"
  url: "https://youtu.be/i8aYSIidNlk"
- titre: "Tableau de variations"
  url: "https://youtu.be/yGqqoBMq8Fw"
- titre: "Fonction affine"
  url: "https://youtu.be/n5_pRx4ozIg"
- titre: "Variations d'une fonction affine"
  url: "https://youtu.be/9x1mMKopdI0"
- titre: "Accroissements"
  url: "https://youtu.be/ssA9Sa3yksM"
- titre: "Déterminer une fonction affine"
  url: "https://youtu.be/0jX7iPWCWI4"
- titre: "Extremum"
  url: "https://youtu.be/zHYaPOWi4Iw"
- titre: "Fonction carré"
  url: "https://youtu.be/B3mM6LYdsF8"
- titre: "Fonction inverse"
  url: "https://youtu.be/Vl2rlbFF22Y"
- titre: "Fonction racine carrée"
  url: "https://youtu.be/qJ-Iiz8TvZ4"
- titre: "Fonction cube"
  url: "https://youtu.be/8h8uAq0wH1A"
# Erreurs fréquentes revues (pilote web du chapitre 14) : contenus DM et DS blancs alignés sur les PDF publiés ; notation
# du cours f(x) = mx + p ; « strictement » là où l'inégalité est stricte ; ajoutées, les erreurs rencontrées dans le cours,
# le quiz et le carnet (maximum et abscisse, comparaison hors d'un intervalle de monotonie, fonction carré et inverse,
# encadrement quand x change de signe, démonstrations par un exemple, balayage et dichotomie).
erreurs:
- "Confondre « croissante » et « positive » : une fonction peut être strictement croissante et prendre des valeurs négatives"
- "Confondre le maximum (une valeur de $f$, une ordonnée) et le nombre $a$ où il est atteint (une abscisse)"
- "Oublier une des deux conditions du maximum : $f(x) \\leqslant M$ pour tout $x$ de $I$, et aussi $M = f(a)$ pour un $a$ de $I$"
- "Comparer $f(a)$ et $f(b)$ alors que $a$ et $b$ ne sont pas dans un même intervalle où $f$ est strictement monotone : on ne peut pas toujours conclure"
- "Pour $f(x) = mx + p$, confondre le coefficient directeur $m$ (sens de variation, taux d'accroissement) et l'ordonnée à l'origine $p = f(0)$"
- "Appliquer la fonction carré aux bornes sans couper en $0$ : si $-4 \\leqslant x \\leqslant 2$, alors $0 \\leqslant x^2 \\leqslant 16$, et non $4 \\leqslant x^2 \\leqslant 16$"
- "Dire que la fonction inverse est décroissante sur $]-\\infty\\,;0[ \\cup ]0\\,;+\\infty[$ : $-1 \\lt 1$ et pourtant $\\dfrac{1}{-1} \\lt \\dfrac{1}{1}$"
- "Oublier que la fonction carré renverse l'ordre sur $]-\\infty\\,;0]$ : $-3 \\lt -2$ mais $(-3)^2 \\gt (-2)^2$"
- "Croire qu'une figure, un tableau de valeurs ou un exemple numérique démontre un sens de variation : ils ne font que le conjecturer"
- "Prendre la dernière valeur d'un balayage pour l'abscisse exacte du maximum : le cours la place seulement entre $x - 2p$ et $x$"
liens:
- nom: Lumni — Tableau de variations
  desc: Construire et lire un tableau de variations
  url: "https://www.lumni.fr/video/tableau-de-variations-d-une-fonction"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Croissance et décroissance
  desc: "Identifier les intervalles où une fonction est croissante ou décroissante sur sa courbe"
  url: "https://fr.khanacademy.org/math/algebra/x2f8bb11595b61c86:functions/x2f8bb11595b61c86:intervals-where-a-function-is-positive-negative-increasing-or-decreasing/v/increasing-decreasing-positive-negative-intervals"
  ico: 📚
  cat: cours
- nom: GeoGebra — Variations et courbe
  desc: "Tracer une courbe pour conjecturer ses variations et ses extrémums (une conjecture se démontre ensuite)"
  url: "https://www.geogebra.org/graphing"
  ico: 📐
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester la dichotomie du carnet numérique sur d'autres fonctions"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: "Mathrix — Variations d'une fonction"
  desc: Cours vidéo sur les tableaux de variations
  url: "https://www.mathrix.fr/variations-fonction-seconde/"
  ico: 🎬
  cat: cours
- nom: GeoGebra — Visualiser les variations
  desc: "Explorer les variations d'une fonction graphiquement"
  url: "https://www.geogebra.org/calculator"
  ico: 📐
  cat: calcul
---
{% include cours-cards.html %}
