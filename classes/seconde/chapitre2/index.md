---
title: Chapitre 2 — Puissances et racines carrées
permalink: /classes/seconde/chapitre2/
hero_title: Chapitre 2
hero_subtitle: Puissances et racines carrées
cours:
- titre: Cours — Version élève
  pdf: seconde-ch2-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch2-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch2-cours.pdf
  dossier: seconde/commun
planches:
- num: 1
  pdf: seconde-ch2-planche-01.pdf
  correction: /assets/pdf/seconde-ch2-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch2-planche-02.pdf
  correction: /assets/pdf/seconde-ch2-planche-02-corrige.pdf
dm:
- num: 1
  contenu: Puissances entières · Notation scientifique
  duree: "1 semaine"
  pdf: seconde-ch2-dm-01-sujet.pdf
- num: 2
  contenu: Racines carrées · Simplification
  duree: "1 semaine"
  pdf: seconde-ch2-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Fractions · Puissances · Notation scientifique"
  duree: "55 min"
  pdf: seconde-ch2-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch2-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Racines carrées · Calcul numérique"
  duree: "55 min"
  pdf: seconde-ch2-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch2-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch2-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch2-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch2-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch2-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch2-ds-03-sujet.pdf
# Vidéos : celles des QR codes du cours (seconde-ch2-cours-eleve.pdf), dans l'ordre du cours.
videos:
- titre: "Calcul de fractions"
  url: "https://youtu.be/1yV5scwCwvg"
- titre: "Fractions"
  url: "https://youtu.be/a0Qb812W75c"
- titre: "Réduire au même dénominateur"
  url: "https://youtu.be/Id_udNTKsqI"
- titre: "Puissances (1)"
  url: "https://youtu.be/FBmVDGvUtJ4"
- titre: "Puissances (2)"
  url: "https://youtu.be/cY6xdxT7kLM"
- titre: "Notation scientifique (1)"
  url: "https://youtu.be/GWz5_veC12U"
- titre: "Notation scientifique (2)"
  url: "https://youtu.be/EL4dBiBbL-U"
- titre: "Démonstration : racine d'un produit"
  url: "https://youtu.be/gzp16wnchaU"
- titre: "Calculs sur les racines carrées"
  url: "https://youtu.be/CrTjK3Qa72s"
- titre: "Extraire un carré parfait"
  url: "https://youtu.be/cz27kb_qTy4"
- titre: "Simplifier des racines (1)"
  url: "https://youtu.be/8pB5pq2MyDM"
- titre: "Simplifier des racines (2)"
  url: "https://youtu.be/MXJYntzumDo"
- titre: "Développements avec des racines"
  url: "https://youtu.be/xmtZS0GwV_Y"
python:
- titre: "Puissances : la première qui dépasse une valeur"
  fichier: /assets/python/seconde/ch2-premiere-puissance.ipynb
  module: /assets/python/seconde/verif_2nde_ch2.py
  duree: "30 min"
  contenu: "Puissance par une boucle · Première puissance supérieure ou inférieure à une valeur · Placement à 1 %"
erreurs:
- "Confondre $a^m \\times a^n = a^{m+n}$ et $(a^m)^n = a^{mn}$"
- "Écrire $\\sqrt{a + b} = \\sqrt{a} + \\sqrt{b}$ : c'est faux, pour $a, b > 0$ on a $\\sqrt{a + b} < \\sqrt{a} + \\sqrt{b}$ ($\\sqrt{9 + 16} = 5 < 7$)"
- "Oublier que $\\sqrt{a^2} = |a|$, et non $a$"
- "Confondre $a^{-n} = \\dfrac{1}{a^n}$ et $-a^n$"
- "Laisser une racine carrée au dénominateur quand l'énoncé demande une écriture simplifiée"
- "Écrire $\\dfrac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\dfrac{a}{b}}$ sans vérifier $a \\geqslant 0$ et $b > 0$"
liens:
- nom: Lumni — Les puissances
  desc: Comprendre et manipuler les puissances entières et de 10
  url: "https://www.lumni.fr/video/les-puissances-de-10"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Puissances et racines
  desc: Exercices sur les exposants et racines carrées
  url: "https://fr.khanacademy.org/math/algebra/x2f8bb11595b61c86:rational-exponents-radicals"
  ico: 📚
  cat: cours
- nom: GeoGebra — Racines et puissances
  desc: Calculer et visualiser puissances et racines
  url: "https://www.geogebra.org/calculator"
  ico: 📐
  cat: calcul
- nom: Wolfram Alpha
  desc: Simplifier puissances et racines avec toutes les étapes
  url: "https://www.wolframalpha.com"
  ico: 🔢
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Puissances et racines
  desc: Cours vidéo avec tous les cas traités
  url: "https://www.mathrix.fr/puissances-racines-carrees-seconde/"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Puissances
  desc: Exercices sur les exposants et racines
  url: "https://fr.khanacademy.org/math/algebra/x2f8bb11595b61c86:rational-exponents-radicals"
  ico: 📚
  cat: cours
---
{% include cours-cards.html %}
