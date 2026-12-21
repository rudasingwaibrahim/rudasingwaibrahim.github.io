---
title: Chapitre 15 — Variables aléatoires
permalink: /classes/premiere-spe-maths/chapitre15/
dossier_pdf: premiere-spe-maths
hero_title: Chapitre 15
hero_subtitle: "Variables aléatoires — Loi, espérance et variance"
cours:
- titre: Cours — Version élève
  pdf: premiere-spe-ch15-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: premiere-spe-ch15-cours-prof.pdf
planches:
- num: 1
  pdf: premiere-spe-ch15-planche-01.pdf
  correction: premiere-spe-ch15-planche-01-corrige.pdf
- num: 2
  pdf: premiere-spe-ch15-planche-02.pdf
  correction: premiere-spe-ch15-planche-02-corrige.pdf
dm_published: true
dm:
- num: 1
  contenu: "Loi de probabilité · Espérance et linéarité · Comparer deux jeux · Simulation"
  duree: "1 semaine"
  pdf: premiere-spe-ch15-dm-01-sujet.pdf
- num: 2
  contenu: "Espérance · Variance · Étude de x ↦ E((X − x)²) · Simulation"
  duree: "1 semaine"
  pdf: premiere-spe-ch15-dm-02-sujet.pdf
dsblancs_published: true
ds_blancs:
- num: 1
  contenu: "Automatismes · Loi de probabilité · Espérance · Jeu avec paramètre"
  duree: "55 min"
  pdf: premiere-spe-ch15-dsblanc-01-sujet.pdf
  correction: premiere-spe-ch15-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Variance · Écart type · Linéarité de l'espérance"
  duree: "55 min"
  pdf: premiere-spe-ch15-dsblanc-02-sujet.pdf
  correction: premiere-spe-ch15-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: premiere-spe-ch15-activites.pdf
- titre: Activités — Version professeur
  pdf: premiere-spe-ch15-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: premiere-spe-ch15-ds-01-sujet.pdf
- num: 2
  pdf: premiere-spe-ch15-ds-02-sujet.pdf
- num: 3
  pdf: premiere-spe-ch15-ds-03-sujet.pdf
python:
- titre: "Espérance, variance, écart type et simulation"
  fichier: /assets/python/premiere-spe-maths/ch15-esperance-variance.ipynb
  module: /assets/python/premiere-spe-maths/verif_1spe_ch15.py
  duree: "40 min"
  contenu: "Espérance · Variance · Écart type · Simulation d'un gain · Moyenne d'un échantillon · Fréquence d'une lettre"
erreurs:
- Confondre la variable aléatoire $X$ et ses valeurs $x_i$
- "Oublier que la somme des probabilités d'une loi vaut 1"
- "Se tromper de formule : $E(X) = x_1p_1 + x_2p_2 + \\cdots + x_np_n$ (moyenne pondérée par les probabilités), pas la moyenne simple des $x_i$"
- "Confondre variance et écart type : $\\sigma(X) = \\sqrt{V(X)}$"
- "Confondre $E(X^2)$ et $V(X)$ : par la formule de König-Huygens, $V(X) = E(X^2) - \\big(E(X)\\big)^2$"
- "Écrire $E(aX + b) = aE(X) + bE(X)$ : c'est faux, $E(aX + b) = aE(X) + b$"
liens:
- nom: Jaicompris — Variables aléatoires
  desc: "Méthode complète : loi, espérance, variance"
  url: "https://www.jaicompris.com/lycee/math/probabilite/variable-aleatoire.php"
  ico: 🎯
  cat: methode
- nom: Khan Academy — Variables aléatoires discrètes
  desc: "Loi, espérance, variance"
  url: "https://fr.khanacademy.org/math/statistics-probability/random-variables-stats-library"
  ico: 🎬
  cat: cours
- nom: GeoGebra — Loi de probabilité
  desc: "Construire un diagramme en bâtons d'une VA"
  url: "https://www.geogebra.org/m/RjNmKkPP"
  ico: 📐
  cat: calcul
- nom: Lumni — Variables aléatoires
  desc: "Vidéo : définition, espérance et variance"
  url: "https://www.lumni.fr/programme/variables-aleatoires"
  ico: 🎬
  cat: cours
- nom: Maths-Cours — Variables aléatoires
  desc: Exercices progressifs avec corrigés détaillés
  url: "https://www.maths-cours.fr/exercices/variable-aleatoire"
  ico: 📝
  cat: entrainement
---
{% include cours-cards.html %}
