---
title: "Chapitre 7 — Suites 2/2 : suites récurrentes et arithmético-géométriques"
permalink: /classes/terminale-maths-complementaires/chapitre7/
hero_title: Chapitre 7
hero_subtitle: "Suites 2/2 — Suites récurrentes et arithmético-géométriques"
description: "Terminale maths complémentaires, chapitre 7 : suites définies par u(n+1) = f(u(n)), calcul des termes en Python, représentation graphique en escalier ou en escargot et conjectures, suites arithmético-géométriques (suite constante solution, suite auxiliaire géométrique, toutes les solutions), modélisation et recherche de seuils (thème 2)."
dossier_pdf: terminale-maths-complementaires
activites:
- titre: Activités — Version élève
  pdf: terminale-comp-ch7-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-comp-ch7-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: terminale-comp-ch7-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-comp-ch7-cours-prof.pdf
planches:
- num: 1
  themes: "Suites récurrentes · Représentation graphique · Suites arithmético-géométriques"
  pdf: terminale-comp-ch7-planche-01.pdf
- num: 2
  themes: "Modèles d'évolution (thème 2) · Deux populations · Algorithmes"
  pdf: terminale-comp-ch7-planche-02.pdf
dm:
- num: 1
  contenu: "Magazine papier ou numérique (thème 2) · Modèle de Verhulst discret (thème 2)"
  duree: "1 semaine"
  pdf: terminale-comp-ch7-dm-01-sujet.pdf
- num: 2
  contenu: "Compte en banque (thème 2) · Bénévoles dans une association (thème 2)"
  duree: "1 semaine"
  pdf: terminale-comp-ch7-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Coût d'un tunnel · Suite récurrente et représentation graphique"
  duree: "55 min"
  pdf: terminale-comp-ch7-dsblanc-01-sujet.pdf
- num: 2
  contenu: "Poissons dans un étang (thème 2) · Deux forfaits et recherche d'un seuil"
  duree: "55 min"
  pdf: terminale-comp-ch7-dsblanc-02-sujet.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-comp-ch7-ds-01-sujet.pdf
- num: 2
  pdf: terminale-comp-ch7-ds-02-sujet.pdf
- num: 3
  pdf: terminale-comp-ch7-ds-03-sujet.pdf
erreurs:
- "Confondre $u_{n+1}=f(u_n)$ et $u_n=f(n)$ : pour une suite récurrente, on ne peut pas calculer $u_{10}$ sans les termes précédents"
- "Oublier la droite $y=x$ dans la construction en escalier : c'est elle qui reporte chaque terme sur l'axe des abscisses"
- "Présenter une conjecture lue sur la figure comme un résultat démontré"
- "Prendre $v_n=u_n+\\ell$ au lieu de $v_n=u_n-\\ell$ pour la suite auxiliaire"
- "Écrire $u_n=u_0\\times a^n+\\ell$ au lieu de $u_n=(u_0-\\ell)\\,a^n+\\ell$"
- "Traduire une baisse de $t\\,\\%$ par une multiplication par $\\frac{t}{100}$ au lieu de $1-\\frac{t}{100}$"
- "Dans un problème à deux populations, oublier de remplacer la seconde par « total $-\\,u_n$ » avant de chercher la suite constante"
- "Écrire la condition d'arrêt à la place de la condition de poursuite dans la boucle « tant que » d'une recherche de seuil"
---
{% include cours-cards.html %}
