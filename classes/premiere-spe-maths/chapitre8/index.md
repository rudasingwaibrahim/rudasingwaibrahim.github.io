---
title: Chapitre 8 — Trigonométrie (Partie 1)
permalink: /classes/premiere-spe-maths/chapitre8/
dossier_pdf: premiere-spe-maths
hero_title: Chapitre 8
hero_subtitle: "Trigonométrie — Cercle trigonométrique, radian et enroulement"
cours:
- titre: Cours — Version élève
  pdf: premiere-spe-ch8-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: premiere-spe-ch8-cours-prof.pdf
planches:
- num: 1
  pdf: premiere-spe-ch8-planche-01.pdf
  correction: premiere-spe-ch8-planche-01-corrige.pdf
- num: 2
  pdf: premiere-spe-ch8-planche-02.pdf
  correction: premiere-spe-ch8-planche-02-corrige.pdf
dm_published: true
dm:
- num: 1
  contenu: Symétries sur le cercle · Coder un message
  duree: "1 semaine"
  pdf: premiere-spe-ch8-dm-01-sujet.pdf
- num: 2
  contenu: Approximation de π (Archimède) · Tableur et Python
  duree: "1 semaine"
  pdf: premiere-spe-ch8-dm-02-sujet.pdf
dsblancs_published: true
ds_blancs:
- num: 1
  contenu: QCM sur le cercle · Lire des réels · Réels associés à un même point
  duree: "55 min"
  pdf: premiere-spe-ch8-dsblanc-01-sujet.pdf
  correction: premiere-spe-ch8-dsblanc-01-corrige.pdf
- num: 2
  contenu: Un phare (angle, aire balayée) · Même point-image
  duree: "55 min"
  pdf: premiere-spe-ch8-dsblanc-02-sujet.pdf
  correction: premiere-spe-ch8-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: premiere-spe-ch8-activites.pdf
- titre: Activités — Version professeur
  pdf: premiere-spe-ch8-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: premiere-spe-ch8-ds-01-sujet.pdf
- num: 2
  pdf: premiere-spe-ch8-ds-02-sujet.pdf
- num: 3
  pdf: premiere-spe-ch8-ds-03-sujet.pdf
python:
- titre: "Approcher π par la méthode d'Archimède"
  fichier: /assets/python/premiere-spe-maths/ch8-archimede-pi.ipynb
  module: /assets/python/premiere-spe-maths/verif_1spe_ch8.py
  duree: "30 min"
  contenu: "Doubler le nombre de côtés (Pythagore) · Polygone circonscrit (Thalès) · Encadrement de π avec 96 côtés, sans la valeur de π"
erreurs:
- "Confondre radians et degrés : $\\pi$ rad correspond à $180^\\circ$, mais $\\pi \\neq 180$"
- "Partir dans le mauvais sens : un réel négatif se place en tournant dans le sens indirect (celui des aiguilles d'une montre), par exemple $-\\dfrac{\\pi}{6}$ sous l'axe des abscisses"
- "Croire que deux réels associés au même point du cercle sont égaux : ils diffèrent d'un multiple de $2\\pi$, par exemple $\\dfrac{\\pi}{3}$ et $\\dfrac{7\\pi}{3}$"
- "Ajouter $2\\pi$ au seul numérateur : $\\dfrac{\\pi}{6}+2\\pi=\\dfrac{13\\pi}{6}$, et non $\\dfrac{3\\pi}{6}$ ; réduire d'abord au même dénominateur"
- "Calculer une longueur d'arc $\\ell = R\\theta$ avec $\\theta$ en degrés : la formule n'est valable qu'en radians"
- "Oublier l'orientation : le sens direct (trigonométrique) est le sens contraire des aiguilles d'une montre"
liens:
- nom: Jaicompris — Trigonométrie
  desc: Méthode pas à pas avec exercices corrigés en vidéo
  url: "https://www.jaicompris.com/lycee/math/trigonometrie/trigonometrie.php"
  ico: 🎯
  cat: cours
- nom: GeoGebra — Enroulement de la droite des réels
  desc: "Fais varier le réel x et observe son image sur le cercle trigonométrique"
  url: "https://www.geogebra.org/m/gf6ZAKfg"
  ico: 📐
  cat: calcul
- nom: Lumni — Trigonométrie au lycée
  desc: "Vidéos courtes : du collège au cercle trigonométrique"
  url: "https://www.lumni.fr/programme/trigonometrie"
  ico: 🎬
  cat: cours
---
{% include cours-cards.html %}
