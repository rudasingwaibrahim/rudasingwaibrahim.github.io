---
title: "Thème 4 — Localisation, cartographie et mobilité"
permalink: /classes/snt/chapitre4/
hero_title: Thème 4
hero_subtitle: "Localisation, cartographie et mobilité"
description: "SNT, thème 4 — Localisation, cartographie et mobilité : cours, activités en 4 séances (papier et salle), Python (distance au satellite, trame NMEA), carte à couches, itinéraire sur un graphe, quiz et mini-évaluation d'entraînement."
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
  pdf: snt-ch4-activites.pdf
- titre: Activités — Version professeur
  sub: "Déroulé et corrigés, dont activités en ligne (code exécuté, relevés des outils)"
  pdf: snt-ch4-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: snt-ch4-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: snt-ch4-cours-prof.pdf
ds_blancs:
- num: 1
  label: "Mini-évaluation d'entraînement"
  contenu: "Géolocalisation · Trame NMEA · Itinéraire · Confidentialité"
  duree: "20 min · /10"
  pdf: snt-ch4-eval-entrainement-sujet.pdf
  correction: snt-ch4-eval-entrainement-corrige.pdf
ds_published: false
cahier: "thème Localisation, pp. 43-54 — repères historiques p. 44 ; géolocalisation p. 45 ; cartes numériques p. 46 ; débat p. 47 ; trame NMEA p. 48 ; itinéraire p. 49 ; l'essentiel p. 50 ; exercices pp. 51-53."
videos:
- titre: "Géolocalisation, comment s'y retrouver ?"
  url: "https://www.youtube.com/watch?v=iTfNhcC2vBA"
  qr: /assets/images/qr/snt/ch4-mooc.png
  source: "Vidéo du MOOC SNT (Inria, Class'Code)"
- titre: "Géolocalisation, comment s'y retrouver ? (vidéo interactive)"
  url: "https://lienmini.fr/1046-401"
  qr: /assets/images/qr/snt/ch4-401.png
  source: "Ressource gratuite Delagrave — vidéos du MOOC SNT (Inria, Class'Code)"
- titre: "Découvrons l'histoire de la localisation"
  url: "https://lienmini.fr/1046-403"
  qr: /assets/images/qr/snt/ch4-403.png
  source: "Ressource gratuite Delagrave — vidéo Mister Flech"
- titre: "Le fonctionnement de Galiléo"
  url: "https://lienmini.fr/1046-404"
  qr: /assets/images/qr/snt/ch4-404.png
  source: "Ressource gratuite Delagrave — vidéos du MOOC SNT (Inria, Class'Code)"
- titre: "Utiliser Géoportail"
  url: "https://lienmini.fr/1046-405"
  qr: /assets/images/qr/snt/ch4-405.png
  source: "Ressource gratuite Delagrave — vidéos du MOOC SNT (Inria, Class'Code) ; montre l'ancien site, remplacé par cartes.gouv.fr"
- titre: "Comment se repérer sur la Terre ?"
  url: "https://lienmini.fr/1046-407"
  qr: /assets/images/qr/snt/ch4-407.png
  source: "Ressource gratuite Delagrave — vidéos du MOOC SNT (Inria, Class'Code)"
- titre: "Waze, l'application anti bouchon"
  url: "https://lienmini.fr/1046-408"
  qr: /assets/images/qr/snt/ch4-408.png
  source: "Ressource gratuite Delagrave — vidéos du MOOC SNT (Inria, Class'Code)"
erreurs:
- "Croire que le satellite calcule la position du téléphone : c'est le récepteur qui calcule, à partir des messages reçus"
- "Oublier la conversion des unités dans d = c × t : 300 000 km/s, c'est 300 km par milliseconde"
- "Croire que deux distances suffisent : deux cercles se coupent en deux points, il en faut un troisième (et un quatrième satellite pour l'horloge)"
- "Lire 4850.100 comme 48,501 degrés : c'est 48 degrés et 50,100 minutes, soit 48,835 degrés"
- "Oublier le signe : la latitude est négative au sud, la longitude négative à l'ouest"
- "Croire que le plus court chemin est celui qui a le moins d'arêtes : on additionne les poids"
- "Ajouter dans OpenStreetMap des informations recopiées d'une autre carte : on n'ajoute que ce qu'on a observé"
- "Donner à toutes les applications l'accès « toujours » à la position"
---
{% include cours-cards.html %}
