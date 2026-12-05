---
title: "Chapitre 13 — Lois à densité"
permalink: /classes/terminale-maths-complementaires/chapitre13/
hero_title: Chapitre 13
hero_subtitle: "Lois à densité"
description: "Terminale maths complémentaires, chapitre 13 : densité de probabilité, probabilité comme une aire, fonction de répartition, espérance et variance, loi uniforme sur [0 ; 1] et sur [a ; b], loi exponentielle et absence de mémoire, simulation d'une loi exponentielle à partir d'une loi uniforme et demi-vie (thème 8 « Temps d'attente »)."
dossier_pdf: terminale-maths-complementaires
activites:
- titre: Activités — Version élève
  pdf: terminale-comp-ch13-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-comp-ch13-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: terminale-comp-ch13-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-comp-ch13-cours-prof.pdf
planches:
- num: 1
  themes: "Automatismes · Densités et probabilités · Espérance et variance · Lois uniformes"
  pdf: terminale-comp-ch13-planche-01.pdf
- num: 2
  themes: "Loi exponentielle · Absence de mémoire · Paramètre et demi-vie · Problèmes (thème 8)"
  pdf: terminale-comp-ch13-planche-02.pdf
dm:
- num: 1
  contenu: "Datation au carbone 14 (thème 8) · Composants d'ordinateurs"
  duree: "1 semaine"
  pdf: terminale-comp-ch13-dm-01-sujet.pdf
- num: 2
  contenu: "L'accordeur de piano (loi uniforme) · Durée de vie d'un appareil à deux composants (thème 8)"
  duree: "1 semaine"
  pdf: terminale-comp-ch13-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Poids des cartables (densité, espérance) · Console : lois uniforme et exponentielle"
  duree: "55 min"
  pdf: terminale-comp-ch13-dsblanc-01-sujet.pdf
- num: 2
  contenu: "Durée de vie d'un spectromètre · Densité sur [2 ; 5]"
  duree: "55 min"
  pdf: terminale-comp-ch13-dsblanc-02-sujet.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-comp-ch13-ds-01-sujet.pdf
- num: 2
  pdf: terminale-comp-ch13-ds-02-sujet.pdf
- num: 3
  pdf: terminale-comp-ch13-ds-03-sujet.pdf
erreurs:
- "Oublier de vérifier l'une des trois conditions d'une densité : continuité, positivité, aire totale égale à $1$"
- "Confondre la densité $f(x)$ et la probabilité $P(X=x)$, qui est nulle pour une variable à densité"
- "Prendre une primitive de $f$ qui ne s'annule pas en $a$ comme fonction de répartition"
- "Calculer $E(X)$ en intégrant $f(x)$ au lieu de $x\\,f(x)$"
- "Écrire $\\frac1{b}$ au lieu de $\\frac1{b-a}$ pour la densité de la loi uniforme sur $[a\\,;b]$"
- "Confondre $P(X\\leqslant x)=1-\\mathrm e^{-\\lambda x}$ et $P(X>x)=\\mathrm e^{-\\lambda x}$"
- "Prendre $\\lambda$ égal à la durée de vie moyenne au lieu de son inverse"
- "Calculer $P(X>t+h)$ au lieu de $P(X>h)$ dans une question « sachant que l'appareil a déjà fonctionné »"
---
{% include cours-cards.html %}
