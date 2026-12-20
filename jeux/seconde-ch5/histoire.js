/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — L'atelier de Nia à Tessel · épisode du chapitre 5 : « La Rose des vents ».
   Le port de Tessel, ses bateaux-moulins (des moulins à farine montés sur des bateaux à roue à aubes)
   et la grande Rose des vents en mosaïque du quai, où dort l'éclat n° 5 du Grand Cadran.
   Personnages : Leilani (pontonnière, elle guide les bateaux), Mei (horlogère, la carte), Nia (l'atelier),
   Mateo (il livre la farine), Brouillon (automate de papier : ses répliques fausses sont marquées « à vérifier »).
   Scènes sans voix, sous-titrées, passables (Échap).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier;
  /* décors du port (théâtre de papier), ajoutés à ceux du module histoire */
  function vagues(c, o, y0) { var s = '<g opacity="' + o + '">'; for (var k = 0; k < 4; k++) { var y = y0 + k * 34; s += '<path d="M0 ' + y + ' q50 -14 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0" fill="none" stroke="' + c + '" stroke-width="4"/>'; } return s + '</g>'; }
  function moulin(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-90 0 h180 l-24 40 h-132 z" fill="#e9dcc2"/><rect x="-50" y="-80" width="90" height="80" fill="#3b6e9a"/><path d="M-60 -80 l50 -40 l60 40 z" fill="#7a3f2c"/>' +
      '<g transform="translate(70 10)"><circle r="34" fill="none" stroke="#7a4f30" stroke-width="7"/><path d="M0 -34V34M-34 0H34M-24 -24L24 24M24 -24L-24 24" stroke="#7a4f30" stroke-width="5"/></g>' +
      '<path d="M-10 -120 v-60" stroke="#5a3a24" stroke-width="6"/><path d="M-6 -176 q50 30 0 60 z" fill="#fff7e3"/></g>';
  }
  function rose(cx, cy, r, op) {
    var s = '<g transform="translate(' + cx + ' ' + cy + ')" opacity="' + (op || 1) + '"><circle r="' + r + '" fill="none" stroke="#e8c766" stroke-width="6"/><circle r="' + (r * 0.72) + '" fill="none" stroke="#e8c766" stroke-width="3" opacity=".6"/>';
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, L = i % 2 ? r * 0.62 : r * 0.98, w = r * 0.12, c = Math.cos(a), sn = Math.sin(a);
      s += '<path d="M0 0 L' + (-sn * w).toFixed(1) + ' ' + (c * w).toFixed(1) + ' L' + (c * L).toFixed(1) + ' ' + (sn * L).toFixed(1) + ' L' + (sn * w).toFixed(1) + ' ' + (-c * w).toFixed(1) + 'Z" fill="' + (i % 2 ? '#a7b2d4' : '#e8c766') + '"/>'; }
    return s + '<circle r="' + (r * 0.12) + '" fill="#1b2550"/></g>';
  }
  A.decorsSup = A.decorsSup || {};
  A.decorsSup.port = { ciel: ['#1d2a55', '#e9a86e'], loin: '<rect x="0" y="380" width="1200" height="295" fill="#1f4f70"/>' + vagues('#cfe6f5', .35, 420) + '<rect x="0" y="330" width="420" height="60" fill="#6d4429"/><rect x="40" y="250" width="120" height="80" fill="#3d2d4f"/><rect x="200" y="210" width="150" height="120" fill="#4a3a5e"/>' + moulin(760, 470, 0.9), proche: '<rect x="0" y="600" width="1200" height="75" fill="#5a3a24"/><path d="M0 600 h1200" stroke="#8a5a40" stroke-width="8"/>' };
  A.decorsSup.large = { ciel: ['#18284e', '#6e8fb4'], loin: '<rect x="0" y="360" width="1200" height="315" fill="#244e74"/>' + vagues('#e6f2fb', .45, 400) + moulin(350, 470, 0.7) + moulin(880, 500, 0.55) + '<path d="M600 120 q80 -30 160 0 t160 0" fill="none" stroke="#cfe6f5" stroke-width="6" opacity=".6"/><path d="M560 170 q80 -30 160 0 t160 0" fill="none" stroke="#cfe6f5" stroke-width="6" opacity=".45"/>', proche: '<g opacity=".7"><ellipse cx="160" cy="640" rx="260" ry="60" fill="#dfe7f6"/><ellipse cx="1000" cy="650" rx="300" ry="60" fill="#dfe7f6"/></g>' };
  A.decorsSup.rose = { ciel: ['#1b2550', '#3b4f8f'], loin: '<rect x="0" y="420" width="1200" height="255" fill="#5b4a3a"/><path d="M0 420 h1200" stroke="#8a6a50" stroke-width="8"/>' + rose(600, 300, 190, 0.95) + '<circle cx="600" cy="300" r="40" fill="#e8c766" opacity=".25"/>', proche: vagues('#cfe6f5', .3, 600) };

  var H = window.HistoireCh5 = {};
  H.eclat = { num: 5, titre: 'Les vecteurs (2) — La Rose des vents' };
  H.moulins = {
    ouverture: [
      { titre: 'Le port des bateaux-moulins', decor: 'port', plans: [
        { qui: 'Leilani', persos: ['Leilani', 'Mei', 'Brouillon'], humeur: 'joie', t: 'Bienvenue au port de Tessel ! Ici, les moulins à farine flottent : une roue à aubes de chaque côté, une voile, et en route.' },
        { qui: 'Mei', persos: ['Leilani', 'Mei', 'Brouillon'], humeur: 'reflexion', t: 'Depuis que le Grand Cadran s’est fendu, la Brume avale les bateaux qui naviguent « à peu près ». Sur ma carte, chaque trajet est un vecteur : une direction, un sens, une longueur.' },
        { qui: 'Brouillon', persos: ['Leilani', 'Mei', 'Brouillon'], humeur: 'joie', faux: true, t: 'Facile : pour aller de $A$ à $B$, je fais $A$ moins $B$ et je largue !' },
        { qui: 'Leilani', persos: ['Leilani', 'Mei', 'Brouillon'], humeur: 'calme', t: 'Doucement, Brouillon. On vérifie sur la carte d’abord. Viens, on sort du bassin.' }] },
      { titre: 'Le vent du large', decor: 'large', plans: [
        { qui: 'Leilani', persos: ['Leilani', 'Mateo', 'Brouillon'], humeur: 'surprise', t: 'Au large, le vent pousse les bateaux de côté. Il faut le compter dans la route.' },
        { qui: 'Mateo', persos: ['Leilani', 'Mateo', 'Brouillon'], humeur: 'joie', t: 'Et les livraisons se font à mi-chemin, sur des bouées de rendez-vous. Je prends la farine, je file !' },
        { qui: 'Brouillon', persos: ['Leilani', 'Mateo', 'Brouillon'], humeur: 'joie', faux: true, t: 'Le vent ? On vise le quai, le vent n’a qu’à suivre.' }] },
      { titre: 'La Rose des vents', decor: 'rose', plans: [
        { qui: 'Mei', persos: ['Mei', 'Nia', 'Brouillon'], humeur: 'reflexion', t: 'Voici la Rose des vents du quai. L’éclat n° 5 dort en son cœur. Ses vents ne sont ni perpendiculaires ni de même longueur.' },
        { qui: 'Nia', persos: ['Mei', 'Nia', 'Brouillon'], humeur: 'calme', t: 'Pour le libérer, il faudra des chenaux bien droits : des vecteurs colinéaires, des lanternes alignées, des canaux parallèles.' },
        { qui: 'Brouillon', persos: ['Mei', 'Nia', 'Brouillon'], humeur: 'joie', faux: true, t: 'Deux flèches qui se ressemblent sont colinéaires. Ça se voit à l’œil !' },
        { qui: 'Mei', persos: ['Mei', 'Nia', 'Brouillon'], humeur: 'calme', t: 'Dans la Brume, l’œil ne voit rien. Le déterminant, lui, ne se trompe pas.' }] }
    ],
    boss: [
      { titre: 'La sortie du bassin', decor: 'port', plans: [{ qui: 'Leilani', persos: ['Leilani', 'Brouillon'], humeur: 'reflexion', t: 'La Brume couvre la passe. Trois manœuvres, sans quadrillage : on calcule, puis on largue.' }] },
      { titre: 'La tempête', decor: 'large', plans: [{ qui: 'Mateo', persos: ['Mateo', 'Leilani'], humeur: 'surprise', t: 'Tempête sur le large ! La voile, le rendez-vous, l’amarre : tout doit être exact.' }] },
      { titre: 'Le cœur de la Rose', decor: 'rose', plans: [{ qui: 'Mei', persos: ['Mei', 'Nia'], humeur: 'reflexion', t: 'Quatre passes jusqu’au cœur de la Rose. Base oblique, colinéarité, alignement, parallélisme.' }] }
    ],
    fin: [
      { titre: 'Le bassin est ouvert', decor: 'port', plans: [{ qui: 'Leilani', persos: ['Leilani', 'Brouillon'], humeur: 'fierte', t: 'Sortis du bassin ! Extrémité moins origine : même Brouillon l’a noté sur son bras de papier.' }] },
      { titre: 'Après la tempête', decor: 'large', plans: [{ qui: 'Mateo', persos: ['Mateo', 'Leilani'], humeur: 'joie', t: 'La farine est arrivée sèche. La voile moins le vent, le milieu, l’amarre : rien n’a dévié.' }] },
      { titre: 'L’éclat n° 5', decor: 'rose', plans: [
        { qui: 'Nia', persos: ['Nia', 'Mei', 'Leilani'], humeur: 'joie', t: 'L’éclat de la Rose des vents ! Il rejoint le Grand Cadran.' },
        { qui: 'Mei', persos: ['Nia', 'Mei', 'Leilani'], humeur: 'fierte', t: 'L’éclat n° 5 a retrouvé sa place. Le Grand Cadran en compte dix-huit : les autres se réparent chapitre après chapitre.' }] }
    ]
  };
  H.traversee = {
    ouverture: [
      { titre: 'La traversée de Leilani', decor: 'large', plans: [
        { qui: 'Leilani', persos: ['Leilani', 'Mei', 'Brouillon'], humeur: 'joie', t: 'Ce soir, je traverse jusqu’à la Rose avec la farine de toute la ville. Ma barque ne s’arrête pas : à chaque bouée, la route suivante doit être prête.' },
        { qui: 'Mei', persos: ['Leilani', 'Mei', 'Brouillon'], humeur: 'calme', t: 'Je t’annonce la prochaine bouée par ses coordonnées. Tu règles la voile pendant que la barque file.' },
        { qui: 'Brouillon', persos: ['Leilani', 'Mei', 'Brouillon'], humeur: 'joie', faux: true, t: 'Et si on se trompe, la Brume nous rendra la barque. Probablement.' }] }
    ],
    passages: [
      { titre: 'Le phare de la passe', decor: 'port', plans: [{ qui: 'Mei', persos: ['Mei', 'Leilani'], humeur: 'fierte', t: 'Le phare de la passe est en vue : point de passage. Le vent va tourner.' }] },
      { titre: 'Les lanternes', decor: 'large', plans: [{ qui: 'Leilani', persos: ['Leilani', 'Mateo'], humeur: 'joie', t: 'Les lanternes de la Rose s’allument : quand elles sont alignées, on file tout droit.' }] },
      { titre: 'La Rose', decor: 'rose', plans: [{ qui: 'Nia', persos: ['Nia', 'Leilani'], humeur: 'joie', t: 'La farine est livrée à la Rose ! La route continue : jusqu’où iras-tu ?' }] }
    ]
  };
  /* la carte de l'atelier : six lieux (trois mondes par jeu) */
  H.lieux = [
    { id: 'm0', nom: 'Le bassin', jeu: 'mosaique', nomJeu: '« Les bateaux-moulins »', monde: 0, x: 170, y: 120 },
    { id: 'm1', nom: 'Le large', jeu: 'mosaique', nomJeu: '« Les bateaux-moulins »', monde: 1, x: 150, y: 430 },
    { id: 'm2', nom: 'La Rose des vents', jeu: 'mosaique', nomJeu: '« Les bateaux-moulins »', monde: 2, x: 500, y: 500 },
    { id: 't0', nom: 'La passe du phare', jeu: 'chariot', nomJeu: '« La traversée de Leilani »', monde: 0, x: 830, y: 120 },
    { id: 't1', nom: 'Les lanternes', jeu: 'chariot', nomJeu: '« La traversée de Leilani »', monde: 1, x: 860, y: 430 },
    { id: 't2', nom: 'Le quai de la Rose', jeu: 'chariot', nomJeu: '« La traversée de Leilani »', monde: 2, x: 500, y: 70 }
  ];
  H.ECLATS = ['Calcul algébrique', 'Puissances et racines carrées', 'Les vecteurs (1)', 'Multiples et diviseurs', 'Les vecteurs (2)', 'Nombres réels (1)', 'Notion de fonction', 'Nombres réels (2)', 'Vecteurs et repérage', 'Équations et inéquations', 'Information chiffrée', 'Fonctions de référence', 'Statistiques descriptives', 'Variations d’une fonction', 'Droites du plan', 'Probabilités', 'Droites sécantes', 'Échantillonnage'];
  /* état de la carte : lit la progression des deux jeux (clé sigma-jeux-v3) */
  H.etatCarte = function () {
    var S = {}; try { S = JSON.parse(localStorage.getItem('sigma-jeux-v3') || '{}') || {}; } catch (e) {}
    var mo = (S['ch5-moulins'] || {}).niv || {}, tr = (S['ch5-traversee'] || {}).libre || {};
    var ch1 = S.mosaique || {}, ch1c = S.chariot || {};
    var lieux = H.lieux.map(function (l) {
      var ouvert = l.id[0] === 'm' ? !!(mo['m' + (l.monde * 10 + 10 < 10 ? '0' : '') + (l.monde * 10 + 10)] || {}).e : (tr.pp || 0) > l.monde;
      var x = {}; for (var k in l) x[k] = l[k]; x.ouvert = ouvert;
      x.scenes = l.id[0] === 'm' ? [H.moulins.ouverture[l.monde], H.moulins.boss[l.monde], H.moulins.fin[l.monde]] : (l.monde === 0 ? [H.traversee.ouverture[0], H.traversee.passages[0]] : [H.traversee.passages[l.monde]]);
      return x;
    });
    var fait5 = lieux.filter(function (l) { return l.ouvert; }).length;
    var ch1fait = !!((ch1.niv || {}).m32 || {}).e || !!((ch1c.libre || {}).pp >= 3);
    var eclats = H.ECLATS.map(function (t, i) { return { num: i + 1, titre: t, fait: i === 4 ? fait5 === 6 : i === 0 ? ch1fait : false, partiel: i === 4 && fait5 > 0 && fait5 < 6 }; });
    return { lieux: lieux, eclats: eclats };
  };
})();
