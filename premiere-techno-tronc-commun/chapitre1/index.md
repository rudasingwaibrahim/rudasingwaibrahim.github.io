---
title: Chapitre 1 — Suites numériques (modes de génération, représentation)
permalink: /classes/premiere-techno-tronc-commun/chapitre1/
hero_title: Chapitre 1
hero_subtitle: Suites numériques (modes de génération, représentation)
activites:
- titre: Activités — Version élève
  pdf: premiere-techno/premiere-techno-commun-ch1-activites.pdf
- titre: Activités — Version professeur
  pdf: premiere-techno/premiere-techno-commun-ch1-activites-prof.pdf
activites_note: exercices originaux
cours:
- titre: Cours — Version élève
  pdf: premiere-techno/premiere-techno-commun-ch1-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: premiere-techno/premiere-techno-commun-ch1-cours-prof.pdf
planches:
- num: 1
  themes: Vocabulaire · Formule explicite · Récurrence · Nuage · Tableur
  pdf: premiere-techno/premiere-techno-commun-ch1-planche-01.pdf
- num: 2
  themes: Sens de variation · Python (listes, somme, seuil) · Problèmes
  pdf: premiere-techno/premiere-techno-commun-ch1-planche-02.pdf
dm:
- num: 1
  contenu: Récurrence · Tableur · Seuil · Variations
  duree: 1 semaine
  pdf: premiere-techno/premiere-techno-commun-ch1-dm-01-sujet.pdf
- num: 2
  contenu: Motifs · Python · Récurrence non affine
  duree: 1 semaine
  pdf: premiere-techno/premiere-techno-commun-ch1-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: Automatismes · Formule explicite · Récurrence
  duree: 55 min · sans calculatrice
  pdf: premiere-techno/premiere-techno-commun-ch1-dsblanc-01-sujet.pdf
  correction: /assets/pdf/premiere-techno/premiere-techno-commun-ch1-dsblanc-01-corrige.pdf
- num: 2
  contenu: Automatismes · Listes Python · Modélisation
  duree: 55 min · sans calculatrice
  pdf: premiere-techno/premiere-techno-commun-ch1-dsblanc-02-sujet.pdf
  correction: /assets/pdf/premiere-techno/premiere-techno-commun-ch1-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: premiere-techno/premiere-techno-commun-ch1-ds-01-sujet.pdf
- num: 2
  pdf: premiere-techno/premiere-techno-commun-ch1-ds-02-sujet.pdf
- num: 3
  pdf: premiere-techno/premiere-techno-commun-ch1-ds-03-sujet.pdf
erreurs:
- Confondre $u_{n+1}$ (terme suivant) et $u_n+1$ (terme augmenté de $1$)
- 'Oublier que le premier terme peut être $u_0$ : de $u_0$ à $u_n$, il y a $n+1$ termes'
- Calculer $u_{10}$ d'une suite récurrente sans calculer les termes précédents
- 'Relier les points du nuage $(n\,;u_n)$ : ils sont isolés'
- 'Conclure sur le sens de variation à partir de quelques termes : c''est une conjecture, pas une démonstration'
- En Python, oublier que \texttt{L[0]} est le premier élément et que \texttt{range(5)} s'arrête à $4$
---
{% include cours-cards.html %}
