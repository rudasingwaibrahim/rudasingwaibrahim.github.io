---
title: "Chapitre 7 — PGCD, théorèmes de Bézout et de Gauss"
permalink: /classes/terminale-maths-expertes/chapitre7/
hero_title: Chapitre 7
hero_subtitle: "PGCD, théorèmes de Bézout et de Gauss"
dossier_pdf: terminale-maths-expertes
activites:
- titre: Activités — Version élève
  pdf: terminale-expertes-ch7-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-expertes-ch7-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: terminale-expertes-ch7-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-expertes-ch7-cours-prof.pdf
planches:
- num: 1
  themes: "PGCD · Algorithme d'Euclide · Couples de Bézout"
  pdf: terminale-expertes-ch7-planche-01.pdf
  correction: terminale-expertes-ch7-planche-01-corrige.pdf
- num: 2
  themes: "Gauss · Équations diophantiennes · Chiffrement"
  pdf: terminale-expertes-ch7-planche-02.pdf
  correction: terminale-expertes-ch7-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Restes chinois · Suite et PGCD"
  duree: "1 semaine"
  pdf: terminale-expertes-ch7-dm-01-sujet.pdf
- num: 2
  contenu: "Chiffrement affine · Équation diophantienne"
  duree: "1 semaine"
  pdf: terminale-expertes-ch7-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "PGCD · Bézout · Gauss · Équation diophantienne"
  duree: "55 min"
  pdf: terminale-expertes-ch7-dsblanc-01-sujet.pdf
  correction: terminale-expertes-ch7-dsblanc-01-corrige.pdf
- num: 2
  contenu: "QCM · Égalité de PGCD · Équation diophantienne"
  duree: "55 min"
  pdf: terminale-expertes-ch7-dsblanc-02-sujet.pdf
  correction: terminale-expertes-ch7-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-expertes-ch7-ds-01-sujet.pdf
- num: 2
  pdf: terminale-expertes-ch7-ds-02-sujet.pdf
- num: 3
  pdf: terminale-expertes-ch7-ds-03-sujet.pdf
erreurs:
- "Confondre « premiers entre eux » et « nombres premiers » : $15$ et $8$ sont premiers entre eux sans être premiers"
- "Appliquer le théorème de Gauss sans vérifier que $a$ et $b$ sont premiers entre eux : $6$ divise $4\\times3$ sans diviser $4$ ni $3$"
- "Conclure $\\operatorname{PGCD}(a,b)=d$ à partir de $au+bv=d$ : on sait seulement que le PGCD divise $d$"
- "Dans $ax+by=c$, introduire deux entiers $k$ et $k'$ différents au lieu de remplacer dans l'équation pour obtenir le même $k$"
- "Oublier la réciproque : vérifier que les couples trouvés sont bien solutions"
- "Diviser par $a$ dans une congruence $ax\\equiv b\\ [n]$ : on multiplie par un inverse de $a$ modulo $n$, qui n'existe que si $\\operatorname{PGCD}(a,n)=1$"
- "Dans l'algorithme d'Euclide, diviser le reste par le diviseur au lieu du diviseur par le reste"
---
{% include cours-cards.html %}
