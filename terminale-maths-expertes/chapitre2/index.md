---
title: "Chapitre 2 — Calcul matriciel"
permalink: /classes/terminale-maths-expertes/chapitre2/
hero_title: Chapitre 2
hero_subtitle: "Calcul matriciel"
dossier_pdf: terminale-maths-expertes
activites:
- titre: Activités — Version élève
  pdf: terminale-expertes-ch2-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-expertes-ch2-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: terminale-expertes-ch2-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-expertes-ch2-cours-prof.pdf
planches:
- num: 1
  themes: "Notion de matrice · Somme · Produit · Puissances"
  pdf: terminale-expertes-ch2-planche-01.pdf
  correction: terminale-expertes-ch2-planche-01-corrige.pdf
- num: 2
  themes: "Matrice inverse · Systèmes linéaires · Translations et rotations"
  pdf: terminale-expertes-ch2-planche-02.pdf
  correction: terminale-expertes-ch2-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Matrices qui commutent · Interpolation polynomiale · Matrices magiques"
  duree: "1 semaine"
  pdf: terminale-expertes-ch2-dm-01-sujet.pdf
- num: 2
  contenu: "Puissances d'une matrice d'ordre 3 · Matrices de rotation"
  duree: "1 semaine"
  pdf: terminale-expertes-ch2-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Matrices · Produits · Inverses"
  duree: "55 min · /20"
  pdf: terminale-expertes-ch2-dsblanc-01-sujet.pdf
  correction: terminale-expertes-ch2-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Systèmes · Transformations · QCM"
  duree: "55 min · /20"
  pdf: terminale-expertes-ch2-dsblanc-02-sujet.pdf
  correction: terminale-expertes-ch2-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-expertes-ch2-ds-01-sujet.pdf
- num: 2
  pdf: terminale-expertes-ch2-ds-02-sujet.pdf
- num: 3
  pdf: terminale-expertes-ch2-ds-03-sujet.pdf
erreurs:
- "Multiplier deux matrices coefficient par coefficient : le coefficient $c_{ij}$ de $AB$ se calcule avec la ligne $i$ de $A$ et la colonne $j$ de $B$"
- "Écrire $AB=BA$ : le produit matriciel n'est pas commutatif"
- "Calculer $AB$ sans vérifier que le nombre de colonnes de $A$ est égal au nombre de lignes de $B$"
- "Écrire $\\dfrac{B}{A}$ : on ne divise pas par une matrice, on multiplie par $A^{-1}$ (à gauche ou à droite selon l'équation)"
- "Résoudre $XA=C$ par $X=A^{-1}C$ : il faut multiplier à droite, $X=CA^{-1}$"
- "Conclure $A=0$ ou $B=0$ à partir de $AB=0$ : c'est faux pour les matrices"
- "Oublier de diviser par $ad-bc$ dans la formule de l'inverse d'une matrice d'ordre $2$"
---
{% include cours-cards.html %}
