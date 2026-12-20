---
title: Chapitre 5 — Les vecteurs (Partie 2)
permalink: /classes/seconde/chapitre5/
hero_title: Chapitre 5
hero_subtitle: Les vecteurs (Partie 2)
cours:
- titre: Cours — Version élève
  pdf: seconde-ch5-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch5-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch5-cours.pdf
  dossier: seconde/commun
planches:
- num: 1
  pdf: seconde-ch5-planche-01.pdf
  correction: /assets/pdf/seconde-ch5-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch5-planche-02.pdf
  correction: /assets/pdf/seconde-ch5-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Calculs de coordonnées · Lecture graphique et colinéarité · Parallélisme et alignement · Points définis par une égalité vectorielle · Parallélogramme"
  duree: "1 semaine"
  pdf: seconde-ch5-dm-01-sujet.pdf
- num: 2
  contenu: "Alignement · Décomposition de vecteurs · Forces dans un repère · Point défini par une combinaison"
  duree: "1 semaine"
  pdf: seconde-ch5-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Calculs de coordonnées · Colinéarité sans repère · Parallélogramme · QCM et proportionnalité"
  duree: "55 min"
  pdf: seconde-ch5-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch5-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Produit par un réel · Configuration géométrique · Automatismes · Lecture graphique"
  duree: "55 min"
  pdf: seconde-ch5-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch5-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch5-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch5-activites-prof.pdf
ds_published: false
# Jeux du chapitre (/jeux/seconde-ch5/) : bloc en tête de l'étape « Jouer » et étape « Jeux » du parcours guidé (_data/parcours.yml).
jeux_activites:
- titre: "Les bateaux-moulins"
  url: /jeux/seconde-ch5/moulins/
  notion: "Coordonnées, produit par un réel, somme, milieu, distance, colinéarité, base"
  accroche: "Un bateau ne bouge que d'un vecteur : règle la voile, la roue à aubes et le vent pour accoster exactement au quai."
  symbole: "xu+yv"
- titre: "La traversée de Leilani"
  url: /jeux/seconde-ch5/traversee/
  notion: "Coordonnées de AB, vent, k·u, milieu, alignement, colinéarité"
  accroche: "La barque ne s'arrête pas : règle la route de la bouée suivante avant d'arriver, la course accélère."
  symbole: "B−A"
jeux_sommaire: /jeux/seconde-ch5/
ds:
- num: 1
  pdf: seconde-ch5-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch5-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch5-ds-03-sujet.pdf
# Vidéos : celles des QR codes du cours (seconde-ch5-cours-eleve.pdf) ; les six QR codes renvoient à trois vidéos.
videos:
- titre: "Produit d'un vecteur par un réel"
  url: "https://youtu.be/aSSDBNn_rRI"
- titre: "Coordonnées d'un vecteur, milieu et distance"
  url: "https://youtu.be/ODZGKdIKewo"
- titre: "Déterminant, colinéarité, alignement et parallélisme"
  url: "https://youtu.be/FjUbd9Pbhmg"
erreurs:
- "Calculer « départ moins arrivée » : $\\overrightarrow{AB}$ a pour coordonnées $x_B - x_A$ et $y_B - y_A$ (arrivée moins départ)"
- "Croire que deux vecteurs colinéaires ont le même sens : $-2\\vec u$ est colinéaire à $\\vec u$, de sens opposé"
- "Confondre « colinéaires » et « de même norme » : $\\begin{pmatrix}1\\\\0\\end{pmatrix}$ et $\\begin{pmatrix}0\\\\1\\end{pmatrix}$ ont la même norme sans être colinéaires"
- "Calculer le déterminant dans le mauvais ordre ou avec un mauvais signe : $\\det(\\vec u, \\vec v) = xy' - x'y$, et $5 \\times 4 - 3 \\times (-2) = 20 + 6$"
- "Oublier le critère : $\\vec u$ et $\\vec v$ sont colinéaires si et seulement si $\\det(\\vec u, \\vec v) = 0$ ; un déterminant non nul prouve qu'ils ne le sont pas"
- Oublier que le vecteur nul est colinéaire à tout vecteur
- "Pour le milieu, soustraire au lieu d'additionner : $I\\left(\\dfrac{x_A + x_B}{2}\\,;\\,\\dfrac{y_A + y_B}{2}\\right)$"
- "Oublier la racine carrée dans une distance, ou la « couper » : $\\sqrt{36 + 16} \\neq 6 + 4$ ; à la calculatrice, écrire $(-4)^2$ avec des parenthèses"
- "Se fier à la figure pour l'alignement : $G(-2\\,;\\,1)$, $H(3\\,;\\,4)$ et $I(5\\,;\\,5)$ semblent alignés, mais $\\det(\\overrightarrow{GH}, \\overrightarrow{GI}) = -1$"
liens:
- nom: Lumni — Addition de vecteurs (rappel)
  desc: "Vidéo de rappel sur la somme de vecteurs (chapitre 3), utile pour les combinaisons de vecteurs de ce chapitre"
  url: "https://www.lumni.fr/video/addition-de-vecteurs"
  ico: 🎬
  cat: cours
# Lien retiré (pilote web du chapitre 5) : Khan Academy, unité « Vecteurs » de precalculus (niveau post-Seconde : angles
# directeurs par la trigonométrie, hors du programme de Seconde 2026). Les exercices en ligne du chapitre sont le carnet
# numérique et les quiz de cette page.
- nom: GeoGebra — Géométrie
  desc: "Logiciel de géométrie dynamique en ligne : tracer k*u avec un curseur (activité 1), vérifier un alignement ou un parallélisme"
  url: "https://www.geogebra.org/geometry"
  ico: 📐
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester les fonctions determinant, aligne et parallele du carnet"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Colinéarité et déterminant
  desc: Cours vidéo sur le déterminant et la colinéarité
  url: "https://www.mathrix.fr/colinearite-vecteurs-seconde/"
  ico: 🎬
  cat: cours
---
{% include cours-cards.html %}
