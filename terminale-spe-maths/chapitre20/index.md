---
title: Chapitre 20 — Calcul intégral 2/2
permalink: /classes/terminale-spe-maths/chapitre20/
hero_title: Chapitre 20
hero_subtitle: Intégration par parties — Suites d'intégrales — Aires et valeurs moyennes
cours:
- titre: Cours — Version élève
  pdf: terminale-spe-ch20-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-spe-ch20-cours-prof.pdf
planches:
- num: 1
  pdf: terminale-spe-ch20-planche-01.pdf
  correction: terminale-spe-ch20-planche-01-corrige.pdf
- num: 2
  pdf: terminale-spe-ch20-planche-02.pdf
  correction: terminale-spe-ch20-planche-02-corrige.pdf
dm_published: true
dm:
- num: 1
  contenu: Modélisation d'un profil · Intégration par parties · Aire et valeur moyenne
  duree: 1 semaine
  pdf: terminale-spe-ch20-dm-01.pdf
- num: 2
  contenu: Série harmonique et algorithme · Suite d'intégrales et logarithme
  duree: 1 semaine
  pdf: terminale-spe-ch20-dm-02.pdf
dsblancs_published: true
ds_blancs:
- num: 1
  contenu: Aire entre deux courbes · Suite d'intégrales et encadrement
  duree: 55 min
  pdf: terminale-spe-ch20-dsblanc-01.pdf
  correction: terminale-spe-ch20-dsblanc-01-corrige.pdf
- num: 2
  contenu: Suite d'intégrales · Aires entre deux courbes égales
  duree: 55 min
  pdf: terminale-spe-ch20-dsblanc-02.pdf
  correction: terminale-spe-ch20-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: terminale-spe-ch20-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-spe-ch20-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-spe-ch20-ds-01.pdf
- num: 2
  pdf: terminale-spe-ch20-ds-02.pdf
- num: 3
  pdf: terminale-spe-ch20-ds-03.pdf
python:
- titre: "Calculer ln 2 : l'algorithme de Brouncker"
  fichier: /assets/python/terminale-spe-maths/ch20-brouncker-ln2.ipynb
  module: /assets/python/terminale-spe-maths/verif_tspe_ch20.py
  duree: "30 min"
  contenu: "Somme de Brouncker · Rectangles sous l'hyperbole · Encadrement de ln 2 · Rang pour une précision"
erreurs:
- 'Se tromper de signe dans l''intégration par parties : $\displaystyle\int_a^b u v'' = [uv]_a^b - \int_a^b u'' v$'
- 'Mal choisir $u$ : dans $\displaystyle\int x\mathrm{e}^{2x}$, on pose $u = x$ (qui se simplifie en dérivant) et $v'' = \mathrm{e}^{2x}$'
- Oublier d'évaluer le crochet $[uv]_a^b$ aux deux bornes
- 'Écrire $\displaystyle\int_a^b f(x)g(x)\,\mathrm{d}x = \int_a^b f(x)\,\mathrm{d}x \times \int_a^b g(x)\,\mathrm{d}x$ : c''est faux en général'
- Ne pas justifier le signe de l'intégrande avant d'interpréter une intégrale comme une aire
- Dans une suite d'intégrales, comparer $I_{n+1}$ et $I_n$ en étudiant le signe de l'intégrande de $I_{n+1} - I_n$
---
{% include cours-cards.html %}
