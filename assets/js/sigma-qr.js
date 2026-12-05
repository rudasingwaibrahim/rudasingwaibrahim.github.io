/* =====================================================================
   Σ Sigma — GÉNÉRATEUR DE QR CODE LOCAL (intégration « hall of fame »)
   ---------------------------------------------------------------------
   Fabrique un QR code (ISO/IEC 18004, modèle 2, versions 1 à 40) entièrement
   dans le navigateur : aucune requête, aucune bibliothèque externe.
   Sert à « Mes révisions du jour » : le QR code contient l'adresse
   /reviser/#progression=<code complet> ; photographié par un téléphone, il
   ouvre la page, qui propose de restaurer la progression (fusion sans perte).

   Algorithme d'après la description de référence (blocs Reed-Solomon sur
   GF(256), polynôme 0x11D ; format BCH 0x537 ; version BCH 0x1F25 ;
   masque choisi par les quatre règles de pénalité).

   API (window.SigmaQR)
     matrice(segments, o)   → { taille, version, niveau, m: [[bool]] } ou null si trop long
                              segments : [{ mode: 'octets'|'alphanum', texte }] ; o.niveau : 'L'|'M'|'Q'|'H' (défaut M,
                              abaissé à L si nécessaire)
     svg(segments, o)       → chaîne <svg> (modules noirs sur fond blanc, marge de 4 modules) ou '' si trop long
     segmentsLien(prefixe, code)  → segments optimisés : préfixe en octets, code en alphanumérique
   ===================================================================== */
