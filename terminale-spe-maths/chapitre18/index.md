---
title: Chapitre 18 — Calcul intégral 1/2
permalink: /classes/terminale-spe-maths/chapitre18/
hero_title: Chapitre 18
hero_subtitle: Intégrale et aire — Primitives, linéarité, Chasles, valeur moyenne
cours:
- titre: Cours — Version élève
  pdf: terminale-spe-ch18-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-spe-ch18-cours-prof.pdf
planches:
- num: 1
  pdf: terminale-spe-ch18-planche-01.pdf
  correction: terminale-spe-ch18-planche-01-corrige.pdf
- num: 2
  pdf: terminale-spe-ch18-planche-02.pdf
  correction: terminale-spe-ch18-planche-02-corrige.pdf
dm_published: true
dm:
- num: 1
  contenu: Intégrale par une primitive · Aire sous une parabole · Valeur moyenne d'un coût
  duree: 1 semaine
  pdf: terminale-spe-ch18-dm-01-sujet.pdf
- num: 2
  contenu: Aire sous une courbe et unicité d'un paramètre · Primitive par identification · Valeurs moyennes
  duree: 1 semaine
  pdf: terminale-spe-ch18-dm-02-sujet.pdf
dsblancs_published: true
ds_blancs:
- num: 1
  contenu: QCM · Intégrales trigonométriques · Forme u'u² · Fonction définie par une intégrale
  duree: 55 min
  pdf: terminale-spe-ch18-dsblanc-01-sujet.pdf
  correction: terminale-spe-ch18-dsblanc-01-corrige.pdf
- num: 2
  contenu: Fonction logistique · Intégrales d'une fonction affine par morceaux · Dérivées de fonctions intégrales
  duree: 55 min
  pdf: terminale-spe-ch18-dsblanc-02-sujet.pdf
  correction: terminale-spe-ch18-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: terminale-spe-ch18-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-spe-ch18-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-spe-ch18-ds-01-sujet.pdf
- num: 2
  pdf: terminale-spe-ch18-ds-02-sujet.pdf
- num: 3
  pdf: terminale-spe-ch18-ds-03-sujet.pdf
python:
- titre: "Valeurs approchées d'une intégrale"
  fichier: /assets/python/terminale-spe-maths/ch18-rectangles-trapezes-monte-carlo.ipynb
  module: /assets/python/terminale-spe-maths/verif_tspe_ch18.py
  duree: "40 min"
  contenu: "Rectangles · Milieux · Trapèzes · Comparaison des erreurs · Méthode de Monte-Carlo"
erreurs:
- 'Écrire $\displaystyle\int_a^b f(x)\,\mathrm{d}x = F(a) - F(b)$ : c''est $F(b) - F(a)$'
- 'Confondre intégrale et aire quand $f$ change de signe : l''aire s''obtient en découpant avec la relation de Chasles'
- 'Intégrer une inégalité avec des bornes dans le mauvais ordre : si $f \leq g$ sur $[a;b]$ avec $a \leq b$, alors $\displaystyle\int_a^b f \leq \int_a^b g$'
- Oublier le facteur $\dfrac{1}{b-a}$ dans la valeur moyenne $\mu = \dfrac{1}{b-a}\displaystyle\int_a^b f(x)\,\mathrm{d}x$
- 'Calculer l''aire entre deux courbes sans étudier leur position relative : $\displaystyle\int_a^b (g - f)$ n''est une aire que si $g \geq f$ sur $[a;b]$'
- 'Oublier l''unité : une intégrale de fonction positive est une aire exprimée en unités d''aire (u.a.)'
---
{% include cours-cards.html %}
