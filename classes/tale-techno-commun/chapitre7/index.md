---
title: Chapitre 7 — Statistiques à deux variables
permalink: /classes/tale-techno-commun/chapitre7/
hero_title: Chapitre 7
hero_subtitle: Statistiques à deux variables
cours:
- titre: Cours — Version élève
  pdf: tale-techno/tale-techno-commun-ch7-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: tale-techno/tale-techno-commun-ch7-cours-prof.pdf
- titre: Cours complet — Statistiques à deux variables
  fichier: /assets/pdf/tale-techno/tale-techno-commun-ch7-cours.pdf
planches:
- num: 1
  pdf: tale-techno/tale-techno-commun-ch7-planche-01.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch7-planche-01-corrige.pdf
- num: 2
  pdf: tale-techno/tale-techno-commun-ch7-planche-02.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch7-planche-02-corrige.pdf
dm:
- num: 1
  contenu: Nuage · Point moyen · Moindres carrés · Python
  duree: "1 semaine"
  pdf: tale-techno/tale-techno-commun-ch7-dm-01-sujet.pdf
- num: 2
  contenu: Changements de variable z = log y et u = 1/n · Seuil
  duree: "1 semaine"
  pdf: tale-techno/tale-techno-commun-ch7-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: Automatismes · Ajustement affine · Somme des carrés des écarts
  duree: "55 min"
  pdf: tale-techno/tale-techno-commun-ch7-dsblanc-01-sujet.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch7-dsblanc-01-corrige.pdf
- num: 2
  contenu: Automatismes · Changement de variable z = log C · Choix d'un modèle
  duree: "55 min"
  pdf: tale-techno/tale-techno-commun-ch7-dsblanc-02-sujet.pdf
  correction: /assets/pdf/tale-techno/tale-techno-commun-ch7-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: tale-techno/tale-techno-commun-ch7-ds-01-sujet.pdf
- num: 2
  pdf: tale-techno/tale-techno-commun-ch7-ds-02-sujet.pdf
- num: 3
  pdf: tale-techno/tale-techno-commun-ch7-ds-03-sujet.pdf
python:
- titre: "Ajustement affine : la méthode des moindres carrés"
  fichier: /assets/python/tale-techno-commun/ch7-moindres-carres.ipynb
  module: /assets/python/tale-techno-commun/verif_tle_techno_ch7.py
  duree: "35 min"
  contenu: "Nuage de points · Somme des carrés des écarts S(a, b) · Balayage des couples (a ; b) · Point moyen"
erreurs:
- "Se tromper sur le point moyen : $G(\\bar x\\,;\\bar y)$, moyennes des $x_i$ et des $y_i$"
- Oublier de vérifier que la droite de régression passe par le point moyen G
- "Inverser interpolation et extrapolation : interpoler c'est estimer entre les données, extrapoler c'est estimer au-delà"
- Appliquer un ajustement affine à un nuage clairement non linéaire sans effectuer de changement de variable
- "Oublier de revenir à $y$ après le changement de variable $z = \\log y$ : $y = 10^z$"
- "Croire qu'un ajustement « au jugé » est la droite des moindres carrés : celle-ci rend minimale la somme $\\sum (y_i - (ax_i + b))^2$"
- Extrapoler trop loin du domaine observé et présenter le résultat comme fiable sans esprit critique
liens:
- nom: Khan Academy — Régression linéaire
  desc: Cours vidéo complet sur la droite de régression et les moindres carrés
  url: "https://fr.khanacademy.org/math/statistics-probability/describing-relationships-quantitative-data/introduction-to-trend-lines/v/fitting-a-line-to-data"
  ico: 📚
  cat: cours
- nom: GeoGebra — Régression interactive
  desc: Tracer un nuage de points et ajuster une droite de régression en temps réel
  url: "https://www.geogebra.org/m/xc4whypc"
  ico: 📐
  cat: calcul
- nom: Wolfram Alpha — Régression
  desc: Calculer la droite de régression et les coefficients à partir de données
  url: "https://www.wolframalpha.com/input?i=linear+regression"
  ico: 🔢
  cat: calcul
---
{% include cours-cards.html %}
