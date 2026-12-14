---
title: Chapitre 12 — Les fonctions de référence
permalink: /classes/seconde/chapitre12/
hero_title: Chapitre 12
hero_subtitle: Les fonctions de référence
cours:
- titre: Cours — Version élève
  pdf: seconde-ch12-cours.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch12-cours-prof.pdf
planches:
- num: 1
  pdf: seconde-ch12-planche-01.pdf
  correction: /assets/pdf/seconde-ch12-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch12-planche-02.pdf
  correction: /assets/pdf/seconde-ch12-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Aire d'un triangle · Calculer un bénéfice : Python et tableur · Lire le signe d'une fonction · Factoriser pour étudier un signe"
  duree: "1 semaine"
  pdf: seconde-ch12-dm-01-sujet.pdf
- num: 2
  contenu: "Production d'acier · Retrouver des produits · Signe et position relative · Racine carrée"
  duree: "1 semaine"
  pdf: seconde-ch12-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Fonction carré · Modéliser avec une fonction · Une aire · Fonction racine carrée"
  duree: "55 min"
  pdf: seconde-ch12-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch12-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Racine carrée · Résolution graphique · Deux moyennes · Positions relatives de deux paraboles"
  duree: "55 min"
  pdf: seconde-ch12-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch12-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch12-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch12-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch12-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch12-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch12-ds-03-sujet.pdf
# Vidéos : celles des QR codes du cours (seconde-ch12-cours.pdf, version élève), titres des QR codes.
videos:
- titre: "La fonction carré"
  url: "https://youtu.be/-d3fE8d0YOc"
- titre: "La fonction inverse"
  url: "https://youtu.be/gHDcYSHfSlk"
- titre: "La fonction racine carrée"
  url: "https://youtu.be/UPI7RoS0Vhg"
# Erreurs fréquentes revues (pilote web du chapitre 12) : contenus DM et DS blancs alignés sur les PDF publiés ; retirés,
# les sens de variation (carré, valeur absolue, inverse « décroissante sur ℝ* ») : chapitre 14, pas dans le cours rigueur du
# chapitre 12 ; ajoutées, les erreurs rencontrées dans le cours, le quiz et le carnet (parenthèses à la calculatrice,
# antécédents, inéquations x² < k, comparaison de x et x², démonstration, x³ = k, position relative de deux courbes).
erreurs:
- "Confondre les courbes : la fonction carré a pour courbe une parabole, la fonction inverse une hyperbole, la fonction valeur absolue deux demi-droites d'origine $O$"
- "Oublier les ensembles de définition : $\\sqrt{x}$ est définie sur $[0\\,;+\\infty[$, $\\dfrac{1}{x}$ sur $]-\\infty\\,;0[\\,\\cup\\,]0\\,;+\\infty[$"
- "Taper $-2{,}5^2$ au lieu de $(-2{,}5)^2$ à la calculatrice : sans parenthèses, on obtient $-6{,}25$ au lieu de $6{,}25$"
- "Oublier un antécédent : $x^2 = 1{,}21$ a deux solutions, $-1{,}1$ et $1{,}1$ ; mais $x^3 = 343$ n'en a qu'une, $7$"
- "Oublier les nombres négatifs dans une inéquation : $x^2 > 9$ a pour ensemble de solutions $]-\\infty\\,;-3[\\,\\cup\\,]3\\,;+\\infty[$, pas seulement $]3\\,;+\\infty[$"
- "Croire qu'une racine carrée ou une valeur absolue peut être négative : $\\sqrt{x} = -1$ et $|x| = -2$ n'ont pas de solution"
- "Déduire $(-1{,}5)^2 < (-1)^2$ de $-1{,}5 < -1$ : on calcule les images, $2{,}25 > 1$"
- "Croire que $x^2$ est toujours plus grand que $x$ : pour $0 < x < 1$, $x^2 < x$ (par exemple $0{,}5^2 = 0{,}25$)"
- "Justifier la position des courbes d'équations $y = x$ et $y = x^2$ par quelques valeurs ou par la figure : la démonstration étudie le signe de $x^2 - x = x(x - 1)$"
- "Prendre $\\sqrt{k}$ ou $\\dfrac{k}{3}$ pour la solution de $x^3 = k$ : on l'encadre en comparant des cubes"
- "Se tromper de sens : $\\mathcal{C}_f$ est au-dessus de $\\mathcal{C}_g$ là où $f(x) - g(x) > 0$, en dessous là où $f(x) - g(x) < 0$"
liens:
- nom: Lumni — Fonctions de référence
  desc: "Carré, inverse, racine carrée : propriétés et courbes"
  url: "https://www.lumni.fr/video/les-fonctions-de-reference"
  ico: 🎬
  cat: cours
# Lien retiré (pilote web du chapitre 12) : Khan Academy « shifting and reflecting functions » (parcours américain
# « Algebra 2 », transformations de courbes : translations et symétries des courbes, hors du programme de Seconde).
- nom: GeoGebra — Comparer les courbes
  desc: "Tracer les courbes d'équations y = x et y = x², une parabole et une droite ; lire leurs points d'intersection"
  url: "https://www.geogebra.org/graphing"
  ico: 📐
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester la fonction encadre du carnet numérique sur d'autres équations x³ = k"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Fonctions de référence
  desc: Cours vidéo sur les fonctions usuelles
  url: "https://www.mathrix.fr/fonctions-references-seconde/"
  ico: 🎬
  cat: cours
- nom: GeoGebra — Traceur de fonctions
  desc: Visualiser et comparer les fonctions de référence
  url: "https://www.geogebra.org/calculator"
  ico: 📐
  cat: calcul
---
{% include cours-cards.html %}
