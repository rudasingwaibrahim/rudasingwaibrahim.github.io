/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « Mosaïque » : logique pure (sans DOM, testable hors navigateur).
   Une longueur est une forme linéaire [coef de a (ou x), coef de b, constante].
   Une tuile est un rectangle de côtés « purs » (k·a, k·b ou un nombre) et de signe ±1
   (tuile émaillée ou tuile fantôme). Une mosaïque est juste quand, pour TOUTES les valeurs
   des lettres, elle forme le rectangle voulu, fantômes posés « par-dessus » (épaisseur nette 1 dans
   le cadre, 0 dehors) ou « à côté » (côtés signés : a + (−b) = a − b) ; voir verifierMosaique.
   On la contrôle sur plusieurs valeurs génériques des lettres, puis en polynômes.
   ═══════════════════════════════════════════════════════════════════ */
(function (racine) {
  'use strict';
  var M = {};

  /* ---------- longueurs en lettres ---------- */
  function lin(s) {
    if (Array.isArray(s)) return s.slice();
    var v = [0, 0, 0], t = String(s).replace(/\s+/g, '').replace(/\u2212/g, '-').match(/[+-]?[^+-]+/g) || [];
    t.forEach(function (x) {
      var sg = 1;
      if (x[0] === '-') { sg = -1; x = x.slice(1); } else if (x[0] === '+') x = x.slice(1);
      var m = /^(\d*)([abx]?)$/.exec(x); if (!m) throw new Error('longueur illisible : ' + s);
      var k = m[1] === '' ? 1 : +m[1], i = m[2] === 'b' ? 1 : (m[2] ? 0 : 2);
      v[i] += sg * k;
    });
    return v;
  }
  M.lin = lin;
  function add(p, q) { return [p[0] + q[0], p[1] + q[1], p[2] + q[2]]; }
  function sub(p, q) { return [p[0] - q[0], p[1] - q[1], p[2] - q[2]]; }
  function eq(p, q) { return p[0] === q[0] && p[1] === q[1] && p[2] === q[2]; }
  function val(l, P) { return l[0] * P.a + l[1] * P.b + l[2]; }
  function pur(l) { return (l[0] !== 0) + (l[1] !== 0) + (l[2] !== 0) === 1; }
  M.add = add; M.sub = sub; M.eq = eq; M.val = val;
  var ZERO = [0, 0, 0];

  /* ---------- polynômes en a, b : { 'i,j': coef } ---------- */
  function polyLin(l) { var p = {}; if (l[0]) p['1,0'] = l[0]; if (l[1]) p['0,1'] = l[1]; if (l[2]) p['0,0'] = l[2]; return p; }
  function pmul(p, q) { var r = {}; for (var a in p) for (var b in q) { var i = a.split(','), j = b.split(','); var k = (+i[0] + +j[0]) + ',' + (+i[1] + +j[1]); r[k] = (r[k] || 0) + p[a] * q[b]; } return pnet(r); }
  function padd(p, q, s) { var r = {}, k; for (k in p) r[k] = p[k]; for (k in q) r[k] = (r[k] || 0) + (s == null ? 1 : s) * q[k]; return pnet(r); }
  function pnet(p) { var r = {}; for (var k in p) if (p[k]) r[k] = p[k]; return r; }
  function peq(p, q) { var d = padd(p, q, -1); return Object.keys(d).length === 0; }
  M.pmul = pmul; M.padd = padd; M.peq = peq; M.polyLin = polyLin;
  function aireCadre(c) { return pmul(polyLin(c.w), polyLin(c.h)); }
  M.aireCadre = aireCadre;

  /* ---------- écriture (sous-ensemble LaTeX lu par Atelier.fmt) ---------- */
  function nomVar(i, noms) { return i === 0 ? (noms && noms.a || 'x') : (noms && noms.b || 'b'); }
  function monome(c, i, j, noms, premier) {
    var s = '', ac = Math.abs(c), lettres = '';
    if (i) lettres += nomVar(0, noms) + (i > 1 ? '^' + i : '');
    if (j) lettres += nomVar(1, noms) + (j > 1 ? '^' + j : '');
    s = (ac === 1 && lettres ? '' : String(ac)) + lettres;
    if (c < 0) return (premier ? '-' : '-') + s;
    return (premier ? '' : '+') + s;
  }
  function txtPoly(p, noms) {
    var ks = Object.keys(p).sort(function (u, v) { var a = u.split(',').map(Number), b = v.split(',').map(Number); return (b[0] + b[1]) - (a[0] + a[1]) || b[0] - a[0]; });
    if (!ks.length) return '0';
    return ks.map(function (k, n) { var e = k.split(',').map(Number); return monome(p[k], e[0], e[1], noms, n === 0); }).join('');
  }
  function txtLin(l, noms) { return txtPoly(polyLin(l), noms); }
  function txtFacteur(l, noms) { var t = txtLin(l, noms); return pur(l) && l[2] >= 0 && (l[2] || (l[0] >= 0 && l[1] >= 0)) ? t : '(' + t + ')'; }
  function txtCadre(c, noms) {
    if (eq(c.w, c.h)) return pur(c.w) ? txtLin(c.w, noms) + '^2' : '(' + txtLin(c.w, noms) + ')^2';
    var a = c.w, b = c.h;
    if (pur(b) && !pur(a)) { var t = a; a = b; b = t; }
    if (pur(a) && pur(b)) return txtLin(a, noms) + '\\times ' + txtLin(b, noms);
    return txtFacteur(a, noms) + txtFacteur(b, noms);
  }
  M.txtPoly = txtPoly; M.txtLin = txtLin; M.txtCadre = txtCadre;

  /* ---------- tuiles ---------- */
  function cleDims(l) { return l.join(','); }
  function cleTuile(w, h, s) { var a = cleDims(w), b = cleDims(h); return (s < 0 ? '-' : '+') + (a < b ? a + '|' + b : b + '|' + a); }
  function lireTuile(s) {
    s = String(s).trim(); var sg = 1;
    if (s[0] === '-') { sg = -1; s = s.slice(1); }
    var p = s.split('|'); return { w: lin(p[0]), h: lin(p[1]), s: sg };
  }
  function aireTuile(t) { var p = pmul(polyLin(t.w), polyLin(t.h)), r = {}; for (var k in p) r[k] = p[k] * t.s; return r; }
  function etiquette(t, noms) { return txtPoly(aireTuile(t), noms); }
  /* famille de couleur : a² (rose), b² ou nombre (vert), ab ou x·nombre (gris-bleu) */
  function famille(t) {
    var w = t.w, h = t.h, va = function (l) { return l[0] ? 'a' : l[1] ? 'b' : 'n'; };
    var f = [va(w), va(h)].sort().join('');
    return { aa: 'a2', ab: 'ab', an: 'ab', bb: 'b2', bn: 'b2', nn: 'b2' }[f];
  }
  M.cleTuile = cleTuile; M.lireTuile = lireTuile; M.aireTuile = aireTuile; M.etiquette = etiquette; M.famille = famille;

  /* ---------- niveaux : lecture des données compactes ---------- */
  function lireNiveau(N) {
    var L = { id: N.id, titre: N.titre, noms: N.noms || { a: 'x' }, intro: N.intro || '', boss: !!N.boss, chrono: N.chrono || 0, fixe: N.fixe || null, d: N.d };
    L.stock = {};
    (N.stock || []).forEach(function (e) { var p = e.split(':'), t = lireTuile(p[0]), k = cleTuile(t.w, t.h, t.s); L.stock[k] = { t: t, n: p[1] === '*' ? Infinity : +(p[1] || 1) }; });
    L.commandes = N.commandes.map(function (c) {
      var C = { type: c.type || 'paver', client: c.client, dit: c.dit, malin: c.malin || null };
      if (C.type === 'assembler') {
        C.sac = {}; c.sac.forEach(function (e) { var p = e.split(':'), t = lireTuile(p[0]), k = cleTuile(t.w, t.h, t.s); C.sac[k] = { t: t, n: +(p[1] || 1) }; });
        C.paires = (c.paires || []).map(function (e) { var t = lireTuile(e); return { w: t.w, h: t.h }; });
      } else {
        var x0 = ZERO;
        C.cadres = c.cadres.map(function (s) {
          var sg = 1; if (s[0] === '-') { sg = -1; s = s.slice(1); }
          var p = s.split('|'), cad = { w: lin(p[0]), h: lin(p[1]), s: sg, x: x0, y: ZERO };
          x0 = add(add(x0, cad.w), [0, 0, 1]);
          return cad;
        });
      }
      return C;
    });
    return L;
  }
  M.lireNiveau = lireNiveau;

  /* ---------- valeurs d'essai des lettres (génériques, toutes valides) ---------- */
  function maxConst(L) {
    var m = 1;
    function vu(l) { m = Math.max(m, Math.abs(l[2]) / Math.max(1, Math.abs(l[0]) || 1)); }
    for (var k in L.stock) { vu(L.stock[k].t.w); vu(L.stock[k].t.h); }
    L.commandes.forEach(function (c) {
      (c.cadres || []).forEach(function (f) { vu(f.w); vu(f.h); });
      if (c.sac) for (var k in c.sac) { vu(c.sac[k].t.w); vu(c.sac[k].t.h); }
      (c.paires || []).forEach(function (p) { vu(p.w); vu(p.h); });
    });
    return m;
  }
  function essais(L) {
    if (L.noms && L.noms.b) return [{ a: 7.31, b: 2.17 }, { a: 5.13, b: 3.89 }, { a: 11.7, b: 1.41 }, { a: 17.3, b: 6.07 }, { a: 4.6, b: 2.9 }];
    var m = maxConst(L);
    return [{ a: m + 0.61, b: 0 }, { a: m + 2.37, b: 0 }, { a: 2 * m + 3.13, b: 0 }, { a: 5 * m + 7.7, b: 0 }];
  }
  M.essais = essais;
  M.plageLettres = function (L) {
    if (L.noms && L.noms.b) return { a: [4.2, 8.2, 6.4], b: [1.4, 3.4, 2.4] };
    var m = maxConst(L), lo = Math.max(2, m + 0.8);
    return { a: [lo, lo + 4, lo + 2.2] };
  };

  /* ---------- contrôle d'une mosaïque ---------- */
  var EPS = 1e-7;
  function lignes(v) { v.sort(function (a, b) { return a - b; }); var r = []; v.forEach(function (x) { if (!r.length || x - r[r.length - 1] > EPS) r.push(x); }); return r; }
  /* tuiles : [{ x, y, w, h (formes), s }] ; cadres : [{ x, y, w, h, s }] ou null (assemblage libre) */
  function cellules(tuiles, cadres, P) {
    var xs = [], ys = [], T = tuiles.map(function (t) { var x = val(t.x, P), y = val(t.y, P); return { x0: x, y0: y, x1: x + val(t.w, P), y1: y + val(t.h, P), s: t.s }; });
    var C = (cadres || []).map(function (c) { var x = val(c.x, P), y = val(c.y, P); return { x0: x, y0: y, x1: x + val(c.w, P), y1: y + val(c.h, P), s: c.s }; });
    T.concat(C).forEach(function (r) { xs.push(r.x0, r.x1); ys.push(r.y0, r.y1); });
    xs = lignes(xs); ys = lignes(ys);
    var out = [];
    for (var i = 0; i + 1 < xs.length; i++) for (var j = 0; j + 1 < ys.length; j++) {
      var cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2, n = 0, c = 0, couv = 0;
      T.forEach(function (r) { if (cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1) { n += r.s; couv++; } });
      C.forEach(function (r) { if (cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1) c += r.s; });
      out.push({ x0: xs[i], x1: xs[i + 1], y0: ys[j], y1: ys[j + 1], net: n, cible: c, couv: couv });
    }
    return out;
  }
  M.cellules = cellules;
  function verifierPavage(cadres, tuiles, P) {
    for (var k = 0; k < P.length; k++) {
      var cs = cellules(tuiles, cadres, P[k]);
      for (var i = 0; i < cs.length; i++) if (cs[i].net !== cs[i].cible) return { ok: false, P: P[k], cellule: cs[i] };
    }
    return { ok: true };
  }
  M.verifierPavage = verifierPavage;
  /* assemblage libre : la mosaïque doit être un rectangle plein (épaisseur 1), repéré en lettres */
  function verifierRectangle(tuiles, P) {
    if (!tuiles.length) return { ok: false };
    var bords = [];
    tuiles.forEach(function (t) { bords.push(t.x, add(t.x, t.w), t.y, add(t.y, t.h)); });
    var R = null;
    for (var k = 0; k < P.length; k++) {
      var cs = cellules(tuiles, null, P[k]), b = [Infinity, -Infinity, Infinity, -Infinity];
      cs.forEach(function (c) { if (c.net !== 0) { b[0] = Math.min(b[0], c.x0); b[1] = Math.max(b[1], c.x1); b[2] = Math.min(b[2], c.y0); b[3] = Math.max(b[3], c.y1); } });
      for (var i = 0; i < cs.length; i++) {
        var c = cs[i], dedans = c.x0 >= b[0] - EPS && c.x1 <= b[1] + EPS && c.y0 >= b[2] - EPS && c.y1 <= b[3] + EPS;
        if (c.net !== (dedans ? 1 : 0)) return { ok: false, P: P[k], cellule: c };
      }
      if (!R) {
        R = b.map(function (v) { var f = null; bords.forEach(function (l) { if (!f && Math.abs(val(l, P[k]) - v) < 1e-6) f = l; }); return f; });
        if (R.some(function (f) { return !f; })) return { ok: false };
      }
      for (var q = 0; q < 4; q++) if (Math.abs(val(R[q], P[k]) - b[q]) > 1e-6) return { ok: false, P: P[k] };
    }
    return { ok: true, w: sub(R[1], R[0]), h: sub(R[3], R[2]) };
  }
  M.verifierRectangle = verifierRectangle;

  /* ═════════════ v5 : deux conventions pour les carreaux fantômes ═════════════
     1. « par-dessus » (épaisseur nette) : un fantôme posé sur un carreau l'efface ; ce qui reste vaut 1 dans le rectangle.
     2. « côtés signés » (tuiles algébriques usuelles) : les carreaux sont juxtaposés en une grille ; chaque colonne et
        chaque rangée a un signe, et chaque carreau porte le signe (colonne) × (rangée). Le côté lu est la somme signée
        des longueurs : a + (−b) = a − b. L'aire nette vaut alors (somme signée des colonnes) × (somme signée des rangées).
     Critère commun : sur le plus petit rectangle qui contient la surface non nulle, l'épaisseur nette vaut c(x)·r(y),
     avec c et r égaux à +1 ou −1. Il contient les deux conventions (et leurs mélanges), et n'accepte rien de faux :
     l'aire nette est alors exactement le produit des deux côtés signés, contrôlé en polynômes. */
  function axe(tuiles, P, cle, dim) {
    var l = [];
    tuiles.forEach(function (t) { l.push(t[cle], add(t[cle], t[dim])); });
    l = l.map(function (f) { return { v: val(f, P), l: f }; }).sort(function (p, q) { return p.v - q.v; });
    var out = [], coinc = false;
    l.forEach(function (e) {
      var d = out[out.length - 1];
      if (d && e.v - d.v <= EPS) { if (!eq(d.l, e.l)) coinc = true; return; }
      out.push(e);
    });
    return { b: out, coinc: coinc };
  }
  function signeLin(l) { for (var i = 0; i < 3; i++) if (l[i]) return l[i] > 0 ? 1 : -1; return 0; }
  function oppLin(l) { return [-l[0], -l[1], -l[2]]; }
  /* colonnes (ou rangées) d'un morceau, avec leur signe : [{ l: longueur, s: ±1 }] */
  function tranches(bords, signes, i0, i1) {
    var out = [];
    for (var i = i0; i <= i1; i++) out.push({ l: sub(bords[i + 1].l, bords[i].l), s: signes[i] });
    return out;
  }
  function sommeSignee(tr) { var s = ZERO; tr.forEach(function (t) { s = t.s > 0 ? add(s, t.l) : sub(s, t.l); }); return s; }
  /* lecture d'une mosaïque pour des valeurs P des lettres */
  function lireMosaique(tuiles, P) {
    var AX = axe(tuiles, P, 'x', 'w'), AY = axe(tuiles, P, 'y', 'h'), X = AX.b, Y = AY.b, nx = X.length - 1, ny = Y.length - 1;
    var net = [], couv = [], maxCouv = 0, epais = false, negatif = false, i, j;
    var T = tuiles.map(function (t) { var x = val(t.x, P), y = val(t.y, P); if (t.s < 0) negatif = true; return { x0: x, y0: y, x1: x + val(t.w, P), y1: y + val(t.h, P), s: t.s }; });
    for (i = 0; i < nx; i++) {
      net.push([]); couv.push([]);
      var cx = (X[i].v + X[i + 1].v) / 2;
      for (j = 0; j < ny; j++) {
        var cy = (Y[j].v + Y[j + 1].v) / 2, n = 0, c = 0;
        T.forEach(function (r) { if (cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1) { n += r.s; c++; } });
        net[i].push(n); couv[i].push(c); if (c > maxCouv) maxCouv = c; if (Math.abs(n) > 1) epais = true;
      }
    }
    /* morceaux : cases d'épaisseur nette non nulle, reliées par un côté */
    var vu = [], comps = [];
    for (i = 0; i < nx; i++) { vu.push([]); for (j = 0; j < ny; j++) vu[i].push(false); }
    for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) {
      if (vu[i][j] || !net[i][j]) continue;
      var pile = [[i, j]], b = [i, i, j, j], nb = 0; vu[i][j] = true;
      while (pile.length) {
        var q = pile.pop(); nb++;
        b[0] = Math.min(b[0], q[0]); b[1] = Math.max(b[1], q[0]); b[2] = Math.min(b[2], q[1]); b[3] = Math.max(b[3], q[1]);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var u = q[0] + d[0], v = q[1] + d[1];
          if (u >= 0 && v >= 0 && u < nx && v < ny && !vu[u][v] && net[u][v]) { vu[u][v] = true; pile.push([u, v]); }
        });
      }
      comps.push({ i0: b[0], i1: b[1], j0: b[2], j1: b[3], nb: nb });
    }
    comps.forEach(function (K) {
      K.plein = K.nb === (K.i1 - K.i0 + 1) * (K.j1 - K.j0 + 1);
      for (var u = K.i0; u <= K.i1 && K.plein; u++) for (var v = K.j0; v <= K.j1; v++) if (Math.abs(net[u][v]) !== 1) { K.plein = false; break; }
      K.x0 = X[K.i0].l; K.x1 = X[K.i1 + 1].l; K.y0 = Y[K.j0].l; K.y1 = Y[K.j1 + 1].l;
      if (!K.plein) return;
      var c = [], r = [];
      for (u = K.i0; u <= K.i1; u++) c[u] = net[u][K.j0];
      for (v = K.j0; v <= K.j1; v++) r[v] = net[K.i0][v] * c[K.i0];
      K.sep = true;
      for (u = K.i0; u <= K.i1 && K.sep; u++) for (v = K.j0; v <= K.j1; v++) if (net[u][v] !== c[u] * r[v]) { K.sep = false; break; }
      if (!K.sep) return;
      var tc = tranches(X, c, K.i0, K.i1), tr = tranches(Y, r, K.j0, K.j1), W = sommeSignee(tc), H = sommeSignee(tr);
      /* un seul choix de signes à l'échelle près de (−1)·(−1) : le côté horizontal est écrit avec un premier terme positif */
      if (signeLin(W) < 0) { W = oppLin(W); H = oppLin(H); tc.forEach(function (t) { t.s = -t.s; }); tr.forEach(function (t) { t.s = -t.s; }); }
      K.w = W; K.h = H; K.colonnes = tc; K.rangees = tr;
      K.signe = tc.some(function (t) { return t.s < 0; }) || tr.some(function (t) { return t.s < 0; });
    });
    return { comps: comps, epais: epais, maxCouv: maxCouv, negatif: negatif, jux: negatif && maxCouv <= 1, coinc: AX.coinc || AY.coinc };
  }
  M.lireMosaique = lireMosaique;
  function aireTuiles(tuiles) { var a = {}; tuiles.forEach(function (t) { a = padd(a, aireTuile(t)); }); return a; }
  function aireLin(w, h) { return pmul(polyLin(w), polyLin(h)); }
  /* un morceau (côtés signés W, H) réalise-t-il le cadre f ? mêmes côtés, à l'ordre et au facteur (−1)·(−1) près */
  function realise(K, f) {
    var s = f.s || 1, ok = false;
    [[f.w, f.h], [f.h, f.w]].forEach(function (p) {
      [1, -1].forEach(function (sg) {
        var a = sg > 0 ? p[0] : oppLin(p[0]), b = sg * s > 0 ? p[1] : oppLin(p[1]);
        if (eq(K.w, a) && eq(K.h, b)) ok = true;
      });
    });
    return ok;
  }
  function apparier(comps, cadres) {
    if (comps.length !== cadres.length) return false;
    var pris = [];
    function rec(k) {
      if (k === comps.length) return true;
      for (var q = 0; q < cadres.length; q++) if (!pris[q] && realise(comps[k], cadres[q])) { pris[q] = 1; if (rec(k + 1)) return true; pris[q] = 0; }
      return false;
    }
    return rec(0);
  }
  /* contrôle complet. tuiles : [{ x, y, w, h, s }] ; cadres : commande à paver, ou null (assemblage) ;
     cible : polynôme de l'aire demandée ; Ps : valeurs d'essai (la première sert au diagnostic : c'est ce que l'élève voit).
     Réponse : { ok, w, h, mode, morceaux } ou { ok: false, diag, ... } avec diag parmi
     valeurs | epaisseur | morceaux | trous | signes | aire | cotes | incomplet */
  function verifierMosaique(tuiles, cadres, cible, Ps) {
    if (!tuiles.length) return { ok: false, diag: 'incomplet' };
    var assemblage = !cadres, lectures = [], valides = [], sig0 = null, stable = true, k;
    for (k = 0; k < Ps.length; k++) {
      var P = Ps[k], Lm = lireMosaique(tuiles, P), v = false, sig = null;
      if (assemblage) {
        if (Lm.comps.length === 1 && Lm.comps[0].sep) { v = true; sig = Lm.comps[0].w.join() + '/' + Lm.comps[0].h.join(); }
      } else {
        var cs = cellules(tuiles, cadres, P), sup = true;
        for (var i = 0; i < cs.length; i++) if (cs[i].net !== cs[i].cible) { sup = false; break; }
        if (sup) { v = true; sig = 'sup'; }
        else if (Lm.comps.length && Lm.comps.every(function (K) { return K.sep; }) && apparier(Lm.comps, cadres)) { v = true; sig = Lm.comps.map(function (K) { return K.w.join() + '/' + K.h.join(); }).join(';'); }
      }
      lectures.push(Lm); valides.push(v);
      /* les côtés lus doivent être les mêmes pour toutes les valeurs génériques (une valeur où deux bords distincts coïncident ne compte pas) */
      if (v && !Lm.coinc) { if (sig0 === null) sig0 = sig; else if (sig !== sig0) stable = false; }
    }
    var tous = valides.every(Boolean), aucun = !valides.some(Boolean), L0 = lectures[0];
    var base = { epais: L0.epais, jux: L0.jux, maxCouv: L0.maxCouv };
    function rep(o) { for (var q in base) if (!(q in o)) o[q] = base[q]; return o; }
    if (tous && stable) {
      var ref = null; for (k = 0; k < lectures.length; k++) if (!lectures[k].coinc) { ref = lectures[k]; break; }
      ref = ref || L0;
      var aire = aireTuiles(tuiles);
      if (!peq(aire, cible)) return rep({ ok: false, diag: 'aire', aire: aire });   /* garde-fou : ne peut pas arriver si la lecture est juste */
      var mode = ref.maxCouv > 1 ? (ref.comps.some(function (K) { return K.signe; }) ? 'mixte' : 'superposition') : (ref.comps.some(function (K) { return K.signe; }) ? 'signes' : 'simple');
      if (assemblage) {
        var K0 = ref.comps[0];
        if (!peq(aireLin(K0.w, K0.h), cible)) return rep({ ok: false, diag: 'aire', aire: aire });
        return rep({ ok: true, w: K0.w, h: K0.h, mode: mode, morceaux: ref.comps });
      }
      if (sig0 === 'sup') mode = ref.maxCouv > 1 ? 'superposition' : 'simple';
      return rep({ ok: true, mode: mode, morceaux: sig0 === 'sup' ? [] : ref.comps });
    }
    if (!aucun) {   /* juste pour certaines valeurs : vrai, et seulement dans ce cas */
      for (k = 0; k < valides.length; k++) if (!valides[k]) break;
      return rep({ ok: false, diag: 'valeurs', P: Ps[Math.min(k, Ps.length - 1)] });
    }
    /* diagnostic sur ce que l'élève voit */
    var comps = L0.comps, aireT = aireTuiles(tuiles), aireOk = peq(aireT, cible);
    if (L0.epais) return rep({ ok: false, diag: 'epaisseur', aireOk: aireOk });
    if (!comps.length) return rep({ ok: false, diag: assemblage ? 'trous' : 'incomplet', aireOk: aireOk });
    if (assemblage && comps.length > 1) return rep({ ok: false, diag: 'morceaux', aireOk: aireOk });
    if (comps.some(function (K) { return !K.plein; })) return rep({ ok: false, diag: assemblage ? 'trous' : 'incomplet', aireOk: aireOk });
    if (comps.some(function (K) { return !K.sep; })) return rep({ ok: false, diag: 'signes', aireOk: aireOk });
    if (!aireOk) return rep({ ok: false, diag: 'aire', aire: aireT, morceaux: comps, aireOk: false });
    if (!assemblage && comps.length !== cadres.length) return rep({ ok: false, diag: 'morceaux', aireOk: true, morceaux: comps });
    return rep({ ok: false, diag: 'cotes', morceaux: comps, aireOk: true });
  }
  M.verifierMosaique = verifierMosaique;
  M.aireTuiles = aireTuiles;
  /* écriture d'un côté lu avec ses signes : a+(−b) = a−b */
  M.txtCoteSigne = function (tr, noms) {
    var t = tr.map(function (x, i) {
      var e = txtLin(x.l, noms); if (!pur(x.l)) e = '(' + e + ')';
      if (x.s > 0) return (i ? '+' : '') + e;
      return i ? '+(-' + e + ')' : '-' + e;
    }).join('');
    var r = txtLin(sommeSignee(tr), noms);
    return t === r ? r : t + '=' + r;
  };

  /* ---------- recettes : découpages des côtés en segments signés ---------- */
  function partitions(n, lens, max) {
    var out = [];
    (function rec(r, i, cur) {
      if (out.length > 400) return;
      if (r === 0) { out.push(cur.slice()); return; }
      if (cur.length >= (max || 14)) return;
      for (var k = i; k < lens.length; k++) if (lens[k] <= r) { cur.push(lens[k]); rec(r - lens[k], k, cur); cur.pop(); }
    })(n, 0, []);
    return out;
  }
  function longueurs(tuiles) {
    var L = [[], [], []];
    tuiles.forEach(function (t) { [t.w, t.h].forEach(function (l) { for (var i = 0; i < 3; i++) if (pur(l) && l[i] > 0 && L[i].indexOf(l[i]) < 0) L[i].push(l[i]); }); });
    L.forEach(function (x) { x.sort(function (a, b) { return b - a; }); });
    return L;
  }
  function decoupages(cote, lens) {
    var res = [[]];
    for (var i = 0; i < 3; i++) {
      var m = cote[i]; if (!m) continue;
      var ps = partitions(Math.abs(m), lens[i]); if (!ps.length) return [];
      var nv = [];
      res.forEach(function (r) { ps.forEach(function (p) { nv.push(r.concat(p.map(function (k) { var l = [0, 0, 0]; l[i] = k; return { l: l, s: m > 0 ? 1 : -1 }; }))); }); });
      res = nv.slice(0, 600);
    }
    return res;
  }
  function placerCote(segs) {
    var pos = ZERO, out = [];
    segs.forEach(function (g) { if (g.s > 0) { out.push({ a: pos, l: g.l, s: 1 }); pos = add(pos, g.l); } });
    segs.forEach(function (g) { if (g.s < 0) { pos = sub(pos, g.l); out.push({ a: pos, l: g.l, s: -1 }); } });
    return out;
  }
  /* découpage grossier d'un côté : un segment par composante (x+4 → x, 4 ; a−2b → a, −2b) */
  function grossier(cote) { var out = []; for (var i = 0; i < 3; i++) if (cote[i]) { var l = [0, 0, 0]; l[i] = Math.abs(cote[i]); out.push({ l: l, s: cote[i] > 0 ? 1 : -1 }); } return out; }
  /* une commande « paver » = des cellules (produit des découpages grossiers), chacune pavée par une grille de tuiles :
     options d'une cellule u × v = découpages de u et de v en longueurs du stock */
  function cellulesCommande(C) {
    var cel = [];
    C.cadres.forEach(function (cad) {
      var pa = placerCote(grossier(cad.w)), pb = placerCote(grossier(cad.h));
      pa.forEach(function (u) { pb.forEach(function (v) { cel.push({ x: add(cad.x, u.a), y: add(cad.y, v.a), w: u.l, h: v.l, s: u.s * v.s * cad.s }); }); });
    });
    return cel;
  }
  function optionsCellule(c, lens) {
    var out = [], dW = decoupages(c.w, lens), dH = decoupages(c.h, lens);
    dW.forEach(function (a) { dH.forEach(function (b) {
      var pa = placerCote(a), pb = placerCote(b), compte = {}, pose = [];
      pa.forEach(function (u) { pb.forEach(function (v) { var k = cleTuile(u.l, v.l, c.s); compte[k] = (compte[k] || 0) + 1; pose.push({ x: add(c.x, u.a), y: add(c.y, v.a), w: u.l, h: v.l, s: c.s }); }); });
      out.push({ n: pose.length, compte: compte, pose: pose });
    }); });
    return out.sort(function (p, q) { return p.n - q.n; });
  }
  function recettes(C, tuilesDispo) {
    var lens = longueurs(tuilesDispo);
    return cellulesCommande(C).map(function (c) { return optionsCellule(c, lens); });
  }
  M.recettes = recettes;
  function tient(compte, stock) { for (var k in compte) if (!stock[k] || stock[k].n < compte[k]) return false; return true; }
  function oter(stock, compte, s) { for (var k in compte) stock[k].n -= s * compte[k]; }

  /* ---------- assemblage : retrouver un rectangle (côtés en lettres) avec exactement le sac + des paires nulles ---------- */
  function assemblages(C, noms) {
    var tuiles = [], aire = {};
    for (var k in C.sac) { var e = C.sac[k]; tuiles.push(e.t); aire = padd(aire, pmul(aireTuile(e.t), { '0,0': e.n })); }
    C.paires.forEach(function (p) { tuiles.push({ w: p.w, h: p.h, s: 1 }); });
    var lens = longueurs(tuiles), cands = [], deuxLettres = !!(noms && noms.b);
    var R = deuxLettres ? [0, 1, 2, 3] : [0, 1, 2, 3, 4], Rc = [-12, -11, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    var formes = [];
    R.forEach(function (p) { (deuxLettres ? [-3, -2, -1, 0, 1, 2, 3] : [0]).forEach(function (q) { (deuxLettres ? [0] : Rc).forEach(function (c) { if (p || q || c) formes.push([p, q, c]); }); }); });
    formes.forEach(function (W) { formes.forEach(function (H) {
      if (cleDims(W) > cleDims(H)) return;
      if (!peq(pmul(polyLin(W), polyLin(H)), aire)) return;
      var ok = true; [W, H].forEach(function (l) { if (l[0] < 0 || (l[0] === 0 && l[1] < 0) || (l[0] === 0 && l[1] === 0 && l[2] <= 0)) ok = false; });
      if (ok) cands.push({ w: W, h: H });
    }); });
    var res = [];
    cands.forEach(function (f) {
      aplatir(recettes({ cadres: [{ w: f.w, h: f.h, s: 1, x: ZERO, y: ZERO }] }, tuiles)).forEach(function (r) {
        var reste = {}, k; for (k in r.compte) reste[k] = r.compte[k];
        for (k in C.sac) { reste[k] = (reste[k] || 0) - C.sac[k].n; }
        var nbP = 0, bon = true;
        C.paires.forEach(function (p) { var kp = cleTuile(p.w, p.h, 1), km = cleTuile(p.w, p.h, -1); var a = reste[kp] || 0; if (a !== (reste[km] || 0) || a < 0) bon = false; nbP += a; reste[kp] = 0; reste[km] = 0; });
        for (k in reste) if (reste[k]) bon = false;
        if (bon) res.push({ w: f.w, h: f.h, paires: nbP, n: r.n, pose: r.pose });
      });
    });
    return res.sort(function (a, b) { return a.n - b.n; });
  }
  M.assemblages = assemblages;
  function aplatir(cels) {
    var res = [{ n: 0, compte: {}, pose: [] }];
    cels.forEach(function (opts) {
      var nv = [];
      res.forEach(function (r) { opts.slice(0, 12).forEach(function (o) { var c = {}, k; for (k in r.compte) c[k] = r.compte[k]; for (k in o.compte) c[k] = (c[k] || 0) + o.compte[k]; nv.push({ n: r.n + o.n, compte: c, pose: r.pose.concat(o.pose) }); }); });
      res = nv.slice(0, 3000);
    });
    return res;
  }

  /* ---------- analyse d'un niveau : faisabilité avec le stock partagé, nombre minimal de tuiles par commande ---------- */
  function analyser(L) {
    var dispo = []; for (var k in L.stock) dispo.push(L.stock[k].t);
    var parC = L.commandes.map(function (C) {
      if (C.type === 'assembler') { var a = assemblages(C, L.noms); return { assemblage: a, min: a.length ? a[0].n : Infinity }; }
      var cels = recettes(C, dispo).map(function (opts) { return opts.filter(function (o) { return tient(o.compte, L.stock); }); });
      var mn = 0; cels.forEach(function (o) { mn += o.length ? o[0].n : Infinity; });
      return { cels: cels, min: mn };
    });
    /* répartition du stock (profondeur d'abord sur commandes puis cellules, borne par le minimum restant) */
    var stock = {}; for (k in L.stock) stock[k] = { n: L.stock[k].n };
    var reste = [], acc = 0; for (var i = parC.length - 1; i >= 0; i--) { acc += parC[i].min; reste[i] = acc; }
    var meilleur = Infinity, choix = null, cur = [], noeuds = 0, parCmd = [];
    (function rec(i, j, tot) {
      if (++noeuds > 200000) return;
      if (i === parC.length) { if (tot < meilleur) { meilleur = tot; choix = parCmd.map(function (p) { return { pose: [].concat.apply([], p.map(function (o) { return o.pose; })), w: p.w, h: p.h }; }); } return; }
      var c = parC[i];
      if (tot + reste[i] >= meilleur) return;
      if (c.assemblage) { if (!c.assemblage.length) return; parCmd[i] = [c.assemblage[0]]; parCmd[i].w = c.assemblage[0].w; parCmd[i].h = c.assemblage[0].h; rec(i + 1, 0, tot + c.min); return; }
      if (j === 0) parCmd[i] = [];
      if (j === c.cels.length) { rec(i + 1, 0, tot); return; }
      var opts = c.cels[j];
      for (var q = 0; q < opts.length; q++) {
        var o = opts[q]; if (!tient(o.compte, stock)) continue;
        oter(stock, o.compte, 1); parCmd[i][j] = o; rec(i, j + 1, tot + o.n); oter(stock, o.compte, -1);
      }
      parCmd[i].length = j;
    })(0, 0, 0);
    return { faisable: meilleur < Infinity, total: meilleur, mins: parC.map(function (c) { return c.min; }), choix: choix, noeuds: noeuds };
  }
  M.analyser = analyser;

  /* ---------- exclusions (DS, rattrapages, DM) ---------- */
  function fnv(str) { var h = 0x811c9dc5; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + (h >>> 0).toString(16)).slice(-8); }
  function exclus(h) { var E = (racine.SigmaExclusions || ''); for (var i = 0; i < E.length; i += 8) if (E.substr(i, 8) === h) return true; return false; }
  function clePoly(p) { /* polynôme en x seul (b absent), au moins deux termes */
    var ks = Object.keys(p); if (ks.length < 2 || ks.some(function (k) { return k.split(',')[1] !== '0'; })) return null;
    var deg = 0; ks.forEach(function (k) { deg = Math.max(deg, +k.split(',')[0]); });
    var c = []; for (var i = 0; i <= deg; i++) c.push(p[i + ',0'] || 0);
    return 'P:' + c.join(',');
  }
  function niveauExclu(L) {
    if (L.noms && L.noms.b) return false;
    if (L.fixe) return L.commandes.some(function (C) { var e = C.cadres[0]; return [M.val(e.w, { a: L.fixe.a, b: 0 }), M.val(e.h, { a: L.fixe.a, b: 0 })].some(function (v) { return exclus(fnv('N:' + v)); }); });
    return L.commandes.some(function (C) {
      var polys = [];
      if (C.type === 'assembler') { var a = {}; for (var k in C.sac) a = padd(a, pmul(aireTuile(C.sac[k].t), { '0,0': C.sac[k].n })); polys.push(a); }
      else { var tot = {}; C.cadres.forEach(function (f) { var p = aireCadre(f); polys.push(p); tot = padd(tot, p, f.s); }); polys.push(tot); }
      return polys.some(function (p) { var k = clePoly(p); return k && exclus(fnv(k)); });
    });
  }
  M.fnv = fnv; M.niveauExclu = niveauExclu; M.clePoly = clePoly;

  /* ---------- hasard reproductible (même algorithme que Atelier.rng) ---------- */
  function rng(graine) {
    var s = graine >>> 0;
    var f = function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.entier = function (a, b) { return a + Math.floor(f() * (b - a + 1)); };
    f.choix = function (l) { return l[Math.floor(f() * l.length)]; };
    return f;
  }
  M.rng = rng;

  /* ---------- générateur de niveaux (sans fin, défi du jour, codes) ---------- */
  var CLIENTS = ['Amina', 'Kofi', 'Zara', 'Malik', 'Léa', 'Lucas', 'Sofia', 'Hugo', 'Mei', 'Arjun', 'Yuki', 'Kenji', 'Priya', 'Ravi', 'Luna', 'Diego', 'Maya', 'Mateo', 'Isabel', 'Noah', 'Leilani', 'Omar', 'Yasmin', 'Karim', 'Nour', 'Sami', 'Ayana', 'Idris', 'Paloma', 'Tane'];
  M.CLIENTS = CLIENTS;
  function g(n) { return (n > 0 ? '+' : '') + n; }
  function ligne(p, q) { return (p === 1 ? '' : p) + 'x' + (q ? g(q) : ''); }
  function commandeAuHasard(r, d) {
    var pmax = d < 4 ? 1 : d < 9 ? 2 : 3, qmax = Math.min(7, 2 + Math.floor(d / 2));
    var p = r.entier(1, pmax), q = r.entier(1, qmax), s = r.entier(1, qmax);
    var fam = ['carre+', 'carre-', 'conj'];
    if (d >= 3) fam.push('assembler');
    if (d >= 5) fam.push('produit');
    if (d >= 7) fam.push('somme');
    if (d >= 6) fam.push('commun');
    var f = r.choix(fam), C = { client: r.choix(CLIENTS) }, tuiles = [];
    var X = (p === 1 ? '' : p) + 'x';
    if (f === 'carre+' || f === 'carre-' || f === 'conj' || f === 'produit') {
      var q1 = f === 'carre-' ? -q : q, q2 = f === 'carre+' ? q : f === 'carre-' ? -q : f === 'conj' ? -q : (r.entier(0, 1) ? s : -s);
      if (f === 'produit' && q2 === q1) q2 = q1 + 1;
      C.type = 'paver'; C.cadres = [ligne(p, q1) + '|' + ligne(p, q2)];
      tuiles = [X + '|' + X, (q1 < 0 ? '-' : '') + X + '|' + Math.abs(q1), (q2 < 0 ? '-' : '') + X + '|' + Math.abs(q2), (q1 * q2 < 0 ? '-' : '') + Math.abs(q1) + '|' + Math.abs(q2)];
    } else if (f === 'somme') {
      var a1 = r.entier(1, 5), a2 = r.entier(1, 4);
      C.type = 'paver'; C.cadres = ['x+' + a1 + '|x+' + a1, '-x-' + a2 + '|x-' + a2];
      tuiles = ['x|x', 'x|' + a1, 'x|' + a1, a1 + '|' + a1, '-x|x', 'x|' + a2, 'x|' + a2, '-' + a2 + '|' + a2];
    } else if (f === 'commun') {
      var k = r.entier(2, 4), m = r.entier(1, 3);
      C.type = 'assembler'; C.sac = ['x|x:' + k, 'x|1:' + k * m]; C.paires = [];
    } else {
      var sq = r.choix(['+', '-', 'c']);
      C.type = 'assembler';
      if (sq === '+') { C.sac = [X + '|' + X + ':1', X + '|' + q + ':2', q + '|' + q + ':1']; C.paires = []; }
      else if (sq === '-') { C.sac = [X + '|' + X + ':1', '-' + X + '|' + q + ':2', q + '|' + q + ':1']; C.paires = []; }
      else { C.sac = [X + '|' + X + ':1', '-' + q + '|' + q + ':1']; C.paires = [X + '|' + q]; }
    }
    return { C: C, tuiles: tuiles };
  }
  M.generer = function (graine, d) {
    d = Math.max(1, d | 0);
    for (var essai = 0; essai < 80; essai++) {
      var r = rng((graine + essai * 7919) >>> 0), n = Math.min(4, 2 + Math.floor(d / 6)), cmds = [], stock = {}, vus = {}, N;
      if (d >= 4 && r() < 0.2) {                         /* niveau de calcul malin : un nombre rond joue le rôle de x */
        var base = r.choix([10, 20, 30, 40, 50, 60, 70, 100, 200, 1000]), kinds = ['+', '-', 'c'], nb = 2 + (d >= 10 ? 1 : 0), mauvais = false;
        for (var i = 0; i < nb; i++) {
          var e = r.entier(1, d < 8 ? 2 : 3), kind = kinds[(i + r.entier(0, 2)) % 3], cle = kind + e;
          if (vus[cle]) { i--; if (Object.keys(vus).length > 8) break; continue; } vus[cle] = 1;
          var nombres = kind === '+' ? [base + e] : kind === '-' ? [base - e] : [base - e, base + e];
          if (nombres.some(function (v) { return exclus(fnv('N:' + v)); })) mauvais = true;
          cmds.push({ type: 'paver', client: r.choix(CLIENTS), malin: { kind: kind, e: e, base: base }, cadres: [kind === '+' ? 'x+' + e + '|x+' + e : kind === '-' ? 'x-' + e + '|x-' + e : 'x-' + e + '|x+' + e] });
          var T = kind === '+' ? ['x|x', 'x|' + e, 'x|' + e, e + '|' + e] : kind === '-' ? ['x|x', '-x|' + e, '-x|' + e, e + '|' + e] : ['x|x', 'x|' + e, '-x|' + e, '-' + e + '|' + e];
          T.forEach(function (t) { stock[t] = (stock[t] || 0) + 1; });
        }
        if (mauvais) continue;
        N = { id: 'gen-' + graine + '-' + d, titre: 'Calcul malin', noms: { a: 'x' }, d: d, fixe: { a: base }, chrono: d >= 6 ? Math.round((50 + 35 * cmds.length) * serre(d)) : 0, commandes: cmds,
          stock: Object.keys(stock).map(function (k) { return k + ':' + stock[k]; }) };
      } else {
        for (var j = 0; j < n; j++) {
          var o = commandeAuHasard(r, d), cl = JSON.stringify(o.C.cadres || o.C.sac);
          if (vus[cl]) { j--; if (Object.keys(vus).length > 30) break; continue; } vus[cl] = 1;
          cmds.push(o.C);
          o.tuiles.forEach(function (t) { stock[t] = (stock[t] || 0) + 1; });
        }
        /* petites tuiles en plus : d'autres recettes sont possibles ; à partir de d = 8, une grande tuile manque : il faut une recette de rechange */
        var extra = Math.max(0, 6 - Math.floor(d / 3));
        if (cmds.some(function (c) { return c.type !== 'assembler'; })) { stock['x|1'] = (stock['x|1'] || 0) + extra + 2; stock['1|1'] = (stock['1|1'] || 0) + extra + 3; }
        if (d >= 8) { var gr = Object.keys(stock).filter(function (k) { return /^x\|[2-9]$/.test(k) && stock[k] > 0; }); if (gr.length) stock[r.choix(gr)]--; }
        N = { id: 'gen-' + graine + '-' + d, titre: titreGen(r, d), noms: { a: 'x' }, d: d,
          chrono: d >= 4 ? Math.round((45 + 40 * cmds.length + 10 * cmds.filter(function (c) { return c.type === 'assembler'; }).length) * serre(d)) : 0,
          commandes: cmds, stock: Object.keys(stock).filter(function (k) { return stock[k] > 0; }).map(function (k) { return k + ':' + stock[k]; }) };
      }
      var L = lireNiveau(N);
      if (niveauExclu(L)) continue;
      var an = analyser(L);
      if (!an.faisable || an.noeuds > 50000) continue;
      N.essai = essai;
      return N;
    }
    return null;
  };
  /* le chrono se resserre avec la difficulté (jusqu'à 55 % du temps de départ) */
  function serre(d) { return Math.max(0.55, 1 - 0.025 * Math.max(0, d - 4)); }
  var MOTS1 = ['Le comptoir', 'La terrasse', 'Le patio', 'La fontaine', 'Le hall', 'La galerie', 'Le préau', 'La cour'], MOTS2 = ['du matin', 'des grands jours', 'en couleurs', 'sans fin', 'des amis', 'qui brille', 'secret', 'du soir'];
  function titreGen(r, d) { return r.choix(MOTS1) + ' ' + r.choix(MOTS2); }


  /* ═════════════ v4 : devis (pronostic avant de paver) et diagnostic des erreurs ═════════════
     Le devis demande la forme développée réduite (commande à paver) ou la forme factorisée (sac à assembler).
     Chaque mauvaise option correspond à UNE erreur précise et classique ; le choix de l'élève est donc un diagnostic. */
  var ERREURS = {
    double: { nom: 'Rectangles oubliés (double produit)', explication: 'En développant, chaque terme du premier facteur multiplie chaque terme du second : la figure contient aussi les rectangles. Par exemple, le carré de côté $a+b$ contient $a^2$, $b^2$ et deux rectangles $ab$ : $(a+b)^2=a^2+2ab+b^2$, et non $a^2+b^2$.' },
    signe: { nom: 'Erreur de signe', explication: '$(a-b)^2=a^2-2ab+b^2$ : le double produit prend le signe moins ; le carré $b^2$, lui, reste positif. Et $(a+b)(a-b)=a^2-b^2$ : là, $b^2$ prend le signe moins.' },
    confusion: { nom: 'Confusion entre $(a-b)^2$ et $a^2-b^2$', explication: '$(a-b)^2=a^2-2ab+b^2$, alors que $a^2-b^2=(a-b)(a+b)$ : le carré d’une différence n’est pas une différence de carrés.' },
    coef: { nom: 'Coefficient oublié dans le carré', explication: '$(2x)^2=2x\\times 2x=4x^2$ : le coefficient de $x$ est lui aussi élevé au carré.' },
    commun: { nom: 'Facteur commun mal mis en facteur', explication: 'Pour factoriser $3x^2+6x$ par $3x$, on divise chaque terme par $3x$ : $3x^2+6x=3x(x+2)$.' },
    moins: { nom: 'Signe moins devant une parenthèse', explication: '$-(x-3)^2=-(x^2-6x+9)=-x^2+6x-9$ : le signe moins change le signe de chaque terme.' }
  };
  M.ERREURS = ERREURS;
  function base(noms) { var ab = !!(noms && noms.b); return { ab: ab, UU: '2,0', UV: ab ? '1,1' : '1,0', VV: ab ? '0,2' : '0,0' }; }
  function comp(l, B) { return [l[0], B.ab ? l[1] : l[2]]; }
  function mk(p, q, B) { return B.ab ? [p, q, 0] : [p, 0, q]; }
  function pol(c, B) { var r = {}; r[B.UU] = c[0]; r[B.UV] = (r[B.UV] || 0) + c[1]; r[B.VV] = (r[B.VV] || 0) + c[2]; return pnet(r); }
  function smul(p, k) { var r = {}; for (var x in p) r[x] = p[x] * k; return pnet(r); }
  function pgcdE(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  /* variantes fautives d'un cadre (w × h), avant le signe du cadre */
  function variantesCadre(f, B) {
    var w = comp(f.w, B), h = comp(f.h, B), uu = w[0] * h[0], uv = w[0] * h[1] + w[1] * h[0], vv = w[1] * h[1], out = [];
    var carre = eq(f.w, f.h), conj = w[0] === h[0] && w[1] === -h[1] && w[1] !== 0;
    if (!uu || !vv) return out;
    if (uv) {
      out.push({ c: [uu, 0, vv], t: 'double' });
      if (carre && uv % 2 === 0) out.push({ c: [uu, uv / 2, vv], t: 'double' });
      out.push({ c: [uu, -uv, vv], t: 'signe' });
      if (carre && w[1] < 0) { out.push({ c: [uu, uv, -vv], t: 'signe' }); out.push({ c: [uu, 0, -vv], t: 'confusion' }); }
    }
    if (conj) { out.push({ c: [uu, -2 * Math.abs(w[0] * w[1]), -vv], t: 'confusion' }); out.push({ c: [uu, 0, -vv], t: 'signe' }); }
    if (carre && Math.abs(w[0]) !== 1) out.push({ c: [w[0], uv, vv], t: 'coef' });
    if (conj && Math.abs(w[0]) !== 1) out.push({ c: [w[0], 0, vv], t: 'coef' });
    return out;
  }
  function melange(l, graine) { var r = rng(graine >>> 0), a = l.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function hashStr(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  /* retient la bonne réponse + au plus 3 distracteurs, de types variés (un type ciblé passe en premier) */
  function choisirOptions(bonne, vars, cible, cleMel, bonnePoly, bonneWH) {
    var vus = {}, ops = [], parType = {};
    vus[bonne] = 1;
    vars.forEach(function (v) { if (vus[v.tex]) return; var kp = v.poly && clePoly(v.poly); if (kp && exclus(fnv(kp))) return;   /* jamais une expression de DS, rattrapage ou DM, même fausse */ vus[v.tex] = 1; (parType[v.t] = parType[v.t] || []).push(v); });
    var types = Object.keys(parType); if (cible && parType[cible]) types = [cible].concat(types.filter(function (t) { return t !== cible; }));
    var k = 0; while (ops.length < 3 && types.some(function (t) { return parType[t].length; })) { var t = types[k % types.length]; if (parType[t].length) ops.push(parType[t].shift()); k++; }
    if (ops.length < 2) return null;
    return melange([{ tex: bonne, t: null, poly: bonnePoly, w: bonneWH && bonneWH.w, h: bonneWH && bonneWH.h }].concat(ops.map(function (v) { return { tex: v.tex, t: v.t, poly: v.poly, w: v.w, h: v.h }; })), hashStr(cleMel + bonne));
  }
  M.devis = function (C, L, cible) {
    var B = base(L.noms), noms = L.noms;
    if (L.fixe || C.malin) return null;
    if (C.type !== 'assembler') {
      var tot = {}; C.cadres.forEach(function (f) { tot = padd(tot, aireCadre(f), f.s); });
      if (Object.keys(tot).length < 2) return null;
      var bonne = txtPoly(tot, noms), vars = [];
      C.cadres.forEach(function (f) {
        var reste = padd(tot, aireCadre(f), -f.s);
        variantesCadre(f, B).forEach(function (v) { var pv = padd(reste, smul(pol(v.c, B), f.s)); vars.push({ tex: txtPoly(pv, noms), t: v.t, poly: pv }); });
        if (f.s < 0) {
          var P = aireCadre(f), ks = Object.keys(P).sort(function (u, v) { return (+v.split(',')[0]) - (+u.split(',')[0]); }), W = {};
          ks.forEach(function (k2, i) { W[k2] = i === 0 ? -P[k2] : P[k2]; });
          vars.push({ tex: txtPoly(padd(reste, W), noms), t: 'moins', poly: padd(reste, W) });
          vars.push({ tex: txtPoly(padd(reste, P), noms), t: 'moins', poly: padd(reste, P) });
        }
      });
      var ops = choisirOptions(bonne, vars, cible || (C.cadres.some(function (f) { return f.s < 0; }) ? 'moins' : null), 'p' + C.cadres.map(function (f) { return f.w + '/' + f.h + '/' + f.s; }).join(';'), tot);
      return ops ? { poly: tot, genre: 'developper', question: 'Le devis : quelle est l’aire, développée et réduite ?', bonne: bonne, options: ops, expression: null } : null;
    }
    /* assembler : forme factorisée */
    var P2 = {}; for (var k in C.sac) P2 = padd(P2, pmul(aireTuile(C.sac[k].t), { '0,0': C.sac[k].n }));
    var uu = P2[B.UU] || 0, uv = P2[B.UV] || 0, vv = P2[B.VV] || 0, n = Object.keys(P2).length;
    var r = function (v) { var s = Math.round(Math.sqrt(Math.abs(v))); return s * s === Math.abs(v) ? s : 0; };
    var tc = function (w, h) { return txtCadre({ w: w, h: h }, noms); };
    var opt = function (w, h, t) { return { tex: tc(w, h), t: t, poly: pmul(polyLin(w), polyLin(h)), w: w, h: h }; };
    var bonneWH = null;
    var bonne2 = null, v2 = [];
    if (n === 3 && uu > 0 && vv > 0 && r(uu) && r(vv) && Math.abs(uv) === 2 * r(uu) * r(vv)) {
      var p = r(uu), q = r(vv) * (uv > 0 ? 1 : -1);
      bonne2 = tc(mk(p, q, B), mk(p, q, B)); bonneWH = { w: mk(p, q, B), h: mk(p, q, B) };
      v2.push(opt(mk(p, -q, B), mk(p, -q, B), 'signe'));
      v2.push(opt(mk(p, -Math.abs(q), B), mk(p, Math.abs(q), B), 'confusion'));
      if (p !== 1) v2.push(opt(mk(p * p, q, B), mk(p * p, q, B), 'coef')); else v2.push(opt(mk(p, 2 * q, B), mk(p, 2 * q, B), 'double'));
    } else if (n === 2 && !uv && uu > 0 && vv < 0 && r(uu) && r(vv)) {
      var p3 = r(uu), q3 = r(vv);
      bonne2 = tc(mk(p3, -q3, B), mk(p3, q3, B)); bonneWH = { w: mk(p3, -q3, B), h: mk(p3, q3, B) };
      v2.push(opt(mk(p3, -q3, B), mk(p3, -q3, B), 'confusion'));
      v2.push(opt(mk(p3, q3, B), mk(p3, q3, B), 'confusion'));
      if (p3 !== 1) v2.push(opt(mk(p3 * p3, -q3, B), mk(p3 * p3, q3, B), 'coef'));
    } else if (n === 2 && uu && uv && !vv && !B.ab) {
      var g = pgcdE(uu, uv) * (uu < 0 ? -1 : 1), a1 = uu / g, b1 = uv / g;
      bonne2 = tc(mk(g, 0, B), mk(a1, b1, B)); bonneWH = { w: mk(g, 0, B), h: mk(a1, b1, B) };
      if (b1 !== uv) v2.push(opt(mk(g, 0, B), mk(a1, uv, B), 'commun'));
      if (a1 !== uu) v2.push(opt(mk(1, 0, B), mk(uu, b1, B), 'commun'));
      var pp = {}; pp[B.UU] = a1; pp[B.VV] = b1;
      v2.push({ tex: (g === 1 ? '' : g === -1 ? '-' : String(g)) + '(' + txtPoly(pp, noms) + ')', t: 'commun', poly: smul(pp, g) });
    }
    if (!bonne2) return null;
    var ops2 = choisirOptions(bonne2, v2, cible, 'a' + txtPoly(P2, noms), P2, bonneWH);
    return ops2 ? { poly: P2, genre: 'factoriser', question: 'Le devis : quel rectangle vas-tu former ?', bonne: bonne2, options: ops2, expression: txtPoly(P2, noms) } : null;
  };
  /* figure de l'explication : cellules du découpage grossier des cadres, avec leur monôme ;
     les monômes où l'option choisie diffère de la bonne réponse sont signalés */
  M.cellulesExplication = function (C, L) {
    if (C.type === 'assembler') return [];
    var cel = [];
    C.cadres.forEach(function (cad) {
      var pa = placerCote(grossier(cad.w)), pb = placerCote(grossier(cad.h));
      pa.forEach(function (u) { pb.forEach(function (v) { var ar = pmul(polyLin(u.l), polyLin(v.l)), k = Object.keys(ar)[0]; cel.push({ x: add(cad.x, u.a), y: add(cad.y, v.a), w: u.l, h: v.l, s: u.s * v.s * cad.s, cle: k, coef: ar[k] * u.s * v.s * cad.s }); }); });
    });
    return cel;
  };
  /* lecture d'une option textuelle en polynôme (développée) — sert à comparer monôme par monôme */
  M.lirePoly = function (tex, noms) {
    var B = base(noms), p = {}, t = String(tex).replace(/\s+/g, '').match(/[+-]?[^+-]+/g) || [];
    t.forEach(function (m) {
      var sg = 1; if (m[0] === '-') { sg = -1; m = m.slice(1); } else if (m[0] === '+') m = m.slice(1);
      var r = /^(\d*)([abx]?)(\^2)?([b]?)(\^2)?$/.exec(m); if (!r) return;
      var c = r[1] === '' ? 1 : +r[1], k;
      if (!r[2]) k = '0,0';
      else if (r[2] === 'b') k = r[3] ? '0,2' : '0,1';
      else if (r[4]) k = '1,1';
      else k = r[3] ? '2,0' : '1,0';
      p[k] = (p[k] || 0) + sg * c;
    });
    return pnet(p);
  };

  /* séance ciblée : niveaux générés qui exercent précisément un type d'erreur (devis à chaque commande) */
  var CIBLES = {
    double: function (r, i) { var q = r.entier(1, 7), p = i < 2 ? 1 : r.entier(1, 2); return [paverCarre(p, q), i === 2 ? paverCarre(r.entier(2, 3), r.entier(1, 7)) : paverCarre(1, r.entier(1, 7))]; },   /* la factorisation (x+q)² n'offre plus l'option « double » : (x+2q)² tombe presque toujours sur une expression de DS exclue */
    signe: function (r, i) { var q = r.entier(1, 7), p = i < 2 ? 1 : r.entier(1, 2); return [paverCarre(p, -q), i === 2 ? assemblerCarre(p, r.entier(1, 6), -1) : paverCarre(1, -r.entier(1, 7))]; },
    confusion: function (r, i) { var q = i === 1 ? permis(r, function (k) { return k <= 7 && carreOK(1, -k); }) : r.entier(1, 7); return [i === 1 ? paverConj(1, q) : paverCarre(1, -q), i === 0 ? paverConj(1, r.entier(1, 7)) : assemblerDiff(r.entier(1, 2), r.entier(2, 7))]; },
    coef: function (r, i) { var p = r.entier(2, 3), q = r.entier(1, 5); return [i === 1 ? paverConj(p, q) : paverCarre(p, r() < 0.5 ? q : -q), i === 2 ? assemblerDiff(p, r.entier(1, 5)) : paverCarre(r.entier(2, 3), r.entier(1, 5))]; },
    commun: function (r, i) { return [assemblerCommun(r.entier(2, 5), r.entier(1, 4)), assemblerCommun(r.entier(2, 5), r.entier(1, 5))]; },
    moins: function (r, i) { var a1 = permis(r, function (q) { return carreOK(1, q); }), a2 = permis(r, function (q) { return carreOK(1, -q); }); return [{ type: 'paver', cadres: ['x+' + a1 + '|x+' + a1, '-x-' + a2 + '|x-' + a2], tuiles: ['x|x', 'x|' + a1, 'x|' + a1, a1 + '|' + a1, '-x|x', 'x|' + a2, 'x|' + a2, '-' + a2 + '|' + a2] }, (function () { var b1 = permis(r, function (q) { return carreOK(1, -q); }), b2 = permis(r, function (q) { return exclus(fnv('P:' + (-q * q) + ',0,1')) ? false : true; }); return { type: 'paver', cadres: ['x-' + b1 + '|x-' + b1, '-x-' + b2 + '|x+' + b2], tuiles: ['x|x', '-x|' + b1, '-x|' + b1, b1 + '|' + b1, '-x|x', 'x|' + b2, '-x|' + b2, b2 + '|' + b2] }; })()]; }
  };
  function carreOK(p, q) { return !exclus(fnv('P:' + q * q + ',' + 2 * p * q + ',' + p * p)); }
  function permis(r, test) { var l = []; for (var q = 1; q <= 9; q++) if (test(q)) l.push(q); return l.length ? r.choix(l) : r.entier(1, 9); }
  function X_(p) { return (p === 1 ? '' : p) + 'x'; }
  function paverCarre(p, q) { var X = X_(p), aq = Math.abs(q), sg = q < 0 ? '-' : ''; return { type: 'paver', cadres: [X + (q < 0 ? '-' : '+') + aq + '|' + X + (q < 0 ? '-' : '+') + aq], tuiles: [X + '|' + X, sg + X + '|' + aq, sg + X + '|' + aq, aq + '|' + aq] }; }
  function paverConj(p, q) { var X = X_(p); return { type: 'paver', cadres: [X + '+' + q + '|' + X + '-' + q], tuiles: [X + '|' + X, X + '|' + q, '-' + X + '|' + q, '-' + q + '|' + q] }; }
  function assemblerCarre(p, q, s) { var X = X_(p); return { type: 'assembler', sac: [X + '|' + X + ':1', (s < 0 ? '-' : '') + X + '|' + q + ':2', q + '|' + q + ':1'], paires: [] }; }
  function assemblerDiff(p, q) { var X = X_(p); return { type: 'assembler', sac: [X + '|' + X + ':1', '-' + q + '|' + q + ':1'], paires: [X + '|' + q] }; }
  function assemblerCommun(k, m) { return { type: 'assembler', sac: ['x|x:' + k, 'x|1:' + k * m], paires: [] }; }
  M.cibler = function (type, graine, k) {
    if (!CIBLES[type]) return [];
    k = k || 3; var out = [];
    for (var i = 0; i < k; i++) {
      for (var essai = 0; essai < 150; essai++) {
        var r = rng((graine + i * 7907 + essai * 104723) >>> 0), cm = CIBLES[type](r, i), stock = {}, cmds = [], vus = {}, dbl = false;
        cm.forEach(function (c) {
          var cl = JSON.stringify(c.cadres || c.sac); if (vus[cl]) dbl = true; vus[cl] = 1;
          var C = { type: c.type, client: r.choix(CLIENTS) }; if (c.cadres) C.cadres = c.cadres; else { C.sac = c.sac; C.paires = c.paires; }
          cmds.push(C); (c.tuiles || []).forEach(function (t) { stock[t] = (stock[t] || 0) + 1; });
        });
        if (dbl) continue;
        if (cmds.some(function (c) { return c.type !== 'assembler'; })) { stock['x|1'] = (stock['x|1'] || 0) + 3; stock['1|1'] = (stock['1|1'] || 0) + 4; }
        var N = { id: 'cible-' + type + '-' + i + '-' + graine, titre: 'Séance ciblée ' + (i + 1) + ' sur ' + k, noms: { a: 'x' }, d: 3 + 2 * i, cible: type, chrono: 0, commandes: cmds,
          stock: Object.keys(stock).map(function (t) { return t + ':' + stock[t]; }) };
        var L = lireNiveau(N);
        if (niveauExclu(L)) continue;
        if (!L.commandes.every(function (C) { var d = M.devis(C, L, type); return d && d.options.some(function (o) { return o.t === type; }); })) continue;
        var an = analyser(L); if (!an.faisable || an.noeuds > 50000) continue;
        out.push(N); break;
      }
    }
    out.forEach(function (N, j) { N.titre = 'Séance ciblée ' + (j + 1) + ' sur ' + out.length; });   /* une séance peut compter moins de k niveaux (expressions de DS exclues) */
    return out;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M; else racine.Mosaique = M;
})(typeof window !== 'undefined' ? window : globalThis);
