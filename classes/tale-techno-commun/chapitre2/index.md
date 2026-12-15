---
title: Chapitre 2 — Fonctions exponentielles
permalink: /classes/tale-techno-commun/chapitre2/
hero_title: Chapitre 2
hero_subtitle: Fonctions exponentielles
cours:
- titre: Cours — Version élève
  pdf: tale-techno/tale-techno-commun-ch2-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: tale-techno/tale-techno-commun-ch2-cours-prof.pdf
- titre: Cours complet
  fichier: /assets/pdf/tale-techno/tale-techno-commun-ch2-cours.pdf
planches:
- num: 1
  pdf: tale-techno/tale-techno-commun-ch2-planche-01.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch2-planche-01-corrige.pdf
- num: 2
  pdf: tale-techno/tale-techno-commun-ch2-planche-02.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch2-planche-02-corrige.pdf
dm:
- num: 1
  contenu: Évolutions à taux constant · Suites géométriques · Intérêts
  duree: "1 semaine"
  pdf: tale-techno/tale-techno-commun-ch2-dm-01-sujet.pdf
- num: 2
  contenu: Croissance linéaire et exponentielle · Pass annuels
  duree: "1 semaine"
  pdf: tale-techno/tale-techno-commun-ch2-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: Automatismes (QCM) · Réseau social · Pliage
  duree: "55 min"
  pdf: tale-techno/tale-techno-commun-ch2-dsblanc-01-sujet.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch2-dsblanc-01-corrige.pdf
- num: 2
  contenu: QCM · Flocon de Von Koch · Placement
  duree: "55 min"
  pdf: tale-techno/tale-techno-commun-ch2-dsblanc-02-sujet.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch2-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: tale-techno/tale-techno-commun-ch2-activites.pdf
- titre: Activités — Version professeur
  pdf: tale-techno/tale-techno-commun-ch2-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: tale-techno/tale-techno-commun-ch2-ds-01-sujet.pdf
- num: 2
  pdf: tale-techno/tale-techno-commun-ch2-ds-02-sujet.pdf
- num: 3
  pdf: tale-techno/tale-techno-commun-ch2-ds-03-sujet.pdf
python:
- titre: "Construire la courbe de x ↦ aˣ point par point"
  fichier: /assets/python/tale-techno-commun/ch2-intercaler-points.ipynb
  module: /assets/python/tale-techno-commun/verif_tle_techno_ch2.py
  duree: "35 min"
  contenu: "Moyennes arithmétique et géométrique · Intercaler des points · Courbe de x ↦ 4ˣ · Seuil"
erreurs:
- "Confondre $a^{x+y} = a^x \\times a^y$ et $a^{xy}$ : pour un produit de puissances de même base, on additionne les exposants"
- "Écrire $a^0 = 0$ : pour tout $a > 0$, $a^0 = 1$"
- "Oublier que $a^x > 0$ pour tout réel $x$ (avec $a > 0$) : l'équation $2^x = 0$ n'a pas de solution"
- "Conclure que $x \\mapsto k\\,a^x$ est croissante dès que $a > 1$ : si $k < 0$, le sens de variation est inversé"
- Confondre croissance exponentielle (taux constant) et croissance linéaire (accroissement constant)
- "Calculer un taux moyen en divisant le taux global par $n$ : on résout $(1 + t_m)^n = C$, d'où $t_m = C^{1/n} - 1$"
liens:
- nom: Mathsmentales — Puissances
  desc: Exercices de calcul mental sur les puissances
  url: "https://mathsmentales.net/"
  ico: 🧠
  cat: exercice
---
{% include cours-cards.html %}
