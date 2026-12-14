---
title: Chapitre 18 — Échantillonnage
permalink: /classes/seconde/chapitre18/
hero_title: Chapitre 18
hero_subtitle: Échantillonnage
cours:
- titre: Cours — Version élève
  pdf: seconde-ch18-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch18-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch18-cours.pdf
planches:
- num: 1
  pdf: seconde-ch18-planche-01.pdf
  correction: /assets/pdf/seconde-ch18-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch18-planche-02.pdf
  correction: /assets/pdf/seconde-ch18-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "La boule cachée · Joyeux anniversaire ! · Simuler un tirage · Temps d'attente d'un bus"
  duree: "1 semaine"
  pdf: seconde-ch18-dm-01-sujet.pdf
- num: 2
  contenu: "Marche aléatoire · Trouver la loi"
  duree: "1 semaine"
  pdf: seconde-ch18-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Végétariens · Université · Esprit critique"
  duree: "55 min"
  pdf: seconde-ch18-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch18-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Pénaltys · Lancer de trois dés · Problème du grand-duc de Toscane"
  duree: "55 min"
  pdf: seconde-ch18-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch18-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch18-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch18-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch18-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch18-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch18-ds-03-sujet.pdf
python:
- titre: "Simuler des échantillons, observer la loi des grands nombres"
  fichier: /assets/python/seconde/ch18-simulation-echantillons.ipynb
  module: /assets/python/seconde/verif_2nde_ch18.py
  duree: "40 min"
  contenu: "Simuler un dé · Expérience à deux issues · Fréquence dans un échantillon · Écart type des fréquences · Loi des grands nombres"
# Vidéos : celles des QR codes du cours (seconde-ch18-cours-eleve.pdf, version élève) ; les deux QR codes vidéo (« Tout le cours en
# vidéo » et « Loi des grands nombres ») renvoient à la même vidéo, donnée une seule fois.
videos:
- titre: "Tout le cours en vidéo : loi des grands nombres"
  url: "https://youtu.be/EXEcSJE31QY"
# Erreurs fréquentes revues (pilote web du chapitre 18) : contenus DM et DS blancs alignés sur les PDF publiés (les anciens libellés
# « Estimation » et « Intervalle de confiance · Décision » ne correspondaient pas aux sujets et relèvent d'un programme antérieur) ;
# retirés, les liens hors niveau (statistique inférentielle) ; ajoutées, les erreurs rencontrées dans le cours, le quiz et le carnet
# (inégalité stricte, bornes de randint et de range, effectif et fréquence, équiprobabilité supposée à tort, modèle et réalité).
erreurs:
- "Croire qu'une simulation démontre une probabilité ou la loi des grands nombres : elle donne une fréquence, qui fluctue, et ne fait qu'illustrer la loi"
- "S'étonner que deux échantillons de même taille donnent des fréquences différentes : c'est la fluctuation d'échantillonnage"
- "Croire que, pour $n$ grand, la fréquence observée est égale à la probabilité : sauf exception, elle en est seulement proche"
- "Croire qu'après plusieurs Pile, Face devient plus probable : les lancers sont indépendants"
- "Confondre effectif et fréquence : la fréquence est l'effectif divisé par la taille de l'échantillon, un nombre entre $0$ et $1$"
- "Se tromper de sens ou d'inégalité dans la condition : l'issue de probabilité $p$ est simulée par <code>random.random() &lt; p</code>, pas par <code>&gt; p</code>"
- "Oublier que <code>random.randint(a, b)</code> inclut ses deux bornes, alors que <code>range(1, n)</code> s'arrête à $n - 1$ : <code>range(1, n + 1)</code> fait $n$ tours"
- "Supposer l'équiprobabilité sans raison (punaise, couleurs en proportions inconnues) : on choisit alors comme probabilités les fréquences observées sur un grand échantillon"
- "Présenter un modèle construit à partir de fréquences comme la réalité : c'est une hypothèse du modèle, qui ne se démontre pas"
- "Calculer l'écart type d'une série de fréquences sans racine carrée, ou avec le carré de la somme au lieu de la somme des carrés"
liens:
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : simuler un échantillon avec random et observer la fluctuation (encadrés 1.2 et 2.1 du cours)"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
- nom: GeoGebra — Calculatrice
  desc: "Tableur et calculs pour contrôler une série de fréquences, sa moyenne et son écart type"
  url: "https://www.geogebra.org/classic"
  ico: 📐
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Échantillonnage Seconde
  desc: "Cours vidéo sur l'échantillonnage et la fluctuation"
  url: "https://www.mathrix.fr/echantillonnage-seconde/"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Statistiques inférentielles
  desc: "Exercices sur l'échantillonnage"
  url: "https://fr.khanacademy.org/math/statistics-probability/sampling-distributions-library"
  ico: 📚
  cat: cours
---
{% include cours-cards.html %}
