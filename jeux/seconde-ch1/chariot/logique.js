/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « Le chariot » : logique pure (sans DOM, testable hors navigateur).
   Une piste = la courbe d'une expression fractionnaire (somme de termes s·N/D).
   Ses trous = ses valeurs interdites (valeurs qui annulent un dénominateur), calculées
   EXACTEMENT (fractions). Le chariot ne passe un trou que s'il y a une balise dessus ;
   une balise posée là où l'expression existe l'arrête (elle est inutile).
   ═══════════════════════════════════════════════════════════════════ */
(function (racine) {
  'use strict';
  var K = {};

  /* ---------- fractions exactes ---------- */
  function pgcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function F(n, d) { d = d == null ? 1 : d; if (d < 0) { n = -n; d = -d; } var g = pgcd(n, d); return { n: n / g, d: d / g }; }
  function fa(p, q) { return F(p.n * q.d + q.n * p.d, p.d * q.d); }
  function fs(p, q) { return F(p.n * q.d - q.n * p.d, p.d * q.d); }
  function fm(p, q) { return F(p.n * q.n, p.d * q.d); }
  function fd(p, q) { return F(p.n * q.d, p.d * q.n); }
  function feq(p, q) { return p.n === q.n && p.d === q.d; }
  function fv(p) { return p.n / p.d; }
  function fstr(p) { return p.d === 1 ? String(p.n) : p.n + '/' + p.d; }
  function ftex(p) { if (p.d === 1) return String(p.n); return (p.n < 0 ? '-' : '') + '\\frac{' + Math.abs(p.n) + '}{' + p.d + '}'; }
  K.F = F; K.fa = fa; K.fs = fs; K.fm = fm; K.fd = fd; K.feq = feq; K.fv = fv; K.fstr = fstr; K.ftex = ftex;
  var ZERO = F(0), UN = F(1);

  /* ---------- polynômes en x (coefficients fractions, degré croissant) ---------- */
  function poly(s) {
    if (Array.isArray(s)) return s;
    var c = [], t = String(s).replace(/\s+/g, '').replace(/\u2212/g, '-').match(/[+-]?[^+-]+/g) || [];
    t.forEach(function (m) {
      var sg = 1; if (m[0] === '-') { sg = -1; m = m.slice(1); } else if (m[0] === '+') m = m.slice(1);
      var r = /^(\d*)(x(?:\^(\d))?)?$/.exec(m); if (!r) throw new Error('polynôme illisible : ' + s);
      var k = r[1] === '' ? 1 : +r[1], deg = r[2] ? (r[3] ? +r[3] : 1) : 0;
      while (c.length <= deg) c.push(ZERO);
      c[deg] = fa(c[deg], F(sg * k));
    });
    return net(c);
  }
  function net(c) { c = c.slice(); while (c.length && c[c.length - 1].n === 0) c.pop(); return c; }
  function padd(p, q, s) { var r = [], n = Math.max(p.length, q.length); for (var i = 0; i < n; i++) r.push(fa(p[i] || ZERO, fm(q[i] || ZERO, F(s == null ? 1 : s)))); return net(r); }
  function pmul(p, q) { if (!p.length || !q.length) return []; var r = []; for (var i = 0; i < p.length + q.length - 1; i++) r.push(ZERO); p.forEach(function (a, i) { q.forEach(function (b, j) { r[i + j] = fa(r[i + j], fm(a, b)); }); }); return net(r); }
  function pval(p, x) { var v = 0; for (var i = p.length - 1; i >= 0; i--) v = v * x + fv(p[i]); return v; }
  function pvalF(p, x) { var v = ZERO; for (var i = p.length - 1; i >= 0; i--) v = fa(fm(v, x), p[i]); return v; }
  function peq(p, q) { var d = padd(p, q, -1); return d.length === 0; }
  function deg(p) { return p.length - 1; }
  /* division par (x − r), r racine exacte */
  function diviser(p, r) { var n = p.length - 1, q = [], c = ZERO; for (var i = n; i >= 1; i--) { c = fa(p[i], fm(c, r)); q.unshift(c); } return net(q); }
  K.poly = poly; K.padd = padd; K.pmul = pmul; K.pval = pval; K.peq = peq; K.pvalF = pvalF;
  function ptex(p) {
    if (!p.length) return '0';
    var s = '';
    for (var i = p.length - 1; i >= 0; i--) {
      var c = p[i]; if (c.n === 0) continue;
      var neg = c.n < 0, a = F(Math.abs(c.n), c.d), coef = (feq(a, UN) && i > 0) ? '' : ftex(a);
      s += (neg ? '-' : (s ? '+' : '')) + coef + (i ? 'x' + (i > 1 ? '^' + i : '') : '');
    }
    return s;
  }
  K.ptex = ptex;
  /* racines rationnelles exactes d'un facteur de degré 1 ou 2 (aucune si le facteur ne s'annule jamais) */
  function racines(p) {
    if (deg(p) === 1) return [fd(F(-p[0].n, p[0].d), p[1])];
    if (deg(p) === 2) {
      var a = fv(p[2]), b = fv(p[1]), c = fv(p[0]), D = b * b - 4 * a * c;
      if (D < 0) return [];
      var s = Math.round(Math.sqrt(D)); if (s * s !== D) throw new Error('racines non rationnelles');
      var r1 = F(-b - s, 2 * a), r2 = F(-b + s, 2 * a);
      return feq(r1, r2) ? [r1] : [r1, r2].sort(function (u, v) { return fv(u) - fv(v); });
    }
    return [];
  }
  K.racines = racines;

  /* ---------- expressions : termes s · N / (produit de facteurs) ---------- */
  function lireTerme(t) { return { s: t.s == null ? 1 : t.s, num: poly(t.num), den: (t.den || []).map(poly), denTex: t.denTex || null, numTex: t.numTex || null }; }
  function lireExpr(termes) { return termes.map(lireTerme); }
  K.lireExpr = lireExpr;
  function denProduit(t) { return t.den.reduce(function (a, f) { return pmul(a, f); }, [UN]); }
  function interdites(E) {
    var v = [];
    E.forEach(function (t) { t.den.forEach(function (f) { racines(f).forEach(function (r) { if (!v.some(function (w) { return feq(w, r); })) v.push(r); }); }); });
    return v.sort(function (a, b) { return fv(a) - fv(b); });
  }
  K.interdites = interdites;
  function valeur(E, x) { var s = 0; for (var i = 0; i < E.length; i++) { var t = E[i], d = 1; for (var j = 0; j < t.den.length; j++) d *= pval(t.den[j], x); s += t.s * pval(t.num, x) / d; } return s; }
  function valeurF(E, x) { /* exacte ; null si x est interdite */
    var s = ZERO;
    for (var i = 0; i < E.length; i++) { var t = E[i], d = UN; for (var j = 0; j < t.den.length; j++) d = fm(d, pvalF(t.den[j], x)); if (d.n === 0) return null; s = fa(s, fm(F(t.s), fd(pvalF(t.num, x), d))); }
    return s;
  }
  K.valeur = valeur; K.valeurF = valeurF;
  function facteurTex(f) { var t = ptex(f); return (f.length > 2 || (f.length === 2 && f[0].n !== 0)) ? '(' + t + ')' : t; }
  function termeTex(t) {
    var num = t.numTex || ptex(t.num), den = t.denTex || (t.den.length === 1 ? ptex(t.den[0]) : t.den.map(facteurTex).join(''));
    if (!t.den.length) return num;
    return '\\frac{' + num + '}{' + den + '}';
  }
  function exprTex(E) { return E.map(function (t, i) { var s = termeTex(t); return (t.s < 0 ? '-' : i ? '+' : '') + (t.s < 0 && !t.den.length && t.num.length > 1 ? '(' + s + ')' : s); }).join(''); }
  K.exprTex = exprTex; K.facteurTex = facteurTex;
  /* une seule fraction : dénominateur commun = produit des facteurs distincts (ils sont premiers entre eux dans nos niveaux) */
  function uneFraction(E) {
    var facteurs = [];
    E.forEach(function (t) { t.den.forEach(function (f) { if (!facteurs.some(function (g) { return peq(g, f); })) facteurs.push(f); }); });
    var D = facteurs.reduce(function (a, f) { return pmul(a, f); }, [UN]), N = [];
    E.forEach(function (t) {
      var autres = facteurs.filter(function (g) { return !t.den.some(function (f) { return peq(f, g); }); });
      N = padd(N, pmul(t.num, autres.reduce(function (a, f) { return pmul(a, f); }, [UN])), t.s);
    });
    return { N: N, D: D, facteurs: facteurs };
  }
  K.uneFraction = uneFraction;
  /* clé canonique (même convention que l'outil d'exclusion) : N/D simplifiés, D unitaire */
  function cleFraction(N, D) {
    N = N.slice(); D = D.slice();
    var change = true;
    while (change) { change = false; for (var r = -12; r <= 12 && !change; r++) for (var q = 1; q <= 6 && !change; q++) { var x = F(r, q); if (D.length > 1 && pvalF(D, x).n === 0 && N.length && pvalF(N, x).n === 0) { D = diviser(D, x); N = diviser(N, x); change = true; } } }
    var lc = D[D.length - 1]; N = N.map(function (c) { return fd(c, lc); }); D = D.map(function (c) { return fd(c, lc); });
    if (D.length <= 1) return N.length > 1 && N.filter(function (c) { return c.n; }).length >= 2 ? 'P:' + N.map(fstr).join(',') : null;
    return 'R:' + (N.length ? N : [ZERO]).map(fstr).join(',') + '|' + D.map(fstr).join(',');
  }
  K.cleFraction = cleFraction;

  /* ---------- exclusions (DS, rattrapages, DM) ---------- */
  function fnv(str) { var h = 0x811c9dc5; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + (h >>> 0).toString(16)).slice(-8); }
  function exclus(h) { var E = (racine.SigmaExclusions || ''); for (var i = 0; i < E.length; i += 8) if (E.substr(i, 8) === h) return true; return false; }
  function pisteExclue(E) {
    var cles = [];
    E.forEach(function (t) { if (t.den.length) cles.push(cleFraction(t.num, denProduit(t))); if (t.num.length === 3) cles.push(cleFraction(t.num, [UN])); t.den.forEach(function (f) { if (f.length === 3) cles.push(cleFraction(f, [UN])); }); });
    var u = uneFraction(E); cles.push(cleFraction(u.N, u.D));
    if (cles.some(function (k) { return k && exclus(fnv(k)); })) return true;
    return interdites(E).some(function (r) { return r.d !== 1 && exclus(fnv('V:' + fstr(r))); });
  }
  K.pisteExclue = pisteExclue; K.fnv = fnv;
  K.valeurExclue = function (r) { return exclus(fnv('V:' + fstr(r))); };

  /* ---------- le trajet du chariot (règle du jeu, sans animation) ---------- */
  /* balises : fractions ; renvoie la liste ordonnée des événements et l'issue */
  function trajet(E, balises, dom) {
    var F_ = interdites(E).filter(function (r) { return fv(r) > dom[0] && fv(r) < dom[1]; });
    var ev = [];
    F_.forEach(function (r) { ev.push({ x: r, trou: true, balise: balises.some(function (b) { return feq(b, r); }) }); });
    balises.forEach(function (b) { if (!F_.some(function (r) { return feq(r, b); })) ev.push({ x: b, trou: false, balise: true }); });
    ev.sort(function (a, b) { return fv(a.x) - fv(b.x); });
    for (var i = 0; i < ev.length; i++) {
      if (ev[i].trou && !ev[i].balise) return { ok: false, raison: 'trou', x: ev[i].x, evenements: ev.slice(0, i + 1) };
      if (!ev[i].trou) return { ok: false, raison: 'inutile', x: ev[i].x, valeur: valeurF(E, ev[i].x), evenements: ev.slice(0, i + 1) };
    }
    return { ok: true, evenements: ev };
  }
  K.trajet = trajet;

  /* ---------- la forge : résoudre ax + b = 0 par opérations sur les deux membres ---------- */
  function forge(a, b) { return { a: a, b: b, c: ZERO, coups: 0 }; }
  function operations(e) {
    var ops = [];
    if (e.b.n !== 0) { ops.push({ t: 'add', k: F(-e.b.n, e.b.d) }); ops.push({ t: 'add', k: e.b }); }
    if (!feq(e.a, UN)) { ops.push({ t: 'div', k: e.a }); ops.push({ t: 'mul', k: e.a }); }
    return ops;
  }
  function appliquer(e, op) {
    var r = { a: e.a, b: e.b, c: e.c, coups: e.coups + 1 };
    if (op.t === 'add') { r.b = fa(e.b, op.k); r.c = fa(e.c, op.k); }
    else if (op.t === 'mul') { r.a = fm(e.a, op.k); r.b = fm(e.b, op.k); r.c = fm(e.c, op.k); }
    else { r.a = fd(e.a, op.k); r.b = fd(e.b, op.k); r.c = fd(e.c, op.k); }
    return r;
  }
  function resolu(e) { return feq(e.a, UN) && e.b.n === 0; }
  function coupsMin(a, b) { return (b.n !== 0 ? 1 : 0) + (feq(a, UN) ? 0 : 1); }
  K.forge = forge; K.operations = operations; K.appliquer = appliquer; K.resolu = resolu; K.coupsMin = coupsMin;
  /* facteur du second degré : quelle identité s'applique ? (a=x, b entier) */
  function identiteDe(f) {
    if (deg(f) !== 2 || !feq(f[2], UN)) return null;
    var b1 = fv(f[1]), c = fv(f[0]);
    if (b1 === 0 && c < 0) { var r = Math.round(Math.sqrt(-c)); if (r * r === -c) return { id: 'diff', b: r, facteurs: [poly('x-' + r), poly('x+' + r)] }; }
    if (b1 === 0 && c > 0) return { id: 'jamais', c: c };
    var h = b1 / 2; if (Number.isInteger(h) && h * h === c) return { id: h > 0 ? 'carre+' : 'carre-', b: Math.abs(h), facteurs: [poly('x' + (h > 0 ? '+' : '-') + Math.abs(h))] };
    return null;
  }
  K.identiteDe = identiteDe;

  /* ---------- niveaux ---------- */
  function lireNiveau(N) {
    var L = { id: N.id, titre: N.titre, intro: N.intro || '', boss: !!N.boss, chrono: N.chrono || 0, d: N.d };
    L.pistes = (N.pistes || [N]).map(function (p) {
      var E = lireExpr(p.termes), dom = p.dom || [-7, 7];
      var Q = { E: E, dom: dom, mode: p.mode || 'planifier', vitesse: p.vitesse || 1, pas: p.pas || 1, stockBalises: p.balises || null, jumelles: p.mode === 'jumelles', titre: p.titre || '' };
      Q.trous = interdites(E).filter(function (r) { return fv(r) > dom[0] && fv(r) < dom[1]; });
      Q.horsPiste = interdites(E).length !== Q.trous.length;
      if (Q.jumelles) Q.une = uneFraction(E);
      Q.vue = cadrage(E, dom, Q.trous);
      return Q;
    });
    return L;
  }
  K.lireNiveau = lireNiveau;
  /* cadrage vertical : la piste visible entière, sauf près des trous */
  function cadrage(E, dom, trous) {
    var lo = Infinity, hi = -Infinity;
    for (var i = 0; i <= 400; i++) {
      var x = dom[0] + (dom[1] - dom[0]) * i / 400;
      if (trous.some(function (r) { return Math.abs(x - fv(r)) < 0.45; })) continue;
      var y = valeur(E, x); if (!isFinite(y)) continue;
      lo = Math.min(lo, y); hi = Math.max(hi, y);
    }
    lo = Math.max(lo, -9); hi = Math.min(hi, 9);
    var m = Math.max(1.2, (hi - lo) * 0.25);
    lo = Math.floor(lo - m); hi = Math.ceil(hi + m);
    if (hi - lo < 6) { var c = (hi + lo) / 2; lo = Math.floor(c - 3); hi = Math.ceil(c + 3); }
    return { ymin: lo, ymax: hi };
  }
  /* contrôle d'un niveau : trous distincts et bien séparés, piste visible, pas de trou trop près d'un bord */
  function controler(L) {
    var pb = [];
    L.pistes.forEach(function (Q, i) {
      var t = Q.trous.map(fv);
      for (var k = 1; k < t.length; k++) if (t[k] - t[k - 1] < 0.6) pb.push('trous trop proches ' + i);
      t.forEach(function (v) { if (v < Q.dom[0] + 0.7 || v > Q.dom[1] - 0.7) pb.push('trou au bord ' + i); });
      if (Q.horsPiste) pb.push('valeur interdite hors piste ' + i);
      if (Q.mode === 'express' && Q.trous.some(function (r) { return r.d !== 1; })) pb.push('express non entier ' + i);
      if (!isFinite(valeur(Q.E, Q.dom[0])) || Math.abs(valeur(Q.E, Q.dom[0])) > 30) pb.push('départ invisible ' + i);
      if (Q.jumelles) { if (Q.une.N.length > 3) pb.push('numérateur de degré > 2 ' + i); Q.trous.forEach(function (r) { if (pvalF(Q.une.N, r).n === 0) pb.push('simplification ' + i); }); }
      if (pisteExclue(Q.E)) pb.push('exclue (DS/DM) ' + i);
    });
    return pb;
  }
  K.controler = controler;

  /* ---------- hasard reproductible ---------- */
  function rng(graine) {
    var s = graine >>> 0;
    var f = function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.entier = function (a, b) { return a + Math.floor(f() * (b - a + 1)); };
    f.choix = function (l) { return l[Math.floor(f() * l.length)]; };
    return f;
  }
  K.rng = rng;

  /* ---------- générateur ---------- */
  function lin(a, b) { return (a === 1 ? '' : a === -1 ? '-' : a) + 'x' + (b ? (b > 0 ? '+' : '') + b : ''); }
  function racineEntiere(r, pris) { for (var k = 0; k < 40; k++) { var v = r.entier(-5, 5); if (!pris.some(function (w) { return Math.abs(w - v) < 1.2; })) { pris.push(v); return v; } } return null; }
  function facteurAuHasard(r, d, pris, entier) {
    if (entier || d < 4 || r() < 0.5) { var v = racineEntiere(r, pris); if (v == null) return null; return v === 0 ? 'x' : lin(1, -v); }
    for (var k = 0; k < 40; k++) {
      var a = r.choix([2, 3, 4, 5]), b = r.entier(-14, 14), v2 = -b / a;
      if (b % a === 0 || pgcd(a, b) !== 1 || Math.abs(v2) > 5.4) continue;
      if (pris.some(function (w) { return Math.abs(w - v2) < 0.9; })) continue;
      pris.push(v2); return lin(a, b);
    }
    return null;
  }
  function numAuHasard(r, d) { var t = r.entier(0, d < 3 ? 0 : 2); return t === 0 ? String(r.choix([1, 2, 3, 4, 5, -1, -2, -3])) : t === 1 ? lin(r.choix([1, 2, -1]), r.entier(-4, 4)) : String(r.choix([1, 2, 3])); }
  function pisteAuHasard(r, d, mode) {
    var pris = [], termes = [], entier = mode === 'express';
    if (mode === 'jumelles') {
      var f1 = facteurAuHasard(r, Math.min(d, 5), pris, true), f2 = facteurAuHasard(r, Math.min(d, 5), pris, d < 9);
      if (!f1 || !f2) return null;
      termes.push({ s: 1, num: String(r.choix([1, 2, 3, 4, 5])), den: [f1] });
      termes.push({ s: r() < 0.5 ? 1 : -1, num: d >= 9 && r() < 0.5 ? lin(1, r.entier(-3, 3)) : String(r.choix([1, 2, 3])), den: [f2] });
      return { mode: 'jumelles', termes: termes, dom: [-7, 7] };
    }
    var nt = d < 2 ? 1 : r.choix(d < 5 ? [1, 1, 2] : [1, 2, 2, 3]);
    for (var i = 0; i < nt; i++) {
      var den = [];
      if (!entier && d >= 6 && r() < 0.3) {
        var q = r.choix(['diff', 'carre', 'jamais']), c = r.entier(1, 5);
        if (q === 'diff') { if (pris.some(function (w) { return Math.abs(Math.abs(w) - c) < 1.2; }) || c < 1) continue; pris.push(c, -c); termes.push({ s: 1, num: numAuHasard(r, d), den: ['x^2-' + c * c] }); continue; }
        if (q === 'carre') { var v = racineEntiere(r, pris); if (v == null || v === 0) continue; termes.push({ s: 1, num: numAuHasard(r, d), den: ['x^2' + (v > 0 ? '-' : '+') + 2 * Math.abs(v) + 'x+' + v * v] }); continue; }
        termes.push({ s: 1, num: numAuHasard(r, d), den: ['x^2+' + c] }); continue;
      }
      var nf = d >= 3 && r() < 0.35 ? 2 : 1;
      for (var j = 0; j < nf; j++) { var f = facteurAuHasard(r, d, pris, entier); if (f) den.push(f); }
      if (!den.length) continue;
      termes.push({ s: i && r() < 0.4 ? -1 : 1, num: numAuHasard(r, d), den: den });
    }
    if (!termes.length) return null;
    return { mode: mode, termes: termes, dom: [-7, 7], vitesse: mode === 'express' ? Math.min(2.6, 1.3 + d * 0.08) : 1, pas: 1 };
  }
  K.generer = function (graine, d) {
    d = Math.max(1, d | 0);
    for (var essai = 0; essai < 120; essai++) {
      var r = rng((graine + essai * 104729) >>> 0), modes = ['planifier'];
      if (d >= 2) modes.push('express');
      if (d >= 7) modes.push('jumelles', 'jumelles');
      var np = d >= 5 && d % 5 === 0 ? 3 : (d >= 8 && r() < 0.4 ? 2 : 1), pistes = [];
      for (var i = 0; i < np; i++) { var p = pisteAuHasard(r, d, r.choix(modes)); if (p) pistes.push(p); }
      if (pistes.length !== np) continue;
      var N = { id: 'gen-' + graine + '-' + d, titre: TITRES[(graine + essai) % TITRES.length], d: d, boss: np === 3, chrono: d >= 4 ? Math.round((60 + 55 * np) * Math.max(0.55, 1 - 0.025 * Math.max(0, d - 4))) : 0, pistes: pistes };
      var L = lireNiveau(N);
      if (controler(L).length) continue;
      if (L.pistes.some(function (Q) { return !Q.trous.length && Q.mode !== 'planifier'; })) continue;
      N.essai = essai;
      return N;
    }
    return null;
  };
  var TITRES = ['La piste du soir', 'Le circuit des balises', 'La descente', 'Les montagnes douces', 'La boucle', 'Le viaduc', 'La piste aux trous', 'Le grand virage', 'La piste éclair', 'Le tremplin'];


  /* ═════════════ v4 : diagnostic des erreurs et séances ciblées ═════════════ */
  var ERREURS = {
    numerateur: { nom: 'Valeur qui annule le numérateur', explication: 'Une valeur interdite annule un **dénominateur**. Là où c’est le numérateur qui vaut $0$, l’expression vaut $0$ : elle existe, la route n’a pas de trou.' },
    signe: { nom: 'Signe dans $ax+b=0$', explication: '$x-2=0\\iff x=2$ (on ajoute $2$ aux deux membres) : la valeur interdite de $\\frac{1}{x-2}$ est $2$, et non $-2$.' },
    oubli: { nom: 'Une solution du produit nul oubliée', explication: 'Un produit est nul si et seulement si l’un de ses facteurs est nul : $(x-3)(x+3)=0$ a deux solutions, $3$ et $-3$.' },
    memeden: { nom: 'Réduction au même dénominateur', explication: '$\\frac{a}{b}+\\frac{c}{d}=\\frac{ad+bc}{bd}$ : chaque numérateur est multiplié par le facteur qui manque à son dénominateur.' },
    simplif: { nom: 'Valeur interdite après simplification', explication: 'Simplifier ne supprime pas une valeur interdite : $\\frac{x^2-1}{x-1}=x+1$ seulement pour $x\\neq1$. En $1$, le dénominateur vaut $0$ : l’expression n’existe pas, le trou reste.' },
    moinsfrac: { nom: 'Signe moins devant une fraction', explication: 'Devant une fraction, le signe moins porte sur tout le numérateur : $-\\frac{x+2}{x-1}=\\frac{-x-2}{x-1}$.' }
  };
  K.ERREURS = ERREURS;
  function contient(l, v) { return l.some(function (w) { return feq(w, v); }); }
  /* groupes de racines liées par un produit nul : facteurs d'un même dénominateur, ou racines d'un même facteur du second degré */
  function groupes(E) {
    var g = [];
    E.forEach(function (t) {
      var rs = []; t.den.forEach(function (f) { racines(f).forEach(function (r) { if (!contient(rs, r)) rs.push(r); }); });
      if (rs.length > 1) g.push(rs);
    });
    return g;
  }
  /* au départ du chariot : quelles erreurs précises la configuration des balises révèle-t-elle ? */
  K.diagnostiquer = function (Q, balises) {
    var out = [], trous = Q.trous;
    function noter(t, x) { if (!out.some(function (o) { return o.t === t; })) out.push({ t: t, x: x }); }
    balises.forEach(function (b) {
      if (contient(trous, b)) return;
      var opp = F(-b.n, b.d);
      if (b.n !== 0 && contient(trous, opp) && !contient(balises, opp)) return noter('signe', b);
      if (Q.E.some(function (t) { return t.num.length > 1 && pvalF(t.num, b).n === 0; })) return noter('numerateur', b);
    });
    trous.forEach(function (r) {
      if (contient(balises, r) || (r.n !== 0 && contient(balises, F(-r.n, r.d)) && !contient(trous, F(-r.n, r.d)))) return;
      if (groupes(Q.E).some(function (g) { return contient(g, r) && g.some(function (s) { return !feq(s, r) && contient(balises, s); }); })) noter('oubli', r);
    });
    return out;
  };
  /* à la forge : ajouter b (au lieu de −b) pour résoudre ax + b = 0 */
  K.diagForge = function (e, op) { return op.t === 'add' && e.b.n !== 0 && feq(op.k, e.b) ? 'signe' : null; };
  /* pistes jumelles : numérateur proposé Np (polynôme) → type d'erreur reconnu, ou null */
  K.diagJumelles = function (Q, Np) {
    var E = Q.E, u = Q.une, fac = u.facteurs;
    function autres(t) { return fac.filter(function (g) { return !t.den.some(function (f) { return peq(f, g); }); }).reduce(function (a, f) { return pmul(a, f); }, [UN]); }
    var parts = E.map(function (t) { return pmul(t.num, autres(t)); });
    function somme(rempl) { var N = []; E.forEach(function (t, i) { N = padd(N, rempl[i] != null ? rempl[i] : parts[i], rempl[i] != null ? 1 : t.s); }); return N; }
    if (peq(Np, u.N)) return null;
    var naif = []; E.forEach(function (t) { naif = padd(naif, t.num, t.s); });
    if (peq(Np, naif)) return 'memeden';
    for (var j = 0; j < E.length; j++) { var r1 = {}; r1[j] = padd([], E[j].num, E[j].s); if (peq(Np, somme(r1))) return 'memeden'; }
    for (var k = 0; k < E.length; k++) {
      if (E[k].s > 0) continue;
      var P = parts[k], hd = P.length - 1, W = P.map(function (c, i) { return i === hd ? F(-c.n, c.d) : c; }), r2 = {}; r2[k] = W;
      if (peq(Np, somme(r2))) return 'moinsfrac';
    }
    return null;
  };
  /* le numérateur fautif typique d'une piste jumelle, pour un type donné (robots « distraits ») */
  K.numerateurFautif = function (Q, type) {
    var E = Q.E, u = Q.une, fac = u.facteurs;
    function autres(t) { return fac.filter(function (g) { return !t.den.some(function (f) { return peq(f, g); }); }).reduce(function (a, f) { return pmul(a, f); }, [UN]); }
    if (type === 'memeden') { var n = []; E.forEach(function (t) { n = padd(n, t.num, t.s); }); return peq(n, u.N) ? null : n; }
    if (type === 'moinsfrac') {
      for (var k = 0; k < E.length; k++) if (E[k].s < 0) {
        var N = []; E.forEach(function (t, i) { var P = pmul(t.num, autres(t)); if (i === k) { var hd = P.length - 1; N = padd(N, P.map(function (c, j) { return j === hd ? F(-c.n, c.d) : c; })); } else N = padd(N, P, t.s); });
        if (!peq(N, u.N)) return N;
      }
    }
    return null;
  };
  /* séances ciblées : 2 ou 3 niveaux générés qui exercent précisément un type d'erreur */
  function l1(a, b) { return lin(a, b); }
  var CIBLES = {
    numerateur: function (r) { var a = r.entier(-4, 4), b; do { b = r.entier(-5, 5); } while (Math.abs(b - a) < 2 || b === 0 && a === 0); return { mode: 'planifier', termes: [{ num: a === 0 ? 'x' : l1(1, -a), den: [b === 0 ? 'x' : l1(1, -b)] }] }; },
    signe: function (r) { var b = r.entier(1, 5), c = r.choix([2, 3]), d = r.choix([1, 5, 7].filter(function (q) { return q % c; })); return { mode: 'planifier', termes: r() < 0.5 ? [{ num: String(r.entier(1, 4)), den: [l1(1, b)] }] : [{ num: '1', den: [l1(c, d)] }] }; },
    oubli: function (r) { var c = r.entier(2, 5); if (r() < 0.5) return { mode: 'planifier', termes: [{ num: '1', den: ['x^2-' + c * c] }] }; var a = r.entier(1, 5), b = r.entier(1, 5); return { mode: 'planifier', termes: [{ num: String(r.entier(1, 3)), den: [l1(1, a), l1(1, -b)] }] }; },
    memeden: function (r) { var a = r.entier(1, 5), b = r.entier(1, 5); return { mode: 'jumelles', termes: [{ num: String(r.entier(1, 4)), den: [l1(1, -a)] }, { s: 1, num: String(r.entier(1, 4)), den: [l1(1, b)] }] }; },
    moinsfrac: function (r) { var a = r.entier(1, 5), b = r.entier(1, 5), c = r.entier(1, 4); return { mode: 'jumelles', termes: [{ num: String(r.entier(1, 4)), den: [l1(1, -a)] }, { s: -1, num: 'x+' + c, den: [l1(1, b)] }] }; }
  };
  K.cibler = function (type, graine, k) {
    if (!CIBLES[type]) return [];
    k = k || 3; var out = [];
    for (var i = 0; i < k; i++) {
      for (var essai = 0; essai < 200; essai++) {
        var r = rng((graine + i * 7919 + essai * 104729) >>> 0), pistes = [CIBLES[type](r), CIBLES[type](r)];
        pistes.forEach(function (p) { p.dom = [-7, 7]; p.vitesse = 1; });
        var N = { id: 'cible-' + type + '-' + i + '-' + graine, titre: 'Séance ciblée ' + (i + 1) + ' sur ' + k, d: 3 + 2 * i, cible: type, chrono: 0, pistes: pistes };
        var L = lireNiveau(N);
        if (controler(L).length) continue;
        if (JSON.stringify(pistes[0].termes) === JSON.stringify(pistes[1].termes)) continue;
        if (!L.pistes.every(function (Q) { return K.occasion(Q, type); })) continue;
        out.push(N); break;
      }
    }
    return out;
  };
  /* la piste offre-t-elle l'occasion de faire (ou d'éviter) l'erreur ? */
  K.occasion = function (Q, type) {
    if (type === 'simplif') return Q.trous.some(function (r) { return Q.E.some(function (t) { return t.den.some(function (f) { return pvalF(f, r).n === 0; }) && pvalF(t.num, r).n === 0; }); });
    if (type === 'numerateur') return Q.E.some(function (t) { return t.num.length > 1 && racines(t.num).some(function (r) { return r.d === 1 && fv(r) > Q.dom[0] + 0.7 && fv(r) < Q.dom[1] - 0.7 && !contient(Q.trous, r); }); });
    if (type === 'signe') return Q.trous.some(function (r) { return r.n !== 0 && !contient(Q.trous, F(-r.n, r.d)); });
    if (type === 'oubli') return groupes(Q.E).some(function (g) { return g.length > 1; });
    if (type === 'memeden' || type === 'moinsfrac') { var Np = Q.jumelles && K.numerateurFautif(Q, type); return !!(Np && K.diagJumelles(Q, Np) === type); }
    return false;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = K; else racine.Chariot = K;
})(typeof window !== 'undefined' ? window : globalThis);
