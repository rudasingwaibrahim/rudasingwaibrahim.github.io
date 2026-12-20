---
title: "Chapitre 9 — Nombres premiers, petit théorème de Fermat"
permalink: /classes/terminale-maths-expertes/chapitre9/
hero_title: Chapitre 9
hero_subtitle: "Nombres premiers, petit théorème de Fermat"
dossier_pdf: terminale-maths-expertes
activites:
- titre: Activités — Version élève
  pdf: terminale-expertes-ch9-activites.pdf
- titre: Activités — Version professeur
  pdf: terminale-expertes-ch9-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: terminale-expertes-ch9-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: terminale-expertes-ch9-cours-prof.pdf
planches:
- num: 1
  themes: "Primalité · Crible · Décomposition · Diviseurs"
  pdf: terminale-expertes-ch9-planche-01.pdf
  correction: terminale-expertes-ch9-planche-01-corrige.pdf
- num: 2
  themes: "Gauss (cas premier) · Diviseurs · Petit théorème de Fermat"
  pdf: terminale-expertes-ch9-planche-02.pdf
  correction: terminale-expertes-ch9-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Suite et nombres premiers · Différence de carrés"
  duree: "1 semaine"
  pdf: terminale-expertes-ch9-dm-01-sujet.pdf
- num: 2
  contenu: "Suite d'entiers · Nombres de Mersenne"
  duree: "1 semaine"
  pdf: terminale-expertes-ch9-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Primalité · Décomposition · Nombre de diviseurs"
  duree: "55 min"
  pdf: terminale-expertes-ch9-dsblanc-01-sujet.pdf
  correction: terminale-expertes-ch9-dsblanc-01-corrige.pdf
- num: 2
  contenu: "QCM · Diviseurs communs · Différence de carrés"
  duree: "55 min"
  pdf: terminale-expertes-ch9-dsblanc-02-sujet.pdf
  correction: terminale-expertes-ch9-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: terminale-expertes-ch9-ds-01-sujet.pdf
- num: 2
  pdf: terminale-expertes-ch9-ds-02-sujet.pdf
- num: 3
  pdf: terminale-expertes-ch9-ds-03-sujet.pdf
erreurs:
- "Considérer $1$ comme un nombre premier : il n'a qu'un seul diviseur positif"
- "Tester tous les diviseurs jusqu'à $n$ (ou $n/2$) : il suffit des nombres premiers $p$ tels que $p^2\\leqslant n$"
- "Croire que $n$ composé a forcément un « petit » diviseur comme $2$, $3$ ou $5$ : $323=17\\times19$"
- "Compter les diviseurs en multipliant les exposants : c'est $(\\alpha_1+1)(\\alpha_2+1)\\cdots$, pas $\\alpha_1\\alpha_2\\cdots$"
- "Appliquer le petit théorème de Fermat avec $p$ non premier, ou quand $p$ divise $a$ : $a^{p-1}\\equiv1\\ (p)$ exige $p$ premier et $p\\nmid a$"
- "Écrire « $p$ divise $ab$ donc $p$ divise $a$ et $b$ » : c'est « $a$ OU $b$ »"
- "Oublier de réduire l'exposant modulo $p-1$ : $3^{100}\\equiv3^{100\\bmod 6}\\ (7)$"
---
{% include cours-cards.html %}
