/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « Le chariot » v5 : la course (logique pure, sans DOM, testable dans Node).
   La route est une droite graduée qui défile ; chaque tronçon a sa fonction A(x) ; il y a un trou
   à chaque valeur interdite (valeur qui annule un dénominateur), calculée EXACTEMENT. Mateo ramasse
   des escabeaux en courant (stock limité) et les pose sur les trous avant d'y arriver ; un escabeau posé
   là où l'expression existe est perdu. Les tronçons s'enchaînent en une seule course de difficulté
   croissante (paliers 1 à 12), avec des portails de fractions et des points de passage « boss ».
   Le moteur (C.moteur) est le même pour le jeu et pour les robots de test : mêmes positions, même
   vitesse, même ralenti, mêmes règles. Les trous ne sont jamais écrits dans le DOM avant d'être trouvés.
   ═══════════════════════════════════════════════════════════════════ */
(function (racine) {
  'use strict';
  var K = (typeof module !== 'undefined' && module.exports) ? require('./logique.js') : racine.Chariot;
  var F = K.F, fv = K.fv, feq = K.feq, poly = K.poly;
  var C = {};

  /* ---------- réglages (validés par les robots, outils/bots_course.js) ---------- */
  C.DOM = [-6, 6];            /* la droite graduée de chaque tronçon */
  C.LONG = 12;                /* longueur de la droite d'un tronçon (unités = graduations = mètres) */
  C.SIGMA = 0.3;              /* ralenti : facteur de vitesse pendant la pose, la forge, ou sur demande */
  C.LECTURE = 2.5;            /* secondes de ralenti automatique à chaque nouvelle fonction annoncée */
  C.REVELE = 0.6;             /* un trou non couvert se voit (fissures) à 0,6 unité : trop tard pour calculer */
  C.MARGE = 0.35;             /* on ne pose pas un escabeau sous ses pieds */
  C.TROU = 0.17;              /* demi-largeur d'un trou */
  C.STOCK_MAX = 5; C.STOCK_DEPART = 1;
  C.PLAN = [[1, 1, 2, 2, 3, 3], [4, 5, 6, 7, 8, 9], [10, 10, 11, 11, 12, 12]];
  C.BOSS = [[2, 3, 3], [6, 8, 9], [10, 11, 12]];
  C.NB_HISTOIRE = 27;         /* trois mondes de 6 tronçons + 3 tronçons de boss ; ensuite la route continue */
  /* temps (s) dont une personne réfléchie a besoin avant de poser le premier escabeau d'un tronçon, marge comprise */
  C.BESOIN = [0, 10, 12, 13, 21, 22, 22, 19, 19, 21, 14, 14, 18];

  C.PALIERS = [null,
    { nom: 'Un trou entier', resume: '$\\frac{c}{x-a}$' },
    { nom: 'Le numérateur ne compte pas', resume: '$\\frac{x-b}{x-a}$' },
    { nom: 'Deux trous', resume: 'deux facteurs, deux fractions' },
    { nom: 'Entre deux graduations', resume: '$ax+b=0$, comme $3x-7=0$' },
    { nom: 'Un entier, une fraction', resume: 'trous entiers et non entiers' },
    { nom: 'Le produit nul', resume: '$x^2-9=(x-3)(x+3)$' },
    { nom: 'Carrés au dénominateur', resume: '$(x-c)^2$ ou $x^2+c$' },
    { nom: 'Les pièges du numérateur', resume: 'le numérateur s’annule, pas le dénominateur' },
    { nom: 'Les simplifications', resume: '$\\frac{x^2-1}{x-1}$ : le trou reste' },
    { nom: 'Les portails', resume: '$\\frac{a}{x-p}+\\frac{b}{x-q}$ en une seule fraction' },
    { nom: 'Portails et signe moins', resume: '$-\\frac{x+c}{x-q}$ : le signe porte sur tout le numérateur' },
    { nom: 'Les grands portails', resume: 'facteur $ax+b$, numérateur en $x$' }
  ];

  /* ---------- petits outils ---------- */
  function fac(v) { return v === 0 ? 'x' : 'x' + (v > 0 ? '-' + v : '+' + (-v)); }          /* x − v */
  function lin(a, b) { return (a === 1 ? '' : a === -1 ? '-' : a) + 'x' + (b ? (b > 0 ? '+' : '') + b : ''); }
  function prendre(r, pris, lo, hi, ecart, exclure) {
    for (var k = 0; k < 60; k++) {
      var v = r.entier(lo, hi);
      if ((exclure || []).indexOf(v) >= 0) continue;
      if (!pris.some(function (w) { return Math.abs(w - v) < ecart; })) { pris.push(v); return v; }
    }
    return null;
  }
  function fracLin(r, pris) {            /* ax + b dont la racine n'est pas entière, loin des autres */
    for (var k = 0; k < 80; k++) {
      var a = r.choix([2, 3, 4, 5]), b = r.entier(-24, 24), v = -b / a;
      if (b % a === 0 || K_pgcd(a, b) !== 1 || Math.abs(v) > 5.2) continue;
      if (pris.some(function (w) { return Math.abs(w - v) < 0.75; })) continue;
      pris.push(v); return lin(a, b);
    }
    return null;
  }
  function K_pgcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function cst(r, l) { return String(r.choix(l || [1, 2, 3, 4, 5, 1, 2, 3])); }

  /* ---------- les paliers : un générateur par palier ---------- */
  var GEN = [null,
    /* 1 : c / (x − a) */
    function (r) { var p = [], a = prendre(r, p, -5, 5, 1); return { termes: [{ s: r() < 0.25 ? -1 : 1, num: cst(r), den: [fac(a)] }] }; },
    /* 2 : (x − b) / (x − a), le numérateur s'annule ailleurs */
    function (r) { var p = [], a = prendre(r, p, -5, 5, 1), b = prendre(r, p, -5, 5, 2, [-a]), k = r.choix([1, 1, 2, 3]); return { termes: [{ num: k === 1 ? fac(b) : lin(k, -k * b), den: [fac(a)] }] }; },
    /* 3 : deux trous entiers */
    function (r) {
      var p = [], a = prendre(r, p, -5, 5, 1.2), b = prendre(r, p, -5, 5, 1.2), q = r.choix(['prod', 'prod', 'piege', 'somme', 'somme']);
      if (a === null || b === null) return null;
      if (q === 'prod') return { termes: [{ num: cst(r), den: [fac(a), fac(b)] }] };
      if (q === 'piege') { var c = prendre(r, p, -5, 5, 1.5, [-a, -b]); if (c === null) return null; return { termes: [{ num: fac(c), den: [fac(a), fac(b)] }] }; }
      return { termes: [{ num: cst(r, [1, 2, 3, 4]), den: [fac(a)] }, { s: r() < 0.5 ? 1 : -1, num: cst(r, [1, 2, 3]), den: [fac(b)] }] };
    },
    /* 4 : un trou entre deux graduations (ax + b = 0) */
    function (r) { var p = [], f = fracLin(r, p); if (!f) return null; var q = r(); return { termes: [{ num: q < 0.6 ? cst(r) : fac(prendre(r, p, -5, 5, 1.2)), den: [f] }] }; },
    /* 5 : un trou entier et un trou fractionnaire */
    function (r) {
      var p = [], a = prendre(r, p, -5, 5, 1), f = fracLin(r, p); if (!f || a === null) return null;
      if (r() < 0.5) return { termes: [{ num: cst(r), den: [fac(a), f] }] };
      return { termes: [{ num: cst(r, [1, 2, 3]), den: [fac(a)] }, { s: r() < 0.5 ? 1 : -1, num: cst(r, [1, 2, 3]), den: [f] }] };
    },
    /* 6 : x² − c², produit nul */
    function (r) {
      var c = r.entier(1, 5), p = [c, -c], t = [{ num: cst(r), den: ['x^2-' + c * c] }];
      if (r() < 0.45) { var d = prendre(r, p, -5, 5, 1.2); if (d === null) return null; t.push({ s: r() < 0.5 ? 1 : -1, num: cst(r, [1, 2, 3]), den: [fac(d)] }); }
      return { termes: t };
    },
    /* 7 : carrés au dénominateur : (x − c)² (un seul trou) ou x² + c (aucun trou) */
    function (r) {
      var p = [], q = r.choix(['carre', 'carre', 'jamais', 'jamais2']);
      if (q === 'carre') { var v = prendre(r, p, -5, 5, 1, [0]); if (v === null) return null; return { termes: [{ num: cst(r), den: ['x^2' + (v > 0 ? '-' : '+') + 2 * Math.abs(v) + 'x+' + v * v] }].concat(r() < 0.4 ? [{ s: 1, num: cst(r, [1, 2]), den: [fac(prendre(r, p, -5, 5, 1.2))] }] : []) }; }
      var c = r.entier(1, 9), t = [{ num: cst(r), den: ['x^2+' + c] }];
      if (q === 'jamais2') { var d = prendre(r, p, -5, 5, 1); t.push({ s: r() < 0.5 ? 1 : -1, num: cst(r, [1, 2, 3]), den: [fac(d)] }); }
      return { termes: t };
    },
    /* 8 : le numérateur s'annule, pas le dénominateur */
    function (r) {
      var p = [], q = r.choix(['carre', 'frac', 'diff', 'frac']);
      if (q === 'carre') { var c = r.entier(1, 5), a = prendre(r, [c, -c], -5, 5, 1.2, [0]); if (a === null) return null; return { termes: [{ num: 'x^2-' + c * c, den: [fac(a)] }] }; }
      if (q === 'frac') { var a2 = prendre(r, p, -5, 5, 1), f = fracLin(r, p); if (!f) return null; return { termes: [{ num: f, den: [fac(a2)] }] }; }
      var c2 = r.entier(1, 5), b = prendre(r, [c2, -c2], -5, 5, 1.2, [0]); if (b === null) return null; return { termes: [{ num: fac(b), den: ['x^2-' + c2 * c2] }] };
    },
    /* 9 : simplifications : le trou reste */
    function (r) {
      var a = r.entier(1, 5) * (r() < 0.5 ? 1 : -1), q = r.choix(['diff/lin', 'lin/diff', 'carre/lin', 'diff/lin+', 'k/diff']), A2 = 'x^2-' + a * a;
      if (q === 'diff/lin') return { termes: [{ num: A2, den: [fac(a)] }] };
      if (q === 'diff/lin+') return { termes: [{ num: A2, den: [fac(-a)] }] };
      if (q === 'lin/diff') return { termes: [{ num: fac(a), den: [A2] }] };
      if (q === 'k/diff') { var k = r.choix([2, 3]); return { termes: [{ num: lin(k, -k * a), den: [A2] }] }; }
      return { termes: [{ num: 'x^2' + (a > 0 ? '-' : '+') + 2 * Math.abs(a) + 'x+' + a * a, den: [fac(a)] }] };
    },
    /* 10 : portail, deux fractions à trous entiers */
    function (r) { var p = [], a = prendre(r, p, -5, 5, 1.2), b = prendre(r, p, -5, 5, 1.2); if (a === null || b === null) return null; return { portail: true, termes: [{ num: cst(r, [1, 2, 3, 4, 5]), den: [fac(a)] }, { s: r() < 0.5 ? 1 : -1, num: cst(r, [1, 2, 3]), den: [fac(b)] }] }; },
    /* 11 : portail avec un signe moins devant une fraction dont le numérateur a deux termes */
    function (r) { var p = [], a = prendre(r, p, -5, 5, 1.2), b = prendre(r, p, -5, 5, 1.2), c = r.choix([1, 2, 3, 4, -1, -2, -3]); if (a === null || b === null) return null; return { portail: true, termes: [{ num: cst(r, [1, 2, 3, 4]), den: [fac(a)] }, { s: -1, num: lin(1, c), den: [fac(b)] }] }; },
    /* 12 : grands portails : facteur ax + b, ou numérateur en x */
    function (r) {
      var p = [];
      if (r() < 0.5) { var f = fracLin(r, p), d = prendre(r, p, -5, 5, 1); if (!f || d === null) return null; return { portail: true, termes: [{ num: cst(r, [1, 2, 3]), den: [f] }, { s: r() < 0.5 ? 1 : -1, num: cst(r, [1, 2, 3]), den: [fac(d)] }] }; }
      var a = prendre(r, p, -5, 5, 1.2), b = prendre(r, p, -5, 5, 1.2); if (a === null || b === null) return null;
      return { portail: true, termes: [{ num: 'x', den: [fac(a)] }, { s: r() < 0.5 ? 1 : -1, num: cst(r, [1, 2, 3]), den: [fac(b)] }] };
    }
  ];

  /* ---------- un tronçon : préparation et contrôle ---------- */
  C.preparer = function (T) {
    var E = K.lireExpr(T.termes), dom = C.DOM, toutes = K.interdites(E);
    var Q = { T: T, E: E, dom: dom, palier: T.palier, portail: !!T.portail, toutes: toutes };
    Q.trous = toutes.filter(function (v) { return fv(v) > dom[0] && fv(v) < dom[1]; });
    if (Q.portail) { Q.une = K.uneFraction(E); Q.jumelles = true; }
    Q.tex = K.exprTex(E);
    geometrie(Q);
    return Q;
  };
  /* ---------- v6 : la piste est le graphe exact ----------
     Fenêtre verticale [lo − m, hi + m] calculée loin des valeurs interdites (à plus de 0,45 unité) ; près d'une asymptote, la courbe
     sort de la fenêtre : la piste y est coupée (gouffre entre xa et xb), l'escabeau posé en x = r (debout sur la droite graduée) permet à Mateo de sauter de (xa, ya) à (xb, yb) ; la piste n'est jamais reliée à travers r.
     Valeur interdite « effaçable » (le numérateur s'annule aussi, comme (x²−1)/(x−1) en 1) : un point manquant, petite crevasse. */
  C.BANDE = 240; C.U_NOMINAL = 100;
  function f(Q, x) { return K.valeur(Q.E, x); }
  function geometrie(Q) {
    var dom = Q.dom, tr = Q.trous.map(fv), lo = Infinity, hi = -Infinity;
    for (var i = 0; i <= 600; i++) {
      var x = dom[0] + (dom[1] - dom[0]) * i / 600; if (tr.some(function (r) { return Math.abs(x - r) < 0.45; })) continue;
      var y = f(Q, x); if (!isFinite(y)) continue; lo = Math.min(lo, y); hi = Math.max(hi, y);
    }
    if (hi - lo < 6) { var c = (hi + lo) / 2; lo = c - 3; hi = c + 3; }
    var m = 0.12 * (hi - lo);
    Q.fen = { lo: lo, hi: hi, m: m, bas: lo - m, haut: hi + m };
    Q.ecarts = Q.trous.map(function (r) {
      var v = fv(r), a = f(Q, v - 1e-7), b = f(Q, v + 1e-7);
      if (Math.abs(a) < 1e5 && Math.abs(b) < 1e5) return { r: r, type: 'point', xa: v - C.TROU, xb: v + C.TROU, ya: a, yb: b };
      var xa = v - 0.002, xb = v + 0.002, dans = function (y) { return isFinite(y) && y >= Q.fen.bas && y <= Q.fen.haut; };
      while (xa > dom[0] && !dans(f(Q, xa))) xa -= 0.002;
      while (xb < dom[1] && !dans(f(Q, xb))) xb += 0.002;
      xa = Math.min(xa, v - C.TROU); xb = Math.max(xb, v + C.TROU);    /* un gouffre se voit toujours (au moins 0,34 unité) */
      return { r: r, type: 'asym', xa: xa, xb: xb, ya: f(Q, xa), yb: f(Q, xb) };
    });
  }
  C.f = f;
  /* altitude « nominale » et pente ressentie (même calcul dans le jeu et pour les robots) */
  C.penteFacteur = function (Q, x) {
    var h = 0.01, d = (f(Q, x + h) - f(Q, x - h)) / (2 * h); if (!isFinite(d)) return 1;
    var sn = d * (C.BANDE / (Q.fen.haut - Q.fen.bas)) / C.U_NOMINAL;
    return Math.max(0.85, Math.min(1.2, 1 - 0.12 * sn));
  };
  function racinesNum(Q) { var out = []; Q.E.forEach(function (t) { if (t.num.length === 2 || t.num.length === 3) { try { K.racines(t.num).forEach(function (v) { if (!out.some(function (w) { return feq(w, v); })) out.push(v); }); } catch (e) {} } }); return out; }
  C.racinesNum = racinesNum;
  C.controle = function (T) {
    var pb = [], Q = C.preparer(T), t = Q.trous.map(fv);
    if (Q.toutes.length !== Q.trous.length) pb.push('valeur interdite hors de la route');
    t.forEach(function (v, i) { if (v < C.DOM[0] + 0.7 || v > C.DOM[1] - 0.7) pb.push('trou au bord'); if (i && v - t[i - 1] < 0.6) pb.push('trous trop proches'); });
    if (K.pisteExclue(Q.E)) pb.push('exclue (DS/DM)');
    if (Q.fen.hi - Q.fen.lo > 24) pb.push('courbe trop haute');
    Q.ecarts.forEach(function (g, i) {
      if (g.xb - g.xa > 1.3) pb.push('gouffre trop large');
      if (g.xa < C.DOM[0] + 0.4 || g.xb > C.DOM[1] - 0.4) pb.push('gouffre au bord');
      if (i && g.xa - Q.ecarts[i - 1].xb < 0.45) pb.push('gouffres trop proches');
    });
    var p = T.palier;
    if (p === 2 && !K.occasion(Q, 'numerateur')) pb.push('piège du numérateur absent');
    if (p === 8 && !racinesNum(Q).some(function (v) { return fv(v) > -5.5 && fv(v) < 5.5 && !Q.trous.some(function (w) { return feq(w, v); }); })) pb.push('piège du numérateur absent');
    if (p === 9 && !K.occasion(Q, 'simplif')) pb.push('simplification absente');
    if ((p === 4 || p === 5) && !Q.trous.some(function (v) { return v.d !== 1; })) pb.push('aucun trou fractionnaire');
    if (p === 6 && !Q.E.some(function (u) { return u.den.some(function (f) { return f.length === 3; }); })) pb.push('identité absente');
    if (Q.portail) {
      if (Q.une.N.length > 3) pb.push('numérateur de degré > 2');
      if (Q.trous.some(function (v) { return K.pvalF(Q.une.N, v).n === 0; })) pb.push('la somme se simplifie');
      if (!T.options || T.options.length !== 3) pb.push('portails');
      else {
        var ok = T.options.filter(function (N) { return K.peq(C.lirePoly(N), Q.une.N); }).length;
        if (ok !== 1) pb.push('portails : ' + ok + ' bonne(s) réponse(s)');
        for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) if (K.peq(C.lirePoly(T.options[i]), C.lirePoly(T.options[j]))) pb.push('portails identiques');
      }
      if (p === 11 && !K.occasion(Q, 'moinsfrac')) pb.push('occasion du signe moins absente');
    }
    if (!Q.trous.length && p !== 7) pb.push('aucun trou');
    return pb;
  };

  /* portails : la bonne écriture en une seule fraction + deux erreurs typiques (même dénominateur) */
  function versP(N) { return N.map(function (c) { return K.fstr(c); }); }
  C.lirePoly = function (N) { return N.map(function (s) { var m = String(s).split('/'); return F(+m[0], m[1] ? +m[1] : 1); }); };
  function portails(Q, r) {
    var u = Q.une, E = Q.E, fac_ = u.facteurs, cands = [];
    function autres(t) { return fac_.filter(function (g) { return !t.den.some(function (f) { return K.peq(f, g); }); }).reduce(function (a, f) { return K.pmul(a, f); }, [F(1)]); }
    function propres(t) { return t.den.reduce(function (a, f) { return K.pmul(a, f); }, [F(1)]); }
    var mf = K.numerateurFautif(Q, 'moinsfrac'); if (mf) cands.push({ N: mf, t: 'moinsfrac' });
    var naif = []; E.forEach(function (t) { naif = K.padd(naif, t.num, t.s); }); cands.push({ N: naif, t: 'memeden' });
    var croise = []; E.forEach(function (t) { croise = K.padd(croise, K.pmul(t.num, propres(t)), t.s); }); cands.push({ N: croise, t: 'croise' });
    var un = u.N.slice(); un[0] = K.fa(un[0] || F(0), F(r() < 0.5 ? 1 : -1)); cands.push({ N: un, t: 'calcul' });
    var deux = u.N.slice(); if (deux.length > 1) { deux[1] = K.fs(F(0), deux[1]); cands.push({ N: deux, t: 'calcul' }); }
    var choisis = [];
    cands.forEach(function (c) {
      if (choisis.length >= 2) return;
      var N = c.N.slice(); while (N.length && N[N.length - 1].n === 0) N.pop();
      if (!N.length || N.length > 3 || K.peq(N, u.N) || choisis.some(function (d) { return K.peq(d.N, N); })) return;
      if (c.t === 'croise' && choisis.length && r() < 0.5) return;
      choisis.push({ N: N, t: c.t });
    });
    if (choisis.length < 2) return null;
    var opts = [{ N: u.N, t: null }].concat(choisis), ordre = [0, 1, 2];
    for (var i = 2; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = ordre[i]; ordre[i] = ordre[j]; ordre[j] = x; }
    return { options: ordre.map(function (k) { return versP(opts[k].N); }), types: ordre.map(function (k) { return opts[k].t; }) };
  }

  /* un tronçon généré (déterministe) pour un palier */
  C.genTroncon = function (graine, palier, o) {
    o = o || {};
    for (var essai = 0; essai < 300; essai++) {
      var r = K.rng((graine + essai * 104729) >>> 0), g = GEN[palier](r);
      if (!g) continue;
      var T = { palier: palier, termes: g.termes, portail: !!g.portail };
      if (o.eviter && o.eviter === JSON.stringify(g.termes)) continue;
      if (T.portail) { var Q0 = C.preparer(T); if (Q0.une.N.length > 3) continue; var po = portails(Q0, r); if (!po) continue; T.options = po.options; T.typesOptions = po.types; }
      if (C.controle(T).length) continue;
      T.essai = essai;
      return T;
    }
    return null;
  };

  /* ---------- tronçons ciblés (diagnostic) ---------- */
  var CIBLE_PALIERS = { numerateur: [2, 8], signe: [1, 4], oubli: [3, 6], simplif: [9], memeden: [10, 12], moinsfrac: [11] };
  C.ciblerTroncon = function (type, graine, i) {
    var ps = CIBLE_PALIERS[type]; if (!ps) return null;
    for (var essai = 0; essai < 60; essai++) {
      var T = C.genTroncon((graine + essai * 7919 + i * 31337) >>> 0, ps[(i + essai) % ps.length]);
      if (!T) continue;
      var Q = C.preparer(T);
      var ok = type === 'signe' ? K.occasion(Q, 'signe') : type === 'oubli' ? K.occasion(Q, 'oubli') : type === 'numerateur' ? racinesNum(Q).some(function (v) { return !Q.trous.some(function (w) { return feq(w, v); }); }) : K.occasion(Q, type);
      if (!ok) continue;
      T.cible = type; return T;
    }
    return null;
  };

  /* ---------- la course : plan, paliers, vitesse ---------- */
  C.slot = function (i, graine) {
    if (i < C.NB_HISTOIRE) {
      var m = Math.floor(i / 9), j = i % 9;
      return j < 6 ? { i: i, palier: C.PLAN[m][j], monde: m } : { i: i, palier: C.BOSS[m][j - 6], monde: m, boss: m, part: j - 6 };
    }
    var e = i - C.NB_HISTOIRE, m2 = Math.floor(e / 9) % 3, j2 = e % 9, r = K.rng(((graine || 1) ^ (i * 2654435761)) >>> 0);
    return j2 < 6 ? { i: i, palier: r.choix([5, 6, 7, 8, 9, 10, 11, 12, 4, 8, 9, 12]), monde: m2 } : { i: i, palier: r.choix([6, 8, 9, 10, 11, 12]), monde: m2, boss: 3 + Math.floor(e / 9), part: j2 - 6 };
  };
  /* facteur de pente au point s de la course (1 sur les stations et pendant les sauts) */
  C.pente = function (e, s) {
    if (s < e.L || s > e.E) return 1;
    for (var i = 0; i < e.gouffres.length; i++) if (s >= e.gouffres[i].a - 0.05 && s <= e.gouffres[i].b + 0.05) return 1;
    return C.penteFacteur(e.Q, C.DOM[0] + s - e.L);
  };
  C.vitesse = function (i, boss) { return Math.min(1.8, 0.95 + 0.03 * i) + (boss != null ? 0.08 : 0); };
  C.passages = function () { return Math.floor(C.NB_HISTOIRE / 9); };

  /* course({ graine, depart (point de passage), file? (tronçons imposés, séance ciblée) }) */
  C.course = function (o) {
    var graine = o.graine >>> 0, prochainSlot = (o.depart || 0) * 9, liste = [], file = (o.file || []).slice(), limite = o.file ? o.file.length : Infinity, nCibles = 0;
    var CO = { graine: graine, liste: liste, depart: o.depart || 0 };
    function construire() {
      if (liste.length >= limite) return null;
      var prec = liste[liste.length - 1] || null, spec, T;
      if (file.length) { spec = file.shift(); T = spec.T; }
      else {
        var sl = C.slot(prochainSlot++, graine);
        T = C.genTroncon((graine ^ Math.imul(sl.i + 1, 0x9E3779B1)) >>> 0, sl.palier, { eviter: prec ? JSON.stringify(prec.T.termes) : null });
        spec = { slot: sl };
      }
      var sl2 = spec.slot || { i: prec ? prec.slot.i : 0, palier: T.palier, monde: prec ? prec.slot.monde : 1, cible: T.cible };
      var e = { k: liste.length, T: T, Q: C.preparer(T), slot: sl2, cible: T.cible || null, boss: spec.slot && spec.slot.boss != null ? spec.slot.boss : null, part: spec.slot ? spec.slot.part : null };
      e.v = C.vitesse(sl2.i, e.boss);
      disposer(e, prec);
      liste.push(e);
      return e;
    }
    function disposer(e, prec) {
      var dom0 = C.DOM[0], Q = e.Q;
      e.S = prec ? prec.E : 0;
      e.A = prec ? (prec.dernier != null ? prec.dernier + 0.45 : prec.L + 3) : 0;
      var premier = Q.ecarts.length ? Q.ecarts[0].xa - dom0 : 6;
      var besoin = e.v * C.SIGMA * C.BESOIN[e.T.palier] * (e.cible ? 1.2 : 1);
      var st = Math.max(Q.portail ? 5.25 : 3, besoin - (e.S - e.A) - premier);
      e.st = Math.min(12, Math.round(st * 4) / 4);
      e.L = e.S + e.st; e.E = e.L + C.LONG;
      e.trousG = Q.trous.map(function (r) { return e.L + fv(r) - dom0; });
      e.gouffres = Q.ecarts.map(function (g) { return { r: g.r, type: g.type, a: e.L + g.xa - dom0, b: e.L + g.xb - dom0, ya: g.ya, yb: g.yb }; });
      e.dernier = e.gouffres.length ? e.gouffres[e.gouffres.length - 1].b : null;
      var n = Q.trous.length + ((e.T.palier >= 4 || e.k % 2 === 0) ? 1 : 0);
      e.ramasser = []; for (var j = 0; j < n; j++) e.ramasser.push(e.S + 0.8 + j * 0.55);
      e.porteG = Q.portail ? e.L - 1.9 : null;
    }
    CO.get = function (k) { while (liste.length <= k) { if (!construire()) return null; } return liste[k]; };
    CO.inserer = function (type, n) {   /* tronçons ciblés juste après ceux déjà construits */
      var out = [];
      for (var i = 0; i < (n || 2); i++) { var T = C.ciblerTroncon(type, (graine + 977 * (++nCibles)) >>> 0, i); if (T) out.push({ T: T }); }
      file = out.concat(file); if (isFinite(limite)) limite += out.length;
      return out.length;
    };
    CO.estDernier = function (k) { return k + 1 >= limite; };
    return CO;
  };

  /* ---------- lire une valeur tapée : entier, a/b, décimal (virgule ou point) ---------- */
  C.lireValeur = function (s) {
    s = String(s).replace(/\s+/g, '').replace(/[\u2212\u2013]/g, '-').replace(/,/g, '.');
    var m = /^(-?)(\d+)(?:\.(\d+))?(?:\/(-?)(\d+))?$/.exec(s);
    if (!m) return null;
    var sg = m[1] ? -1 : 1, n = +m[2], d = 1;
    if (m[3]) { d = Math.pow(10, m[3].length); n = n * d + +m[3]; if (m[3].length > 6) return null; }
    if (m[5] !== undefined) { if (+m[5] === 0) return null; if (m[3]) return null; d *= +m[5]; if (m[4]) sg = -sg; }
    return { v: F(sg * n, d), decimal: !!m[3] };
  };

  /* ---------- diagnostic d'un escabeau perdu, d'une chute ---------- */
  function contient(l, v) { return l.some(function (w) { return feq(w, v); }); }
  C.classerPerte = function (Q, b) {
    var opp = F(-b.n, b.d);
    if (Q.E.some(function (t) { return t.num.length > 1 && K.pvalF(t.num, b).n === 0; })) return 'numerateur';
    if (b.n !== 0 && contient(Q.trous, opp)) return 'signe';
    return null;
  };
  C.classerChute = function (Q, r, poses) {
    var opp = F(-r.n, r.d);
    if (r.n !== 0 && contient(poses, opp) && !contient(Q.trous, opp)) return 'signe';
    if (Q.E.some(function (t) { return t.den.some(function (f) { return K.pvalF(f, r).n === 0; }) && K.pvalF(t.num, r).n === 0; })) return 'simplif';
    var grp = false;
    Q.E.forEach(function (t) { var rs = []; t.den.forEach(function (f) { K.racines(f).forEach(function (v) { if (!contient(rs, v)) rs.push(v); }); }); if (contient(rs, r) && rs.some(function (v) { return !feq(v, r) && contient(poses, v); })) grp = true; });
    return grp ? 'oubli' : null;
  };
  /* Brouillon, dans les tronçons de boss, lance une affirmation FAUSSE (à vérifier) */
  C.leurre = function (Q, graine) { var c = C.leurres(Q), r = K.rng(graine >>> 0); return c.length ? r.choix(c) : null; };
  C.leurres = function (Q) {
    var c = [];
    Q.trous.forEach(function (v) { var o = F(-v.n, v.d); if (v.n !== 0 && !contient(Q.trous, o) && Math.abs(fv(o)) < 5.4 && !(K.valeurExclue && K.valeurExclue(o))) c.push({ type: 'signe', x: o, t: 'Le trou est en $x=' + K.ftex(o) + '$, j’en suis sûr !' }); });
    Q.E.forEach(function (t) { t.den.forEach(function (f) { var id = f.length === 3 ? K.identiteDe(f) : null; if (id && id.id === 'diff') c.push({ type: 'oubli', t: '$' + K.ptex(f) + '=0$ donne seulement $x=' + id.b + '$. Un seul escabeau !' }); }); });
    racinesNum(Q).forEach(function (v) { if (!contient(Q.trous, v) && Math.abs(fv(v)) < 5.4) c.push({ type: 'numerateur', x: v, t: 'Le numérateur s’annule en $x=' + K.ftex(v) + '$ : un trou là !' }); });
    Q.trous.forEach(function (v) { if (Q.E.some(function (t) { return t.den.some(function (f) { return K.pvalF(f, v).n === 0; }) && K.pvalF(t.num, v).n === 0; })) c.push({ type: 'simplif', x: v, t: 'Ça se simplifie : pas de trou en $x=' + K.ftex(v) + '$ !' }); });
    if (Q.portail) c.push({ type: 'memeden', t: 'Pour la porte, on additionne les numérateurs et on multiplie les dénominateurs !' });
    return c;
  };

  /* ═════════════ le moteur de la course (même code pour le jeu et pour les robots) ═════════════ */
  /* o = { course, defi (une vie), vies } ; M.pas(dt) → événements ; M.poser(b) ; M.portail(i) ; M.partir() ; M.reprendre() */
  C.moteur = function (o) {
    var CO = o.course, M = { facteur: o.facteur || 1, etat: 'pret', k: 0, cible: 0, stock: C.STOCK_DEPART, ralenti: false, saisie: false, aide: false, lecture: C.LECTURE, defi: !!o.defi, points: 0, combo: 1, t: 0, chutes: 0, pertes: 0 };
    var e0 = CO.get(0); M.s = e0.S + 0.2; M.s0 = M.s; e0.etat = nouvelEtat(e0); e0.etat.stock0 = M.stock;
    /* au départ, les escabeaux de la première station sont déjà dans le chariot : on peut tout poser avant de partir */
    M.stock = Math.min(C.STOCK_MAX, M.stock + e0.ramasser.length); e0.etat.pris = e0.ramasser.length;
    CO.get(1);
    function nouvelEtat(e) { return { poses: [], couverts: [], revele: [], pris: 0, porte: null, choix: null, fautes: 0, essais: 1, perdus: 0, erreurs: {}, stock0: 0 }; }
    function e() { return CO.get(M.k); }
    M.troncon = e;
    M.sigma = function () { return (M.ralenti || M.saisie || M.aide || M.lecture > 0) ? C.SIGMA : 1; };
    M.vitesse = function () { return M.etat === 'court' ? e().v * M.sigma() * M.facteur : 0; };
    M.distance = function () { return M.s - M.s0; };
    function cibleCalc() {
      var c = e(), st = c.etat;
      if (c.Q.portail && st.porte === null) return M.k;
      var reste = c.gouffres.some(function (g) { return g.b > M.s; });
      if (reste) return M.k;
      if (!c.trousG.length && M.s < c.L + 3) return M.k;
      return M.k + 1;
    }
    M.partir = function () { if (M.etat === 'pret') { M.etat = 'court'; return true; } return false; };
    M.pas = function (dt) {
      var ev = [];
      if (M.etat === 'court' || M.etat === 'porte' || M.etat === 'pret') { if (M.lecture > 0) M.lecture = Math.max(0, M.lecture - dt); }
      if (M.etat !== 'court') return ev;
      M.t += dt;
      var c = e(), st = c.etat, ds = c.v * M.sigma() * M.facteur * C.pente(c, M.s) * dt, s1 = M.s + ds;
      /* ramassage */
      while (st.pris < c.ramasser.length && c.ramasser[st.pris] <= s1) {
        var plein = M.stock >= C.STOCK_MAX; if (!plein) M.stock++; else M.points += 10;
        ev.push({ t: 'ramasse', g: c.ramasser[st.pris], stock: M.stock, plein: plein }); st.pris++;
      }
      /* portails : Mateo attend devant tant qu'aucun n'est choisi ; le portail choisi s'ouvre… ou donne sur le vide */
      if (c.porteG != null && st.porte === null && s1 >= c.porteG - 0.55) {
        M.s = c.porteG - 0.55;
        if (st.choix === null) { if (M.etat !== 'porte') { M.etat = 'porte'; ev.push({ t: 'porte', k: M.k }); } return ev; }
        var N = C.lirePoly(c.T.options[st.choix]);
        if (K.peq(N, c.Q.une.N)) { st.porte = st.choix; if (st.fautes === 0) M.points += 150 * M.combo; ev.push({ t: 'portail', k: M.k, ok: true, i: st.choix }); }
        else {
          st.fautes++; M.chutes++; M.combo = 1; M.etat = M.defi ? 'fini' : 'chute';
          ev.push({ t: 'portail', k: M.k, ok: false, i: st.choix }); ev.push({ t: 'chute', k: M.k, g: c.porteG, cause: 'portail', i: st.choix, type: K.diagJumelles(c.Q, N) });
          return ev;
        }
      }
      /* trous : révélation, franchissement, chute */
      for (var i = 0; i < c.trousG.length; i++) {
        var g = c.trousG[i], r = c.Q.trous[i], couvert = contient(st.couverts, r), G = c.gouffres[i], bord = G.a + (G.type === 'point' ? C.TROU * 0.4 : 0.02);
        if (G.type === 'point' && !couvert && !contient(st.revele, r) && s1 >= G.a - C.REVELE && M.s < G.a) { st.revele.push(r); ev.push({ t: 'revele', k: M.k, r: r, g: g }); }
        if (s1 >= bord && M.s < bord) {
          if (couvert) ev.push({ t: 'franchit', k: M.k, r: r, g: g });
          else {
            M.s = bord; M.etat = M.defi ? 'fini' : 'chute'; st.fautes++; M.chutes++; M.combo = 1;
            var ty = C.classerChute(c.Q, r, st.poses.map(function (p) { return p.b; }));
            ev.push({ t: 'chute', k: M.k, r: r, g: g, cause: 'trou', type: ty });
            return ev;
          }
        }
      }
      M.s = s1;
      /* annonce de la fonction suivante */
      var cb = cibleCalc();
      if (cb !== M.cible) { M.cible = cb; var n = CO.get(cb); if (n) { if (!n.etat) n.etat = nouvelEtat(n); M.lecture = C.LECTURE; ev.push({ t: 'annonce', k: cb }); } }
      /* tronçon terminé */
      if (M.s >= c.E) {
        var propre = st.fautes === 0 && st.perdus === 0;
        if (propre) { M.points += 100 * M.combo; M.combo = Math.min(5, M.combo + 1); }
        ev.push({ t: 'fin-troncon', k: M.k, propre: propre, e: c });
        if (c.boss != null && c.part === 2) ev.push({ t: 'passage', boss: c.boss, k: M.k });
        if (CO.estDernier(M.k)) { M.etat = 'fini'; ev.push({ t: 'fin' }); return ev; }
        M.k++; var nx = e(); if (!nx.etat) nx.etat = nouvelEtat(nx); nx.etat.stock0 = M.stock + nx.etat.poses.length; CO.get(M.k + 1);
        ev.push({ t: 'troncon', k: M.k });
      }
      return ev;
    };
    /* poser un escabeau en x = b sur le tronçon visé */
    M.poser = function (b) {
      if (M.etat === 'fini' || M.etat === 'chute') return { refus: 'course' };
      var c = CO.get(M.cible); if (!c) return { refus: 'course' };
      if (!c.etat) c.etat = nouvelEtat(c);
      var st = c.etat;
      if (fv(b) <= C.DOM[0] || fv(b) >= C.DOM[1]) return { refus: 'hors' };
      var g = c.L + fv(b) - C.DOM[0], ig = c.Q.trous.findIndex ? -1 : -1;
      for (var q = 0; q < c.Q.trous.length; q++) if (feq(c.Q.trous[q], b)) ig = q;
      if ((ig >= 0 ? c.gouffres[ig].a : g) < M.s + C.MARGE) return { refus: 'derriere' };
      if (st.poses.some(function (p) { return feq(p.b, b); })) return { refus: 'deja' };
      if (M.stock <= 0) return { refus: 'stock' };
      M.stock--;
      var trou = contient(c.Q.trous, b);
      st.poses.push({ b: b, trou: trou, g: g });
      if (trou) { st.couverts.push(b); M.points += 25 * M.combo; return { ok: true, trou: true, k: c.k, g: g, b: b }; }
      st.perdus++; M.pertes++; M.combo = 1;
      return { ok: true, trou: false, k: c.k, g: g, b: b, type: C.classerPerte(c.Q, b), valeur: K.valeurF(c.Q.E, b) };
    };
    /* choisir un portail (indice dans T.options) : le choix se résout quand Mateo arrive devant */
    M.portail = function (i) {
      var c = CO.get(M.cible); if (!c || !c.Q.portail || c.etat.porte !== null) return { refus: 'portail' };
      if (M.etat === 'fini' || M.etat === 'chute') return { refus: 'course' };
      c.etat.choix = i; if (M.etat === 'porte') M.etat = 'court';
      return { ok: true, k: c.k, i: i };
    };
    /* après une chute (course libre) : retour au début du tronçon raté, escabeaux rendus, station ramassée */
    M.reprendre = function () {
      if (M.etat !== 'chute') return false;
      var c = e(), st = c.etat, essais = st.essais + 1, fautes = st.fautes;
      c.etat = nouvelEtat(c); c.etat.essais = essais; c.etat.fautes = fautes; c.etat.stock0 = st.stock0;
      M.stock = Math.min(C.STOCK_MAX, st.stock0 + c.ramasser.length); c.etat.pris = c.ramasser.length;
      M.s = c.S + 0.2; M.etat = 'pret'; M.cible = M.k; M.lecture = C.LECTURE;
      var n = CO.get(M.k + 1); if (n) n.etat = nouvelEtat(n);
      return true;
    };
    return M;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = C; else racine.ChariotCourse = C;
})(typeof window !== 'undefined' ? window : globalThis);
