---
title: "Chapitre 4 — Nombres entiers : multiples et diviseurs"
permalink: /classes/seconde/chapitre4/
hero_title: Chapitre 4
hero_subtitle: "Nombres entiers : multiples et diviseurs"
cours:
- titre: Cours — Version élève
  pdf: seconde-ch4-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch4-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch4-cours.pdf
  dossier: seconde/commun
planches:
- num: 1
  pdf: seconde-ch4-planche-01.pdf
  correction: /assets/pdf/seconde-ch4-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch4-planche-02.pdf
  correction: /assets/pdf/seconde-ch4-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Division euclidienne · Parité · Démonstrations · Fractions irréductibles"
  duree: "1 semaine"
  pdf: seconde-ch4-dm-01-sujet.pdf
- num: 2
  contenu: "Diviseurs · Division euclidienne · Python · Vrai ou faux"
  duree: "1 semaine"
  pdf: seconde-ch4-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Division euclidienne · Calendrier · Stratégie de jeu"
  duree: "55 min"
  pdf: seconde-ch4-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch4-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Division euclidienne · Fractions · Parité · Contraposée"
  duree: "55 min"
  pdf: seconde-ch4-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch4-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch4-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch4-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch4-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch4-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch4-ds-03-sujet.pdf
python:
- titre: "Multiples, diviseurs et parité"
  fichier: /assets/python/seconde/ch4-multiples-diviseurs.ipynb
  module: /assets/python/seconde/verif_2nde_ch4.py
  duree: "30 min"
  contenu: "Divisibilité avec % · Plus grand multiple de a inférieur ou égal à b · Diviseurs · Parité"
# Vidéos : celles des QR codes du cours (seconde-ch4-cours-eleve.pdf, encadrés 2.1, 2.2, 2.3 et 3.2).
videos:
- titre: "Multiples et diviseurs"
  url: "https://youtu.be/umlnJooSDas"
- titre: "Somme de deux multiples"
  url: "https://youtu.be/7nU2M-zhAjk"
- titre: "Démonstration : la somme de deux multiples de a est un multiple de a"
  url: "https://youtu.be/4an6JTwrJV4"
- titre: "Démonstration : le carré d'un nombre impair est impair"
  url: "https://youtu.be/eKo1MpX9ktw"
erreurs:
- "Confondre multiple et diviseur : 6 est un multiple de 3, et 3 est un diviseur de 6"
- "Oublier que 0 est un multiple de tout entier : $0 = 0 \\times b$"
- "Confondre $\\mathbb{N}$ et $\\mathbb{Z}$ : $-4$ est un entier relatif, mais pas un entier naturel"
- "Prendre la même lettre pour deux entiers différents : on écrit $a = 2k + 1$ et $b = 2k' + 1$, pas $b = 2k + 1$"
- "Croire qu'un exemple démontre une propriété : $3 + 6 = 9$ ne prouve rien, on écrit $3k + 3k' = 3(k + k')$"
- "Confondre quotient et reste : dans $89 = 6 \\times 14 + 5$, le quotient est $14$ et le reste $5$, avec $0 \\leqslant 5 < 6$ ; $89 \\div 6 \\approx 14{,}83$ n'est pas le reste"
- "Oublier de simplifier une fraction jusqu'à sa forme irréductible : $\\dfrac{24}{28}$ se simplifie encore en $\\dfrac{6}{7}$"
liens:
- nom: Lumni — Multiples et diviseurs
  desc: Vidéo sur la divisibilité et les critères associés
  url: "https://www.lumni.fr/video/multiples-et-diviseurs-d-un-entier"
  ico: 🎬
  cat: cours
# Liens retirés (pilote web du chapitre 4) : Khan Academy (unité « Facteurs et multiples » : nombres premiers, décomposition,
# PGCD et PPCM, hors du programme de Seconde 2026) ; Sésamath « outils » (page générale des outils de l'association, sans
# exercice d'arithmétique ciblé). Les exercices en ligne du chapitre sont le carnet numérique et les quiz de cette page.
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester a // b, a % b et les fonctions du cours"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Divisibilité
  desc: "Cours vidéo sur les multiples et les diviseurs"
  url: "https://www.mathrix.fr/divisibilite-seconde/"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Multiples et diviseurs
  desc: Exercices sur les multiples, les diviseurs et la divisibilité
  url: "https://fr.khanacademy.org/math/pre-algebra/pre-algebra-factors-multiples"
  ico: 📚
  cat: cours
---
{% include cours-cards.html %}
