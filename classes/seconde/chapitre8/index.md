---
title: Chapitre 8 — Nombres réels (Partie 2)
permalink: /classes/seconde/chapitre8/
hero_title: Chapitre 8
hero_subtitle: Nombres réels (Partie 2)
cours:
- titre: Cours — Version élève
  pdf: seconde-ch8-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch8-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch8-cours.pdf
  dossier: seconde/commun
planches:
- num: 1
  pdf: seconde-ch8-planche-01.pdf
  correction: /assets/pdf/seconde-ch8-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch8-planche-02.pdf
  correction: /assets/pdf/seconde-ch8-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Encadrements successifs · Conditions simultanées et valeur absolue en Python · Centre et rayon d'un intervalle, écrire avec une valeur absolue"
  duree: "1 semaine"
  pdf: seconde-ch8-dm-01-sujet.pdf
- num: 2
  contenu: "Encadrer une somme · Utiliser une valeur absolue · Python : conditions et comparaison de deux programmes"
  duree: "1 semaine"
  pdf: seconde-ch8-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Intersection, réunion, simplification · Notations mathématiques · Intervalles et valeur absolue · Vrai ou faux"
  duree: "55 min"
  pdf: seconde-ch8-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch8-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Intervalles et implications · Encadrements · Équations du premier degré · Distance et valeur absolue"
  duree: "55 min"
  pdf: seconde-ch8-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch8-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch8-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch8-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch8-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch8-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch8-ds-03-sujet.pdf
python:
- titre: "Valeur absolue, distance et intervalles"
  fichier: /assets/python/seconde/ch8-valeur-absolue-intervalles.ipynb
  module: /assets/python/seconde/verif_2nde_ch8.py
  duree: "30 min"
  contenu: "Distance entre deux nombres · Appartenance à un intervalle fermé ou ouvert · |x − a| ≤ r"
# Vidéos : celles des QR codes du cours (seconde-ch8-cours-eleve.pdf), titres des QR codes précisés.
videos:
- titre: "Intervalles : le cours"
  url: "https://youtu.be/9MtAK7Xzrls"
- titre: "Intervalles et valeur absolue"
  url: "https://youtu.be/mvJy4LVCmRI"
- titre: "Appartenance à un intervalle"
  url: "https://youtu.be/Il_nVCMHIu8"
- titre: "Inéquations et intervalles"
  url: "https://youtu.be/p93oVqzvog8"
- titre: "Réunion de deux intervalles"
  url: "https://youtu.be/hzINDVy0dgg"
- titre: "Intersection de deux intervalles"
  url: "https://youtu.be/8WJG_QHQs1Y"
- titre: "Valeur absolue d'un réel"
  url: "https://youtu.be/m3htEMfDxcE"
- titre: "Distance entre deux réels"
  url: "https://youtu.be/ejxGmpzrciA"
- titre: "Inéquation |x − a| ≤ r"
  url: "https://youtu.be/kTJ09D1Bzs0"
- titre: "Équation |x − a| = r"
  url: "https://youtu.be/FPj7S1PkNGY"
# Erreurs fréquentes revues (pilote web du chapitre 8) : ajoutées, les erreurs rencontrées dans le cours, le quiz et le carnet
# (soustraction d'inégalités, encadrement divisé par un négatif, solution entière d'une inéquation, couples et produit cartésien).
erreurs:
- "Confondre crochet ouvert et fermé : $5 \\in [2\\,;\\,5]$, mais $5 \\notin [2\\,;\\,5[$"
- "Écrire $[-\\infty\\,;\\,3]$ : $-\\infty$ n'est pas un réel, le crochet est toujours tourné vers l'extérieur, $]{-}\\infty\\,;\\,3]$"
- "Oublier que multiplier ou diviser les deux membres par un nombre négatif change le sens de l'inégalité : $-3x > 6 \\iff x < -2$"
- "Dans un encadrement divisé par un nombre négatif, changer un seul des deux sens : $-4 \\leqslant -2x < 4 \\iff -2 < x \\leqslant 2$"
- "Soustraire membre à membre deux inégalités : on peut les additionner, pas les soustraire"
- "Donner la borne comme réponse quand l'inconnue est un entier : $n > 4{,}5$ donne $n = 5$ comme premier entier"
- "Confondre intersection (« et », nombres communs) et réunion (« ou », nombres de l'un ou de l'autre) ; une intersection peut être vide"
- "Se tromper de centre : $|x + 3| = |x - (-3)|$ est la distance entre $x$ et $-3$, pas entre $x$ et $3$"
- "Oublier une solution : $|x - a| = r$ (avec $r > 0$) donne $x = a - r$ ou $x = a + r$"
- "Écrire qu'une valeur absolue peut être négative : $|x - 3| = -2$ n'a aucune solution"
- "Prendre l'amplitude pour le rayon : $[1\\,;\\,9]$ a pour centre $5$ et pour rayon $4$, son amplitude vaut $8$"
- "Oublier que l'ordre compte dans un couple : $(2\\,;\\,5) \\neq (5\\,;\\,2)$ ; et additionner au lieu de multiplier pour compter les couples de $A \\times B$"
liens:
- nom: Lumni — Intervalles de réels
  desc: Notation et représentation des intervalles sur la droite réelle
  url: "https://www.lumni.fr/video/les-intervalles-de-nombres-reels"
  ico: 🎬
  cat: cours
# Liens retirés (pilote web du chapitre 8) : Khan Academy « intervals and interval notation » (parcours américain
# « Algebra », en anglais, avec inéquations composées et valeur absolue d'expressions, au-delà du seul usage de |a| retenu
# par le programme) ; Symbolab (solveur qui donne les réponses, avec des équations et inéquations à valeur absolue hors
# programme) ; GeoGebra « Graphing » (grapheur de fonctions : rien de propre aux intervalles de ce chapitre). Les exercices
# en ligne du chapitre sont le carnet numérique et les quiz de cette page.
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester l'appartenance à un intervalle (script du cours) et compter des couples avec deux boucles"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Intervalles Seconde
  desc: Cours vidéo sur les intervalles et la valeur absolue
  url: "https://www.mathrix.fr/intervalles-seconde/"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Valeur absolue
  desc: Exercices interactifs sur la valeur absolue
  url: "https://fr.khanacademy.org/math/algebra/absolute-value"
  ico: 📚
  cat: cours
- nom: Intervalles — cours vidéo
  desc: Cours vidéo complémentaire
  url: "https://youtu.be/mvJy4LVCmRI"
  ico: 🎬
  cat: cours
- nom: Valeur absolue — cours vidéo
  desc: Méthode de résolution en vidéo
  url: "https://youtu.be/5-rUuceEgAE"
  ico: 🎬
  cat: cours
---
{% include cours-cards.html %}
