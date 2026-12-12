---
title: "Thème 7 — Informatique embarquée et objets connectés"
permalink: /classes/snt/chapitre7/
hero_title: Thème 7
hero_subtitle: "Informatique embarquée et objets connectés"
description: "SNT, thème 7 — Informatique embarquée et objets connectés : cours, activités en 4 séances (papier et salle), robot simulé piloté par une table de correspondance, Python capteur-actionneur, IHM d'une pièce connectée simulée, quiz et mini-évaluation d'entraînement."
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
  pdf: snt-ch7-activites.pdf
- titre: Activités — Version professeur
  sub: "Déroulé et corrigés, dont activités en ligne (code exécuté, relevés des outils)"
  pdf: snt-ch7-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: snt-ch7-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: snt-ch7-cours-prof.pdf
ds_blancs:
- num: 1
  label: "Mini-évaluation d'entraînement"
  contenu: "Système embarqué · Table de correspondance · Acquisition et commande · Temps réel, sûreté, sécurité"
  duree: "20 min · /10"
  pdf: snt-ch7-eval-entrainement-sujet.pdf
  correction: snt-ch7-eval-entrainement-corrige.pdf
ds_published: false
cahier: "thème Informatique embarquée, pp. 79-90 — repères historiques p. 80 ; systèmes embarqués p. 81 ; programmer un capteur et un actionneur p. 82 ; débat p. 83 ; IHM p. 84 ; l'essentiel p. 86 ; exercices pp. 87-89."
videos:
- titre: "Les objets connectés, des robots dans nos maisons ? (vidéo interactive)"
  url: "https://lienmini.fr/1046-701"
  qr: /assets/images/qr/snt/ch7-701.png
  source: "Ressource gratuite Delagrave — vidéos du MOOC SNT (Inria, Class'Code)"
- titre: "Découvrons l'histoire de l'informatique embarquée"
  url: "https://lienmini.fr/1046-703"
  qr: /assets/images/qr/snt/ch7-703.png
  source: "Ressource gratuite Delagrave (vidéo des repères historiques liée depuis le cahier)"
- titre: "Affichage tête haute pour voiture"
  url: "https://lienmini.fr/1046-705"
  qr: /assets/images/qr/snt/ch7-705.png
  source: "Ressource gratuite Delagrave (vidéo interactive liée depuis le cahier)"
erreurs:
- "Confondre capteur (il mesure) et actionneur (il agit)"
- "Oublier l'IHM : c'est par elle que l'utilisateur donne des ordres et reçoit des informations"
- "Croire qu'un objet connecté obéit à n'importe quel message : son programme doit ignorer les commandes invalides"
- "Écrire « > 26 » quand l'énoncé dit « à partir de 26 » : la valeur 26 elle-même compte-t-elle ?"
- "Utiliser une boucle for pour attendre un événement : on ne sait pas combien de mesures il faudra, c'est une boucle while"
- "Confondre sûreté (pas d'erreur dangereuse) et sécurité (résister aux attaques)"
- "Oublier de convertir les unités : 1 s = 1 000 ms ; km/h ÷ 3,6 donne des m/s"
---
{% include cours-cards.html %}
