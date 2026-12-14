---
title: "Chapitre 17 — Droites parallèles, droites sécantes, point d'intersection"
permalink: /classes/seconde/chapitre17/
hero_title: Chapitre 17
hero_subtitle: "Droites parallèles, droites sécantes, point d'intersection"
cours:
- titre: Cours — Version élève
  pdf: seconde-ch17-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch17-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch17-cours.pdf
planches:
- num: 1
  pdf: seconde-ch17-planche-01.pdf
  correction: /assets/pdf/seconde-ch17-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch17-planche-02.pdf
  correction: /assets/pdf/seconde-ch17-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Hyperbole et fractions · Côtés d'un triangle · Position · Vecteurs directeurs d'une droite"
  duree: "1 semaine"
  pdf: seconde-ch17-dm-01-sujet.pdf
- num: 2
  contenu: "Théorème de Pappus · Famille de droites"
  duree: "1 semaine"
  pdf: seconde-ch17-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Utiliser une équation de droite · Position relative et intersection · À chacun son rythme · Âges"
  duree: "55 min"
  pdf: seconde-ch17-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch17-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Déterminer une équation de droite · Centre de gravité · Deux nombres · Vente privée ou soldes"
  duree: "55 min"
  pdf: seconde-ch17-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch17-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch17-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch17-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch17-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch17-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch17-ds-03-sujet.pdf
python:
- titre: "Alignement, parallélisme et point d'intersection"
  fichier: /assets/python/seconde/ch17-alignement-parallelisme.ipynb
  module: /assets/python/seconde/verif_2nde_ch17.py
  duree: "35 min"
  contenu: "Déterminant · Trois points alignés · Droites parallèles · Point d'intersection de deux droites"
# Vidéos : celles des QR codes du cours (seconde-ch17-cours-eleve.pdf, version élève), titres des QR codes.
videos:
- titre: "Position relative"
  url: "https://youtu.be/NjsVdVolhvU"
- titre: "Position relative (pentes)"
  url: "https://youtu.be/gTUPGw7Bulc"
- titre: "Droites parallèles"
  url: "https://youtu.be/IYzK0zVr-Lk"
- titre: "Point d'intersection"
  url: "https://youtu.be/-LV_5rkW0RY"
# Erreurs fréquentes revues (pilote web du chapitre 17) : contenus DM et DS blancs alignés sur les PDF publiés ; retirés,
# le vocabulaire et les liens des systèmes d'équations (absents du programme 2026) ; ajoutées, les erreurs rencontrées dans
# le cours, le quiz et le carnet (parallélisme lu sur p, ab' − a'b = 0 et droites confondues, x = k, lecture graphique
# approchée, déterminant d'alignement).
erreurs:
- "Oublier de calculer l'ordonnée du point d'intersection : l'équation $mx + p = m'x + p'$ ne donne que son abscisse $x_I$, puis $y_I = mx_I + p$"
- "Ne vérifier qu'une seule équation : le point d'intersection doit vérifier les équations des deux droites"
- "Juger le parallélisme sur les ordonnées à l'origine : $y = mx + p$ et $y = m'x + p'$ sont parallèles si et seulement si $m = m'$"
- "Croire que deux droites ont toujours un unique point commun : aucun si elles sont parallèles et distinctes, une infinité si elles sont confondues"
- "Conclure « confondues » dès que $ab' - a'b = 0$ : les droites sont alors parallèles, et confondues seulement si un point de l'une est sur l'autre"
- "Se tromper de signe en isolant $y$ : $3x + y - 4 = 0$ donne $y = -3x + 4$"
- "Confondre l'abscisse et l'ordonnée du point d'intersection"
- "Croire qu'une droite $x = k$ et une droite $y = mx + p$ peuvent être parallèles : elles sont toujours sécantes, en $(k\\,;mk + p)$"
- "Prendre une lecture graphique pour une valeur exacte : un point d'intersection qui n'est pas sur un nœud du quadrillage se calcule"
- "Calculer le déterminant de $\\overrightarrow{AB}$ et $\\overrightarrow{AC}$ avec une somme : c'est $XY' - X'Y$, et $A$, $B$, $C$ sont alignés si et seulement s'il est nul"
liens:
- nom: GeoGebra — Intersection de droites
  desc: "Tracer deux droites à partir de leurs équations pour contrôler une position relative ou un point d'intersection calculé"
  url: "https://www.geogebra.org/graphing"
  ico: 📐
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester les fonctions position et aligne du carnet numérique"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: "Mathrix — Systèmes d'équations"
  desc: "Cours vidéo : droites sécantes et point d'intersection"
  url: "https://www.mathrix.fr/systemes-equations-seconde/"
  ico: 🎬
  cat: cours
- nom: "Khan Academy — Systèmes d'équations"
  desc: Exercices sur l'intersection de deux droites
  url: "https://fr.khanacademy.org/math/algebra/x2f8bb11595b61c86:systems-of-equations"
  ico: 📚
  cat: cours
---
{% include cours-cards.html %}
