---
title: Chapitre 2 — Dérivation (Partie 1)
permalink: /classes/premiere-spe-maths/chapitre2/
dossier_pdf: premiere-spe-maths
hero_title: Chapitre 2
hero_subtitle: Dérivation — Nombre dérivé et tangente
cours:
- titre: Cours — Version élève
  pdf: premiere-spe-ch2-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: premiere-spe-ch2-cours-prof.pdf
planches:
- num: 1
  pdf: premiere-spe-ch2-planche-01.pdf
  correction: premiere-spe-ch2-planche-01-corrige.pdf
- num: 2
  pdf: premiere-spe-ch2-planche-02.pdf
  correction: premiere-spe-ch2-planche-02-corrige.pdf
dm_published: true
dm:
- num: 1
  contenu: Sécante et tangente · Nombre dérivé de la racine carrée
  duree: "1 semaine"
  pdf: premiere-spe-ch2-dm-01-sujet.pdf
- num: 2
  contenu: Construire une courbe avec ses tangentes · Équations de tangentes
  duree: "1 semaine"
  pdf: premiere-spe-ch2-dm-02-sujet.pdf
dsblancs_published: true
ds_blancs:
- num: 1
  contenu: QCM · Nombre dérivé par le taux · Tangente
  duree: "55 min"
  pdf: premiere-spe-ch2-dsblanc-01-sujet.pdf
  correction: premiere-spe-ch2-dsblanc-01-corrige.pdf
- num: 2
  contenu: Valeur absolue et dérivabilité · Approximation affine
  duree: "55 min"
  pdf: premiere-spe-ch2-dsblanc-02-sujet.pdf
  correction: premiere-spe-ch2-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: premiere-spe-ch2-activites.pdf
- titre: Activités — Version professeur
  pdf: premiere-spe-ch2-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: premiere-spe-ch2-ds-01-sujet.pdf
- num: 2
  pdf: premiere-spe-ch2-ds-02-sujet.pdf
- num: 3
  pdf: premiere-spe-ch2-ds-03-sujet.pdf
python:
- titre: "Pentes des sécantes et nombre dérivé"
  fichier: /assets/python/premiere-spe-maths/ch2-pentes-secantes.ipynb
  module: /assets/python/premiere-spe-maths/verif_1spe_ch2.py
  duree: "30 min"
  contenu: "Taux de variation · Liste des pentes des sécantes · Liste en compréhension · Conjecture de f′(a)"
erreurs:
- "Confondre l'image $f(a)$ et le nombre dérivé $f'(a)$"
- "Oublier que le coefficient directeur de la tangente en $a$ est $f'(a)$"
- "Se tromper dans l'équation de la tangente : $y = f'(a)(x - a) + f(a)$"
- "Remplacer directement $h$ par $0$ dans le taux $\\dfrac{f(a + h) - f(a)}{h}$ : on obtient $\\dfrac{0}{0}$, qui n'a pas de sens ; on simplifie d'abord par $h$, puis on fait tendre $h$ vers $0$"
- "Se tromper de dénominateur dans le taux de variation entre $a$ et $b$ : on divise $f(b) - f(a)$ par $b - a$"
- "Croire qu'une fonction définie en $a$ y est forcément dérivable : $x \\mapsto |x|$ est définie en $0$ mais n'y est pas dérivable"
liens:
- nom: Jaicompris — Dérivation
  desc: "Méthode complète : nombre dérivé, tangente, formules"
  url: "https://www.jaicompris.com/lycee/math/derivation/derivation.php"
  ico: 🎯
  cat: methode
- nom: Khan Academy — Introduction aux dérivées
  desc: "Définition, intuition et premières formules"
  url: "https://fr.khanacademy.org/math/differential-calculus/dc-diff-intro"
  ico: 🎬
  cat: cours
- nom: GeoGebra — Tangente et dérivée
  desc: Visualisez le coefficient directeur de la tangente en un point
  url: "https://www.geogebra.org/m/Wf3Ay9aN"
  ico: 📐
  cat: calcul
- nom: Lumni — La dérivation
  desc: "Vidéos courtes : nombre dérivé, fonction dérivée"
  url: "https://www.lumni.fr/programme/derivation"
  ico: 🎬
  cat: cours
- nom: Maths-Cours — Dérivation
  desc: Exercices progressifs avec corrigés détaillés
  url: "https://www.maths-cours.fr/exercices/derivation-1"
  ico: 📝
  cat: entrainement
---
{% include cours-cards.html %}
