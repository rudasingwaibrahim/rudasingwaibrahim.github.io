---
title: "Chapitre 6 — Équations différentielles"
permalink: /classes/tale-techno-spe/chapitre6/
hero_title: Chapitre 6
hero_subtitle: "Équations différentielles"
cours:
- titre: Cours — Version élève
  pdf: tale-techno-spe/tale-techno-spe-ch6-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: tale-techno-spe/tale-techno-spe-ch6-cours-prof.pdf
- titre: Cours complet
  fichier: /assets/pdf/tale-techno-spe/tale-techno-spe-ch6-cours.pdf
activites:
- titre: Activités — Version élève
  pdf: tale-techno-spe/tale-techno-spe-ch6-activites.pdf
- titre: Activités — Version professeur
  pdf: tale-techno-spe/tale-techno-spe-ch6-activites-prof.pdf
planches:
- num: 1
  themes: "Notion de solution, équation y' = ay, décroissance radioactive"
  pdf: tale-techno-spe/tale-techno-spe-ch6-planche-01.pdf
- num: 2
  themes: "Équation y' = ay + b, problèmes, méthode d'Euler"
  pdf: tale-techno-spe/tale-techno-spe-ch6-planche-02.pdf
dm:
- num: 1
  contenu: "Vérifier et résoudre · Iridium 192"
  duree: "1 semaine"
  pdf: tale-techno-spe/tale-techno-spe-ch6-dm-01-sujet.pdf
- num: 2
  contenu: "Un réservoir · Méthode d'Euler"
  duree: "1 semaine"
  pdf: tale-techno-spe/tale-techno-spe-ch6-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Automatismes · Équation y' = ay · Fluor 18"
  duree: "55 min"
  pdf: tale-techno-spe/tale-techno-spe-ch6-dsblanc-01-sujet.pdf
- num: 2
  contenu: "Automatismes · Refroidissement · Méthode d'Euler"
  duree: "55 min"
  pdf: tale-techno-spe/tale-techno-spe-ch6-dsblanc-02-sujet.pdf
ds_published: false
ds:
- num: 1
  pdf: tale-techno-spe/tale-techno-spe-ch6-ds-01-sujet.pdf
- num: 2
  pdf: tale-techno-spe/tale-techno-spe-ch6-ds-02-sujet.pdf
- num: 3
  pdf: tale-techno-spe/tale-techno-spe-ch6-ds-03-sujet.pdf
erreurs:
- "Vérifier une solution pour une seule valeur de $x$ : il faut l'égalité pour tout $x$ (une seule valeur suffit en revanche pour montrer que ce n'est pas une solution)"
- "Oublier la constante : les solutions de $y'=ay$ sont toutes les fonctions $x\\mapsto K\\mathrm e^{ax}$, pas seulement $x\\mapsto\\mathrm e^{ax}$"
- "Ne pas mettre l'équation sous la forme $y'=ay+b$ : $7y'+21y=5$ donne $a=-3$ et $b=\\frac57$, pas $a=21$"
- "Se tromper de signe dans la solution constante : c'est $-\\dfrac ba$ ; pour $y'=-10y+40$, c'est $4$, pas $-4$"
- "Utiliser la condition initiale avant d'avoir ajouté la solution constante : écrire d'abord $f(x)=K\\mathrm e^{ax}-\\frac ba$, puis calculer $K$"
- "Croire que $2f$ est solution de $y'=ay+b$ quand $f$ l'est : ce n'est vrai que pour $b=0$"
- "Dans la méthode d'Euler, utiliser la valeur exacte $\\mathrm e^{x_k}$ au lieu de la valeur approchée $y_k$ pour calculer la pente"
- "Confondre la fonction inconnue et la variable dans $\\dfrac{\\mathrm dN}{\\mathrm dt}=-\\lambda N$ : $N$ est la fonction, $t$ la variable"
---
{% include cours-cards.html %}
