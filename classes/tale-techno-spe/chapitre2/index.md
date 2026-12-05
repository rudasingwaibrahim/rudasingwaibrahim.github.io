---
title: "Chapitre 2 — Intégration (2) : intégrale et primitives"
permalink: /classes/tale-techno-spe/chapitre2/
hero_title: Chapitre 2
hero_subtitle: "Intégration (2) : intégrale et primitives"
cours:
- titre: Cours — Version élève
  pdf: tale-techno-spe/tale-techno-spe-ch2-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: tale-techno-spe/tale-techno-spe-ch2-cours-prof.pdf
- titre: Cours complet
  fichier: /assets/pdf/tale-techno-spe/tale-techno-spe-ch2-cours.pdf
activites:
- titre: Activités — Version élève
  pdf: tale-techno-spe/tale-techno-spe-ch2-activites.pdf
- titre: Activités — Version professeur
  pdf: tale-techno-spe/tale-techno-spe-ch2-activites-prof.pdf
planches:
- num: 1
  themes: "Fonction définie par une intégrale, calcul d'intégrales par une primitive"
  pdf: tale-techno-spe/tale-techno-spe-ch2-planche-01.pdf
- num: 2
  themes: "Valeur moyenne, aires sous une courbe et entre deux courbes, énergie et puissance"
  pdf: tale-techno-spe/tale-techno-spe-ch2-planche-02.pdf
dm:
- num: 1
  contenu: "Fonction définie par une intégrale · Calculs d'intégrales"
  duree: "1 semaine"
  pdf: tale-techno-spe/tale-techno-spe-ch2-dm-01-sujet.pdf
- num: 2
  contenu: "Aire entre deux courbes · Puissance active"
  duree: "1 semaine"
  pdf: tale-techno-spe/tale-techno-spe-ch2-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Automatismes · Fonction définie par une intégrale · Énergie"
  duree: "55 min"
  pdf: tale-techno-spe/tale-techno-spe-ch2-dsblanc-01-sujet.pdf
- num: 2
  contenu: "Automatismes · Aire entre deux courbes · Puissance active"
  duree: "55 min"
  pdf: tale-techno-spe/tale-techno-spe-ch2-dsblanc-02-sujet.pdf
ds_published: false
ds:
- num: 1
  pdf: tale-techno-spe/tale-techno-spe-ch2-ds-01-sujet.pdf
- num: 2
  pdf: tale-techno-spe/tale-techno-spe-ch2-ds-02-sujet.pdf
- num: 3
  pdf: tale-techno-spe/tale-techno-spe-ch2-ds-03-sujet.pdf
erreurs:
- "Dériver au lieu de chercher une primitive : $\\displaystyle\\int_1^2 3x^2\\,\\mathrm dx=\\left[x^3\\right]_1^2$, pas $\\left[6x\\right]_1^2$"
- "Calculer $F(a)-F(b)$ au lieu de $F(b)-F(a)$ : on retranche la valeur en la borne du bas"
- "Écrire $\\displaystyle\\int_a^x f(x)\\,\\mathrm dx$ : la borne $x$ et la variable muette $t$ doivent être deux lettres différentes"
- "Oublier que $F_a(a)=0$ : $x\\mapsto\\int_a^x f(t)\\,\\mathrm dt$ est la primitive de $f$ qui s'annule en $a$"
- "Confondre intégrale et aire : si $f$ change de signe, on découpe l'intervalle là où $f$ s'annule et on ajoute les aires"
- "Oublier de diviser par $b-a$ dans la valeur moyenne $\\mu=\\frac{1}{b-a}\\int_a^b f(x)\\,\\mathrm dx$"
- "Intégrer $g-f$ au lieu de $f-g$ : pour l'aire entre deux courbes, on intègre « courbe du dessus moins courbe du dessous »"
- "Calculer en degrés : pour intégrer $\\cos$ et $\\sin$, la calculatrice doit être en radians"
---
{% include cours-cards.html %}
