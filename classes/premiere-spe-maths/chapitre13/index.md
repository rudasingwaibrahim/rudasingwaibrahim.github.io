---
title: Chapitre 13 — Fonction exponentielle
permalink: /classes/premiere-spe-maths/chapitre13/
dossier_pdf: premiere-spe-maths
hero_title: Chapitre 13
hero_subtitle: Fonction exponentielle — Définition et propriétés
cours:
- titre: Cours — Version élève
  pdf: premiere-spe-ch13-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: premiere-spe-ch13-cours-prof.pdf
planches:
- num: 1
  pdf: premiere-spe-ch13-planche-01.pdf
  correction: premiere-spe-ch13-planche-01-corrige.pdf
- num: 2
  pdf: premiere-spe-ch13-planche-02.pdf
  correction: premiere-spe-ch13-planche-02-corrige.pdf
dm_published: true
dm:
- num: 1
  contenu: "Caractériser exp par f(x + y) = f(x)f(y) · Factorisations et équation · Somme de puissances de e"
  duree: "1 semaine"
  pdf: premiere-spe-ch13-dm-01-sujet.pdf
- num: 2
  contenu: "Portail : dérivée, variations, programme · Fonction impaire et position relative · Fonction « satisfaction »"
  duree: "1 semaine"
  pdf: premiere-spe-ch13-dm-02-sujet.pdf
dsblancs_published: true
ds_blancs:
- num: 1
  contenu: "Automatismes (sans calculatrice) : puissances, développements, QCM · Inéquations et signe · Soldes et placement"
  duree: "55 min"
  pdf: premiere-spe-ch13-dsblanc-01-sujet.pdf
  correction: premiere-spe-ch13-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Automatismes (sans calculatrice) : dérivées, QCM · Étude de fonction, tangente, position relative · Bénéfice maximal d’une usine"
  duree: "55 min"
  pdf: premiere-spe-ch13-dsblanc-02-sujet.pdf
  correction: premiere-spe-ch13-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: premiere-spe-ch13-activites.pdf
- titre: Activités — Version professeur
  pdf: premiere-spe-ch13-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: premiere-spe-ch13-ds-01-sujet.pdf
- num: 2
  pdf: premiere-spe-ch13-ds-02-sujet.pdf
- num: 3
  pdf: premiere-spe-ch13-ds-03-sujet.pdf
python:
- titre: "Construire l'exponentielle par la méthode d'Euler"
  fichier: /assets/python/premiere-spe-maths/ch13-euler-exponentielle.ipynb
  module: /assets/python/premiere-spe-maths/verif_1spe_ch13.py
  duree: "35 min"
  contenu: "Méthode d'Euler (liste des ordonnées) · Comparaison avec exp · Valeur approchée de e · Précision et rang"
erreurs:
- "Écrire $e^{x+y} = e^x + e^y$ : c'est faux, $e^{x+y} = e^x \\times e^y$"
- "Croire que $(e^x)' = x\\,e^x$ : la fonction exponentielle est sa propre dérivée"
- "Oublier le facteur $a$ en dérivant : $\\left(e^{at}\\right)' = a\\,e^{at}$"
- "Croire que $e^{-x}$ est négatif : $e^{-x} = \\dfrac{1}{e^x} > 0$"
- "Croire que $e^x$ peut être négatif ou nul : $e^x > 0$ pour tout réel $x$"
- Oublier que $e^a = e^b \iff a = b$ et $e^a < e^b \iff a < b$ (fonction strictement croissante)
liens:
- nom: Jaicompris — Fonction exponentielle
  desc: "Méthode complète : propriétés, équations, dérivée"
  url: "https://www.jaicompris.com/lycee/math/exponentielle/fonction-exponentielle.php"
  ico: 🎯
  cat: methode
- nom: Khan Academy — Fonction exponentielle
  desc: "Définition, propriétés et représentation graphique"
  url: "https://fr.khanacademy.org/math/algebra2/x2ec2f6f830c9fb89:exp"
  ico: 🎬
  cat: cours
- nom: GeoGebra — Courbe de exp
  desc: "Tracez f(x) = eᵏˣ et observez l'effet du paramètre k"
  url: "https://www.geogebra.org/m/sn6BeYSV"
  ico: 📐
  cat: calcul
- nom: Lumni — La fonction exponentielle
  desc: "Vidéo : définition et propriétés algébriques"
  url: "https://www.lumni.fr/programme/fonction-exponentielle"
  ico: 🎬
  cat: cours
- nom: Maths-Cours — Fonction exponentielle
  desc: Exercices progressifs avec corrigés détaillés
  url: "https://www.maths-cours.fr/exercices/exponentielle"
  ico: 📝
  cat: entrainement
---
{% include cours-cards.html %}
