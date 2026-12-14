---
title: Chapitre 15 — Droites du plan
permalink: /classes/seconde/chapitre15/
hero_title: Chapitre 15
hero_subtitle: Droites du plan
cours:
- titre: Cours — Version élève
  pdf: seconde-ch15-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch15-cours-prof.pdf
planches:
- num: 1
  pdf: seconde-ch15-planche-01.pdf
  correction: /assets/pdf/seconde-ch15-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch15-planche-02.pdf
  correction: /assets/pdf/seconde-ch15-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Équation par deux points · Coordonnées fractionnaires · Parallèles, alignés · Colinéarité et construction"
  duree: "1 semaine"
  pdf: seconde-ch15-dm-01-sujet.pdf
- num: 2
  contenu: "Deux points · Pente et réduite · Point et vecteur · Représenter"
  duree: "1 semaine"
  pdf: seconde-ch15-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Une droite, deux points · Méthode du vecteur · QCM : colinéarité · Tableau de valeurs"
  duree: "55 min"
  pdf: seconde-ch15-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch15-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Lire des équations réduites · Vecteurs directeurs · Fractions (automatismes) · Deux droites à lire · Coordonnées"
  duree: "55 min"
  pdf: seconde-ch15-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch15-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch15-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch15-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch15-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch15-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch15-ds-03-sujet.pdf
python:
- titre: "Équation d'une droite passant par deux points"
  fichier: /assets/python/seconde/ch15-equation-droite.ipynb
  module: /assets/python/seconde/verif_2nde_ch15.py
  duree: "30 min"
  contenu: "Coefficient directeur · Ordonnée à l'origine · Équation réduite ou x = c · Point sur une droite"
# Vidéos : celles des QR codes du cours (seconde-ch15-cours-eleve.pdf, version élève), titres des QR codes.
videos:
- titre: "Cours complet en vidéo"
  url: "https://youtu.be/d-rUnClmcCY"
- titre: "Vecteur directeur"
  url: "https://youtu.be/6VdSz-0QT4Y"
- titre: "Équation cartésienne"
  url: "https://youtu.be/GVDUrdsRUdA"
- titre: "Point et vecteur directeur"
  url: "https://youtu.be/NosYmlLLFB4"
- titre: "Tracer une droite"
  url: "https://youtu.be/EchUv2cGtzo"
- titre: "Équation réduite"
  url: "https://youtu.be/XA0YajthETQ"
- titre: "Représenter y = mx + p"
  url: "https://youtu.be/cUdhxkaTqqk"
- titre: "Pente avec deux points"
  url: "https://youtu.be/tfagLy6QRuw"
# Erreurs fréquentes revues (pilote web du chapitre 15) : contenus DM et DS blancs alignés sur les PDF publiés ; retirées,
# les erreurs sur les positions relatives de deux droites (chapitre 17) ; ajoutées, les erreurs rencontrées dans le cours,
# le quiz et le carnet (vecteur directeur (−b ; a), vecteur nul, m et p, quotient inversé, p = y_A, x_A = x_B, plusieurs
# équations cartésiennes, démonstration par un exemple).
erreurs:
- "Prendre $\\begin{pmatrix}a\\\\b\\end{pmatrix}$ comme vecteur directeur de $ax + by + c = 0$ : un vecteur directeur est $\\begin{pmatrix}-b\\\\a\\end{pmatrix}$"
- "Oublier qu'un vecteur directeur est non nul : le vecteur $\\vec 0$ ne dirige aucune droite"
- "Confondre le coefficient directeur $m$ et l'ordonnée à l'origine $p$ dans $y = mx + p$"
- "Inverser le quotient : $m = \\dfrac{y_B - y_A}{x_B - x_A}$ (déplacement vertical divisé par déplacement horizontal), et non l'inverse"
- "Prendre $p = y_A$ : l'ordonnée à l'origine est l'ordonnée du point de la droite d'abscisse $0$ ; on la trouve en écrivant $y_A = mx_A + p$"
- "Calculer $\\dfrac{y_B - y_A}{x_B - x_A}$ quand $x_A = x_B$ : la droite $(AB)$ est alors parallèle à l'axe des ordonnées, d'équation $x = x_A$, sans coefficient directeur"
- "Oublier un signe en isolant $y$ : $2x + 3y - 5 = 0$ donne $3y = -2x + 5$, puis on divise tous les termes par $3$"
- "Multiplier seulement $a$ et $b$ par un même nombre : pour obtenir une autre équation cartésienne, on multiplie aussi $c$ (par un réel non nul)"
- "Croire qu'une figure ou un exemple numérique démontre la forme générale $ax + by + c = 0$ : la démonstration vaut pour tout point $M(x\\,;y)$"
liens:
- nom: "Lumni — Équation d'une droite"
  desc: "Vidéo de cours : équation d'une droite, coefficient directeur et ordonnée à l'origine"
  url: "https://www.lumni.fr/video/l-equation-d-une-droite"
  ico: 🎬
  cat: cours
- nom: "Khan Academy — Équation d'une droite"
  desc: "Pente et ordonnée à l'origine d'une droite (la vidéo note b l'ordonnée à l'origine, que le cours note p)"
  url: "https://fr.khanacademy.org/math/algebra/x2f8bb11595b61c86:linear-equations-graphs/x2f8bb11595b61c86:slope-intercept-form/v/slope-intercept-form"
  ico: 📚
  cat: cours
- nom: GeoGebra — Droites interactif
  desc: "Tracer une droite à partir de son équation pour contrôler un tracé ou une lecture graphique"
  url: "https://www.geogebra.org/graphing"
  ico: 📐
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester la fonction du carnet numérique qui calcule une équation cartésienne"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Droites du plan
  desc: Cours vidéo sur les équations de droites
  url: "https://www.mathrix.fr/droites-du-plan-seconde/"
  ico: 🎬
  cat: cours
- nom: GeoGebra — Droites
  desc: Tracer et étudier des droites interactivement
  url: "https://www.geogebra.org/calculator"
  ico: 📐
  cat: calcul
---
{% include cours-cards.html %}
