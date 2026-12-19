---
title: "Chapitre 2 — Éléments d'algorithmique et de programmation"
permalink: /classes/bts-mec1/chapitre2/
hero_title: Chapitre 2
hero_subtitle: "Éléments d'algorithmique et de programmation"
activites:
- titre: Activités — Version élève
  pdf: bts-mec1-ch2-activites.pdf
- titre: Activités — Version professeur
  pdf: bts-mec1-ch2-activites-prof.pdf
cours:
- titre: Cours — Version élève
  pdf: bts-mec1-ch2-cours-eleve.pdf
- titre: Cours — Version professeur
  pdf: bts-mec1-ch2-cours-prof.pdf
planches:
- num: 1
  themes: "Types · Conditions · Fonctions · Boucles"
  pdf: bts-mec1-ch2-planche-01.pdf
  correction: bts-mec1-ch2-planche-01-corrige.pdf
- num: 2
  themes: "Listes · Bibliothèques · Bases de données SQL"
  pdf: bts-mec1-ch2-planche-02.pdf
  correction: bts-mec1-ch2-planche-02-corrige.pdf
dm:
- num: 1
  contenu: "Boucles for et while · Fonctions · Programmes à lire, à compléter et à corriger"
  duree: "1 semaine"
  pdf: bts-mec1-ch2-dm-01-sujet.pdf
- num: 2
  contenu: "Fonction et diagramme circulaire · Listes construites par une boucle · Requêtes SQL sur la base « chantiers »"
  duree: "1 semaine"
  pdf: bts-mec1-ch2-dm-02-sujet.pdf
ds_blancs:
- num: 1
  contenu: "CCF situation n° 1 · Formule d'Euler (fonction, types) · Lire et écrire des programmes (for, if, while)"
  duree: "55 min · /10"
  pdf: bts-mec1-ch2-dsblanc-01-sujet.pdf
  correction: bts-mec1-ch2-dsblanc-01-corrige.pdf
- num: 2
  contenu: "CCF situation n° 1 · Requêtes SQL sur la base « chantiers » · Listes (fonction indice, listes construites par une boucle)"
  duree: "55 min · /10"
  pdf: bts-mec1-ch2-dsblanc-02-sujet.pdf
  correction: bts-mec1-ch2-dsblanc-02-corrige.pdf
ds_published: false
ds:
- num: 1
  pdf: bts-mec1-ch2-ds-01-sujet.pdf
- num: 2
  pdf: bts-mec1-ch2-ds-02-sujet.pdf
- num: 3
  pdf: bts-mec1-ch2-ds-03-sujet.pdf
python:
- titre: "Premiers programmes de chantier"
  fichier: /assets/python/bts-mec1/ch2-programmes-chantier.ipynb
  module: /assets/python/bts-mec1/verif_bts_mec1_ch2.py
  duree: "45 min"
  contenu: "États mémoire · if / elif / else · Boucle for · Boucle while · Fonctions documentées et contrôlées · Listes · Graphique matplotlib"
- titre: "Requêtes SQL sur la base « chantiers »"
  fichier: /assets/python/bts-mec1/ch2-requetes-sql-chantiers.ipynb
  module: /assets/python/bts-mec1/verif_bts_mec1_ch2_sql.py
  duree: "40 min"
  contenu: "SELECT … FROM · WHERE avec AND, OR, NOT · ORDER BY ASC / DESC · Jointure sur clé étrangère · Montant d'une commande"
erreurs:
- "Oublier l'indentation : le bloc d'un if, d'un for, d'un while ou d'une fonction doit être décalé de quatre espaces"
- "Confondre = (affectation : la variable reçoit une valeur) et == (test d'égalité)"
- "Écrire un nombre à virgule avec une virgule : en Python, 7,90 s'écrit 7.90"
- "Additionner un texte et un nombre : \"8\" + 2 provoque une erreur, alors que int(\"8\") + 2 vaut 10"
- "Oublier que la division / donne toujours un flottant : 12 / 4 vaut 3.0 ; le quotient entier s'obtient avec //"
- "Croire que range(1, 5) va jusqu'à 5 : il s'arrête à 4"
- "Oublier de modifier, dans une boucle while, la variable de la condition : la boucle ne s'arrête jamais"
- "Confondre print (affiche) et return (renvoie la valeur d'une fonction)"
- "Oublier que les indices d'une liste commencent à 0 : le premier élément est L[0]"
- "En SQL, oublier la condition de jointure ON clé étrangère = clé primaire"
- "En SQL, croire que ORDER BY trie par ordre décroissant : sans précision, il trie par ordre croissant (ASC)"
# Liens externes : au niveau du chapitre, sans compte. Les exercices en ligne du chapitre sont le carnet numérique,
# les activités en ligne et les quiz de cette page.
liens:
- nom: Basthon — Console Python
  desc: "Console et éditeur Python en ligne, sans installation : tester un programme du cours, une fonction, une boucle"
  url: "https://basthon.fr"
  ico: 🐍
  cat: calcul
---
{% include cours-cards.html %}

<section class="mec-data" aria-labelledby="t-chantiers">
<h2 id="t-chantiers">Base de données « chantiers »</h2>
<p>La base du cours (§ 6.1), à ouvrir avec un utilitaire de base de données (par exemple DB Browser for SQLite), et les mêmes tables au format CSV pour s'entraîner à l'import depuis un tableur.</p>
<ul>
  <li><a href="/assets/data/bts-mec1-ch2/chantiers.db" download>chantiers.db</a> — base SQLite : tables <code>fournisseur</code>, <code>materiau</code>, <code>commande</code></li>
  <li><a href="/assets/data/bts-mec1-ch2/fournisseur.csv" download>fournisseur.csv</a> · <a href="/assets/data/bts-mec1-ch2/materiau.csv" download>materiau.csv</a> · <a href="/assets/data/bts-mec1-ch2/commande.csv" download>commande.csv</a> — les trois tables, une ligne d'en-têtes</li>
  <li><a href="/assets/data/bts-mec1-ch2/engin.csv" download>engin.csv</a> — liste des engins à importer (planche 2, exercice « Import CSV »)</li>
</ul>
</section>
