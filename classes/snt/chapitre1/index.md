---
title: "Thème 1 — Les données structurées et leur traitement"
permalink: /classes/snt/chapitre1/
hero_title: Thème 1
hero_subtitle: "Les données structurées et leur traitement"
description: "SNT, thème 1 — Les données structurées et leur traitement : cours, activités en 4 séances (papier et salle), tables CSV à trier, filtrer, calculer et croiser, Python sur un fichier CSV, nuage simulé, quiz et mini-évaluation d'entraînement."
dossier_pdf: snt
sections: [cours, ds_blancs, ds, erreurs]
titre_activites: "Activités en séances"
activites_note: "4 séances · papier et salle informatique"
libelle_chapitres: "Tous les thèmes"
libelle_quiz: "Thème"
libelle_unite: "thème"
titre_ds_blancs: "Mini-évaluation d'entraînement"
titre_ds: "Mini-évaluation notée"
activites:
- titre: Activités — Version élève
  sub: "Séances 1, 2 et 4 sans ordinateur · séance 3 en salle"
  pdf: snt-ch1-activites.pdf
- titre: Activités — Version professeur
  sub: "Déroulé et corrigés, dont activités en ligne et atelier (code exécuté, relevés des outils)"
  pdf: snt-ch1-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: snt-ch1-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: snt-ch1-cours-prof.pdf
ds_blancs:
- num: 1
  label: "Mini-évaluation d'entraînement"
  contenu: "Vocabulaire · Traitements · Données personnelles, métadonnées, données ouvertes · Nuage et centres de données"
  duree: "20 min · /10"
  pdf: snt-ch1-eval-entrainement-sujet.pdf
  correction: snt-ch1-eval-entrainement-corrige.pdf
ds_published: false
cahier: "thème Données, pp. 7-18 — repères historiques p. 8 ; données personnelles et métadonnées p. 9 ; descripteurs p. 10 ; débat p. 11 ; données ouvertes p. 12 ; nuage p. 13 ; l'essentiel p. 14 ; exercices pp. 15-17."
videos:
- titre: "Données, comment les manipuler ?"
  url: "https://www.youtube.com/watch?v=IJJgcZ2DEs0"
  qr: /assets/images/qr/snt/ch1-mooc.png
  source: "Vidéo du MOOC SNT (Inria, Class'Code)"
- titre: "Données, comment les manipuler ? (vidéo interactive)"
  url: "https://lienmini.fr/1046-101"
  qr: /assets/images/qr/snt/ch1-101.png
  source: "Ressource gratuite Delagrave — vidéos du MOOC SNT (Inria, Class'Code)"
- titre: "Découvrons l'histoire des données"
  url: "https://lienmini.fr/1046-103"
  qr: /assets/images/qr/snt/ch1-103.png
  source: "Ressource gratuite Delagrave (repères historiques, liée depuis le cahier)"
- titre: "Les métadonnées"
  url: "https://lienmini.fr/1046-104"
  qr: /assets/images/qr/snt/ch1-104.png
  source: "Ressource gratuite Delagrave (notion-clé liée depuis le cahier)"
- titre: "L'opendata, c'est quoi ?"
  url: "https://lienmini.fr/1046-106"
  qr: /assets/images/qr/snt/ch1-106.png
  source: "Ressource gratuite Delagrave (notion-clé liée depuis le cahier)"
- titre: "Ce qu'il faut savoir sur le cloud"
  url: "https://lienmini.fr/1046-107"
  qr: /assets/images/qr/snt/ch1-107.png
  source: "Ressource gratuite Delagrave (notion-clé liée depuis le cahier)"
erreurs:
- "Confondre descripteur (le nom de la colonne) et valeur (ce qui est écrit dans la case)"
- "Croire qu'une donnée est personnelle seulement si elle contient un nom : un numéro, une plaque, une photo peuvent identifier une personne"
- "Trier des dates écrites JJ/MM/AAAA comme des textes : l'ordre obtenu n'est pas chronologique"
- "Oublier que la première ligne d'un fichier CSV contient les descripteurs"
- "Calculer une moyenne avant d'avoir filtré, ou sur une colonne de textes"
- "Croire qu'une synchronisation est une sauvegarde : une suppression est recopiée partout"
- "Croire que toute l'électricité d'un centre de données sert aux serveurs : une part sert au refroidissement"
---
{% include cours-cards.html %}
