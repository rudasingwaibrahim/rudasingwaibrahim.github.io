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
erreurs:
- "Compter autant de photosites de chaque couleur : dans un carré de quatre, deux sont verts"
- "Croire que la résolution de l'image est toujours celle du capteur : elle dépend des réglages"
- "Oublier que chaque composante va de 0 à 255 : 256 valeurs, codées sur 8 bits"
- "Oublier le facteur 3 dans la taille d'une image : 3 octets par pixel sans compression"
- "Calculer le négatif avec 256 − c au lieu de 255 − c"
- "Comparer le gris d'un pixel au seuil au lieu de l'écart entre deux pixels voisins"
- "Croire qu'une compression JPEG est réversible : elle est avec perte"
- "Croire que toutes les métadonnées viennent de l'appareil : l'auteur et le copyright sont écrits par l'utilisateur"
---
{% include cours-cards.html %}
