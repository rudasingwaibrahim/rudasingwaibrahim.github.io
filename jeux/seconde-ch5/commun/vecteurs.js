/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — Seconde, chapitre 5 (Les vecteurs, partie 2) · logique commune des jeux « Les bateaux-moulins »
   et « La traversée de Leilani ». Pure (aucun DOM) : le même fichier sert aux jeux et aux robots de test (Node).
   Contenu strictement celui du chapitre 5 du site (BO n° 14 du 2 avril 2026) : coordonnées de AB, somme et
   différence, produit par un réel, combinaison dans une base, milieu, distance (norme), déterminant, colinéarité,
   alignement, parallélisme. Tous les nombres sont des multiples de 1/4 : les calculs en virgule flottante sont exacts.
   Un problème = { kind, d, données, attendu, tuples (exclusions DS/DM), enonce, corrige[], erreurs possibles }.
   juger(P, réponse) → { juste, erreur (type du diagnostic) }.
   ═══════════════════════════════════════════════════════════════════ */
(function (glob) {
  'use strict';
  var V = {};
  var EXCL = (typeof module !== 'undefined' && module.exports) ? require('../exclusions.js') : glob.SigmaExclusionsCh5;

  /* ---------- hasard reproductible (même algorithme que Atelier.rng) ---------- */
  function rng(graine) {
    var s = graine >>> 0;
    var f = function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.entier = function (a, b) { return a + Math.floor(f() * (b - a + 1)); };
    f.choix = function (l) { return l[Math.floor(f() * l.length)]; };
    f.melanger = function (l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; };
    f.signe = function () { return f() < 0.5 ? -1 : 1; };
    return f;
  }
  function fnv(str) { var h = 0x811c9dc5; str = unescape(encodeURIComponent(String(str))); for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  V.rng = rng; V.fnv = fnv;

  /* ---------- nombres (multiples de 1/4) ---------- */
  function eq(a, b) { return Math.abs(a - b) < 1e-9; }
  function quart(n) { return isFinite(n) && Math.abs(n * 4 - Math.round(n * 4)) < 1e-9; }
  function entier(n) { return Math.abs(n - Math.round(n)) < 1e-9; }
  function frac(n) { var d = entier(n) ? 1 : entier(n * 2) ? 2 : entier(n * 4) ? 4 : 0; return d ? [Math.round(n * d), d] : null; }
  /* écriture TeX : 3, -3, \frac{3}{2}, -\frac{3}{2} */
  function tx(n) { if (eq(n, 0)) return '0'; var f = frac(n); if (!f) return String(n); if (f[1] === 1) return String(f[0]); return (f[0] < 0 ? '-' : '') + '\\frac{' + Math.abs(f[0]) + '}{' + f[1] + '}'; }
  /* nombre entre parenthèses s'il est négatif (dans un calcul) */
  function txp(n) { return n < 0 && !eq(n, 0) ? '(' + tx(n) + ')' : tx(n); }
  /* écriture texte simple (réponses à taper) : 3, −3, 3/2, −3/2 */
  function txt(n) { var f = frac(n); if (!f) return String(n); var s = f[1] === 1 ? String(Math.abs(f[0])) : Math.abs(f[0]) + '/' + f[1]; return (f[0] < 0 ? '\u2212' : '') + s; }
  V.eq = eq; V.quart = quart; V.entier = entier; V.tx = tx; V.txp = txp; V.txt = txt;
  /* lecture d'une saisie : entier, décimal (virgule ou point), fraction a/b, signe − ou - */
  V.lire = function (s) {
    s = String(s == null ? '' : s).replace(/\s+/g, '').replace(/[\u2212\u2013\u2014]/g, '-').replace(/,/g, '.');
    if (!s) return NaN;
    var m = /^([+-]?)(\d+(?:\.\d+)?|\.\d+)(?:\/([+-]?)(\d+(?:\.\d+)?))?$/.exec(s);
    if (!m) return NaN;
    var v = parseFloat(m[2]); if (m[1] === '-') v = -v;
    if (m[4] !== undefined) { var d = parseFloat(m[4]); if (!d) return NaN; if (m[3] === '-') d = -d; v /= d; }
    return v;
  };

  /* ---------- vecteurs ---------- */
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function mul(k, a) { return [k * a[0], k * a[1]]; }
  function det(a, b) { return a[0] * b[1] - b[0] * a[1]; }
  function mil(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  function n2(a) { return a[0] * a[0] + a[1] * a[1]; }
  function veq(a, b) { return eq(a[0], b[0]) && eq(a[1], b[1]); }
  function nul(a) { return eq(a[0], 0) && eq(a[1], 0); }
  V.add = add; V.sub = sub; V.mul = mul; V.det = det; V.mil = mil; V.n2 = n2; V.veq = veq; V.nul = nul;
  V.colineaires = function (a, b) { return eq(det(a, b), 0); };
  /* √n réduit : n = a²·b → [a, b] */
  function racine(n) { var a = 1, b = n; for (var k = 2; k * k <= b; k++) while (b % (k * k) === 0) { b /= k * k; a *= k; } return [a, b]; }
  V.racine = racine;
  V.txRac = function (n) { var r = Math.round(Math.sqrt(n)); if (r * r === n) return String(r); return '\\sqrt{' + n + '}'; };
  V.txPt = function (nom, p) { return nom + '(' + tx(p[0]) + ';' + tx(p[1]) + ')'; };
  V.txVec = function (nom, v) { return nom + '\\binom{' + tx(v[0]) + '}{' + tx(v[1]) + '}'; };
  V.txCol = function (v) { return '\\binom{' + tx(v[0]) + '}{' + tx(v[1]) + '}'; };
  function vv(n) { return '\\vv{' + n + '}'; }
  function ve(n) { return '\\vec{' + n + '}'; }

  /* ---------- diagnostic : les erreurs que les jeux savent reconnaître ---------- */
  V.ERREURS = {
    inverse: { nom: 'Origine et extrémité', explication: 'Les coordonnées de $\\vv{AB}$ s’obtiennent en faisant **extrémité moins origine** : $\\binom{x_B-x_A}{y_B-y_A}$. Origine moins extrémité donne $\\vv{BA}=-\\vv{AB}$ : le bateau part à l’opposé.' },
    ordre: { nom: 'Abscisse puis ordonnée', explication: 'La première coordonnée se lit horizontalement (vers la droite si elle est positive), la seconde verticalement (vers le haut si elle est positive). Les échanger fait partir le bateau ailleurs.' },
    signe: { nom: 'Soustraire un nombre négatif', explication: 'Dans $x_B-x_A$, si $x_A$ est négatif, on ajoute son opposé : $3-(-2)=3+2=5$. Une erreur de signe sur une seule coordonnée dévie le bateau.' },
    sens: { nom: 'Le signe de k', explication: '$k\\vec u$ a la même direction que $\\vec u$ ; le même sens si $k>0$, le sens opposé si $k<0$. Un $k$ négatif fait tourner la roue à aubes à l’envers.' },
    facteur: { nom: 'Multiplier un vecteur par k', explication: 'Si $\\vec u\\binom{x}{y}$, alors $k\\vec u\\binom{kx}{ky}$ : **chaque** coordonnée est multipliée par le même nombre $k$. Pour retrouver $k$, on divise une coordonnée de $k\\vec u$ par celle de $\\vec u$.' },
    vent: { nom: 'Le vent s’ajoute à la voile', explication: 'Le bateau avance de $\\vec s+\\vec w$ (voile plus vent). Pour arriver en $B$ : $\\vec s+\\vec w=\\vv{AB}$, donc $\\vec s=\\vv{AB}-\\vec w$ : on **retire** le vent, coordonnée par coordonnée.' },
    base: { nom: 'Coordonnées dans une base', explication: 'Dans la base $(\\vec u,\\vec v)$, les coordonnées de $x\\vec u+y\\vec v$ sont les nombres $x$ et $y$ : on compte les pas de $\\vec u$ et de $\\vec v$, pas les carreaux du quadrillage du port.' },
    milieu: { nom: 'Coordonnées du milieu', explication: 'Le milieu $I$ de $[AB]$ a pour coordonnées les **moyennes** des coordonnées : $I\\left(\\frac{x_A+x_B}{2};\\frac{y_A+y_B}{2}\\right)$. Une somme, puis une division par 2.' },
    norme: { nom: 'Distance et norme', explication: 'Dans un repère orthonormé, $AB=\\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$ : on additionne les **carrés** des coordonnées de $\\vv{AB}$, puis on prend la racine carrée (Pythagore).' },
    colin: { nom: 'Déterminant et colinéarité', explication: '$\\det(\\vec u,\\vec v)=xy\'-x\'y$ (le calcul « en croix »). Deux vecteurs sont colinéaires si et seulement si leur déterminant vaut 0 ; trois points $A$, $B$, $C$ sont alignés si et seulement si $\\det(\\vv{AB},\\vv{AC})=0$.' }
  };
  /* type d'erreur que chaque sorte de problème entraîne (pour les séances ciblées) */
  V.CIBLES = { inverse: ['ab', 'convoi'], ordre: ['ab', 'somme'], signe: ['ab', 'vent'], sens: ['ku', 'kvect'], facteur: ['kvect', 'ku'], vent: ['vent'], base: ['base', 'somme'], milieu: ['milieu'], norme: ['norme'], colin: ['chaine', 'choixcolin', 'aligne', 'treuilcolin'] };
  /* erreurs possibles par sorte (une réponse juste fait baisser leur compteur) */
  V.POSSIBLES = { ab: ['inverse', 'ordre', 'signe'], convoi: ['inverse', 'signe'], vent: ['vent', 'inverse', 'signe'], ku: ['sens', 'facteur'], kvect: ['sens', 'facteur'], somme: ['ordre', 'base'], base: ['base', 'ordre'], milieu: ['milieu'], norme: ['norme'], chaine: ['colin'], choixcolin: ['colin'], aligne: ['colin'], parallele: ['colin'], treuilcolin: ['colin'], milbase: ['milieu', 'base'] };

  /* ---------- exclusions DS / rattrapages / DM ---------- */
  var TABLE = null;
  function table() {
    if (TABLE) return TABLE; TABLE = {};
    var s = EXCL || '';
    for (var i = 0; i + 11 <= s.length; i += 11) TABLE[parseInt(s.substr(i, 8), 16)] = parseInt(s.substr(i + 8, 3), 16);
    return TABLE;
  }
  function cleNb(n) { var f = frac(n); return f ? (f[1] === 1 ? String(f[0]) : f[0] + '/' + f[1]) : String(n); }
  function cleT(t) { return cleNb(t[0]) + ';' + cleNb(t[1]); }
  /* refusé si un couple est un résultat de DM, ou si deux couples distincts viennent d'un même document */
  V.exclu = function (tuples) {
    var T = table(), vus = {}, masques = [];
    for (var i = 0; i < tuples.length; i++) {
      var t = tuples[i]; if (entier(t[0]) && entier(t[1]) && Math.abs(t[0]) <= 2 && Math.abs(t[1]) <= 2) continue; /* couples banals : non retenus */
      var k = cleT(t); if (vus[k]) continue; vus[k] = 1;
      var m = T[fnv(k)] || 0; if (m & 0x800) return true; if (m) masques.push(m);
    }
    for (var a = 0; a < masques.length; a++) for (var b = a + 1; b < masques.length; b++) if (masques[a] & masques[b]) return true;
    return false;
  };

  /* ═════ les sortes de problèmes ═════ */
  var FEN = { x0: -7, x1: 7, y0: -5, y1: 5 };
  V.FEN = FEN;
  function dans(p, F, m) { m = m || 0; return p[0] >= F.x0 + m && p[0] <= F.x1 - m && p[1] >= F.y0 + m && p[1] <= F.y1 - m; }
  V.dans = dans;
  function pt(r, F, m, demi) { m = m || 0; var x = r.entier(F.x0 + m, F.x1 - m), y = r.entier(F.y0 + m, F.y1 - m); if (demi) { if (r() < 0.5) x += 0.5; else y += 0.5; if (x > F.x1 - m) x -= 1; if (y > F.y1 - m) y -= 1; } return [x, y]; }
  function dep(r, F, o) { return o && o.A ? o.A.slice() : null; } /* départ imposé (la traversée : le bateau est là où il est) */
  function nz(r, a, b) { var v; do v = r.entier(a, b); while (!v); return v; }

  /* chaque générateur : (r, d, F, o) → problème ou null (on recommence) */
  var GEN = {};
  /* AB : coordonnées d'un vecteur défini par deux points */
  GEN.ab = function (r, d, F, o) {
    var A = dep(r, F, o) || pt(r, F, 0, d >= 8 && r() < 0.5), B = pt(r, F, 0, false), u = sub(B, A);
    if (eq(u[0], 0) || eq(u[1], 0) || eq(Math.abs(u[0]), Math.abs(u[1]))) return null;
    if (d <= 2 && (Math.abs(u[0]) > 6 || Math.abs(u[1]) > 6)) return null;
    if (d >= 3 && !(o && o.A) && A[0] >= 0 && A[1] >= 0 && B[0] >= 0 && B[1] >= 0) return null; /* des négatifs (sauf départ imposé) */
    if (n2(u) < 5) return null;
    return { kind: 'ab', A: A, B: B, attendu: { t: 'vec', v: u }, tuples: [A, B, u],
      enonce: 'Le bateau est en $' + V.txPt('A', A) + '$, le quai en $' + V.txPt('B', B) + '$. Coordonnées de $\\vv{AB}$ ?',
      corrige: ['$x_B-x_A=' + tx(B[0]) + '-' + txp(A[0]) + '=' + tx(u[0]) + '$ et $y_B-y_A=' + tx(B[1]) + '-' + txp(A[1]) + '=' + tx(u[1]) + '$', '$\\vv{AB}' + V.txCol(u) + '$'],
      pieges: [[mul(-1, u), 'inverse'], [[u[1], u[0]], 'ordre'], [[B[0] + A[0], u[1]], 'signe'], [[u[0], B[1] + A[1]], 'signe'], [[-u[0], u[1]], 'signe'], [[u[0], -u[1]], 'signe']] };
  };
  /* convoi : D tel que CD = AB (même vecteur pour le second bateau) */
  GEN.convoi = function (r, d, F) {
    var A = pt(r, F), B = pt(r, F), C = pt(r, F), u = sub(B, A), D = add(C, u);
    if (eq(u[0], 0) || eq(u[1], 0) || n2(u) < 5 || !dans(D, F) || veq(C, A) || veq(C, B) || veq(D, A) || veq(D, B)) return null;
    if (V.colineaires(u, sub(C, A))) return null; /* pas de quatre points alignés */
    return { kind: 'convoi', A: A, B: B, C: C, attendu: { t: 'pt', v: D }, tuples: [A, B, C, D, u],
      enonce: 'Le premier bateau va de $' + V.txPt('A', A) + '$ à $' + V.txPt('B', B) + '$. Le second part de $' + V.txPt('C', C) + '$ avec le même vecteur : il arrive en $D$ tel que $\\vv{CD}=\\vv{AB}$. Coordonnées de $D$ ?',
      corrige: ['$\\vv{AB}' + V.txCol(u) + '$ ; $\\vv{CD}=\\vv{AB}$ : $x_D-' + txp(C[0]) + '=' + tx(u[0]) + '$ et $y_D-' + txp(C[1]) + '=' + tx(u[1]) + '$', '$' + V.txPt('D', D) + '$ : $ABDC$ est un parallélogramme'],
      pieges: [[sub(C, u), 'inverse'], [[C[0] + u[0], C[1] - u[1]], 'signe'], [[C[0] - u[0], C[1] + u[1]], 'signe'], [add(C, [u[1], u[0]]), 'ordre']] };
  };
  /* vent : voile s telle que s + w = AB */
  GEN.vent = function (r, d, F, o) {
    var A = dep(r, F, o) || pt(r, F), B = pt(r, F), AB = sub(B, A), w = [r.entier(-2, 2), r.entier(-2, 2)];
    if (d >= 6 && r() < 0.4) w = [nz(r, -2, 2) / 2, nz(r, -2, 2)];
    if (nul(w) || eq(w[0], 0) && d >= 3 || n2(AB) < 8) return null;
    var s = sub(AB, w);
    if (eq(s[0], 0) || eq(s[1], 0) || V.colineaires(s, w) || n2(s) < 4) return null;
    if (Math.abs(s[0]) > 9 || Math.abs(s[1]) > 9) return null;
    return { kind: 'vent', A: A, B: B, w: w, attendu: { t: 'vec', v: s }, tuples: [A, B, AB, w, s],
      enonce: 'De $' + V.txPt('A', A) + '$ au quai $' + V.txPt('B', B) + '$, avec le vent $' + V.txVec('\\vec w', w) + '$. Coordonnées de la voile $\\vec s$ ?',
      corrige: ['$\\vv{AB}' + V.txCol(AB) + '$ ; il faut $\\vec s+\\vec w=\\vv{AB}$', '$\\vec s=\\vv{AB}-\\vec w$ : $' + tx(AB[0]) + '-' + txp(w[0]) + '=' + tx(s[0]) + '$ et $' + tx(AB[1]) + '-' + txp(w[1]) + '=' + tx(s[1]) + '$, $\\vec s' + V.txCol(s) + '$'],
      pieges: [[AB, 'vent'], [add(AB, w), 'vent'], [mul(-1, s), 'inverse'], [sub(w, AB), 'inverse'], [[s[0], AB[1] + w[1]], 'signe'], [[AB[0] + w[0], s[1]], 'signe']] };
  };
  /* k·u = AB : trouver k */
  GEN.ku = function (r, d, F, o) {
    var ks = d <= 2 ? [2, 3, -1, -2] : d <= 4 ? [2, 3, -2, -3, -1, 4] : [2, 3, -2, -3, 0.5, -0.5, 1.5, -1.5, 2.5, -2.5];
    var k = r.choix(ks), u = [nz(r, -3, 3), nz(r, -3, 3)];
    if (d >= 5 && !entier(k)) u = [2 * nz(r, -2, 2), 2 * nz(r, -2, 2)];
    var A = dep(r, F, o) || pt(r, F), AB = mul(k, u), B = add(A, AB);
    if (!dans(B, F) || n2(AB) < 4 || eq(Math.abs(u[0]), Math.abs(u[1])) && d < 3) return null;
    return { kind: 'ku', A: A, B: B, u: u, attendu: { t: 'nb', v: k }, tuples: [A, B, u, AB],
      enonce: 'La roue à aubes pousse le bateau de $k\\vec u$, avec $' + V.txVec('\\vec u', u) + '$. Pour aller de $' + V.txPt('A', A) + '$ à $' + V.txPt('B', B) + '$, combien vaut $k$ ?',
      corrige: ['$\\vv{AB}' + V.txCol(AB) + '$ et $' + tx(AB[0]) + '=' + tx(k) + '\\times' + txp(u[0]) + '$, $' + tx(AB[1]) + '=' + tx(k) + '\\times' + txp(u[1]) + '$', '$\\vv{AB}=' + (eq(k, -1) ? '-' : tx(k)) + '\\vec u$ : $k=' + tx(k) + '$' + (k < 0 ? ', négatif : la roue tourne à l’envers' : '')],
      pieges: [[-k, 'sens'], [1 / k, 'facteur'], [-1 / k, 'facteur']] };
  };
  /* coordonnées de k·u */
  GEN.kvect = function (r, d, F, o) {
    var k = r.choix(d <= 3 ? [2, 3, -2, -3, -1] : [2, 3, -2, -3, 0.5, -0.5, 1.5, -1.5]), u = [nz(r, -4, 4), nz(r, -4, 4)];
    if (!entier(k)) u = [2 * nz(r, -3, 3), 2 * nz(r, -3, 3)];
    var A = dep(r, F, o) || pt(r, F), B = add(A, mul(k, u));
    if (!dans(B, F)) return null;
    var ku = mul(k, u);
    return { kind: 'kvect', A: A, u: u, k: k, attendu: { t: 'vec', v: ku }, tuples: [A, u, ku],
      enonce: 'Avec $' + V.txVec('\\vec u', u) + '$, quelles sont les coordonnées de $' + (eq(k, -1) ? '-' : tx(k)) + '\\vec u$ ?',
      corrige: ['$' + tx(k) + '\\times' + txp(u[0]) + '=' + tx(ku[0]) + '$ et $' + tx(k) + '\\times' + txp(u[1]) + '=' + tx(ku[1]) + '$', '$' + (eq(k, -1) ? '-' : tx(k)) + '\\vec u' + V.txCol(ku) + '$'],
      pieges: [[mul(-1, ku), 'sens'], [[ku[0], u[1]], 'facteur'], [[u[0], ku[1]], 'facteur'], [[u[0] / k, u[1] / k], 'facteur'], [[k + u[0], k + u[1]], 'facteur']] };
  };
  /* somme : AB = x·u + y·v (deux voiles non colinéaires) ; base = lecture dans une base quelconque */
  function genSomme(kind) {
    return function (r, d, F, o) {
      o = o || {};
      var u, v;
      if (o.ij) { u = [1, 0]; v = [0, 1]; }
      else { u = [nz(r, -3, 3), r.entier(-2, 2)]; v = [r.entier(-2, 2), nz(r, -3, 3)]; if (r() < 0.5) { var t = u; u = v; v = t; } }
      if (V.colineaires(u, v) || n2(u) > 10 || n2(v) > 10) return null;
      if (!o.ij && (d >= 3 ? (eq(u[0] * u[1], 0) || eq(v[0] * v[1], 0)) : (eq(u[0] * u[1], 0) && eq(v[0] * v[1], 0)))) return null; /* pas deux voiles le long des axes */
      var m = d <= 3 ? 2 : 3, x = nz(r, -m, m), y = nz(r, -m, m);
      if (d <= 2) { x = Math.abs(x); y = Math.abs(y); }
      if (eq(x, y) && !o.ij) return null;
      var A = o.O || dep(r, F, o) || pt(r, F), AB = add(mul(x, u), mul(y, v)), B = add(A, AB), C1 = add(A, mul(x, u)), C2 = add(A, mul(y, v));
      if (!dans(B, F) || !dans(C1, F) || !dans(C2, F) || nul(AB)) return null;
      if (!o.ij && (veq([x, y], AB) || veq([y, x], AB))) return null;
      var nomA = kind === 'base' ? 'M' : 'B', Pt = kind === 'base' ? 'O' : 'A', nu = o.ij ? 'i' : 'u', nv = o.ij ? 'j' : 'v';
      return { kind: kind, A: A, B: B, u: u, v: v, ij: !!o.ij, noms: [nu, nv], attendu: { t: 'nb2', v: [x, y] }, tuples: [A, B, u, v, AB, [x, y]],
        enonce: kind === 'base' ? 'Dans la base $(\\vec u,\\vec v)$, $\\vv{OM}=x\\vec u+y\\vec v$ : coordonnées $(x;y)$ de $M$ ?'
          : 'Deux voiles : $' + V.txVec('\\vec ' + nu, u) + '$ et $' + V.txVec('\\vec ' + nv, v) + '$. Combien de pas de chacune pour aller de $' + V.txPt('A', A) + '$ à $' + V.txPt('B', B) + '$ ?',
        corrige: [kind === 'base' ? '$\\vv{OM}=' + combi(x, y) + '$ : $M(' + tx(x) + ';' + tx(y) + ')$ dans le repère $(O;\\vec u,\\vec v)$'
          : '$' + combi(x, y, nu, nv) + '=' + V.txCol(AB) + '=\\vv{AB}$', o.ij ? 'Les nombres de pas sont les coordonnées de $\\vv{AB}$' : 'L’écriture $x\\vec u+y\\vec v$ est unique : $\\vec u$ et $\\vec v$ ne sont pas colinéaires'],
        pieges: [[[y, x], 'ordre'], [AB, 'base'], [[AB[1], AB[0]], 'base'], [[-x, y], 'sens'], [[x, -y], 'sens']], nomPoint: nomA, nomOrigine: Pt };
    };
  }
  function combi(x, y, nu, nv) { return (eq(x, 1) ? '' : eq(x, -1) ? '-' : tx(x)) + '\\vec ' + (nu || 'u') + (y < 0 ? '-' : '+') + (eq(Math.abs(y), 1) ? '' : tx(Math.abs(y))) + '\\vec ' + (nv || 'v'); }
  V.combi = combi;
  GEN.somme = genSomme('somme');
  GEN.base = genSomme('base');
  /* milieu de [AB] */
  GEN.milieu = function (r, d, F, o) {
    var A = dep(r, F, o) || pt(r, F), B = pt(r, F), I = mil(A, B), AB = sub(B, A);
    if (n2(AB) < 10 || eq(AB[0], 0) || eq(AB[1], 0)) return null;
    if (d <= 3 && (!entier(I[0]) || !entier(I[1]))) return null;
    if (d >= 6 && entier(I[0]) && entier(I[1])) return null;
    if (!(o && o.A) && A[0] >= 0 && B[0] >= 0 && A[1] >= 0 && B[1] >= 0) return null;
    var P1 = mul(0.5, AB), P2 = add(A, B);
    if (veq(P1, I) || veq(P2, I)) return null;
    return { kind: 'milieu', A: A, B: B, attendu: { t: 'pt', v: I }, tuples: [A, B, I, AB],
      enonce: 'Rendez-vous au milieu $I$ de $[AB]$, avec $' + V.txPt('A', A) + '$ et $' + V.txPt('B', B) + '$. Coordonnées de $I$ ?',
      corrige: ['$\\frac{x_A+x_B}{2}=\\frac{' + tx(A[0]) + '+' + txp(B[0]) + '}{2}=' + tx(I[0]) + '$ et $\\frac{y_A+y_B}{2}=\\frac{' + tx(A[1]) + '+' + txp(B[1]) + '}{2}=' + tx(I[1]) + '$', '$' + V.txPt('I', I) + '$'],
      pieges: [[P1, 'milieu'], [mul(-0.5, AB), 'milieu'], [P2, 'milieu'], [sub(A, B), 'milieu'], [[I[1], I[0]], 'ordre']] };
  };
  /* distance AB = √(dx² + dy²) : choix parmi trois longueurs d'amarre */
  GEN.norme = function (r, d, F) {
    var A = pt(r, F), B = pt(r, F), u = sub(B, A), n = n2(u);
    if (eq(u[0], 0) || eq(u[1], 0) || eq(Math.abs(u[0]), Math.abs(u[1])) || n > 80 || n < 5) return null;
    var c = Math.round(Math.sqrt(n)), carre = c * c === n;
    if (d <= 3 && !carre && r() < 0.5) return null;
    var dx = Math.abs(u[0]), dy = Math.abs(u[1]);
    var opts = [{ tex: V.txRac(n), v: Math.sqrt(n), juste: true }], cand = [
      { tex: String(dx + dy), v: dx + dy, e: 'norme' },
      { tex: V.txRac(Math.abs(dx * dx - dy * dy)), v: Math.sqrt(Math.abs(dx * dx - dy * dy)), e: 'norme' },
      { tex: String(n), v: n, e: 'norme' },
      { tex: V.txRac(dx * dx + dy), v: Math.sqrt(dx * dx + dy), e: 'norme' }];
    r.melanger(cand).forEach(function (c2) { if (opts.length < 3 && c2.v > 0 && opts.every(function (o) { return Math.abs(o.v - c2.v) > 1e-9 && o.tex !== c2.tex; })) opts.push(c2); });
    if (opts.length < 3) return null;
    opts = r.melanger(opts);
    return { kind: 'norme', A: A, B: B, attendu: { t: 'choix', options: opts.map(function (o) { return { tex: o.tex, e: o.e || null, v: o.v }; }), bonne: opts.findIndex(function (o) { return o.juste; }) }, tuples: [A, B, u],
      enonce: 'Le bateau en $' + V.txPt('A', A) + '$ lance son amarre jusqu’à la bitte $' + V.txPt('B', B) + '$. Quelle longueur d’amarre, exactement ?',
      corrige: ['$\\vv{AB}' + V.txCol(u) + '$ et $AB=\\sqrt{' + txp(u[0]) + '^2+' + txp(u[1]) + '^2}=\\sqrt{' + (u[0] * u[0]) + '+' + (u[1] * u[1]) + '}=' + V.txRac(n) + '$'] };
  };
  /* bouée sur sa chaîne : C(xC ; ?) aligné avec A et B */
  GEN.chaine = function (r, d, F, o) {
    var A = dep(r, F, o) || pt(r, F, 1), u = [nz(r, -3, 3), nz(r, -3, 3)];
    if (eq(Math.abs(u[0]), Math.abs(u[1])) && d < 4) return null;
    var B = add(A, u), t = r.choix(d <= 3 ? [2, -1, 3, -2] : [2, -1, 3, -2, 0.5, 1.5, -0.5]), C = add(A, mul(t, u));
    if (!dans(B, F) || !dans(C, F) || !quart(C[1])) return null;
    if (d <= 4 && !entier(C[1])) return null;
    var y = C[1], dxc = C[0] - A[0];
    return { kind: 'chaine', A: A, B: B, xC: C[0], attendu: { t: 'nb', v: y }, tuples: [A, B, C, u, sub(C, A)],
      enonce: 'La bouée $C$ glisse sur sa chaîne verticale $x=' + tx(C[0]) + '$. Quelle ordonnée $y$ l’aligne avec $' + V.txPt('A', A) + '$ et $' + V.txPt('B', B) + '$ ?',
      corrige: ['$\\vv{AB}' + V.txCol(u) + '$, $\\vv{AC}\\binom{' + tx(dxc) + '}{y-' + txp(A[1]) + '}$', '$\\det(\\vv{AB},\\vv{AC})=' + tx(u[0]) + '(y-' + txp(A[1]) + ')-' + txp(dxc) + '\\times' + txp(u[1]) + '=0$ donc $y=' + tx(y) + '$'],
      pieges: [[A[1] + dxc * u[0] / u[1], 'colin'], [A[1] - dxc * u[1] / u[0], 'colin'], [A[1] * 0 + dxc * u[1] / u[0], 'colin']] };
  };
  /* treuil du chenal : v(c ; y) colinéaire à u(a ; b) */
  GEN.treuilcolin = function (r, d, F) {
    var u = [nz(r, -4, 4), nz(r, -4, 4)], k = r.choix(d <= 3 ? [2, 3, -2, -1] : [2, 3, -2, -3, 0.5, -0.5, 1.5]), v = mul(k, u);
    if (!quart(v[0]) || !quart(v[1]) || eq(Math.abs(u[0]), Math.abs(u[1]))) return null;
    if (d <= 4 && (!entier(v[0]) || !entier(v[1]))) return null;
    var y = v[1];
    var p1 = u[0] * u[1] / v[0], p2 = -y;
    return { kind: 'treuilcolin', u: u, c: v[0], attendu: { t: 'nb', v: y }, tuples: [u, v],
      enonce: 'Le chenal suit $' + V.txVec('\\vec u', u) + '$. Quelle valeur de $y$ rend $\\vec v\\binom{' + tx(v[0]) + '}{y}$ colinéaire à $\\vec u$ ?',
      corrige: ['$\\det(\\vec u,\\vec v)=' + tx(u[0]) + '\\times y-' + txp(v[0]) + '\\times' + txp(u[1]) + '$', '$\\det(\\vec u,\\vec v)=0 \\iff y=' + tx(y) + '$ (et alors $\\vec v=' + tx(k) + '\\vec u$)'],
      pieges: [[p1, 'colin'], [p2, 'colin'], [v[0] * u[0] / u[1], 'colin']] };
  };
  /* choisir la seule voile colinéaire au chenal */
  GEN.choixcolin = function (r, d, F) {
    var u = [nz(r, -3, 3), nz(r, -3, 3)];
    if (eq(Math.abs(u[0]), Math.abs(u[1]))) return null;
    var k = r.choix(d <= 3 ? [2, -1, -2, 3] : [2, -2, 3, -3, 0.5, 1.5, -0.5]), bonne = mul(k, u);
    if (!quart(bonne[0]) || !quart(bonne[1]) || (d <= 4 && !(entier(bonne[0]) && entier(bonne[1])))) return null;
    var cand = r.melanger([[bonne[1], bonne[0]], [bonne[0], -bonne[1]], [bonne[0] + r.signe(), bonne[1]], [bonne[0], bonne[1] + r.signe()], [-bonne[0], bonne[1]]]);
    var opts = [{ v: bonne, juste: true }];
    cand.forEach(function (c) { if (opts.length < 3 && !V.colineaires(c, u) && !nul(c) && opts.every(function (o) { return !veq(o.v, c); })) opts.push({ v: c, e: 'colin' }); });
    if (opts.length < 3) return null;
    opts = r.melanger(opts);
    return { kind: 'choixcolin', u: u, attendu: { t: 'choix', options: opts.map(function (o) { return { tex: V.txCol(o.v), vec: o.v, e: o.e || null }; }), bonne: opts.findIndex(function (o) { return o.juste; }) }, tuples: [u].concat(opts.map(function (o) { return o.v; })),
      enonce: 'Le chenal suit la direction de $' + V.txVec('\\vec u', u) + '$. Quelle voile est colinéaire à $\\vec u$ ?',
      corrige: ['$\\det\\left(\\vec u,' + V.txCol(bonne) + '\\right)=' + txp(u[0]) + '\\times' + txp(bonne[1]) + '-' + txp(bonne[0]) + '\\times' + txp(u[1]) + '=0$', 'Cette voile vaut $' + tx(k) + '\\vec u$ ; les autres ont un déterminant non nul']
    };
  };
  /* trois points alignés ? (oui / non) */
  GEN.aligne = function (r, d, F, o) {
    var A = dep(r, F, o) || pt(r, F, 1), u = [nz(r, -3, 3), nz(r, -3, 3)], t = r.choix([2, 3, -1, 1.5, -0.5]), B = add(A, u), C = add(A, mul(t, u)), oui = r() < 0.5;
    if (!entier(C[0])) return null;
    if (!oui) { C = add(C, r() < 0.5 ? [0, r.signe()] : [r.signe(), 0]); }
    if (!dans(B, F) || !dans(C, F) || !entier(C[1]) && d < 5 || !quart(C[1])) return null;
    var ab = sub(B, A), ac = sub(C, A), dt = det(ab, ac);
    if (oui !== eq(dt, 0)) return null;
    return { kind: 'aligne', A: A, B: B, C: C, attendu: { t: 'choix', options: [{ tex: 'Oui, alignés', e: oui ? null : 'colin' }, { tex: 'Non, pas alignés', e: oui ? 'colin' : null }], bonne: oui ? 0 : 1 }, tuples: [A, B, C, ab, ac],
      enonce: 'Les bouées $' + V.txPt('A', A) + '$, $' + V.txPt('B', B) + '$ et $' + V.txPt('C', C) + '$ sont-elles alignées ?',
      corrige: ['$\\vv{AB}' + V.txCol(ab) + '$, $\\vv{AC}' + V.txCol(ac) + '$', '$\\det(\\vv{AB},\\vv{AC})=' + txp(ab[0]) + '\\times' + txp(ac[1]) + '-' + txp(ac[0]) + '\\times' + txp(ab[1]) + '=' + tx(dt) + '$ : ' + (oui ? 'alignées' : 'pas alignées')] };
  };
  /* deux chenaux parallèles ? */
  GEN.parallele = function (r, d, F) {
    var A = pt(r, F, 1), B = pt(r, F, 1), C = pt(r, F, 1), u = sub(B, A), k = r.choix([1, 2, -1, 0.5, -2]), oui = r() < 0.5, D = add(C, mul(k, u));
    if (!entier(D[0]) || !entier(D[1])) return null;
    if (!oui) D = add(D, r() < 0.5 ? [0, r.signe()] : [r.signe(), 0]);
    if (!dans(D, F) || n2(u) < 5 || eq(u[0], 0) || eq(u[1], 0) || veq(C, D) || V.colineaires(u, sub(C, A))) return null;
    var cd = sub(D, C), dt = det(u, cd);
    if (oui !== eq(dt, 0)) return null;
    return { kind: 'parallele', A: A, B: B, C: C, D: D, attendu: { t: 'choix', options: [{ tex: 'Oui, parallèles', e: oui ? null : 'colin' }, { tex: 'Non, sécants', e: oui ? 'colin' : null }], bonne: oui ? 0 : 1 }, tuples: [A, B, C, D, u, cd],
      enonce: 'Le chenal $(AB)$ avec $' + V.txPt('A', A) + '$, $' + V.txPt('B', B) + '$ et le chenal $(CD)$ avec $' + V.txPt('C', C) + '$, $' + V.txPt('D', D) + '$ sont-ils parallèles ?',
      corrige: ['$\\vv{AB}' + V.txCol(u) + '$, $\\vv{CD}' + V.txCol(cd) + '$', '$\\det(\\vv{AB},\\vv{CD})=' + txp(u[0]) + '\\times' + txp(cd[1]) + '-' + txp(cd[0]) + '\\times' + txp(u[1]) + '=' + tx(dt) + '$ : ' + (oui ? 'parallèles' : 'sécants')] };
  };
  /* milieu dans une base quelconque */
  GEN.milbase = function (r, d, F, o) {
    var u = o && o.u || [2, 1], v = o && o.v || [1, 2];
    var a = [r.entier(-3, 3), r.entier(-2, 2)], b = [r.entier(-3, 3), r.entier(-2, 2)], I = mil(a, b);
    if (n2(sub(a, b)) < 5 || !entier(I[0] * 2)) return null;
    var O = o && o.O || [0, 0], P = function (c) { return add(O, add(mul(c[0], u), mul(c[1], v))); };
    if (![a, b].every(function (c) { return dans(P(c), F); })) return null;
    return { kind: 'milbase', u: u, v: v, O: O, a: a, b: b, attendu: { t: 'pt', v: I }, tuples: [a, b, I],
      enonce: 'Dans le repère $(O;\\vec u,\\vec v)$, $' + V.txPt('A', a) + '$ et $' + V.txPt('B', b) + '$. Coordonnées du milieu $I$ de $[AB]$ dans ce repère ?',
      corrige: ['Les formules valent dans toute base : $I\\left(\\frac{' + tx(a[0]) + '+' + txp(b[0]) + '}{2};\\frac{' + tx(a[1]) + '+' + txp(b[1]) + '}{2}\\right)$', '$' + V.txPt('I', I) + '$'],
      pieges: [[mul(0.5, sub(b, a)), 'milieu'], [add(a, b), 'milieu']] };
  };
  V.GEN = GEN;
  V.SORTES = Object.keys(GEN);
  /* ce que l'écran montre d'un problème (crochets de test exposés à la page) : ni la réponse, ni les pièges, ni le corrigé */
  V.affiche = function (P) {
    if (!P) return null; var Q = {};
    Object.keys(P).forEach(function (k) { if (!/^(attendu|pieges|corrige|tuples)$/.test(k)) Q[k] = P[k]; });
    Q.t = P.attendu.t;
    if (P.attendu.t === 'choix') Q.options = P.attendu.options.map(function (o) { return { tex: o.tex, vec: o.vec || null }; });
    return Q;
  };

  /* ---------- générer : graine + difficulté → problème (déterministe), en évitant les exclusions ---------- */
  V.generer = function (kind, graine, d, F, o) {
    F = F || FEN; d = Math.max(1, Math.min(10, d || 1));
    var r = rng(fnv(kind + '|' + (graine >>> 0) + '|' + d)); /* la sorte et la difficulté entrent dans la graine : deux étapes ne se répètent pas */
    for (var essai = 0; essai < 4000; essai++) {
      var P = GEN[kind](r, d, F, o);
      if (!P) continue;
      if (V.exclu(P.tuples)) continue;
      if (!V.valide(P)) continue;
      P.d = d; P.graine = graine >>> 0;
      return P;
    }
    return null;
  };

  /* ---------- contrôle interne : réponse attendue juste, pièges distincts de la réponse ---------- */
  V.valide = function (P) {
    var a = P.attendu;
    if (a.t === 'choix') {
      var n = 0; a.options.forEach(function (o) { if (!o.e) n++; }); if (n !== 1 || !a.options[a.bonne] || a.options[a.bonne].e) return false;
      return true;
    }
    if (!a.v || (a.t === 'nb' ? !quart(a.v) : !(quart(a.v[0]) && quart(a.v[1])))) return false;
    return true;
  };

  /* ---------- juger une réponse ---------- */
  V.juger = function (P, rep) {
    var a = P.attendu;
    if (a.t === 'choix') { var o = a.options[rep]; return o ? { juste: rep === a.bonne, erreur: rep === a.bonne ? null : (o.e || null) } : { juste: false, erreur: null }; }
    if (a.t === 'nb') {
      if (!isFinite(rep)) return { juste: false, erreur: null, vide: true };
      if (eq(rep, a.v)) return { juste: true, erreur: null };
      return { juste: false, erreur: piege(P, function (v) { return eq(v, rep); }) };
    }
    if (!rep || !isFinite(rep[0]) || !isFinite(rep[1])) return { juste: false, erreur: null, vide: true };
    if (veq(rep, a.v)) return { juste: true, erreur: null };
    return { juste: false, erreur: piege(P, function (v) { return veq(v, rep); }) };
  };
  function piege(P, f) { var l = P.pieges || []; for (var i = 0; i < l.length; i++) if (f(l[i][0]) && !(P.attendu.t === 'nb' ? eq(l[i][0], P.attendu.v) : veq(l[i][0], P.attendu.v))) return l[i][1]; return null; }

  if (typeof module !== 'undefined' && module.exports) module.exports = V;
  else glob.SigmaVecteurs = V;
})(typeof window !== 'undefined' ? window : globalThis);
