---
title: Chapitre 6 — Dérivation (Partie 3)
permalink: /classes/premiere-spe-maths/chapitre6/
dossier_pdf: premiere-spe-maths
hero_title: Chapitre 6
hero_subtitle: Dérivation — Optimisation et problèmes
cours:
- titre: Cours — Version élève
  pdf: premiere-spe-ch6-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: premiere-spe-ch6-cours-prof.pdf
planches:
- num: 1
  pdf: premiere-spe-ch6-planche-01.pdf
  correction: premiere-spe-ch6-planche-01-corrige.pdf
- num: 2
  pdf: premiere-spe-ch6-planche-02.pdf
  correction: premiere-spe-ch6-planche-02-corrige.pdf
dm_published: true
dm:
- num: 1
  contenu: "Modélisation · Coût marginal et bénéfice · Tangentes"
  duree: "1 semaine"
  pdf: premiere-spe-ch6-dm-01-sujet.pdf
- num: 2
  contenu: "Coût moyen et bénéfice · Rectangle inscrit · Paramètre"
  duree: "1 semaine"
  pdf: premiere-spe-ch6-dm-02-sujet.pdf
dsblancs_published: true
ds_blancs:
- num: 1
  contenu: "Automatismes et QCM · Courbe et tangente · Position relative"
  duree: "55 min"
  pdf: premiere-spe-ch6-dsblanc-01-sujet.pdf
  correction: premiere-spe-ch6-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Automatismes et QCM · Courbes de Lorenz · Volume maximal"
  duree: "55 min"
  pdf: premiere-spe-ch6-dsblanc-02-sujet.pdf
  correction: premiere-spe-ch6-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: premiere-spe-ch6-activites.pdf
- titre: Activités — Version professeur
  pdf: premiere-spe-ch6-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: premiere-spe-ch6-ds-01-sujet.pdf
- num: 2
  pdf: premiere-spe-ch6-ds-02-sujet.pdf
- num: 3
  pdf: premiere-spe-ch6-ds-03-sujet.pdf
python:
- titre: "La méthode de Newton"
  fichier: /assets/python/premiere-spe-maths/ch6-methode-newton.ipynb
  module: /assets/python/premiere-spe-maths/verif_1spe_ch6.py
  duree: "35 min"
  contenu: "Fonction dérivée · Itérations de Newton · Nombre d'étapes pour une précision · Comparaison avec une solution exacte (discriminant)"
erreurs:
- Oublier de définir précisément la fonction à optimiser (et son domaine)
- "Confondre la grandeur à optimiser avec une variable libre : exprimer en fonction d'UNE variable"
- "Mal utiliser le tableau de variations pour conclure (l'extremum est sur la fonction)"
- "Ne pas vérifier si l'extremum trouvé respecte les contraintes du problème (longueurs positives, etc.)"
- "Confondre minimum et maximum : si $f'$ s'annule en passant de $+$ à $-$, $f$ admet un maximum local"
- "Oublier les bornes : l'extremum peut être atteint en un bord du domaine"
liens:
- nom: Jaicompris — Optimisation
  desc: "Méthode complète pour les problèmes d'optimisation"
  url: "https://www.jaicompris.com/lycee/math/derivation/probleme-optimisation.php"
  ico: 🎯
  cat: methode
- nom: "Khan Academy — Problèmes d'optimisation"
  desc: Modélisation et résolution avec la dérivée
  url: "https://fr.khanacademy.org/math/differential-calculus/dc-analytic-app/dc-optimization"
  ico: 🎬
  cat: cours
- nom: GeoGebra — Optimisation interactive
  desc: Visualisez le maximum/minimum sur la courbe
  url: "https://www.geogebra.org/m/Wf3Ay9aN"
  ico: 📐
  cat: calcul
- nom: Lumni — Optimisation et dérivée
  desc: "Vidéo : résoudre un problème concret avec la dérivée"
  url: "https://www.lumni.fr/programme/derivation"
  ico: 🎬
  cat: cours
- nom: Maths-Cours — Optimisation
  desc: Exercices types avec corrigés détaillés
  url: "https://www.maths-cours.fr/exercices/derivation-3"
  ico: 📝
  cat: entrainement
---
{% include cours-cards.html %}
