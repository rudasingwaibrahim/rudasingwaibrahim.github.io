---
title: Chapitre 1 — Calcul algébrique
permalink: /classes/seconde/chapitre1/
hero_title: Chapitre 1
hero_subtitle: Calcul algébrique
cours:
- titre: Cours — Version élève
  pdf: seconde-ch1-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: seconde-ch1-cours-prof.pdf
- titre: Cours complet
  pdf: seconde-ch1-cours.pdf
  dossier: seconde/commun
planches:
- num: 1
  pdf: seconde-ch1-planche-01.pdf
  correction: /assets/pdf/seconde-ch1-planche-01-corrige.pdf
- num: 2
  pdf: seconde-ch1-planche-02.pdf
  correction: /assets/pdf/seconde-ch1-planche-02-corrige.pdf
dm:
- num: 1
  pdf: seconde-ch1-dm-01-sujet.pdf
- num: 2
  pdf: seconde-ch1-dm-02-sujet.pdf
ds_blancs:
- num: 1
  pdf: seconde-ch1-dsblanc-01-sujet.pdf
  correction: /assets/pdf/seconde-ch1-dsblanc-01-corrige.pdf
- num: 2
  pdf: seconde-ch1-dsblanc-02-sujet.pdf
  correction: /assets/pdf/seconde-ch1-dsblanc-02-corrige.pdf
activites:
- titre: Activités — Version élève
  pdf: seconde-ch1-activites.pdf
- titre: Activités — Version professeur
  pdf: seconde-ch1-activites-prof.pdf
ds_published: false
# Jeux du chapitre (/jeux/seconde-ch1/) : bloc en tête de l'étape « Jouer » et étape « Jeux » du parcours guidé (_data/parcours.yml).
jeux_activites:
- titre: "Mosaïque"
  url: /jeux/seconde-ch1/mosaique/
  notion: "Identités remarquables : développer, factoriser, calcul malin"
  accroche: "Pave les commandes avec un stock limité de carreaux : la recette la plus courte, c'est l'identité remarquable."
  symbole: "(a+b)²"
- titre: "La course de Mateo"
  url: /jeux/seconde-ch1/chariot/
  notion: "Expressions fractionnaires : valeurs interdites, une seule fraction"
  accroche: "Cours sur la courbe et pose un escabeau sur chaque valeur interdite avant d'y arriver."
  symbole: "x≠a"
jeux_sommaire: /jeux/seconde-ch1/
ds:
- num: 1
  pdf: seconde-ch1-ds-01-sujet.pdf
- num: 2
  pdf: seconde-ch1-ds-02-sujet.pdf
- num: 3
  pdf: seconde-ch1-ds-03-sujet.pdf
# Vidéos : celles des QR codes du cours (seconde-ch1-cours-eleve.pdf), dans l'ordre du cours ; resume : proposées par le parcours guidé.
videos:
- titre: "Développements (résumé)"
  url: "https://youtu.be/gSa851JJn6c"
  resume: true
- titre: "Factorisations (résumé)"
  url: "https://youtu.be/kQGWtMOHbrA"
  resume: true
- titre: "Somme ou produit ?"
  url: "https://youtu.be/FTi9WOQsq3w"
- titre: "Distributivité (1)"
  url: "https://youtu.be/S_ckQpWzmG8"
- titre: "Distributivité (2)"
  url: "https://youtu.be/URNld8xsXgM"
- titre: "Double distributivité (1)"
  url: "https://youtu.be/1EPOmbvoAlU"
- titre: "Double distributivité (2)"
  url: "https://youtu.be/YS-3JI_z2f0"
- titre: "Double distributivité (3)"
  url: "https://youtu.be/o6qVMmA3oTQ"
- titre: "Facteur commun"
  url: "https://youtu.be/r3AzqvgLcI8"
- titre: "Facteur commun (expression)"
  url: "https://youtu.be/UGTFELhE9Dw"
- titre: "Identités remarquables"
  url: "https://youtu.be/A8U1QVW7RaU"
- titre: "Développer avec une identité remarquable"
  url: "https://youtu.be/U98Tk89SJ5M"
- titre: "Développer et réduire"
  url: "https://youtu.be/7va96s4OfiM"
- titre: "Factoriser avec une identité remarquable"
  url: "https://youtu.be/T9T4IeYGEe4"
- titre: "Factoriser (1) : différence de deux carrés"
  url: "https://youtu.be/nLRRUMRyfZg"
- titre: "Factoriser (2) : différence de deux carrés"
  url: "https://youtu.be/tO4p9TzMrls"
erreurs:
- "Oublier de distribuer le signe moins : $-(a - b) = -a + b$, et non $-a - b$"
- "Confondre développer et factoriser : ce sont deux transformations inverses l'une de l'autre"
- "Écrire $(a - b)^2 = a^2 - b^2$ : c'est faux, $(a - b)^2 = a^2 - 2ab + b^2$"
- "Ne pas reconnaître une identité remarquable : $a^2 - b^2 = (a - b)(a + b)$ permet de factoriser"
- "Simplifier une fraction en barrant un terme d'une somme : $\\dfrac{a + b}{a} \\neq b$, on ne simplifie que des facteurs"
- "Confondre le carré d'une somme et la somme des carrés : $(a + b)^2 \\neq a^2 + b^2$"
liens:
- nom: Mathrix — Calcul algébrique
  desc: Cours vidéo complet avec exercices corrigés
  url: "https://www.mathrix.fr/calcul-algebrique-seconde/"
  ico: 🎬
  cat: cours
- nom: Khan Academy — Algèbre
  desc: Exercices interactifs progressifs en français
  url: "https://fr.khanacademy.org/math/algebra"
  ico: 📚
  cat: cours
---
{% include cours-cards.html %}
