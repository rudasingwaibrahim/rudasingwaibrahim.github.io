---
title: "Thème 2 — Internet"
permalink: /classes/snt/chapitre2/
hero_title: Thème 2
hero_subtitle: "Internet"
description: "SNT, thème 2 — Internet : cours, activités en 4 séances (papier et salle), routage de paquets simulé avec pannes et TCP, résolution DNS simulée, Python sur les paquets, quiz et mini-évaluation d'entraînement."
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
  pdf: snt-ch2-activites.pdf
- titre: Activités — Version professeur
  sub: "Déroulé et corrigés, dont activités en ligne (code exécuté, relevés des outils)"
  pdf: snt-ch2-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: snt-ch2-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: snt-ch2-cours-prof.pdf
ds_blancs:
- num: 1
  label: "Mini-évaluation d'entraînement"
  contenu: "IP et TCP · Routage · DNS · Réseaux physiques et pair-à-pair"
  duree: "20 min · /10"
  pdf: snt-ch2-eval-entrainement-sujet.pdf
  correction: snt-ch2-eval-entrainement-corrige.pdf
ds_published: false
cahier: "thème Internet, pp. 19-30 — repères historiques p. 20 ; réseaux physiques et trafic p. 21 ; TCP/IP et routage p. 22 ; débat p. 23 ; DNS p. 24 ; pair-à-pair p. 25 ; l'essentiel p. 26 ; exercices pp. 27-29."
videos:
- titre: "Internet, IP un protocole universel ?"
  url: "https://www.youtube.com/watch?v=aX3z3JoVEdE"
  qr: /assets/images/qr/snt/ch2-mooc.png
  source: "Vidéo du MOOC SNT (Inria, Class'Code)"
- titre: "Internet : IP, un protocole universel ? (vidéo interactive)"
  url: "https://lienmini.fr/1046-201"
  qr: /assets/images/qr/snt/ch2-201.png
  source: "Ressource gratuite Delagrave — vidéos du MOOC SNT (Inria, Class'Code)"
- titre: "Découvrons l'histoire d'Internet"
  url: "https://lienmini.fr/1046-203"
  qr: /assets/images/qr/snt/ch2-203.png
  source: "Ressource gratuite Delagrave (repères historiques, liée depuis le cahier)"
- titre: "Comment Internet permet l'échange de données ?"
  url: "https://lienmini.fr/1046-204"
  qr: /assets/images/qr/snt/ch2-204.png
  source: "Ressource gratuite Delagrave (notion-clé liée depuis le cahier)"
- titre: "Comprendre le DNS"
  url: "https://lienmini.fr/1046-206"
  qr: /assets/images/qr/snt/ch2-206.png
  source: "Ressource gratuite Delagrave (notion-clé liée depuis le cahier)"
- titre: "Le pair-à-pair"
  url: "https://lienmini.fr/1046-207"
  qr: /assets/images/qr/snt/ch2-207.png
  source: "Ressource gratuite Delagrave (notion-clé liée depuis le cahier)"
erreurs:
- "Confondre IP (adresses et acheminement des paquets) et TCP (fiabilité : accusés de réception, redemandes, remise en ordre)"
- "Croire que TCP garantit un délai : il garantit que tout arrive, pas quand"
- "Croire qu'un routeur connaît la carte de tout internet : il n'a qu'une carte locale"
- "Confondre adresse IP (numérique) et nom de domaine (adresse symbolique)"
- "Oublier qu'un octet vaut 8 bits dans un calcul de durée de téléchargement"
- "Croire que le pair-à-pair est illégal en soi : c'est le partage d'œuvres protégées sans autorisation qui l'est"
- "Confondre neutralité du Net (même traitement pour tous les flux) et gratuité d'internet"
---
{% include cours-cards.html %}
