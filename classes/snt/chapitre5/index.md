---
title: "Thème 5 — La photographie numérique"
permalink: /classes/snt/chapitre5/
hero_title: Thème 5
hero_subtitle: "La photographie numérique"
description: "SNT, thème 5 — La photographie numérique : cours, activités en 4 séances (papier et salle), mélangeur RVB, Python sur une image (gris, négatif, contours), lecteur de métadonnées, quiz et mini-évaluation d'entraînement."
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
  pdf: snt-ch5-activites.pdf
- titre: Activités — Version professeur
  sub: "Déroulé et corrigés, dont activités en ligne et atelier (code exécuté, relevés des outils)"
  pdf: snt-ch5-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: snt-ch5-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: snt-ch5-cours-prof.pdf
ds_blancs:
- num: 1
  label: "Mini-évaluation d'entraînement"
  contenu: "Capteur et image · Codage des couleurs · Traitement d'image · Métadonnées"
  duree: "20 min · /10"
  pdf: snt-ch5-eval-entrainement-sujet.pdf
  correction: snt-ch5-eval-entrainement-corrige.pdf
ds_published: false
cahier: "thème Photographie, pp. 55-66 — repères historiques p. 56 ; capteur p. 57 ; pixels p. 58 ; métadonnées p. 59 ; exposition et algorithmes p. 60 ; débat p. 61 ; l'essentiel p. 62 ; exercices pp. 63-65."
videos:
- titre: "Photographie numérique, du réel aux pixels ?"
  url: "https://www.youtube.com/watch?v=UnNPNc-F9ks"
  qr: /assets/images/qr/snt/ch5-mooc.png
  source: "Vidéo du MOOC SNT (Inria, Class'Code)"
- titre: "Photographie numérique, du réel aux pixels ? (vidéo interactive)"
  url: "https://lienmini.fr/1046-501"
  qr: /assets/images/qr/snt/ch5-501.png
  source: "Ressource gratuite Delagrave — vidéos du MOOC SNT (Inria, Class'Code)"
- titre: "Découvrons l'histoire de la photographie"
  url: "https://lienmini.fr/1046-503"
  qr: /assets/images/qr/snt/ch5-503.png
  source: "Ressource gratuite Delagrave — vidéo Mister Flech"
- titre: "La capture photo"
  url: "https://lienmini.fr/1046-504"
  qr: /assets/images/qr/snt/ch5-504.png
  source: "Ressource gratuite Delagrave (vidéo interactive liée depuis le cahier)"
- titre: "Qu'est-ce qu'un pixel ?"
  url: "https://lienmini.fr/1046-505"
  qr: /assets/images/qr/snt/ch5-505.png
  source: "Ressource gratuite Delagrave (vidéo interactive liée depuis le cahier)"
- titre: "Données personnelles – métadonnées"
  url: "https://lienmini.fr/1046-506"
  qr: /assets/images/qr/snt/ch5-506.png
  source: "Ressource gratuite Delagrave (vidéo interactive liée depuis le cahier)"
- titre: "Apprendre la photo : l'exposition"
  url: "https://lienmini.fr/1046-507"
  qr: /assets/images/qr/snt/ch5-507.png
  source: "Ressource gratuite Delagrave (vidéo interactive liée depuis le cahier)"
erreurs:
- "Confondre photosite et pixel : un photosite du capteur mesure une seule couleur ; un pixel de l'image a trois composantes RVB"
- "Croire que la résolution de l'image est toujours celle du capteur : elle dépend des réglages"
- "Oublier que chaque composante va de 0 à 255 : 256 valeurs, codées sur 8 bits"
- "Oublier le facteur 3 dans la taille d'une image : 3 octets par pixel sans compression"
- "Calculer le négatif avec 256 − c au lieu de 255 − c"
- "Écrire une condition de contour sans valeur absolue : une différence négative compte aussi"
- "Croire qu'une compression JPEG est réversible : elle est avec perte"
- "Publier une photo sans penser à sa localisation enregistrée dans les métadonnées"
---
{% include cours-cards.html %}
