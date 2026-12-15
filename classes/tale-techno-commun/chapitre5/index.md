---
title: Chapitre 5 — Probabilités conditionnelles
permalink: /classes/tale-techno-commun/chapitre5/
hero_title: Chapitre 5
hero_subtitle: Probabilités conditionnelles
cours:
- titre: Cours — Version élève
  pdf: tale-techno/tale-techno-commun-ch5-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: tale-techno/tale-techno-commun-ch5-cours-prof.pdf
- titre: Cours complet
  fichier: /assets/pdf/tale-techno/tale-techno-commun-ch5-cours.pdf
planches:
- num: 1
  pdf: tale-techno/tale-techno-commun-ch5-planche-01.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch5-planche-01-corrige.pdf
- num: 2
  pdf: tale-techno/tale-techno-commun-ch5-planche-02.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch5-planche-02-corrige.pdf
dm:
- num: 1
  contenu: Arbre à trois branches par nœud · Probabilités totales (partition en trois) · Probabilité sachant un événement · Test de dépistage
  duree: "1 semaine"
  pdf: tale-techno/tale-techno-commun-ch5-dm-01-sujet.pdf
- num: 2
  contenu: Partition en trois · Probabilités totales · Indépendance · Tirages avec remise
  duree: "1 semaine"
  pdf: tale-techno/tale-techno-commun-ch5-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "QCM (tableau croisé, arbre) · Tableau croisé et indépendance · Problème : probabilités totales, tirages avec remise"
  duree: "55 min"
  pdf: tale-techno/tale-techno-commun-ch5-dsblanc-01-sujet.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch5-dsblanc-01-corrige.pdf
- num: 2
  contenu: Vrai-faux · Partition en trois et indépendance · Arbre avec une inconnue
  duree: "55 min"
  pdf: tale-techno/tale-techno-commun-ch5-dsblanc-02-sujet.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch5-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: tale-techno/tale-techno-commun-ch5-activites.pdf
- titre: Activités — Version professeur
  pdf: tale-techno/tale-techno-commun-ch5-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: tale-techno/tale-techno-commun-ch5-ds-01-sujet.pdf
- num: 2
  pdf: tale-techno/tale-techno-commun-ch5-ds-02-sujet.pdf
- num: 3
  pdf: tale-techno/tale-techno-commun-ch5-ds-03-sujet.pdf
erreurs:
- "Confondre $P(A \\cap B)$ et $P_A(B)$ : la probabilité conditionnelle restreint l'univers à $A$"
- "Oublier que $P_A(B) = \\dfrac{P(A \\cap B)}{P(A)}$ exige $P(A) \\neq 0$"
- "Inverser le conditionnement : $P_A(B)$ n'est pas égal à $P_B(A)$ en général"
- "Croire que deux événements sans issue commune sont indépendants : si $A \\cap B = \\varnothing$, avec $P(A) \\neq 0$ et $P(B) \\neq 0$, alors $P(A \\cap B) = 0 \\neq P(A) \\times P(B)$"
- "Oublier la formule des probabilités totales : $P(B) = P(A)\\,P_A(B) + P(\\overline{A})\\,P_{\\overline{A}}(B)$"
- "Se tromper dans l'arbre pondéré : la somme des probabilités issues d'un même nœud vaut 1"
- "Confondre les règles de l'arbre : on multiplie le long d'un chemin, on additionne les chemins qui mènent au même événement"
- "Additionner $P_A(B)$ et $P_{\\overline{A}}(B)$ ne donne pas $P(B)$ : il faut pondérer, $P(B) = P(A)\\,P_A(B) + P(\\overline{A})\\,P_{\\overline{A}}(B)$"
liens:
- nom: Mathsmentales
  desc: Automatismes et calcul mental, questions aléatoires par niveau et par thème (à choisir depuis la page d'accueil)
  url: "https://mathsmentales.net/"
  ico: 🧠
  cat: exercice
- nom: GeoGebra — Arbre pondéré interactif
  desc: Construire et visualiser des arbres de probabilités
  url: "https://www.geogebra.org/m/mxhpfgnh"
  ico: 📐
  cat: calcul
---
{% include cours-cards.html %}
