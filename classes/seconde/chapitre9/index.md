---
title: Chapitre 9 — Vecteurs et repérage
permalink: /classes/seconde/chapitre9/
hero_title: Chapitre 9
hero_subtitle: Vecteurs et repérage
cours:
- titre: Cours — Version élève
  pdf: seconde-ch9-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch9-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch9-cours.pdf
  dossier: seconde/commun
planches:
- num: 1
  pdf: seconde-ch9-planche-01.pdf
  correction: /assets/pdf/seconde-ch9-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch9-planche-02.pdf
  correction: /assets/pdf/seconde-ch9-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Médiatrice et triangle rectangle · Parallélogramme, alignement et triangle rectangle isocèle · Python : décomposer un problème"
  duree: "1 semaine"
  pdf: seconde-ch9-dm-01-sujet.pdf
- num: 2
  contenu: "Nature d'un quadrilatère et repère orthonormé · Triangles rectangles, hauteur et aire · Triangle non rectangle et angles"
  duree: "1 semaine"
  pdf: seconde-ch9-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Vecteurs, milieu et normes · Nature de triangles · Triangle rectangle et angles · Points d'un cercle"
  duree: "55 min"
  pdf: seconde-ch9-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch9-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Distances et périmètre · Quadrilatères et centre · Émettre une conjecture · Coordonnées de vecteurs"
  duree: "55 min"
  pdf: seconde-ch9-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch9-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch9-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch9-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch9-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch9-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch9-ds-03-sujet.pdf
# Vidéos : celles des QR codes du cours (seconde-ch9-cours-eleve.pdf), titres des QR codes.
videos:
- titre: "Repère orthonormé"
  url: "https://youtu.be/9MtAK7Xzrls"
- titre: "Distance entre deux points"
  url: "https://youtu.be/pP8ebg8W9o8"
- titre: "Milieu d'un segment"
  url: "https://youtu.be/YTQCtSvxAmM"
- titre: "Médiatrice d'un segment"
  url: "https://youtu.be/hzINDVy0dgg"
# Erreurs fréquentes revues (pilote web du chapitre 9) : ajoutées, les erreurs rencontrées dans le cours, le quiz et le carnet
# (demi-différences au lieu du milieu, racine d'une somme, extrémité d'un segment, diagonales d'un parallélogramme, carrés des distances).
erreurs:
- "Calculer le milieu avec des différences : $I\\left(\\dfrac{x_A + x_B}{2}\\,;\\,\\dfrac{y_A + y_B}{2}\\right)$ utilise des sommes, et l'on divise bien par $2$"
- "Oublier la racine carrée : $AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$ ; la somme $(x_B - x_A)^2 + (y_B - y_A)^2$ vaut $AB^2$"
- "Écrire $\\sqrt{a^2 + b^2} = a + b$ : par exemple $\\sqrt{3^2 + 4^2} = 5$, alors que $3 + 4 = 7$"
- "Se tromper de signe avec les doubles signes : $x_B - x_A = 2 - (-1) = 3$, et un carré est toujours positif, $(-4)^2 = 16$"
- "Utiliser la formule de la distance dans un repère qui n'est pas orthonormé : elle vient du théorème de Pythagore ; la formule du milieu, elle, vaut dans tout repère"
- "Confondre le point $M(x\\,;\\,y)$ et le vecteur $\\overrightarrow{OM}$, qui a pourtant les mêmes coordonnées : $\\overrightarrow{OM} = x\\vec{\\imath} + y\\vec{\\jmath}$"
- "Retrouver une extrémité en prenant le milieu de $[AI]$ : si $I$ est le milieu de $[AB]$, alors $x_B = 2x_I - x_A$ et $y_B = 2y_I - y_A$"
- "Comparer les milieux de deux côtés au lieu des diagonales : $ABCD$ est un parallélogramme quand $[AC]$ et $[BD]$ ont le même milieu"
- "Comparer $MA$ et $MB$ avec des racines : deux distances sont égales si et seulement si leurs carrés le sont, $MA = MB \\iff MA^2 = MB^2$"
- "Placer l'angle droit au mauvais sommet : avec la réciproque du théorème de Pythagore, il est opposé au plus grand côté"
liens:
- nom: Lumni — Repérage dans le plan
  desc: "Coordonnées, abscisse et ordonnée dans un repère"
  url: "https://www.lumni.fr/video/le-reperage-dans-le-plan"
  ico: 🎬
  cat: cours
# Lien retiré (pilote web du chapitre 9) : Khan Academy « Plan cartésien » (parcours américain de sixième, « 6th grade » :
# lecture de coordonnées seulement, en dessous du niveau du chapitre). Les exercices en ligne du chapitre sont le carnet
# numérique et les quiz de cette page.
- nom: GeoGebra — Géométrie
  desc: "Placer des points par leurs coordonnées, mesurer une distance, construire un milieu et une médiatrice pour vérifier un calcul"
  url: "https://www.geogebra.org/geometry"
  ico: 📐
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester la fonction milieu du cours et comparer les milieux des diagonales d'un quadrilatère"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Repérage dans le plan
  desc: Cours vidéo sur les coordonnées et le repérage
  url: "https://www.mathrix.fr/reperage-dans-le-plan-seconde/"
  ico: 🎬
  cat: cours
---
{% include cours-cards.html %}
