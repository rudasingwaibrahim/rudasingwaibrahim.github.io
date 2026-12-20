/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « Les bateaux-moulins » : la campagne (3 mondes, 30 niveaux). Chaque niveau est un problème
   produit par le générateur commun (vecteurs.js) à partir d'une graine fixée : les nombres sont donc
   contrôlés par les mêmes vérifications (sympy) que les niveaux générés. Données pures (Node et navigateur).
   mode : 'apercu' (on manipule et on voit la route avant de larguer), 'brume' (on calcule : la grille
   et la route sont cachées), 'lecture' (la grille reste, la route est cachée).
   ═══════════════════════════════════════════════════════════════════ */
(function (glob) {
  'use strict';
  var N = {};
  N.MONDES = [
    { nom: 'Le bassin', resume: 'Coordonnées d’un vecteur, produit par un réel : sortir du port avec la roue à aubes.' },
    { nom: 'Le vent du large', resume: 'Somme et différence, milieu, distance : le vent pousse, on compense.' },
    { nom: 'La Rose des vents', resume: 'Colinéarité, déterminant, alignement, parallélisme, base quelconque : l’éclat n° 5.' }
  ];
  /* étape = [sorte, difficulté, graine, mode, options] */
  N.NIVEAUX = [
    { id: 'm01', titre: 'Larguer les amarres', etapes: [['ab', 1, 100, 'apercu']], dit: 'Glisse la pointe de la voile jusqu’au quai. Regarde ses coordonnées pendant que tu la tires.', retenir: '$\\vv{AB}\\binom{x_B-x_A}{y_B-y_A}$ : extrémité moins origine.' },
    { id: 'm02', titre: 'Le quai d’en face', etapes: [['ab', 3, 3, 'apercu']], dit: 'Cette fois le quai est à gauche et en bas : les coordonnées de la voile seront négatives.', brouillon: '$\\vv{AB}$, c’est $A$ moins $B$ : on commence toujours par le premier point !', retenir: 'Une coordonnée négative : vers la gauche (abscisse) ou vers le bas (ordonnée).' },
    { id: 'm03', titre: 'Dans la brume', etapes: [['ab', 4, 3, 'brume']], dit: 'La Brume a effacé le quadrillage. Il te reste les coordonnées : calcule celles de la voile.', retenir: '$x_B-x_A$ avec $x_A$ négatif : $3-(-2)=3+2$.' },
    { id: 'm04', titre: 'La roue à aubes', etapes: [['ku', 1, 9, 'apercu']], dit: 'La roue pousse le bateau de $\\vec u$ à chaque tour. Règle le nombre de tours $k$ : le bateau avance de $k\\vec u$.', retenir: '$k\\vec u\\binom{kx}{ky}$ : chaque coordonnée est multipliée par $k$.' },
    { id: 'm05', titre: 'Marche arrière', etapes: [['ku', 3, 14, 'apercu']], dit: 'Le quai est derrière : fais tourner la roue à l’envers.', brouillon: 'Un $k$ négatif, ça raccourcit la flèche, c’est tout.', retenir: '$k<0$ : $k\\vec u$ a le sens opposé à $\\vec u$, et la norme $|k|\\times\\|\\vec u\\|$.' },
    { id: 'm06', titre: 'Demi-tour de roue', etapes: [['ku', 5, 11, 'apercu']], dit: 'La roue peut faire des demi-tours : $k$ n’est pas forcément entier.', retenir: '$k\\vec u$ et $\\vec u$ ont la même direction : ils sont colinéaires.' },
    { id: 'm07', titre: 'Rues et avenues', etapes: [['somme', 2, 49, 'apercu', { ij: true }]], dit: 'Deux voiles : $\\vec i$ vers l’est, $\\vec j$ vers le nord. Combien de pas de chacune ?', retenir: '$\\vv{AB}=x\\vec i+y\\vec j$ : les nombres de pas sont les coordonnées de $\\vv{AB}$.' },
    { id: 'm08', titre: 'Deux voiles', etapes: [['somme', 2, 1, 'apercu']], dit: 'Les voiles $\\vec u$ et $\\vec v$ ne sont pas colinéaires : il y a une seule façon d’arriver.', retenir: '$x\\vec u+y\\vec v$ : on additionne les coordonnées de $x\\vec u$ et de $y\\vec v$.' },
    { id: 'm09', titre: 'Le récif', etapes: [['somme', 3, 1, 'apercu', { recif: true }]], dit: 'Un récif sur la route ! Les mêmes pas, dans l’autre ordre, mènent au même quai.', retenir: '$x\\vec u+y\\vec v=y\\vec v+x\\vec u$ : l’ordre ne change pas l’arrivée (règle du parallélogramme).' },
    { id: 'm10', titre: 'La sortie du bassin', boss: true, etapes: [['ab', 5, 1, 'brume'], ['ku', 4, 1, 'brume'], ['somme', 3, 2, 'lecture']], dit: 'Trois passes dans la Brume pour sortir du bassin. Calcule avant de larguer.', retenir: 'Coordonnées de $\\vv{AB}$, de $k\\vec u$, de $x\\vec u+y\\vec v$ : tout le bassin.' },
    { id: 'm11', titre: 'Premier coup de vent', etapes: [['vent', 2, 12, 'apercu']], dit: 'Le vent $\\vec w$ pousse le bateau après ta voile. Règle la voile pour arriver quand même au quai.', brouillon: 'Le vent ? On l’ignore, on vise le quai et voilà.', retenir: '$\\vec s+\\vec w=\\vv{AB}$, donc $\\vec s=\\vv{AB}-\\vec w$.' },
    { id: 'm12', titre: 'Vent de travers', etapes: [['vent', 5, 2, 'brume']], dit: 'Dans la Brume : calcule la voile, coordonnée par coordonnée.', retenir: '$\\vec u-\\vec v\\binom{x-x\'}{y-y\'}$.' },
    { id: 'm13', titre: 'Le convoi', etapes: [['convoi', 2, 1, 'apercu']], dit: 'Le second bateau doit suivre exactement le même vecteur que le premier. Place son arrivée $D$.', retenir: '$\\vv{CD}=\\vv{AB}$ : mêmes coordonnées. $ABDC$ est un parallélogramme.' },
    { id: 'm14', titre: 'Le convoi dans la brume', etapes: [['convoi', 4, 1, 'brume']], dit: 'Même vecteur, mais plus de quadrillage : calcule $D$.', retenir: 'Deux vecteurs sont égaux si et seulement s’ils ont les mêmes coordonnées.' },
    { id: 'm15', titre: 'Rendez-vous', etapes: [['milieu', 2, 1, 'apercu']], dit: 'Deux bateaux se retrouvent à mi-chemin. Place la bouée du rendez-vous.', brouillon: 'Le milieu ? $\\frac{x_B-x_A}{2}$, évidemment.', retenir: '$I$ milieu de $[AB]$ : $\\vv{AI}=\\vv{IB}$, $I\\left(\\frac{x_A+x_B}{2};\\frac{y_A+y_B}{2}\\right)$.' },
    { id: 'm16', titre: 'Rendez-vous dans la brume', etapes: [['milieu', 6, 1, 'brume']], dit: 'La bouée tombera peut-être entre deux graduations : un milieu peut avoir des coordonnées non entières.', retenir: 'Les moyennes des coordonnées : une somme, puis une division par 2.' },
    { id: 'm17', titre: 'L’amarre', etapes: [['norme', 2, 91, 'apercu']], dit: 'Lance l’amarre jusqu’à la bitte : quelle longueur, exactement ?', retenir: '$AB=\\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$ (Pythagore, repère orthonormé).' },
    { id: 'm18', titre: 'L’amarre au plus juste', etapes: [['norme', 5, 1, 'apercu']], dit: 'La longueur n’est pas toujours entière : garde la racine carrée.', retenir: '$\\|\\vec u\\|=\\sqrt{x^2+y^2}$ pour $\\vec u\\binom{x}{y}$ dans une base orthonormée.' },
    { id: 'm19', titre: 'La roue réglée d’avance', etapes: [['kvect', 4, 3, 'brume']], dit: 'Mei veut le trajet de la roue avant le départ : les coordonnées de $k\\vec u$.', retenir: '$k\\vec u\\binom{kx}{ky}$, signe compris.' },
    { id: 'm20', titre: 'La tempête', boss: true, etapes: [['vent', 6, 1, 'brume'], ['milieu', 7, 1, 'brume'], ['norme', 6, 1, 'brume']], dit: 'La tempête souffle sur le large : voile, rendez-vous, amarre. Dans la Brume, tout se calcule.', retenir: 'Différence, milieu, distance : les coordonnées font tout le travail.' },
    { id: 'm21', titre: 'Le chenal', etapes: [['choixcolin', 2, 1, 'apercu']], dit: 'Le chenal suit la direction de $\\vec u$. Une seule voile garde le bateau dans le chenal : laquelle ?', retenir: 'Colinéaires : il existe un réel $k$ tel que $\\vec v=k\\vec u$.' },
    { id: 'm22', titre: 'Le chenal dans la brume', etapes: [['choixcolin', 5, 1, 'brume']], dit: 'On ne voit plus les flèches : le déterminant décide.', brouillon: 'Le déterminant, c’est $xx\'-yy\'$.', retenir: '$\\det(\\vec u,\\vec v)=xy\'-x\'y$ ; colinéaires $\\iff \\det(\\vec u,\\vec v)=0$.' },
    { id: 'm23', titre: 'Le treuil du chenal', etapes: [['treuilcolin', 2, 1, 'apercu']], dit: 'Règle la seconde coordonnée de $\\vec v$ jusqu’à ce que la voile soit colinéaire à $\\vec u$ : regarde le déterminant.', retenir: 'Un déterminant nul, et seulement lui, rend les vecteurs colinéaires.' },
    { id: 'm24', titre: 'La bouée sur sa chaîne', etapes: [['chaine', 2, 1, 'apercu']], dit: 'Fais glisser la bouée $C$ sur sa chaîne jusqu’à l’aligner avec $A$ et $B$.', retenir: '$A$, $B$, $C$ alignés $\\iff \\det(\\vv{AB},\\vv{AC})=0$.' },
    { id: 'm25', titre: 'La chaîne dans la brume', etapes: [['chaine', 5, 11, 'brume']], dit: 'Plus de faisceau ni de quadrillage : écris $\\det(\\vv{AB},\\vv{AC})=0$ et résous.', retenir: 'L’équation $\\det(\\vv{AB},\\vv{AC})=0$ est du premier degré en $y$.' },
    { id: 'm26', titre: 'Les lanternes alignées', etapes: [['aligne', 4, 3, 'brume']], dit: 'Trois lanternes dans la nuit. Si elles sont alignées, on passe tout droit.', retenir: 'Alignés : $\\det(\\vv{AB},\\vv{AC})=0$ ; sinon, ce n’est pas une ligne droite.' },
    { id: 'm27', titre: 'Les canaux parallèles', etapes: [['parallele', 4, 2, 'brume']], dit: 'Deux canaux : parallèles ou sécants ? Leilani doit savoir où tendre le câble.', retenir: '$(AB)\\parallel(CD) \\iff \\det(\\vv{AB},\\vv{CD})=0$.' },
    { id: 'm28', titre: 'La Rose', etapes: [['base', 2, 1, 'apercu', { O: [-2, -2] }]], dit: 'Sur la Rose, les vents $\\vec u$ et $\\vec v$ ne sont ni perpendiculaires ni de même longueur. C’est quand même une base.', retenir: 'Deux vecteurs non colinéaires forment une base : tout vecteur s’écrit de façon unique $x\\vec u+y\\vec v$.' },
    { id: 'm29', titre: 'Mi-chemin sur la Rose', etapes: [['milbase', 3, 1, 'apercu', { u: [2, 1], v: [-1, 1], O: [0, -1] }]], dit: 'Les règles de calcul valent dans toute base, même oblique. Place le milieu $I$.', retenir: 'Dans le repère $(O;\\vec u,\\vec v)$ aussi, le milieu a pour coordonnées les moyennes.' },
    { id: 'm30', titre: 'La Rose des vents', boss: true, etapes: [['base', 4, 1, 'lecture', { O: [0, 0] }], ['treuilcolin', 5, 1, 'brume'], ['aligne', 5, 4, 'brume'], ['parallele', 5, 3, 'brume']], dit: 'L’éclat n° 5 est au cœur de la Rose. Quatre passes, et le Grand Cadran retrouve un morceau.', retenir: 'Bases, colinéarité, alignement, parallélisme : la Rose des vents est réparée.' }
  ];
  N.NIVEAUX.forEach(function (n, i) { n.monde = Math.floor(i / 10); n.rang = i; });
  /* « Deux voiles » et la base oblique se lisent sur le quadrillage (jamais dans la Brume : ce serait résoudre un système) */
  N.mode = function (kind, voulu) { if ((kind === 'somme' || kind === 'base') && voulu === 'brume') return 'lecture'; if (kind === 'milbase') return 'apercu'; return voulu; };
  /* défis (jour, code) : six passes générées, difficulté 2 à 7, presque toutes dans la Brume */
  N.SORTES_DEFI = ['ab', 'ku', 'vent', 'milieu', 'somme', 'convoi', 'norme', 'chaine', 'treuilcolin', 'aligne', 'choixcolin', 'parallele', 'kvect'];
  N.etapesDefi = function (graine) {
    var V = (typeof module !== 'undefined' && module.exports) ? require('../commun/vecteurs.js') : glob.SigmaVecteurs;
    var r = V.rng(graine), l = [];
    r.melanger(N.SORTES_DEFI).slice(0, 6).forEach(function (k, i) {
      var mode = (k === 'norme' || (k === 'choixcolin' && i < 3)) ? 'apercu' : (k === 'somme' && i < 2) ? 'lecture' : 'brume';
      l.push({ P: V.generer(k, (graine + i * 7919) >>> 0, 2 + i), mode: N.mode(k, mode), o: {} });
    });
    return l;
  };
  /* séance ciblée : trois passes des sortes où l'erreur peut se produire */
  N.etapesCible = function (type, g) {
    var V = (typeof module !== 'undefined' && module.exports) ? require('../commun/vecteurs.js') : glob.SigmaVecteurs;
    var sortes = V.CIBLES[type] || ['ab'];
    return [0, 1, 2].map(function (i) { var k = sortes[i % sortes.length]; return { P: V.generer(k, (g + i * 31337) >>> 0, 3 + i), mode: N.mode(k, i === 0 && k !== 'aligne' && k !== 'parallele' && k !== 'kvect' ? 'apercu' : 'brume'), o: {} }; });
  };
  /* Haute mer : passe i (difficulté qui monte) */
  N.passeHauteMer = function (graine, i) {
    var V = (typeof module !== 'undefined' && module.exports) ? require('../commun/vecteurs.js') : glob.SigmaVecteurs;
    var r = V.rng(graine + i * 31), k = r.choix(N.SORTES_DEFI), d = Math.min(10, 2 + Math.floor(i / 2));
    return { P: V.generer(k, (graine + i * 104729) >>> 0, d), mode: N.mode(k, (k === 'norme' || (k === 'choixcolin' && d < 5)) ? 'apercu' : 'brume'), o: {} };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = N;
  else glob.MoulinsNiveaux = N;
})(typeof window !== 'undefined' ? window : globalThis);
