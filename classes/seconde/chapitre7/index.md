---
title: Chapitre 7 — Notion de fonction
permalink: /classes/seconde/chapitre7/
hero_title: Chapitre 7
hero_subtitle: Notion de fonction
cours:
- titre: Cours — Version élève
  pdf: seconde-ch7-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch7-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch7-cours.pdf
  dossier: seconde/commun
planches:
- num: 1
  pdf: seconde-ch7-planche-01.pdf
  correction: /assets/pdf/seconde-ch7-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch7-planche-02.pdf
  correction: /assets/pdf/seconde-ch7-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Forme factorisée : appartenance et points d'une courbe · Valeur interdite, ensemble de définition et tracé · Modéliser une aire · Points d'ordonnée donnée et paramètre"
  duree: "1 semaine"
  pdf: seconde-ch7-dm-01-sujet.pdf
- num: 2
  contenu: "Tableau de valeurs, courbe et résolution graphique · Intersections d'une courbe avec les axes · Fonction définie sur ℕ · Courbe d'une fonction rationnelle"
  duree: "1 semaine"
  pdf: seconde-ch7-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Appartenance à une courbe, ordonnée et abscisse d'un point · Tableau de valeurs · Modéliser un prix : ensemble de définition et expression · Abscisse d'un point et vrai ou faux"
  duree: "55 min"
  pdf: seconde-ch7-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch7-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Ensemble de points et courbe d'une fonction · Concentration massique : modéliser et résoudre · Programme de calcul et esprit critique · Courbe d'équation xy = 5"
  duree: "55 min"
  pdf: seconde-ch7-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch7-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch7-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch7-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch7-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch7-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch7-ds-03-sujet.pdf
python:
- titre: "Fonctions, images et appartenance à une courbe"
  fichier: /assets/python/seconde/ch7-fonctions-courbes.ipynb
  module: /assets/python/seconde/verif_2nde_ch7.py
  duree: "30 min"
  contenu: "Image par une fonction · Point sur une courbe · Fonction à plusieurs arguments · Antécédents entiers"
# Vidéos : celles des QR codes du cours (seconde-ch7-cours-eleve.pdf), titres des QR codes précisés.
videos:
- titre: "Définition d'une fonction"
  url: "https://youtu.be/iyagHXiJp-4"
- titre: "Notion de fonction"
  url: "https://youtu.be/E4SY8_L-DTA"
- titre: "Image et antécédent"
  url: "https://youtu.be/8j_4DHWnRJU"
- titre: "Calculer une image"
  url: "https://youtu.be/EOS5bSPTZjg"
- titre: "Calculer un antécédent"
  url: "https://youtu.be/X0oOBo65YpE"
- titre: "Courbe représentative et appartenance d'un point"
  url: "https://youtu.be/xHJNdrhzY4Q"
- titre: "Tableau de signes lu sur une courbe"
  url: "https://youtu.be/AZvjA44WfPw"
- titre: "Résoudre graphiquement f(x) = k"
  url: "https://youtu.be/FCUd2muFEyI"
- titre: "Comparer deux fonctions : résoudre f(x) = g(x) et f(x) < g(x)"
  url: "https://youtu.be/nwdv78G1kII"
# Erreurs fréquentes revues (pilote web du chapitre 7) : retirées, « ensemble des images » (hors du cours) et « courbes de
# f et de −f » (non traité au chapitre 7) ; ajoutées, les erreurs rencontrées dans le cours, le quiz et le carnet.
erreurs:
- "Confondre image et antécédent : $f(x)$ est l'image de $x$ ; $x$ est un antécédent de $f(x)$"
- "Oublier qu'un nombre peut n'avoir aucun antécédent, en avoir un seul ou en avoir plusieurs, alors qu'un réel de l'ensemble de définition a une seule image"
- "Oublier les parenthèses autour d'un nombre négatif : avec $g(x) = x^2 - 2$, $g(-3) = (-3)^2 - 2 = 7$, et non $-9 - 2$"
- "Confondre $-x^2$ et $(-x)^2$ : avec $f(x) = -x^2$, $f(-3) = -(-3)^2 = -9$"
- "Oublier la solution négative : $x^2 = 4$ a deux solutions, $-2$ et $2$"
- "Lire un tableau de valeurs dans le mauvais sens : les images sont dans la seconde ligne, les antécédents dans la première"
- "Pour un point $A(a\\,;\\,b)$, comparer $f(b)$ à $a$ : on calcule l'image de l'abscisse, $f(a)$, et on la compare à l'ordonnée $b$"
- "Donner des ordonnées comme solutions de $f(x) = k$ : les solutions sont les abscisses des points d'intersection"
- "Se tromper sur les bornes : pour $f(x) > k$, les abscisses des points d'intersection sont exclues ; pour $f(x) \\geqslant k$, elles sont incluses"
- "Présenter une lecture graphique comme un résultat exact : elle est approchée, sauf si on la vérifie par le calcul"
- "Calculer $f(x)$ pour un $x$ hors de l'ensemble de définition (dénominateur nul, nombre strictement négatif sous une racine carrée)"
liens:
- nom: "Lumni — C'est quoi une fonction ?"
  desc: "Vidéo d'introduction à la notion de fonction"
  url: "https://www.lumni.fr/video/la-notion-de-fonction"
  ico: 🎬
  cat: cours
# Lien retiré (pilote web du chapitre 7) : Khan Academy « Fonctions » (unité du cours américain « Algèbre 1 » qui traite
# aussi des variations, des extremums et du taux de variation, vus aux chapitres 14 et suivants : anticipation).
- nom: GeoGebra — Grapheur de fonctions
  desc: "Tracer une courbe, une droite d'équation y = k, et lire les points d'intersection pour résoudre graphiquement"
  url: "https://www.geogebra.org/graphing"
  ico: 📐
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : écrire une fonction et calculer des images"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Notion de fonction
  desc: Cours vidéo complet sur les fonctions en Seconde
  url: "https://www.mathrix.fr/notion-de-fonction-seconde/"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Fonctions
  desc: Exercices interactifs sur les fonctions
  url: "https://fr.khanacademy.org/math/algebra/x2f8bb11595b61c86:functions"
  ico: 📚
  cat: cours
---
{% include cours-cards.html %}
