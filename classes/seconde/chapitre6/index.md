---
title: Chapitre 6 — Nombres réels (Partie 1)
permalink: /classes/seconde/chapitre6/
hero_title: Chapitre 6
hero_subtitle: Nombres réels (Partie 1)
cours:
- titre: Cours — Version élève
  pdf: seconde-ch6-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch6-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch6-cours.pdf
  dossier: seconde/commun
planches:
- num: 1
  pdf: seconde-ch6-planche-01.pdf
  correction: /assets/pdf/seconde-ch6-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch6-planche-02.pdf
  correction: /assets/pdf/seconde-ch6-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Tableau de valeurs, courbe et balayage (calculatrice et Python) · Encadrement d'un réel sur une droite graduée"
  duree: "1 semaine"
  pdf: seconde-ch6-dm-01-sujet.pdf
- num: 2
  contenu: "Rationalité d'un nombre à l'écriture décimale illimitée · Abscisses fractionnaires sur une droite graduée · Écritures fractionnaire, décimale et en pourcentage"
  duree: "1 semaine"
  pdf: seconde-ch6-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "Plus petit ensemble d'appartenance · Placer des réels sur une droite graduée · Calculs avec des décimaux et écriture a/10ⁿ"
  duree: "55 min"
  pdf: seconde-ch6-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch6-dsblanc-01-corrige.pdf
- num: 2
  contenu: "Démonstration : √2 n'est pas rationnel · Nombres décimaux · Encadrement de π et nature d'un résultat"
  duree: "55 min"
  pdf: seconde-ch6-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch6-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch6-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch6-activites-prof.pdf
ds_published: false
ds:
- num: 1
  pdf: seconde-ch6-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch6-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch6-ds-03-sujet.pdf
python:
- titre: "Encadrer √2 par balayage"
  fichier: /assets/python/seconde/ch6-balayage-racine-2.ipynb
  module: /assets/python/seconde/verif_2nde_ch6.py
  duree: "35 min"
  contenu: "Balayage avec un pas donné · Nombre d'étapes · Balayage chiffre par chiffre · Encadrer une autre racine carrée"
# Vidéos : celles des QR codes du cours (seconde-ch6-cours-eleve.pdf) ; les sept QR codes vidéo renvoient à cinq vidéos.
videos:
- titre: "Ensembles de nombres et démonstration « 1/3 n'est pas décimal »"
  url: "https://youtu.be/kL-eMNZiARM"
- titre: "Rationnels, décimaux et plus petit ensemble d'appartenance"
  url: "https://youtu.be/pKxTaiqnyHg"
- titre: "Démonstration : √2 est irrationnel"
  url: "https://youtu.be/oRcTlNh1Sjc"
- titre: "Encadrements"
  url: "https://youtu.be/sJIXJT3fdcU"
- titre: "Arrondis"
  url: "https://youtu.be/53VOST9yJfg"
# Erreurs fréquentes revues (pilote web du chapitre 6) : retirées, l'écriture des intervalles et la valeur absolue, traitées
# au chapitre 8 (programme : intervalles en partie 1, valeur absolue et distance en partie 2).
erreurs:
- "Classer un nombre sans le simplifier : $\\sqrt{49} = 7 \\in \\mathbb{N}$ et $\\dfrac{12}{4} = 3 \\in \\mathbb{N}$, pas dans $\\mathbb{R}$ seulement"
- "Croire qu'une infinité de décimales rend un nombre irrationnel : $\\dfrac{1}{3} = 0{,}333\\ldots$ est rationnel (mais pas décimal)"
- "Confondre une valeur approchée et la valeur exacte : $\\sqrt{2} \\neq 1{,}414$ et $\\pi \\neq \\dfrac{22}{7}$"
- "Se tromper dans les inclusions : $\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{D} \\subset \\mathbb{Q} \\subset \\mathbb{R}$ (et non $\\mathbb{Q} \\subset \\mathbb{D}$)"
- "Confondre $\\in$ et $\\subset$ : $5 \\in \\mathbb{Z}$ (un nombre dans un ensemble), $\\mathbb{N} \\subset \\mathbb{Z}$ (un ensemble dans un autre)"
- Oublier que 0 est un entier naturel
- "Prendre l'arrondi pour borne inférieure d'un encadrement : à $10^{-3}$ près, $1{,}414 \\leq \\sqrt{2} < 1{,}415$ (troncature, puis $+ 0{,}001$)"
- "Arrondir en plusieurs étapes : l'arrondi de $2{,}449$ à $10^{-1}$ est $2{,}4$ (on regarde seulement la deuxième décimale), pas $2{,}5$"
- "Donner trop de chiffres significatifs : un résultat n'est pas plus précis que la donnée la moins précise"
- "Croire qu'un affichage de calculatrice prouve qu'un nombre n'est pas décimal ou est irrationnel : il faut une démonstration (ou un résultat admis du cours)"
liens:
- nom: Lumni — Les ensembles de nombres
  desc: "ℕ, ℤ, 𝔻, ℚ, ℝ — comprendre l'emboîtement des ensembles de nombres"
  url: "https://www.lumni.fr/video/les-ensembles-de-nombres"
  ico: 🎬
  cat: cours
# Lien retiré (vérification du pilote web du chapitre 6) : Khan Academy « Rationnels et irrationnels », vidéo du parcours
# « 8th grade » (niveau collège, 4e), en deçà du programme de Seconde.
# Lien retiré (pilote web du chapitre 6) : Sésamath « outils » (page générale des outils de l'association, sans exercice
# ciblé sur les ensembles de nombres). Les exercices en ligne du chapitre sont le carnet numérique et les quiz de cette page.
- nom: Basthon — Console Python
  desc: "Console Python en ligne, sans installation : tester la fonction de balayage du cours et encadrer d'autres racines carrées"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
# Liste « liens » de l'ancienne Seconde 219 (non affichée), conservée pour ne rien perdre.
liens_seconde219:
- nom: Mathrix — Ensembles de nombres
  desc: "Cours vidéo sur N, Z, Q, R et leurs propriétés"
  url: "https://www.mathrix.fr/ensembles-de-nombres-seconde/"
  ico: 🎬
  cat: cours
---
{% include cours-cards.html %}