(function () {
  'use strict';
  if (window.SigmaQR) return;

  var NIVEAUX = { L: 0, M: 1, Q: 2, H: 3 }, BITS_FORMAT = [1, 0, 3, 2];
  var ECC = [
    [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
  ];
  var BLOCS = [
    [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
  ];
  var ALNUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

  function bit(x, i) { return ((x >>> i) & 1) !== 0; }
  function modulesBruts(v) {
    var r = (16 * v + 128) * v + 64;
    if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  }
  function motsDonnees(v, e) { return Math.floor(modulesBruts(v) / 8) - ECC[e][v] * BLOCS[e][v]; }
  function bitsCompte(mode, v) { var i = v <= 9 ? 0 : v <= 26 ? 1 : 2; return mode === 'alphanum' ? [9, 11, 13][i] : [8, 16, 16][i]; }

  function utf8(s) { var o = [], t = unescape(encodeURIComponent(s)); for (var i = 0; i < t.length; i++) o.push(t.charCodeAt(i)); return o; }
  function Tampon() { this.b = []; }
  Tampon.prototype.ajoute = function (val, n) { for (var i = n - 1; i >= 0; i--) this.b.push((val >>> i) & 1); };

  function segmentBits(seg, v, t) {
    if (seg.mode === 'alphanum') {
      var s = seg.texte; t.ajoute(2, 4); t.ajoute(s.length, bitsCompte('alphanum', v));
      for (var i = 0; i + 1 < s.length; i += 2) t.ajoute(ALNUM.indexOf(s.charAt(i)) * 45 + ALNUM.indexOf(s.charAt(i + 1)), 11);
      if (s.length % 2) t.ajoute(ALNUM.indexOf(s.charAt(s.length - 1)), 6);
    } else {
      var o = utf8(seg.texte); t.ajoute(4, 4); t.ajoute(o.length, bitsCompte('octets', v));
      o.forEach(function (x) { t.ajoute(x, 8); });
    }
  }
  function longueurBits(segs, v) {
    var n = 0;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i], c = bitsCompte(s.mode, v), len = s.mode === 'alphanum' ? s.texte.length : utf8(s.texte).length;
      if (len >= (1 << c)) return Infinity;
      n += 4 + c + (s.mode === 'alphanum' ? 11 * Math.floor(len / 2) + 6 * (len % 2) : 8 * len);
    }
    return n;
  }

  /* ---------- Reed-Solomon sur GF(256) ---------- */
  function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 0xFF; }
  function diviseur(deg) {
    var r = []; for (var i = 0; i < deg - 1; i++) r.push(0); r.push(1);
    var racine = 1;
    for (var k = 0; k < deg; k++) {
      for (var j = 0; j < r.length; j++) { r[j] = mul(r[j], racine); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      racine = mul(racine, 0x02);
    }
    return r;
  }
  function reste(donnees, div) {
    var r = div.map(function () { return 0; });
    donnees.forEach(function (b) {
      var f = b ^ r.shift(); r.push(0);
      div.forEach(function (c, i) { r[i] ^= mul(c, f); });
    });
    return r;
  }
  function entrelacer(data, v, e) {
    var nb = BLOCS[e][v], le = ECC[e][v], brut = Math.floor(modulesBruts(v) / 8), courts = nb - brut % nb, lc = Math.floor(brut / nb);
    var blocs = [], div = diviseur(le);
    for (var i = 0, k = 0; i < nb; i++) {
      var d = data.slice(k, k + lc - le + (i < courts ? 0 : 1)); k += d.length;
      var c = reste(d, div); if (i < courts) d.push(0);
      blocs.push(d.concat(c));
    }
    var out = [];
    for (var x = 0; x < blocs[0].length; x++) blocs.forEach(function (b, j) { if (x !== lc - le || j >= courts) out.push(b[x]); });
    return out;
  }

  /* ---------- dessin ---------- */
  function Qr(v, e, mots) {
    var n = v * 4 + 17, self = this;
    this.v = v; this.n = n; this.e = e;
    this.m = []; this.f = [];
    for (var y = 0; y < n; y++) { this.m.push(new Array(n).fill(false)); this.f.push(new Array(n).fill(false)); }
    function pose(x, y, noir) { self.m[y][x] = noir; self.f[y][x] = true; }
    this.pose = pose;
    for (var i = 0; i < n; i++) { pose(6, i, i % 2 === 0); pose(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = c[0] + dx, yy = c[1] + dy;
        if (xx >= 0 && xx < n && yy >= 0 && yy < n) pose(xx, yy, d !== 2 && d !== 4);
      }
    });
    var al = positionsAlignement(v), na = al.length;
    for (var a = 0; a < na; a++) for (var b = 0; b < na; b++) {
      if ((a === 0 && b === 0) || (a === 0 && b === na - 1) || (a === na - 1 && b === 0)) continue;
      for (var ey = -2; ey <= 2; ey++) for (var ex = -2; ex <= 2; ex++) pose(al[a] + ex, al[b] + ey, Math.max(Math.abs(ex), Math.abs(ey)) !== 1);
    }
    this.format(0);
    if (v >= 7) {
      var r = v; for (var q = 0; q < 12; q++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      var bits = v << 12 | r;
      for (var w = 0; w < 18; w++) { var c2 = bit(bits, w), aa = n - 11 + w % 3, bb = Math.floor(w / 3); pose(aa, bb, c2); pose(bb, aa, c2); }
    }
    /* codewords en zigzag */
    var p = 0;
    for (var droite = n - 1; droite >= 1; droite -= 2) {
      if (droite === 6) droite = 5;
      for (var vert = 0; vert < n; vert++) for (var j = 0; j < 2; j++) {
        var x = droite - j, haut = ((droite + 1) & 2) === 0, yy2 = haut ? n - 1 - vert : vert;
        if (!this.f[yy2][x] && p < mots.length * 8) { this.m[yy2][x] = bit(mots[p >>> 3], 7 - (p & 7)); p++; }
      }
    }
  }
  function positionsAlignement(v) {
    if (v === 1) return [];
    var n = Math.floor(v / 7) + 2, pas = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, r = [6];
    for (var pos = v * 4 + 17 - 7; r.length < n; pos -= pas) r.splice(1, 0, pos);
    return r;
  }
  Qr.prototype.format = function (masque) {
    var d = BITS_FORMAT[this.e] << 3 | masque, r = d;
    for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    var b = (d << 10 | r) ^ 0x5412, n = this.n, P = this.pose;
    for (i = 0; i <= 5; i++) P(8, i, bit(b, i));
    P(8, 7, bit(b, 6)); P(8, 8, bit(b, 7)); P(7, 8, bit(b, 8));
    for (i = 9; i < 15; i++) P(14 - i, 8, bit(b, i));
    for (i = 0; i < 8; i++) P(n - 1 - i, 8, bit(b, i));
    for (i = 8; i < 15; i++) P(8, n - 15 + i, bit(b, i));
    P(8, n - 8, true);
  };
  Qr.prototype.masquer = function (k) {
    for (var y = 0; y < this.n; y++) for (var x = 0; x < this.n; x++) {
      var inv;
      switch (k) {
        case 0: inv = (x + y) % 2 === 0; break;
        case 1: inv = y % 2 === 0; break;
        case 2: inv = x % 3 === 0; break;
        case 3: inv = (x + y) % 3 === 0; break;
        case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break;
        case 5: inv = x * y % 2 + x * y % 3 === 0; break;
        case 6: inv = (x * y % 2 + x * y % 3) % 2 === 0; break;
        default: inv = ((x + y) % 2 + x * y % 3) % 2 === 0;
      }
      if (!this.f[y][x] && inv) this.m[y][x] = !this.m[y][x];
    }
  };
  Qr.prototype.penalite = function () {
    var n = this.n, m = this.m, p = 0, noirs = 0, y, x;
    function lignes(get) {
      var s = 0;
      for (var a = 0; a < n; a++) {
        var run = 1, txt = '';
        for (var b = 0; b < n; b++) {
          var c = get(a, b); txt += c ? '1' : '0';
          if (b > 0) { if (c === get(a, b - 1)) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else run = 1; }
        }
        var t = '0000' + txt + '0000', i = -1;
        while ((i = t.indexOf('1011101', i + 1)) >= 0) { if (t.substr(i - 4, 4) === '0000' || t.substr(i + 7, 4) === '0000') s += 40; }
      }
      return s;
    }
    p += lignes(function (a, b) { return m[a][b]; });
    p += lignes(function (a, b) { return m[b][a]; });
    for (y = 0; y < n - 1; y++) for (x = 0; x < n - 1; x++) { var c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (m[y][x]) noirs++;
    var total = n * n, k = Math.ceil(Math.abs(noirs * 20 - total * 10) / total) - 1;
    return p + Math.max(0, k) * 10;
  };

  function matrice(segs, o) {
    o = o || {};
    var e = NIVEAUX[o.niveau] != null ? NIVEAUX[o.niveau] : 1, v, lb;
    for (;;) {
      for (v = 1; v <= 40; v++) { lb = longueurBits(segs, v); if (lb <= motsDonnees(v, e) * 8) break; }
      if (v <= 40) break;
      if (e === 0) return null;
      e = 0;                                                  // trop long : correction L
    }
    var t = new Tampon(), cap = motsDonnees(v, e) * 8;
    segs.forEach(function (s) { segmentBits(s, v, t); });
    t.ajoute(0, Math.min(4, cap - t.b.length));
    t.ajoute(0, (8 - t.b.length % 8) % 8);
    for (var pad = 0xEC; t.b.length < cap; pad ^= 0xEC ^ 0x11) t.ajoute(pad, 8);
    var data = []; for (var i = 0; i < t.b.length; i += 8) { var x = 0; for (var j = 0; j < 8; j++) x = x << 1 | t.b[i + j]; data.push(x); }
    var mots = entrelacer(data, v, e), meilleur = null, pmin = Infinity;
    for (var k = 0; k < 8; k++) {
      if (o.masque != null && k !== o.masque) continue;
      var q = new Qr(v, e, mots); q.masquer(k); q.format(k);
      var pen = q.penalite(); if (pen < pmin) { pmin = pen; meilleur = q; }
    }
    return { taille: meilleur.n, version: v, niveau: 'LMQH'.charAt(e), m: meilleur.m };
  }

  function svg(segs, o) {
    o = o || {};
    var q = matrice(segs, o); if (!q) return '';
    var marge = 4, n = q.taille + 2 * marge, d = '';
    for (var y = 0; y < q.taille; y++) for (var x = 0; x < q.taille; x++) if (q.m[y][x]) d += 'M' + (x + marge) + ',' + (y + marge) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" role="img"' +
      (o.titre ? ' aria-label="' + String(o.titre).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"') +
      ' data-version="' + q.version + '"><rect width="' + n + '" height="' + n + '" fill="#fff"/><path fill="#000" d="' + d + '"/></svg>';
  }
  function segmentsLien(prefixe, code) {
    var c = String(code || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    return [{ mode: 'octets', texte: String(prefixe) }, { mode: 'alphanum', texte: c }];
  }

  window.SigmaQR = { matrice: matrice, svg: svg, segmentsLien: segmentsLien };
})();
