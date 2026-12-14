---
title: Chapitre 16 — Probabilités
permalink: /classes/seconde/chapitre16/
hero_title: Chapitre 16
hero_subtitle: Probabilités
cours:
- titre: Cours — Version élève
  pdf: seconde-ch16-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch16-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch16-cours.pdf
planches:
- num: 1
  pdf: seconde-ch16-planche-01.pdf
  correction: /assets/pdf/seconde-ch16-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch16-planche-02.pdf
  correction: /assets/pdf/seconde-ch16-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Loi de probabilité · Dé pipé à modéliser · Arbre des possibles · Tableau à double entrée"
  duree: "1 semaine"
  pdf: seconde-ch16-dm-01-sujet.pdf
- num: 2
  contenu: "Classements équiprobables · Tableau à double entrée · Tirages successifs · Arbre des possibles"
  duree: "1 semaine"
  pdf: seconde-ch16-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Loi et événements · Tableau à double entrée · Arbre de dénombrement · Probabilités conditionnelles dans un tableau"
  duree: "55 min"
  pdf: seconde-ch16-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch16-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Calculer avec une probabilité conditionnelle · Bibliothèque · Construire des arbres pondérés · Ordinateurs : deux défauts"
  duree: "55 min"
  pdf: seconde-ch16-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch16-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch16-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch16-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch16-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch16-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch16-ds-03-sujet.pdf
python:
- titre: "Filtrer des données et dresser un tableau croisé"
  fichier: /assets/python/seconde/ch16-filtres-tableau-croise.ipynb
  module: /assets/python/seconde/verif_2nde_ch16.py
  duree: "35 min"
  contenu: "Filtre avec and, or, not · Tableau croisé d'effectifs · Fréquence conditionnelle et probabilité conditionnelle"
# Vidéos : celles des QR codes du cours (seconde-ch16-cours-eleve.pdf, version élève), titres des QR codes.
videos:
- titre: "Tout le cours en vidéo"
  url: "https://youtu.be/dvx_O37gfyY"
- titre: "Loi de probabilité"
  url: "https://youtu.be/i24AGpzHviE"
- titre: "Intersection"
  url: "https://youtu.be/VprpP3e_R-4"
- titre: "Réunion"
  url: "https://youtu.be/y4P_BP-ldxk"
- titre: "Probabilité sur un dé"
  url: "https://youtu.be/d6Co0q01QH0"
- titre: "Jeu de cartes"
  url: "https://youtu.be/5ZNYG3e2g_k"
- titre: "Arbre"
  url: "https://youtu.be/dQPd9njK5ZA"
# Erreurs fréquentes revues (pilote web du chapitre 16) : contenus DM et DS blancs alignés sur les PDF publiés ; ajoutées,
# les erreurs rencontrées dans le cours, le quiz et le carnet (équiprobabilité supposée à tort, issue comptée deux fois dans
# une réunion, population de référence, P_A(B) et P_B(A), branches additionnées, sensibilité et P_T(M)).
erreurs:
- "Confondre issue, événement et univers"
- "Croire qu'il y a toujours équiprobabilité : c'est une hypothèse du modèle (dé équilibré, tirage au hasard) ; avec un dé pipé, on additionne les probabilités des issues"
- "Mal compter les issues favorables : compter $1$ parmi les nombres premiers, oublier une issue ou en compter une deux fois"
- "Oublier l'événement contraire : $P(\\overline{A}) = 1 - P(A)$"
- "Compter deux fois une issue commune dans $A \\cup B$ : on écrit la liste des issues de $A \\cup B$, chacune une seule fois"
- Confondre intersection $A \cap B$ (« A et B ») et réunion $A \cup B$ (« A ou B »)
- "Diviser par l'effectif total pour une fréquence conditionnelle : « parmi les … » désigne la population de référence, dont on prend l'effectif"
- "Confondre $P_A(B)$ et $P_B(A)$ : la proportion de $B$ parmi les $A$ n'est pas la proportion de $A$ parmi les $B$"
- "Additionner les branches d'un chemin : la probabilité d'un chemin est le produit, $P(A \\cap B) = P(A) \\times P_A(B)$"
- "Écrire $P(B)$ au lieu de $P_A(B)$ au second niveau d'un arbre : les branches qui partent du nœud $A$ portent des probabilités sachant $A$, de somme $1$"
- "Croire qu'un test très sensible garantit qu'une personne positive est malade : la sensibilité est $P_M(T)$, pas $P_T(M)$"
- Ne pas vérifier que la somme des probabilités vaut 1
- "Oublier une branche dans un arbre des possibles : $n_1$ résultats puis $n_2$ pour chacun donnent $n_1 \\times n_2$ issues"
liens:
- nom: Lumni — Introduction aux probabilités
  desc: "Vidéo : expérience aléatoire, événement, probabilité d'un événement"
  url: "https://www.lumni.fr/video/les-probabilites"
  ico: 🎬
  cat: cours
- nom: GeoGebra — Calculatrice
  desc: "Tableur et calculs pour contrôler un tableau croisé d'effectifs ou une probabilité"
  url: "https://www.geogebra.org/classic"
  ico: 📐
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester la simulation d'un arbre du carnet numérique (random, encadré 7.2 du cours)"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Probabilités Seconde
  desc: Cours vidéo complet sur les probabilités
  url: "https://www.mathrix.fr/probabilites-seconde/"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Probabilités
  desc: Exercices interactifs progressifs sur les probabilités
  url: "https://fr.khanacademy.org/math/statistics-probability/probability-library"
  ico: 📚
  cat: cours
- nom: JeuxMaths — Probabilités
  desc: Exercices interactifs en ligne
  url: "https://www.jeuxmaths.fr/exercices-de-maths-probabilites.html"
  ico: 🎮
  cat: cours
---
{% include cours-cards.html %}
