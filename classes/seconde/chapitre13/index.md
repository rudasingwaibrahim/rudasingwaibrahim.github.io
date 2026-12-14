---
title: Chapitre 13 — Statistiques descriptives
permalink: /classes/seconde/chapitre13/
hero_title: Chapitre 13
hero_subtitle: Statistiques descriptives
cours:
- titre: Cours — Version élève
  pdf: seconde-ch13-cours.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch13-cours-prof.pdf
planches:
- num: 1
  pdf: seconde-ch13-planche-01.pdf
  correction: /assets/pdf/seconde-ch13-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch13-planche-02.pdf
  correction: /assets/pdf/seconde-ch13-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Électricité · Valeur ou coefficient manquant · Moyenne mobile · Représentations graphiques"
  duree: "1 semaine"
  pdf: seconde-ch13-dm-01-sujet.pdf
- num: 2
  contenu: "École de tennis · Construire une série et lire un graphique · Production d'électricité"
  duree: "1 semaine"
  pdf: seconde-ch13-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Moyennes pondérées · Automatismes · Interpréter une moyenne · Un restaurant"
  duree: "55 min"
  pdf: seconde-ch13-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch13-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Prix de téléviseurs · QCM : écart type et quartiles · Magazines · Progrès aux lancers francs"
  duree: "55 min"
  pdf: seconde-ch13-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch13-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch13-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch13-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch13-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch13-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch13-ds-03-sujet.pdf
python:
- titre: "Moyenne et écart type d'une série"
  fichier: /assets/python/seconde/ch13-moyenne-ecart-type.ipynb
  module: /assets/python/seconde/verif_2nde_ch13.py
  duree: "35 min"
  contenu: "Accumulateur de somme · Moyenne · Écart type · Compteur · Proportion dans [m − s ; m + s]"
# Vidéos : celles des QR codes du cours (seconde-ch13-cours.pdf, version élève), titres des QR codes.
videos:
- titre: "Moyenne"
  url: "https://youtu.be/88_16UbkdZM"
- titre: "Fréquences"
  url: "https://youtu.be/GWDDay-mdVA"
- titre: "Moyenne pondérée"
  url: "https://youtu.be/Rhgv1gRUI2w"
- titre: "Médiane : effectif impair"
  url: "https://youtu.be/kr90dXv0NFY"
- titre: "Médiane : effectif pair"
  url: "https://youtu.be/g1OCTw--VYQ"
- titre: "Quartiles"
  url: "https://youtu.be/2jbpNjXMdSA"
- titre: "Écart interquartile"
  url: "https://youtu.be/IjsDK0ODwlw"
- titre: "Médiane avec un tableau"
  url: "https://youtu.be/lv9ZJ8dGn54"
- titre: "Boîte à moustaches"
  url: "https://youtu.be/_q7MKnLOFe4"
- titre: "Écart type"
  url: "https://youtu.be/CiFoBkipJQk"
# Erreurs fréquentes revues (pilote web du chapitre 13) : contenus DM et DS blancs alignés sur les PDF publiés ; retirée,
# « l'aire de l'histogramme représente l'effectif » (hors du cours rigueur : classes de même amplitude, hauteur proportionnelle
# à l'effectif, encadré 4.1) ; ajoutées, les erreurs rencontrées dans le cours, le quiz et le carnet (rang des quartiles,
# écart type sans racine ou sans effectifs, linéarité, estimation de la médiane d'une série en classes, diagrammes circulaire
# et semi-circulaire de la partie 6, sensibilité de la moyenne aux valeurs extrêmes).
erreurs:
- "Confondre moyenne et médiane : la médiane partage la série rangée en deux moitiés, la moyenne est la somme des valeurs divisée par $n$"
- "Oublier de pondérer chaque valeur par son effectif : la moyenne de $10$ (trois fois) et $14$ (une fois) vaut $\\dfrac{3 \\times 10 + 14}{4} = 11$, pas $12$"
- "Ne pas ranger la série avant de chercher la médiane, ou faire la moyenne des rangs au lieu de la moyenne des valeurs de ces rangs"
- "Mal déterminer la médiane quand $n$ est pair : c'est la moyenne des valeurs de rangs $\\dfrac{n}{2}$ et $\\dfrac{n}{2} + 1$"
- "Prendre $0{,}25\\,n$ comme rang de $Q_1$ sans arrondir à l'entier supérieur : pour $n = 9$, $0{,}25 \\times 9 = 2{,}25$, donc $Q_1$ est la $3^\\text{e}$ valeur"
- "Confondre l'écart interquartile $Q_3 - Q_1$ avec l'écart entre la plus grande et la plus petite valeur"
- "Oublier la racine carrée (ou les effectifs) dans le calcul de l'écart type"
- "Croire que l'écart type augmente quand on ajoute un même nombre à toutes les valeurs : la moyenne augmente de ce nombre, l'écart type ne change pas"
- "Prendre le centre de la classe médiane pour la médiane : on l'estime par $a + \\dfrac{\\frac{n}{2} - N}{n_k} \\times (b - a)$"
- "Utiliser $360^\\circ$ dans un diagramme semi-circulaire : le demi-disque représente l'effectif total par $180^\\circ$, l'angle vaut $\\dfrac{n_i}{N} \\times 180^\\circ$"
- "Croire qu'une valeur extrême modifie autant la médiane que la moyenne : la moyenne y est bien plus sensible"
liens:
- nom: Lumni — Moyenne et médiane
  desc: "Calculer et interpréter la moyenne et la médiane d'une série"
  url: "https://www.lumni.fr/video/la-moyenne-et-la-mediane"
  ico: 🎬
  cat: cours
# Lien retiré (pilote web du chapitre 13) : Khan Academy « Statistics and probability » (parcours américain complet :
# probabilités, régression, inférence, tests ; très au-delà du chapitre et hors du programme de Seconde pour l'essentiel).
# Les exercices en ligne du chapitre sont le carnet numérique et les quiz de cette page.
- nom: GeoGebra — Statistiques à une variable
  desc: "Saisir une série pour contrôler un calcul : moyenne, écart type, médiane, quartiles, histogramme et boîte à moustaches"
  url: "https://www.geogebra.org/classic"
  ico: 📐
  cat: calcul
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester la fonction ecart_type2 du carnet numérique sur d'autres séries"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Statistiques Seconde
  desc: "Cours vidéo sur la moyenne, médiane et quartiles"
  url: "https://www.mathrix.fr/statistiques-seconde/"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Statistiques
  desc: Exercices interactifs sur les statistiques descriptives
  url: "https://fr.khanacademy.org/math/statistics-probability"
  ico: 📚
  cat: cours
---
{% include cours-cards.html %}
