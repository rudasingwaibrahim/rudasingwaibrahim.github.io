---
title: "Chapitre 5 — Graphes et matrices d'adjacence"
permalink: /classes/terminale-maths-expertes/chapitre5/
hero_title: Chapitre 5
hero_subtitle: "Graphes et matrices d'adjacence"
dossier_pdf: terminale-maths-expertes
activites:
- titre: Activités — Version élève
  pdf: terminale-expertes-ch5-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-expertes-ch5-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: terminale-expertes-ch5-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-expertes-ch5-cours-prof.pdf
planches:
- num: 1
  themes: "Modéliser par un graphe · Degrés · Graphe complet"
  pdf: terminale-expertes-ch5-planche-01.pdf
  correction: terminale-expertes-ch5-planche-01-corrige.pdf
- num: 2
  themes: "Matrice d'adjacence · Graphe associé · Chemins de longueur n"
  pdf: terminale-expertes-ch5-planche-02.pdf
  correction: terminale-expertes-ch5-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Itinéraires de randonnée · Puissances de matrices en Python"
  duree: "1 semaine"
  pdf: terminale-expertes-ch5-dm-01-sujet.pdf
- num: 2
  contenu: "Graphe orienté d'un circuit · Puissances de la matrice d'un carré"
  duree: "1 semaine"
  pdf: terminale-expertes-ch5-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Matrice d'adjacence · Nombre de chaînes"
  duree: "55 min · /20"
  pdf: terminale-expertes-ch5-dsblanc-01-sujet.pdf
  correction: terminale-expertes-ch5-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Graphe orienté · Puissances · Triangles"
  duree: "55 min · /20"
  pdf: terminale-expertes-ch5-dsblanc-02-sujet.pdf
  correction: terminale-expertes-ch5-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-expertes-ch5-ds-01-sujet.pdf
- num: 2
  pdf: terminale-expertes-ch5-ds-02-sujet.pdf
- num: 3
  pdf: terminale-expertes-ch5-ds-03-sujet.pdf
erreurs:
- "Oublier qu'une arête compte deux fois dans la somme des degrés : somme des degrés $=2\\times$ nombre d'arêtes"
- "Confondre ligne et colonne dans un graphe orienté : le coefficient $(i,j)$ compte les arcs de $i$ vers $j$"
- "Lire le nombre de chemins de longueur $n$ dans $nM$ au lieu de $M^n$"
- "Compter la longueur d'une chaîne en sommets : $A-B-C$ est de longueur $2$"
- "Ranger les sommets dans un ordre différent pour la ligne et pour la colonne de la matrice"
- "Croire qu'un graphe connexe est complet : il suffit d'une chaîne entre deux sommets, pas d'une arête"
---
{% include cours-cards.html %}
