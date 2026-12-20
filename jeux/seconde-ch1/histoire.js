/* Σ Sigma — L'atelier de Nia à Tessel : l'épisode du chapitre 1 (même univers pour Mosaïque et Le chariot).
   Scènes d'ouverture, de boss et de fin de chaque monde ; répliques intégrées aux niveaux ; lieux de la carte de l'atelier ;
   les dix-huit éclats du Grand Cadran (un par chapitre de Seconde, d'après la liste des chapitres du site).
   Brouillon, l'automate de papier, dit les erreurs classiques : ses répliques sont marquées « à vérifier ». */
(function (racine) {
  var H = {
    eclats: ['La Rosace (calcul algébrique)', 'La Tour des verriers (puissances et racines carrées)', 'Les télécabines (vecteurs, partie 1)', 'Le Carillon (multiples et diviseurs)',
      'La Rose des vents (vecteurs, partie 2)', 'Le Marché des intervalles (nombres réels, partie 1)', 'La Machine du Cadran (notion de fonction)', 'Le Quai des distances (nombres réels, partie 2)',
      'La Carte de Mei (vecteurs et repérage)', 'Les Écluses (équations et inéquations)', 'La Foire aux lanternes (information chiffrée)', 'Les Arches (fonctions de référence)',
      'Le Recensement des ponts (statistiques)', 'Les Montagnes de Mateo (variations)', 'Les Câbles de Leilani (droites du plan)', 'Le Jeu de la Brume (probabilités)',
      'Le Croisement des rails (droites sécantes)', 'La Nuit des lanternes (échantillonnage)'],
    lieux: [
      { id: 'atelier', nom: 'L’atelier', jeu: 'mosaique', monde: 0, x: 170, y: 120 },
      { id: 'ponts', nom: 'Les ponts troués', jeu: 'chariot', monde: 0, x: 400, y: 70 },
      { id: 'marche', nom: 'Le marché flottant', jeu: 'mosaique', monde: 1, x: 820, y: 110 },
      { id: 'forge', nom: 'Les galeries de la forge', jeu: 'chariot', monde: 1, x: 860, y: 430 },
      { id: 'rosace', nom: 'La Rosace', jeu: 'mosaique', monde: 2, x: 560, y: 500 },
      { id: 'canaux', nom: 'Les canaux jumeaux', jeu: 'chariot', monde: 2, x: 160, y: 430 }
    ],
    mosaique: {
      mondes: ['L’atelier', 'Le marché flottant', 'La Rosace'],
      ouverture: [
        { titre: 'Le Cadran fendu', decor: 'cadran', plans: [
          { qui: 'Mei', persos: ['Mei'], humeur: 'surprise', t: 'Cette nuit, le Grand Cadran de Tessel s’est fendu en dix-huit éclats. Sans lui, les ponts se dérèglent et la Brume monte.' },
          { qui: 'Nia', persos: ['Nia', 'Mei'], decor: 'atelier', t: 'Le premier éclat, c’est la Rosace : une mosaïque. Ça tombe bien, c’est mon métier.' },
          { qui: 'Brouillon', faux: true, persos: ['Nia', 'Brouillon'], decor: 'atelier', humeur: 'joie', t: 'Facile ! Un carré de côté $a+b$, c’est $a^2+b^2$. Deux carreaux, et on rentre !' },
          { qui: 'Nia', persos: ['Nia', 'Brouillon'], decor: 'atelier', humeur: 'reflexion', t: 'Pas si vite. À Tessel, une mosaïque doit tenir pour toutes les valeurs des lettres. On vérifie, carreau par carreau.' }] },
        { titre: 'Le marché flottant', decor: 'marche', plans: [
          { qui: 'Mateo', persos: ['Mateo', 'Nia'], humeur: 'joie', t: 'Au marché, les clients ne parlent plus de $a$ et de $b$ : ils mesurent en $x$ et en nombres.' },
          { qui: 'Nia', persos: ['Mateo', 'Nia'], t: 'Les carreaux $x^2$ sont roses, les bandes $x$ gris-bleu, les nombres verts. Même règle : tout doit tenir quand $x$ change.' }] },
        { titre: 'La Rosace', decor: 'cadran', plans: [
          { qui: 'Mei', persos: ['Mei', 'Nia'], t: 'La Rosace du Cadran : chaque pièce est un calcul. Certaines se font de tête…' },
          { qui: 'Nia', persos: ['Mei', 'Nia'], humeur: 'fierte', t: '… si l’on voit l’identité cachée dedans : $101^2$, c’est $(100+1)^2$.' }] }
      ],
      boss: [
        { titre: 'La fresque de la Porte Est', decor: 'porte', plans: [
          { qui: 'Leilani', persos: ['Leilani', 'Nia'], humeur: 'surprise', t: 'La Brume ronge la fresque de la Porte Est ! Trois commandes, avant qu’elle n’atteigne le pont.' },
          { qui: 'Nia', persos: ['Leilani', 'Nia'], t: 'Trois commandes, un chrono. On y va ensemble.' }] },
        { titre: 'La cohue du marché', decor: 'marche', plans: [
          { qui: 'Mateo', persos: ['Mateo', 'Nia'], humeur: 'surprise', t: 'Quatre clients à la fois, et la Brume monte sur le canal !' },
          { qui: 'Nia', persos: ['Mateo', 'Nia'], t: 'Enchaîne les recettes du maître : les combos font gagner du temps.' }] },
        { titre: 'La Rosace du Cadran', decor: 'cadran', plans: [
          { qui: 'Leilani', persos: ['Leilani', 'Mei'], humeur: 'surprise', t: 'La Brume est au pied du Cadran.' },
          { qui: 'Mei', persos: ['Leilani', 'Mei', 'Nia'], t: 'Il manque quatre pièces à la Rosace. Toutes les identités, contre la montre.' }] }
      ],
      fin: [
        { titre: 'La porte tient', decor: 'porte', plans: [
          { qui: 'Leilani', persos: ['Leilani', 'Brouillon'], humeur: 'joie', t: 'La fresque tient ! La Brume a reculé d’un pont.' },
          { qui: 'Brouillon', persos: ['Leilani', 'Brouillon'], humeur: 'reflexion', t: 'Bon… $(a+b)^2=a^2+2ab+b^2$. Les deux rectangles $ab$, je les avais oubliés.' },
          { qui: 'Mei', persos: ['Mei'], decor: 'cadran', t: 'Je le note sur la carte : l’atelier s’agrandit. Prochaine étape, le marché flottant.' }] },
        { titre: 'Le marché respire', decor: 'marche', plans: [
          { qui: 'Brouillon', persos: ['Brouillon', 'Nia'], humeur: 'surprise', t: '$(2x)^2$, ce n’est pas $2x^2$… c’est $2x\\times 2x=4x^2$ !' },
          { qui: 'Nia', persos: ['Brouillon', 'Nia'], humeur: 'joie', t: 'Et c’est la mosaïque qui te l’a montré. Il ne reste que la Rosace.' }] },
        { titre: 'Le premier éclat', decor: 'cadran', plans: [
          { qui: 'Mei', persos: ['Mei', 'Nia'], humeur: 'fierte', t: 'La Rosace est complète : le premier éclat brille de nouveau.' },
          { qui: 'Mateo', persos: ['Mateo', 'Nia'], t: 'Il faut encore le livrer de l’autre côté des ponts troués…' },
          { qui: 'Nia', persos: ['Mateo', 'Nia'], humeur: 'joie', t: '… et ça, c’est le travail de Mateo. Dix-sept éclats à venir !' }] }
      ],
      lignes: {
        m01: { qui: 'Nia', t: 'Bienvenue à l’atelier !' },
        m03: { qui: 'Brouillon', t: '$(a+b)^2$, c’est $a^2+b^2$, non ? Pose les carreaux, on verra bien.' },
        m05: { qui: 'Mei', t: 'Pour la Rosace, il me faut des recettes courtes : peu de carreaux.' },
        m06: { qui: 'Mateo', t: 'J’ai livré le sac de Yuki. Il veut un rectangle avec tout.' },
        m08: { qui: 'Brouillon', t: '$(a-b)^2$, c’est $a^2-b^2$, évidemment !' },
        m09: { qui: 'Leilani', t: 'Un rectangle $(a+b)$ sur $(a-b)$ : il en reste un carré de moins.' },
        m11: { qui: 'Mateo', t: 'Ici on mesure en $x$ : une bande $x$ fait toute la longueur du carreau $x^2$.' },
        m14: { qui: 'Brouillon', t: '$(x-3)^2=x^2+9$. J’ai bon ?' },
        m15: { qui: 'Leilani', t: 'La paire $x$ et $-x$ s’annule : il reste peu de chose.' },
        m17: { qui: 'Brouillon', t: '$(2x+1)^2=2x^2+4x+1$, j’en suis sûr.' },
        m20: { qui: 'Mateo', t: 'Trois $x^2$ et six bandes : je les emballe comment ?' },
        m24: { qui: 'Leilani', t: 'Un signe moins devant la commande : chaque carreau change de signe.' },
        m25: { qui: 'Mei', t: '$101^2$ de tête ? Montre-moi.' },
        m28: { qui: 'Brouillon', t: '$x^2-25$ n’a pas de double produit : impossible à factoriser !' },
        m30: { qui: 'Mateo', t: 'Le stock est maigre : partage bien les grandes tuiles.' }
      }
    },
    chariot: {
      mondes: ['Les ponts troués', 'Les galeries de la forge', 'Les canaux jumeaux'],
      ouverture: [
        { titre: 'Les ponts troués', decor: 'pont', plans: [
          { qui: 'Mateo', persos: ['Mateo'], humeur: 'joie', t: 'Je livre les carreaux de Nia en courant sur les ponts de Tessel. Mais cette nuit, la Brume les a tordus en courbes, et troués !' },
          { qui: 'Leilani', persos: ['Mateo', 'Leilani'], t: 'Un trou, c’est une valeur interdite : là où un dénominateur vaut $0$, l’expression n’existe pas et la courbe s’envole. Pose un escabeau sur cette graduation : Mateo sautera par-dessus.' },
          { qui: 'Brouillon', faux: true, persos: ['Leilani', 'Brouillon'], humeur: 'joie', t: 'Facile : je pose des escabeaux partout !' },
          { qui: 'Leilani', persos: ['Leilani', 'Brouillon'], humeur: 'reflexion', t: 'Un escabeau posé là où il n’y a pas de trou tombe dans la Brume : il est perdu. Et tu n’en portes que cinq sur le dos.' }] },
        { titre: 'Les galeries de la forge', decor: 'forge', plans: [
          { qui: 'Nia', persos: ['Nia', 'Mateo'], t: 'Sous la ville, les trous tombent entre deux graduations : $\\frac{7}{3}$, $-\\frac{5}{2}$… La forge résout l’équation, membre à membre.' },
          { qui: 'Brouillon', faux: true, persos: ['Nia', 'Brouillon'], humeur: 'joie', t: '$x-2=0$, donc $x=-2$ !' },
          { qui: 'Nia', persos: ['Nia', 'Brouillon'], humeur: 'reflexion', t: 'On ajoute $2$ aux deux membres : $x=2$. Et $2{,}33$ ne vaut pas $\\frac{7}{3}$ : la Brume efface ce qui n’est pas exact.' }] },
        { titre: 'Les canaux jumeaux', decor: 'canaux', plans: [
          { qui: 'Mei', persos: ['Mei', 'Mateo'], t: 'Aux canaux, la route traverse des tours à trois portes. Une seule écrit la somme avec une seule fraction : les autres donnent sur le vide.' },
          { qui: 'Nia', persos: ['Mei', 'Nia'], t: 'Même dénominateur : chaque numérateur est multiplié par le facteur qui manque à son dénominateur. Et d’abord, les valeurs interdites.' }] }
      ],
      boss: [
        { titre: 'Les montagnes du Pont-Haut', decor: 'pont', plans: [
          { qui: 'Mateo', persos: ['Mateo', 'Leilani'], humeur: 'surprise', t: 'Trois tronçons d’affilée, plus vite, et la Brume me court après !' },
          { qui: 'Leilani', persos: ['Mateo', 'Leilani'], t: 'Brouillon va te souffler des réponses. Vérifie chacune : seul le dénominateur décide où sont les trous.' }] },
        { titre: 'Le grand huit des galeries', decor: 'forge', plans: [
          { qui: 'Mateo', persos: ['Mateo', 'Nia'], humeur: 'surprise', t: 'Des carrés cachés partout, et des fractions qui se simplifient !' },
          { qui: 'Nia', persos: ['Mateo', 'Nia'], t: 'Un produit est nul si et seulement si l’un de ses facteurs est nul. Et même simplifiée, une expression garde ses valeurs interdites.' }] },
        { titre: 'Le convoi de l’éclat', decor: 'canaux', plans: [
          { qui: 'Leilani', persos: ['Leilani', 'Mateo'], t: 'Le dernier convoi porte l’éclat jusqu’au Cadran.' },
          { qui: 'Mateo', persos: ['Leilani', 'Mateo'], humeur: 'joie', t: 'Portes, forge, produit nul : tout y passe !' }] }
      ],
      fin: [
        { titre: 'Le Pont-Haut tient', decor: 'pont', plans: [
          { qui: 'Leilani', persos: ['Leilani', 'Brouillon'], humeur: 'joie', t: 'Le Pont-Haut est franchi. Plus un seul trou oublié.' },
          { qui: 'Brouillon', persos: ['Leilani', 'Brouillon'], humeur: 'reflexion', t: 'Le numérateur ne fait pas de trou… c’est noté.' },
          { qui: 'Mei', persos: ['Mei'], decor: 'cadran', t: 'Sur la carte : les galeries de la forge s’ouvrent.' }] },
        { titre: 'La forge s’éteint', decor: 'forge', plans: [
          { qui: 'Brouillon', persos: ['Brouillon', 'Nia'], humeur: 'surprise', t: '$x^2-9=0$ a DEUX solutions : $3$ et $-3$ ! Et $\\frac{x^2-1}{x-1}$ n’existe toujours pas en $1$.' },
          { qui: 'Leilani', persos: ['Leilani', 'Nia'], t: 'Il ne reste que les canaux jumeaux.' }] },
        { titre: 'L’éclat livré', decor: 'cadran', plans: [
          { qui: 'Mei', persos: ['Mei', 'Mateo'], humeur: 'fierte', t: 'L’éclat n° 1 est livré : la Rosace brille au cœur du Cadran.' },
          { qui: 'Nia', persos: ['Nia', 'Mateo'], t: 'Dix-sept éclats à venir. La route, elle, continue : cours aussi loin que tu veux.' },
          { qui: 'Brouillon', persos: ['Nia', 'Brouillon'], humeur: 'joie', t: 'Je viens aussi ! Promis, je vérifie mes calculs.' }] }
      ],
      /* répliques à la première rencontre de chaque palier de la course (les erreurs de Brouillon sont marquées « à vérifier ») */
      lignes: {
        p1: { qui: 'Mateo', t: 'Premier trou ! Je compte sur toi pour l’escabeau.' },
        p2: { qui: 'Brouillon', t: 'Le numérateur s’annule ? Alors trou ! Pose un escabeau là.' },
        p3: { qui: 'Leilani', t: 'Deux facteurs en bas : deux trous possibles.' },
        p4: { qui: 'Nia', t: 'Ce trou tombe entre deux graduations : tape la fraction exacte, comme $7/3$, ou ouvre la forge.' },
        p5: { qui: 'Brouillon', t: '$2x+3=0$, donc $x=\\frac{3}{2}$.' },
        p6: { qui: 'Brouillon', t: '$x^2-9=0$ donne $x=3$. Un seul escabeau suffit.' },
        p7: { qui: 'Mei', t: 'Ce dénominateur peut-il vraiment valoir $0$ ?' },
        p8: { qui: 'Leilani', t: 'Attention aux pièges : un numérateur nul ne fait pas de trou.' },
        p9: { qui: 'Brouillon', t: '$\\frac{x^2-1}{x-1}=x+1$ : ça se simplifie, donc pas de trou !' },
        p10: { qui: 'Mei', t: 'La tour aux trois portes : une seule écrit la somme avec une seule fraction.' },
        p11: { qui: 'Brouillon', t: 'Le moins devant la fraction ? Il ne touche que le premier terme.' },
        p12: { qui: 'Leilani', t: 'Un facteur $ax+b$ dans le dénominateur commun : la forge peut aider.' }
      }
    }
  };
  racine.HistoireCh1 = H;
})(typeof window !== 'undefined' ? window : globalThis);
