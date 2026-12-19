---
title: "Chapitre 5 — Fonctions d'une variable réelle"
permalink: /classes/bts-mec1/chapitre5/
hero_title: Chapitre 5
hero_subtitle: "Fonctions d'une variable réelle"
activites:
- titre: Activités — Version élève
  pdf: bts-mec1-ch5-activites.pdf
- titre: Activités — Version professeur
  pdf: bts-mec1-ch5-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: bts-mec1-ch5-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: bts-mec1-ch5-cours-prof.pdf
planches:
- num: 1
  themes: "Affines · Degré 2 · Racine carrée · Sinus, cosinus · Exp, ln"
  pdf: bts-mec1-ch5-planche-01.pdf
  correction: bts-mec1-ch5-planche-01-corrige.pdf
- num: 2
  themes: "Dérivation · Optimisation · f(x) = k · Limites · DL · Courbes paramétrées"
  pdf: bts-mec1-ch5-planche-02.pdf
  correction: bts-mec1-ch5-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Degré 2 : trajectoire, chute libre · Lecture graphique de f(x) = k, encadrements · Inéquations avec exp et ln"
  duree: "1 semaine"
  pdf: bts-mec1-ch5-dm-01-sujet.pdf
- num: 2
  contenu: "Étude avec ln, limites · Bénéfice et dérivée, rentabilité · DL au logiciel · Courbe paramétrée"
  duree: "1 semaine"
  pdf: bts-mec1-ch5-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "CCF situation n° 1 · Degré 2 : hauteur et longueur d'un saut, bordure d'un regard"
  duree: "55 min · /10"
  pdf: bts-mec1-ch5-dsblanc-01-sujet.pdf
  correction: bts-mec1-ch5-dsblanc-01-corrige.pdf
- num: 2
  contenu: "CCF situation n° 1 · Coût moyen et coût marginal · Vitesse instantanée sur un trajet vers un chantier"
  duree: "55 min · /10"
  pdf: bts-mec1-ch5-dsblanc-02-sujet.pdf
  correction: bts-mec1-ch5-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: bts-mec1-ch5-ds-01-sujet.pdf
- num: 2
  pdf: bts-mec1-ch5-ds-02-sujet.pdf
- num: 3
  pdf: bts-mec1-ch5-ds-03-sujet.pdf
erreurs:
- "Oublier le signe de $b$ dans $x_S=-\\frac{b}{2a}$ : pour $-2x^2+40x-128$, $x_S=10$"
- "Confondre maximum et minimum : regarder le signe de $a$, ou le signe de $f'$"
- "Calculatrice en mode degré pour $\\sin$ et $\\cos$ : passer en mode radian"
- "Écrire $\\ln(a+b)=\\ln a+\\ln b$ ou $e^{a+b}=e^a+e^b$ : c'est faux"
- "Dériver $(2x-5)^3$ en $3(2x-5)^2$ : il manque le facteur $u'=2$"
- "Lire les variations sur le signe de $f(x)$ au lieu du signe de $f'(x)$"
- "Donner une valeur approchée sans la méthode (balayage, dichotomie) ni la précision"
- "Écrire la tangente $y = f'(a)x + f(a)$ : la bonne formule est $y = f'(a)(x - a) + f(a)$"
- "Dériver $\\ln u$ en $\\dfrac{1}{u}$ ou $\\mathrm{e}^{u}$ en $\\mathrm{e}^{u}$ : il manque le facteur $u'$"
- "Résoudre $\\mathrm{e}^{-0{,}2t} = 0{,}25$ et oublier que $\\ln 0{,}25 < 0$ : une durée doit rester positive"
- "Confondre l'abscisse du sommet $x_S$ et l'extremum $f(x_S)$ : la question dit lequel des deux elle demande"
- "Méthode de Newton à la calculatrice : oublier les parenthèses autour de $f(x_n)$ et de $f'(x_n)$"
- "Courbe paramétrée : confondre la valeur du paramètre $t$ et les coordonnées du point $M(t)$"
python:
- titre: "Résoudre f(x) = 0 : balayage, dichotomie, Newton"
  fichier: /assets/python/bts-mec1/ch5-balayage-dichotomie-newton.ipynb
  module: /assets/python/bts-mec1/verif_bts_mec1_ch5.py
  duree: "45 min"
  contenu: "Balayage · Dichotomie · Méthode de Newton · Dérivée et DL en 0 au logiciel (sympy) · Courbe et tangente"
# Liens externes : au niveau du chapitre (bacheliers professionnels et technologiques), sans compte ; outils du cours et du carnet.
# Les exercices en ligne du chapitre sont le carnet numérique, les activités en ligne et les quiz de cette page.
liens:
- nom: GeoGebra — Calculatrice graphique
  desc: "Tracer une courbe, lire un maximum, les points d'intersection avec l'axe des abscisses ou avec une droite y = k, comme dans les activités 1 et 2"
  url: "https://www.geogebra.org/graphing"
  ico: 📈
  cat: calcul
- nom: GeoGebra — Calcul formel
  desc: "Logiciel de calcul formel en ligne : Dérivée(f) pour contrôler une dérivée, PolynômeTaylor(f, 0, 2) pour un développement limité en 0 (cours, parties 6 et 9)"
  url: "https://www.geogebra.org/cas"
  ico: 🧮
  cat: calcul
---
{% include cours-cards.html %}
