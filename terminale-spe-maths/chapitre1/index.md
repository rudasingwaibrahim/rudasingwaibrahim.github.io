---
title: Chapitre 1 — Suites 1/2
permalink: /classes/terminale-spe-maths/chapitre1/
hero_title: Chapitre 1
hero_subtitle: Raisonnement par récurrence — Limites de suites et opérations
cours:
- titre: Cours — Version élève
  pdf: terminale-spe-ch1-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-spe-ch1-cours-prof.pdf
planches:
- num: 1
  pdf: terminale-spe-ch1-planche-01.pdf
  correction: terminale-spe-ch1-planche-01-corrige.pdf
- num: 2
  pdf: terminale-spe-ch1-planche-02.pdf
  correction: terminale-spe-ch1-planche-02-corrige.pdf
dm_published: true
dm:
- num: 1
  contenu: Récurrence · Limites · Seuils
  duree: 1 semaine
  pdf: terminale-spe-ch1-dm-01-sujet.pdf
- num: 2
  contenu: Suites géométriques · Phénomènes d'évolution · Limites
  duree: 1 semaine
  pdf: terminale-spe-ch1-dm-02-sujet.pdf
dsblancs_published: true
ds_blancs:
- num: 1
  contenu: Récurrence · Limites de suites
  duree: 55 min
  pdf: terminale-spe-ch1-dsblanc-01-sujet.pdf
  correction: terminale-spe-ch1-dsblanc-01-corrige.pdf
- num: 2
  contenu: Suites géométriques · Évolutions · Limites
  duree: 55 min
  pdf: terminale-spe-ch1-dsblanc-02-sujet.pdf
  correction: terminale-spe-ch1-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: terminale-spe-ch1-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-spe-ch1-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-spe-ch1-ds-01-sujet.pdf
- num: 2
  pdf: terminale-spe-ch1-ds-02-sujet.pdf
- num: 3
  pdf: terminale-spe-ch1-ds-03-sujet.pdf
python:
- titre: "Récurrence, conjecture et recherche de seuils"
  fichier: /assets/python/terminale-spe-maths/ch1-recurrence-seuils.ipynb
  module: /assets/python/terminale-spe-maths/verif_tspe_ch1.py
  duree: "35 min"
  contenu: "Termes d'une suite récurrente · Conjecture d'une formule · Seuil pour une limite infinie · Seuil pour une limite finie · (qⁿ)"
erreurs:
- 'Oublier l''initialisation dans un raisonnement par récurrence : l''hérédité seule ne démontre rien'
- 'Dans l''hérédité, supposer $\mathcal{P}(n)$ vraie pour tout $n$ : on la suppose vraie pour un entier $n$ fixé, et on démontre $\mathcal{P}(n+1)$'
- 'Croire que $\infty-\infty=0$ ou que $0\times\infty=0$ : ce sont des formes indéterminées qu''il faut lever'
- 'Affirmer que $\lim q^n=+\infty$ dès que $q>0$ : si $0 < q<1$, alors $\lim q^n=0$'
- 'Pour une suite $(q^n)$ avec $q\leqslant -1$, affirmer qu''elle a une limite : elle n''en a pas'
- 'Conclure sur $\lim\left(\sqrt{n+1}-\sqrt{n}\right)$ sans lever l''indétermination : multiplier par l''expression conjuguée'
---
{% include cours-cards.html %}
