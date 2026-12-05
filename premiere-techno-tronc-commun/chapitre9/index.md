---
title: Chapitre 9 — Probabilités conditionnelles et indépendance
permalink: /classes/premiere-techno-tronc-commun/chapitre9/
hero_title: Chapitre 9
hero_subtitle: Probabilités conditionnelles et indépendance
activites:
- titre: Activités — Version élève
  pdf: premiere-techno/premiere-techno-commun-ch9-activites.pdf
- titre: Activités — Version professeur
  pdf: premiere-techno/premiere-techno-commun-ch9-activites-prof.pdf
activites_note: exercices originaux
cours:
- titre: Cours — Version élève
  pdf: premiere-techno/premiere-techno-commun-ch9-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: premiere-techno/premiere-techno-commun-ch9-cours-prof.pdf
planches:
- num: 1
  themes: Rappels · Tableaux croisés · $P_A(B)$ · Formule du produit · Fichiers de données
  pdf: premiere-techno/premiere-techno-commun-ch9-planche-01.pdf
- num: 2
  themes: Probabilités totales (tableau) · Indépendance · Python
  pdf: premiere-techno/premiere-techno-commun-ch9-planche-02.pdf
dm:
- num: 1
  contenu: Dépistage · Fichier de données
  duree: 1 semaine
  pdf: premiere-techno/premiere-techno-commun-ch9-dm-01-sujet.pdf
- num: 2
  contenu: Grippe et vaccination · Deux fournisseurs
  duree: 1 semaine
  pdf: premiere-techno/premiere-techno-commun-ch9-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: Automatismes · Tableau croisé · Probabilités totales
  duree: 55 min · sans calculatrice
  pdf: premiere-techno/premiere-techno-commun-ch9-dsblanc-01-sujet.pdf
  correction: /assets/pdf/premiere-techno/premiere-techno-commun-ch9-dsblanc-01-corrige.pdf
- num: 2
  contenu: Automatismes · Indépendance · Composants
  duree: 55 min · sans calculatrice
  pdf: premiere-techno/premiere-techno-commun-ch9-dsblanc-02-sujet.pdf
  correction: /assets/pdf/premiere-techno/premiere-techno-commun-ch9-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: premiere-techno/premiere-techno-commun-ch9-ds-01-sujet.pdf
- num: 2
  pdf: premiere-techno/premiere-techno-commun-ch9-ds-02-sujet.pdf
- num: 3
  pdf: premiere-techno/premiere-techno-commun-ch9-ds-03-sujet.pdf
erreurs:
- 'Confondre $P_A(B)$ et $P_B(A)$ : bien repérer la population de référence (« sachant », « parmi »)'
- Diviser par l'effectif total au lieu de l'effectif de $A$ pour calculer $P_A(B)$
- Écrire $P(A\cap B)=P(A)\times P(B)$ sans savoir que $A$ et $B$ sont indépendants
- Croire que deux évènements incompatibles sont indépendants
- Additionner $P_A(B)$ et $P_{\overline{A}}(B)$ au lieu de $P(A\cap B)$ et $P(\overline{A}\cap B)$
- Oublier que le total d'un tableau de probabilités vaut $1$
---
{% include cours-cards.html %}
