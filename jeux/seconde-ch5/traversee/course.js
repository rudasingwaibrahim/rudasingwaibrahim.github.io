/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « La traversée de Leilani » : moteur pur de la course (Node et navigateur, le même pour le jeu et les robots).
   La barque ne s'arrête pas : pendant qu'elle file vers la bouée k, Mei annonce la bouée k + 1 (ses coordonnées
   dans le même repère). On règle la route suivante AVANT d'arriver : coordonnées de AB, voile malgré le vent,
   nombre de tours k de la roue, rendez-vous au milieu, lanternes alignées (tout droit ?), bouée sur sa chaîne,
   voile colinéaire au chenal, deux voiles. Le problème change à chaque bouée, et la vitesse monte.
   Chaque tronçon est produit par le générateur commun avec le DÉPART IMPOSÉ (là où est la barque) : les nombres
   affichés sont ceux que vérifient sympy et les exclusions DS/DM. La zone [−12 ; 12] × [−8 ; 8] borne les nombres.
   ═══════════════════════════════════════════════════════════════════ */
(function (glob) {
  'use strict';
  var V = (typeof module !== 'undefined' && module.exports) ? require('../commun/vecteurs.js') : glob.SigmaVecteurs;
  var C = {};
  C.ZONE = { x0: -12, x1: 12, y0: -8, y1: 8 };
  C.CENTRE = { x0: -9, x1: 9, y0: -6, y1: 6 };
  /* paliers : [sorte, d min, d max, nom affiché] */
  C.PALIERS = [
    ['ab', 1, 2, 'Les premières bouées'], ['ab', 3, 4, 'Coordonnées négatives'], ['ku', 1, 3, 'La roue à aubes'], ['vent', 2, 4, 'Le vent tourne'],
    ['milieu', 2, 4, 'Rendez-vous au milieu'], ['aligne', 3, 4, 'Les lanternes alignées'], ['kvect', 3, 4, 'La roue réglée d’avance'], ['ku', 5, 6, 'Demi-tours de roue'],
    ['milieu', 6, 7, 'Milieux non entiers'], ['chaine', 2, 5, 'La bouée sur sa chaîne'], ['choixcolin', 3, 5, 'Le chenal'], ['somme', 2, 4, 'Deux voiles']
  ];
  /* l'histoire : trois sections de huit tronçons, un point de passage après chacune ; ensuite, la route continue */
  C.HISTOIRE = [[0, 0, 1, 1, 2, 2, 3, 3], [4, 4, 5, 5, 6, 6, 7, 8], [9, 9, 10, 10, 11, 11, 3, 5]];
  C.SECTIONS = ['La passe du phare', 'Les lanternes', 'Le quai de la Rose'];
  C.NB_HISTOIRE = 24;
  C.passages = function () { return C.HISTOIRE.length; };
  /* temps de réflexion garanti (s) avant d'arriver à la bouée, au rythme normal, au début de la course */
  C.BESOIN = { ab: 13, vent: 19, ku: 14, kvect: 14, milieu: 16, aligne: 19, chaine: 26, choixcolin: 18, somme: 21 }; /* = 1,6 × le temps d'un élève réfléchi (robots) */
  C.VMAX = 2.2; /* unités par seconde, au plus */
  C.accel = function (k) { return Math.max(0.75, 1 - 0.01 * k); }; /* la course accélère : le temps garanti baisse jusqu'à 75 % (au 25e tronçon) */
  /* route suivante déjà réglée : la barque file vent arrière (jusqu'à VMAX, au plus 4 fois plus vite) */
  C.bonusVitesse = function (D) { return Math.min(4, Math.max(1, D.duree / Math.max(0.1, D.L / C.VMAX))); };
  C.RYTHME = { normal: 1, doux: 1.4 };

  function zoneAutour(p) { var Z = C.ZONE; return { x0: Math.max(Z.x0, Math.ceil(p[0] - 7)), x1: Math.min(Z.x1, Math.floor(p[0] + 7)), y0: Math.max(Z.y0, Math.ceil(p[1] - 5)), y1: Math.min(Z.y1, Math.floor(p[1] + 5)) }; } /* bornes entières */
  C.zoneAutour = zoneAutour;
  /* sorte et difficulté du tronçon k (k = 0, 1, …) : l'histoire, puis un mélange dont la difficulté monte */
  C.plan = function (k, r) {
    var pal;
    if (k < C.NB_HISTOIRE) { pal = C.PALIERS[C.HISTOIRE[Math.floor(k / 8)][k % 8]]; return { kind: pal[0], d: pal[1] + (k % 2) * (pal[2] - pal[1]), palier: C.HISTOIRE[Math.floor(k / 8)][k % 8] }; }
    var i = Math.floor(r() * C.PALIERS.length); pal = C.PALIERS[i];
    return { kind: pal[0], d: Math.min(10, pal[2] + Math.floor((k - C.NB_HISTOIRE) / 8)), palier: i };
  };
  /* un tronçon : problème + chemin de la barque si la réponse est juste */
  C.troncon = function (k, graine, depart, choix) {
    var r = V.rng(V.fnv('traversee|' + graine + '|' + k));
    var pl = choix || C.plan(k, r);
    var P = null, essai = 0, demi = !(V.entier(depart[0]) && V.entier(depart[1]));
    /* après un milieu non entier, les sortes qui exigent un départ entier cèdent la place à une route avec le vent */
    if (demi && /^(chaine|aligne|milieu|somme|ku|kvect|choixcolin)$/.test(pl.kind)) pl = { kind: 'vent', d: Math.max(3, pl.d), palier: 3 };
    var dGen = pl.kind === 'milieu' && pl.d < 6 ? Math.min(pl.d, 3) : pl.d; /* milieu entier avant le palier « milieux non entiers » */
    while (!P && essai < 40) {
      P = V.generer(pl.kind, (graine + k * 7919 + essai * 104729) >>> 0, dGen, zoneAutour(depart), { A: depart });
      if (P && !P.A) P.A0 = depart.slice();
      if (P && !(pl.kind === 'milieu' && pl.d >= 6) && !(V.entier(C.arrivee(P)[0]) && V.entier(C.arrivee(P)[1]))) P = null; /* arrivées entières, sauf « milieux non entiers » */
      if (P && (!V.dans(C.arrivee(P), C.ZONE) || V.exclu([C.arrivee(P)]) || (essai < 12 && !V.dans(C.arrivee(P), C.CENTRE)))) P = null; /* loin des bords ; jamais d'arrivée sur un résultat de DM (elle serait le départ suivant) */
      essai++;
    }
    if (!P) { /* repli (rare, compté par les robots) : une simple route AB */
      C.replis = (C.replis || 0) + 1; pl = { kind: 'ab', d: 2, palier: 0 };
      for (var e2 = 0; !P && e2 < 200; e2++) { P = V.generer('ab', (graine + k * 31 + e2 * 7) >>> 0, 2, zoneAutour(depart), { A: depart }); if (P && (!V.dans(P.B, C.ZONE) || V.exclu([P.B]))) P = null; }
    }
    return { k: k, kind: pl.kind, d: pl.d, palier: pl.palier, P: P, depart: depart.slice(), arrivee: C.arrivee(P), segs: C.chemin(P) };
  };
  /* point d'arrivée et chemin (si la réponse est juste) */
  C.arrivee = function (P) {
    switch (P.kind) {
      case 'milieu': return P.attendu.v;
      case 'chaine': return [P.xC, P.attendu.v];
      case 'aligne': return P.C;
      case 'choixcolin': return V.add(P.A0 || [0, 0], P.attendu.options[P.attendu.bonne].vec);
      case 'kvect': return V.add(P.A, P.attendu.v);
      default: return P.B;
    }
  };
  C.chemin = function (P) {
    var a = P.A || P.A0;
    if (P.kind === 'vent') { var m = V.add(P.A, P.attendu.v); return [[P.A, m], [m, P.B]]; }
    if (P.kind === 'aligne' && P.attendu.bonne === 1) return [[P.A, P.B], [P.B, P.C]];
    return [[a, C.arrivee(P)]];
  };
  /* chemin d'une réponse fausse (le fantôme ambre) : où mènerait la route écrite */
  C.cheminFaux = function (P, rep) {
    var a = P.A || P.A0;
    switch (P.kind) {
      case 'ab': return [[a, V.add(a, rep)]];
      case 'vent': var m = V.add(a, rep); return [[a, m], [m, V.add(m, P.w)]];
      case 'ku': return [[a, V.add(a, V.mul(rep, P.u))]];
      case 'kvect': return [[a, V.add(a, rep)]];
      case 'somme': return [[a, V.add(a, V.mul(rep[0], P.u))], [V.add(a, V.mul(rep[0], P.u)), V.add(a, V.add(V.mul(rep[0], P.u), V.mul(rep[1], P.v)))]];
      case 'milieu': return [[a, rep]];
      case 'chaine': return [[a, [P.xC, rep]]];
      case 'aligne': return rep === 0 ? [[a, P.C]] : [[a, P.B], [P.B, P.C]];
      case 'choixcolin': return [[a, V.add(a, P.attendu.options[rep].vec)]];
    }
    return [[a, a]];
  };
  /* durée de navigation du tronçon k (s) : assez longue pour répondre au tronçon suivant */
  C.duree = function (T, suivant, rythme) {
    var L = 0; T.segs.forEach(function (s) { L += Math.sqrt(V.n2(V.sub(s[1], s[0]))); });
    var besoin = suivant ? C.BESOIN[suivant.kind] * C.accel(T.k) * (C.RYTHME[rythme] || 1) : 0;
    return { L: L, duree: Math.max(besoin, L / C.VMAX), besoin: besoin };
  };
  /* départ d'une course (points de passage : on repart du début de la section) */
  C.DEPARTS = [[-8, -5], [-8, 4], [6, -5], [0, 0]];
  C.departSection = function (i) { return C.DEPARTS[Math.min(i, C.DEPARTS.length - 1)].slice(); };
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
  else glob.TraverseeCourse = C;
})(typeof window !== 'undefined' ? window : globalThis);
