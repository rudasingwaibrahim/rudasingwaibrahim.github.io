---
title: Chapitre 3 — Les vecteurs (Partie 1)
permalink: /classes/seconde/chapitre3/
hero_title: Chapitre 3
hero_subtitle: Les vecteurs (Partie 1)
cours:
- titre: Cours — Version élève
  pdf: seconde-ch3-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch3-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch3-cours.pdf
  dossier: seconde/commun
planches:
- num: 1
  pdf: seconde-ch3-planche-01.pdf
  correction: /assets/pdf/seconde-ch3-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch3-planche-02.pdf
  correction: /assets/pdf/seconde-ch3-planche-02-corrige.pdf
dm:
- num: 1
  contenu: Vecteurs égaux · Relation de Chasles
  duree: "1 semaine"
  pdf: seconde-ch3-dm-01-sujet.pdf
- num: 2
  contenu: "Pythagore · Thalès · Trigonométrie · Aires · Python"
  duree: "1 semaine"
  pdf: seconde-ch3-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: Vecteurs · Chasles · Translation
  duree: "55 min"
  pdf: seconde-ch3-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch3-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Sommes de vecteurs · Relation de Chasles · Ensembles de points"
  duree: "55 min"
  pdf: seconde-ch3-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch3-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch3-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch3-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch3-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch3-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch3-ds-03-sujet.pdf
# Vidéos : celles des QR codes du cours (seconde-ch3-cours-eleve.pdf) ; les deux QR codes du cours renvoient à la même vidéo.
videos:
- titre: "Vecteurs : introduction et relation de Chasles"
  url: "https://youtu.be/fbVrdYiY0qc"
erreurs:
- "Confondre vecteur et point : un vecteur est défini par une direction, un sens et une norme, pas par une position"
- "Oublier que $\\overrightarrow{BA} = -\\overrightarrow{AB}$"
- "Inverser le résultat de la relation de Chasles : $\\overrightarrow{AB} + \\overrightarrow{BC}$ vaut $\\overrightarrow{AC}$ (de la première à la dernière lettre), pas $\\overrightarrow{CA}$"
- "Appliquer la relation de Chasles sans point commun : $\\overrightarrow{AB} + \\overrightarrow{CD}$ ne se simplifie pas, il faut que l'extrémité du premier vecteur soit l'origine du second"
- "Oublier que deux vecteurs égaux ont même direction, même sens et même norme"
- "Additionner les normes au lieu des vecteurs : $\\lVert\\vec u + \\vec v\\rVert \\neq \\lVert\\vec u\\rVert + \\lVert\\vec v\\rVert$ en général"
liens:
- nom: Lumni — Introduction aux vecteurs
  desc: "Vidéo d'introduction à la notion de vecteur dans le plan"
  url: "https://www.lumni.fr/video/les-vecteurs-en-mathematiques"
  ico: 🎬
  cat: cours
# Lien Khan Academy (unité « Vecteurs » de précalcul) retiré de la partie 1 : composantes, norme, produit par un réel,
# niveau au-delà de la Seconde et sans translation ni relation de Chasles ; il reste sur la page du chapitre 5.
- nom: GeoGebra — Vecteurs interactif
  desc: Manipuler et visualiser les vecteurs dans le plan
  url: "https://www.geogebra.org/geometry"
  ico: 📐
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Vecteurs Seconde
  desc: Cours vidéo sur les vecteurs et la relation de Chasles
  url: "https://www.mathrix.fr/vecteurs-seconde/"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Vecteurs
  desc: Introduction aux vecteurs avec exercices
  url: "https://fr.khanacademy.org/math/precalculus/x9e81a4f98389efdf:vectors"
  ico: 📚
  cat: cours
---
{% include cours-cards.html %}
