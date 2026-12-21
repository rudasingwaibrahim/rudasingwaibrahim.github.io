---
title: "Chapitre 11 — Graphes et chaînes de Markov"
permalink: /classes/terminale-maths-expertes/chapitre11/
hero_title: Chapitre 11
hero_subtitle: "Graphes et chaînes de Markov"
dossier_pdf: terminale-maths-expertes
activites:
- titre: Activités — Version élève
  pdf: terminale-expertes-ch11-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-expertes-ch11-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: terminale-expertes-ch11-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-expertes-ch11-cours-prof.pdf
planches:
- num: 1
  themes: "Suites de matrices · Matrices de transition · Graphes probabilistes"
  pdf: terminale-expertes-ch11-planche-01.pdf
  correction: terminale-expertes-ch11-planche-01-corrige.pdf
- num: 2
  themes: "Distributions · Transitions en n étapes · Distributions invariantes"
  pdf: terminale-expertes-ch11-planche-02.pdf
  correction: terminale-expertes-ch11-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Évolution d'un marché · Atome excité (Bac)"
  duree: "1 semaine"
  pdf: terminale-expertes-ch11-dm-01-sujet.pdf
- num: 2
  contenu: "Chaîne à deux états · Maintenance"
  duree: "1 semaine"
  pdf: terminale-expertes-ch11-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "QCM · Transmission d'un message · Suite de matrices"
  duree: "55 min"
  pdf: terminale-expertes-ch11-dsblanc-01-sujet.pdf
  correction: terminale-expertes-ch11-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Location de vélos · Chaîne à trois états · Suite de matrices"
  duree: "55 min"
  pdf: terminale-expertes-ch11-dsblanc-02-sujet.pdf
  correction: terminale-expertes-ch11-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-expertes-ch11-ds-01-sujet.pdf
- num: 2
  pdf: terminale-expertes-ch11-ds-02-sujet.pdf
- num: 3
  pdf: terminale-expertes-ch11-ds-03-sujet.pdf
erreurs:
- "Inverser lignes et colonnes : dans $P$, la ligne $i$ est l'état de départ et la colonne $j$ l'état d'arrivée"
- "Écrire $\\pi_{n+1}=P\\pi_n$ : la distribution est une matrice ligne, on calcule $\\pi_{n+1}=\\pi_nP$"
- "Oublier la condition $x+y(+z)=1$ en cherchant une distribution invariante"
- "Construire une matrice dont une ligne n'a pas pour somme $1$ : chaque ligne est une loi de probabilité"
- "Confondre la probabilité de passer de $i$ à $j$ en $n$ étapes (coefficient de $P^n$) et $n$ fois la probabilité en une étape"
- "Pour $U_{n+1}=AU_n+B$, écrire $U_n=A^nU_0+B$ : il faut passer par $X=AX+B$ et $U_n=A^n(U_0-X)+X$"
---
{% include cours-cards.html %}
