/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — Seconde, chapitre 5 · module « carte » (navigateur) : la carte marine de la Rose des vents.
   - V.maths / V.fmt : écriture mathématique du chapitre (\vv{AB}, \vec{u}, \binom{x}{y} en colonne, \sqrt{}, \det,
     indices x_A, \frac, \left( \right)) rendue en HTML/CSS, sans bibliothèque.
   - Carte.creer(hote, o) : repère orthonormé (ou base quelconque (u, v) : quadrillage oblique), eau, quais, bouées,
     récifs, bateaux-moulins dessinés en SVG ; vecteurs EXACTS (la pointe de la flèche est exactement sur l'extrémité) ;
     poignées à glisser (souris, doigt, clavier) aimantées sur la grille ; navigation animée le long des vecteurs.
   Aucune figure trompeuse : chaque flèche part de son origine et finit à son extrémité, à l'échelle du repère.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier, V = window.SigmaVecteurs, doc = document;

  /* ═════ écriture mathématique ═════ */
  function groupe(s, i) {
    var d = 0;
    for (var k = i; k < s.length; k++) {
      if (s[k] === '{') d++;
      else if (s[k] === '}') { d--; if (!d) return [s.slice(i + 1, k), k + 1]; }
    }
    return [s.slice(i + 1), s.length];
  }
  function arg(s, i) { /* argument : {…} ou un seul caractère */
    if (s[i] === '{') return groupe(s, i);
    return [s[i] || '', i + 1];
  }
  var OPS = { '\\times': '×', '\\iff': '⟺', '\\neq': '≠', '\\geq': '⩾', '\\leq': '⩽', '\\approx': '≈', '\\cdot': '·', '\\Longleftrightarrow': '⟺' };
  var SIMPLES = { '\\ldots': '…', '\\quad': '\u2003', '\\,': '\u2009', '\\;': '\u2009', '\\!': '', '\\vec0': '' };
  function maths(s) {
    var out = '', i = 0, op = true;
    function bin(c) { out += op ? c : '\u2009' + c + '\u2009'; op = true; }
    while (i < s.length) {
      var c = s[i];
      if (c === '\\') {
        var g, g2;
        if (s.startsWith('\\frac', i)) { g = arg(s, i + 5); g2 = arg(s, g[1]); out += '<span class="fr"><span>' + maths(g[0]) + '</span><span>' + maths(g2[0]) + '</span></span>'; i = g2[1]; op = false; continue; }
        if (s.startsWith('\\vv{', i)) { g = groupe(s, i + 3); out += '<span class="vx-vv"><span class="vx-vv-l">' + maths(g[0]) + '</span></span>'; i = g[1]; op = false; continue; }
        if (s.startsWith('\\vec{', i) || s.startsWith('\\vec ', i)) {
          if (s[i + 4] === '{') { g = groupe(s, i + 4); } else { g = [s[i + 5], i + 6]; }
          if (g[0] === '0') out += '<span class="vx-vv vx-vec"><span class="vx-vv-l">0</span></span>';
          else out += '<span class="vx-vv vx-vec"><span class="vx-vv-l">' + maths(g[0]) + '</span></span>';
          i = g[1]; op = false; continue;
        }
        if (s.startsWith('\\binom', i)) { g = arg(s, i + 6); g2 = arg(s, g[1]); out += '<span class="vx-col"><span class="vx-par" aria-hidden="true">(</span><span class="vx-col-in"><span>' + maths(g[0]) + '</span><span>' + maths(g2[0]) + '</span></span><span class="vx-par" aria-hidden="true">)</span></span>'; i = g2[1]; op = false; continue; }
        if (s.startsWith('\\sqrt', i)) { g = arg(s, i + 5); out += '<span class="vx-rac"><span class="vx-rac-s" aria-hidden="true">√</span><span class="vx-rac-in">' + maths(g[0]) + '</span></span>'; i = g[1]; op = false; continue; }
        if (s.startsWith('\\det', i)) { out += 'det'; i += 4; op = false; continue; }
        if (s.startsWith('\\left', i)) { i += 5; continue; }
        if (s.startsWith('\\right', i)) { i += 6; continue; }
        if (s.startsWith('\\c{', i)) { g = groupe(s, i + 2); g2 = groupe(s, g[1]); out += '<span class="vx-c-' + g[0] + '">' + maths(g2[0]) + '</span>'; i = g2[1]; op = false; continue; }
        var trouve = null, k;
        for (k in OPS) if (s.startsWith(k, i)) { trouve = k; break; }
        if (trouve) { bin(OPS[trouve]); i += trouve.length; continue; }
        for (k in SIMPLES) if (s.startsWith(k, i)) { trouve = k; break; }
        if (trouve) { out += SIMPLES[trouve]; i += trouve.length; continue; }
        i++; continue;
      }
      if (c === ' ') { i++; continue; }
      if (c === '^') { g = arg(s, i + 1); out += '<sup>' + maths(g[0]) + '</sup>'; i = g[1]; op = false; continue; }
      if (c === '_') { g = arg(s, i + 1); out += '<sub>' + maths(g[0]) + '</sub>'; i = g[1]; op = false; continue; }
      if (c === '-') { bin('\u2212'); i++; continue; }
      if (c === '+' || c === '=') { bin(c); i++; continue; }
      if (c === '<' || c === '>') { bin(c === '<' ? '&lt;' : '&gt;'); i++; continue; }
      if (c === '(' || c === '[') { out += c; op = true; i++; continue; }
      if (c === ')' || c === ']') { out += c; op = false; i++; continue; }
      if (c === '{' || c === '}') { i++; continue; }
      if (c === '\'') { out += '′'; i++; op = false; continue; }
      if (/[a-z]/.test(c)) { out += '<i>' + c + '</i>'; op = false; i++; continue; }
      if (/[A-Z]/.test(c)) { out += '<i>' + c + '</i>'; op = false; i++; continue; }
      if (c === ';') { out += '\u2009;\u2009'; op = true; i++; continue; }
      if (c === ',') { out += ','; i++; continue; }
      out += A.esc(c); op = false; i++;
    }
    return out;
  }
  V.maths = maths;
  V.m = function (s) { return '<span class="m">' + maths(s) + '</span>'; };
  V.fmt = function (t) {
    return String(t == null ? '' : t).split('$').map(function (p, k) {
      if (k % 2) return '<span class="m">' + maths(p) + '</span>';
      return A.esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    }).join('');
  };
  /* dans les pages du chapitre 5, toute l'écriture mathématique (scènes, « Mes points à travailler »…) passe par ce rendu */
  A.fmt = V.fmt; A.m = V.m;
  /* texte lisible par un lecteur d'écran */
  V.dire = function (t) {
    return String(t).replace(/\$([^$]*)\$/g, function (m, s) {
      return s.replace(/\\vv\{([^}]*)\}/g, 'vecteur $1').replace(/\\vec\{?([a-z0-9])\}?/g, 'vecteur $1').replace(/\\binom\{([^}]*)\}\{([^}]*)\}/g, ' de coordonnées $1 et $2')
        .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1 sur $2').replace(/\\sqrt\{([^}]*)\}/g, 'racine de $1').replace(/\\det/g, 'déterminant').replace(/\\times/g, ' fois ')
        .replace(/_\{?([A-Za-z])\}?/g, ' $1').replace(/\\[a-z]+/g, ' ').replace(/[{}]/g, '').replace(/-/g, ' moins ').replace(/;/g, ' ; ');
    }).replace(/\*\*/g, '');
  };

  /* ═════ la carte ═════ */
  var Carte = {};
  window.SigmaCarte = Carte;
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, parent) { var e = doc.createElementNS(NS, tag); if (attrs) for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  Carte.svgEl = svgEl;
  var uid = 0;

  /* le bateau-moulin vu d'en haut (proue vers +x), centré sur le mât (le point exact) */
  Carte.bateauSVG = function (coque) {
    return '<g class="vx-bt-corps"><ellipse class="vx-bt-ombre" cx="1" cy="3" rx="21" ry="10"/>' +
      '<path class="vx-bt-coque" d="M-19 -8 Q-21 0 -19 8 L10 8 Q22 6 25 0 Q22 -6 10 -8 Z"/>' +
      '<path class="vx-bt-pont" d="M-15 -5 L9 -5 Q17 -4 19 0 Q17 4 9 5 L-15 5 Z"/>' +
      '<g class="vx-bt-roue"><rect x="-8" y="-13" width="14" height="5" rx="1.5"/><rect x="-8" y="8" width="14" height="5" rx="1.5"/></g>' +
      '<rect class="vx-bt-cabine" x="-13" y="-4" width="11" height="8" rx="1.5"/>' +
      '<path class="vx-bt-toit" d="M-13 0 H-2"/>' +
      '<path class="vx-bt-voile" d="M2 -11 Q9 0 2 11 Z"/>' +
      '</g><circle class="vx-bt-mat" r="3.2"/>';
  };

  Carte.creer = function (hote, o) {
    o = o || {};
    var F = o.F || V.FEN, U = o.U || 40, M = o.marge == null ? 34 : o.marge, C = { F: F, U: U };
    var base = o.base || null; /* { u, v, O } : quadrillage oblique */
    var id = 'vx' + (++uid);
    var W = (F.x1 - F.x0) * U + 2 * M, H = (F.y1 - F.y0) * U + 2 * M;
    var svg = svgEl('svg', { class: 'vx-carte', viewBox: (F.x0 * U - M) + ' ' + (-F.y1 * U - M) + ' ' + W + ' ' + H, role: 'img', 'aria-label': o.titre || 'Carte du port' });
    hote.appendChild(svg);
    C.svg = svg; C.vb = { x: F.x0 * U - M, y: -F.y1 * U - M, w: W, h: H };
    function X(x) { return x * U; } function Y(y) { return -y * U; }
    C.X = X; C.Y = Y;
    C.pix = function (p) { return [X(p[0]), Y(p[1])]; };
    var defs = svgEl('defs', null, svg);
    defs.innerHTML = '<pattern id="' + id + '-vag" width="60" height="26" patternUnits="userSpaceOnUse"><path d="M0 13 q7.5 -6 15 0 t15 0 t15 0 t15 0" class="vx-vague"/></pattern>' +
      '<radialGradient id="' + id + '-brume"><stop offset="0" class="vx-brume-0"/><stop offset="1" class="vx-brume-1"/></radialGradient>';
    var gEau = svgEl('g', { class: 'vx-eau-g d2' }, svg);
    svgEl('rect', { x: C.vb.x, y: C.vb.y, width: W, height: H, class: 'vx-eau' }, gEau);
    svgEl('rect', { x: C.vb.x, y: C.vb.y, width: W, height: H, fill: 'url(#' + id + '-vag)', class: 'vx-eau-motif' }, gEau);
    var gDecor = svgEl('g', { class: 'vx-decor' }, svg);
    var gGrille = svgEl('g', { class: 'vx-grille-g' }, svg);
    var gAxes = svgEl('g', { class: 'vx-axes-g' }, svg);
    var gObj = svgEl('g', { class: 'vx-obj' }, svg);
    var gVec = svgEl('g', { class: 'vx-vecs' }, svg);
    var gBat = svgEl('g', { class: 'vx-bateaux' }, svg);
    var gNoms = svgEl('g', { class: 'vx-noms' }, svg); /* noms des points où un bateau stationne : au-dessus des coques (jamais masqués) */
    var gUi = svgEl('g', { class: 'vx-ui' }, svg);
    var gBrume = svgEl('g', { class: 'vx-brume-g' }, svg);
    C.couches = { eau: gEau, decor: gDecor, grille: gGrille, axes: gAxes, obj: gObj, vec: gVec, bat: gBat, noms: gNoms, ui: gUi, brume: gBrume };

    /* ---- quadrillage : orthonormé, ou oblique dans la base (u, v) (t de 0 à 1 : cisaillement animé) ---- */
    C.grille = function (b, t) {
      gGrille.innerHTML = ''; gAxes.innerHTML = '';
      var ortho = !b, d = '', d2 = '';
      if (ortho) {
        for (var x = Math.ceil(F.x0); x <= F.x1; x++) d += 'M' + X(x) + ' ' + Y(F.y0) + 'V' + Y(F.y1);
        for (var y = Math.ceil(F.y0); y <= F.y1; y++) d += 'M' + X(F.x0) + ' ' + Y(y) + 'H' + X(F.x1);
        svgEl('path', { d: d, class: 'vx-grille' }, gGrille);
        /* axes gradués */
        var ax = '';
        if (F.y0 <= 0 && F.y1 >= 0) ax += 'M' + X(F.x0) + ' 0H' + X(F.x1);
        if (F.x0 <= 0 && F.x1 >= 0) ax += 'M0 ' + Y(F.y0) + 'V' + Y(F.y1);
        svgEl('path', { d: ax, class: 'vx-axe' }, gAxes);
        var et = '';
        for (x = Math.ceil(F.x0); x <= F.x1; x++) if (x) et += '<text x="' + X(x) + '" y="16" class="vx-grad" text-anchor="middle">' + A.nb(x) + '</text>';
        for (y = Math.ceil(F.y0); y <= F.y1; y++) if (y) et += '<text x="-6" y="' + (Y(y) + 4.5) + '" class="vx-grad" text-anchor="end">' + A.nb(y) + '</text>';
        et += '<text x="-6" y="16" class="vx-grad" text-anchor="end">0</text>';
        gAxes.insertAdjacentHTML('beforeend', et);
        /* i et j, à l'origine */
        C.fleche([0, 0], [1, 0], 'vx-ij', null, gAxes); C.fleche([0, 0], [0, 1], 'vx-ij', null, gAxes);
        gAxes.insertAdjacentHTML('beforeend', '<foreignObject x="' + (U * 0.32) + '" y="' + (6) + '" width="40" height="30" class="vx-fo vx-ij-lab"><div xmlns="http://www.w3.org/1999/xhtml" class="vx-et-ij">' + V.m('\\vec{i}') + '</div></foreignObject>' +
          '<foreignObject x="' + (-30) + '" y="' + (-U * 0.92) + '" width="28" height="30" class="vx-fo vx-ij-lab"><div xmlns="http://www.w3.org/1999/xhtml" class="vx-et-ij">' + V.m('\\vec{j}') + '</div></foreignObject>');
        return;
      }
      /* base oblique : droites O + s·u + k·v (k entier) et O + k·u + s·v, interpolées depuis l'orthonormé */
      t = t == null ? 1 : t;
      var u = [1 + (b.u[0] - 1) * t, b.u[1] * t], v = [b.v[0] * t, 1 + (b.v[1] - 1) * t], O = b.O || [0, 0];
      var pts = function (a, dir, k) { /* segment de la droite O + k·a + s·dir dans la fenêtre (découpage) */
        var P0 = V.add(O, V.mul(k, a)), s0 = -Infinity, s1 = Infinity;
        [[0, F.x0, F.x1], [1, F.y0, F.y1]].forEach(function (c) {
          var p = P0[c[0]], q = dir[c[0]];
          if (Math.abs(q) < 1e-9) { if (p < c[1] || p > c[2]) { s0 = 1; s1 = 0; } return; }
          var a1 = (c[1] - p) / q, a2 = (c[2] - p) / q; s0 = Math.max(s0, Math.min(a1, a2)); s1 = Math.min(s1, Math.max(a1, a2));
        });
        if (s0 >= s1) return null;
        var p1 = V.add(P0, V.mul(s0, dir)), p2 = V.add(P0, V.mul(s1, dir));
        return 'M' + X(p1[0]).toFixed(1) + ' ' + Y(p1[1]).toFixed(1) + 'L' + X(p2[0]).toFixed(1) + ' ' + Y(p2[1]).toFixed(1);
      };
      for (var k = -20; k <= 20; k++) { var s1 = pts(v, u, k); if (s1) d += s1; var s2 = pts(u, v, k); if (s2) d2 += s2; }
      svgEl('path', { d: d, class: 'vx-grille vx-grille-u' }, gGrille);
      svgEl('path', { d: d2, class: 'vx-grille vx-grille-v' }, gGrille);
      /* le repère (O ; u, v) */
      C.fleche(O, V.add(O, u), 'vx-vec-u vx-base', null, gAxes); C.fleche(O, V.add(O, v), 'vx-vec-v vx-base', null, gAxes);
      C.point(O, 'O', 'vx-pt-o', gAxes, [-13, 21], true); /* sous la grille ; le nom, au-dessus du bateau qui part de O */
      if (t >= 1) {
        var sg = V.det(u, v) > 0 ? 1 : -1; /* chaque nom à l'extérieur de l'angle (u, v) : jamais entre les deux flèches */
        C.etiquette(V.add(O, V.mul(0.5, u)), '\\vec{u}', 'vx-et-u', gAxes, decalage(u, -sg));
        C.etiquette(V.add(O, V.mul(0.5, v)), '\\vec{v}', 'vx-et-v', gAxes, decalage(v, sg));
      }
    };
    /* côtés des noms de deux flèches de même origine (option cote de C.fleche) : à l'extérieur de l'angle (u, v) */
    C.cotes = function (u, v) { return V.det(u, v) > 0 ? [1, -1] : [-1, 1]; };
    function decalage(w, s) { var n = Math.sqrt(V.n2(w)) || 1; return [-w[1] / n * 16 * s, -w[0] / n * 16 * s]; }
    C.decalage = decalage;

    /* ---- flèche exacte de p à q (pointe exactement en q) ---- */
    C.fleche = function (p, q, cls, lab, parent, opts) {
      opts = opts || {};
      var g = svgEl('g', { class: 'vx-fleche ' + (cls || '') }, parent || gVec);
      C.majFleche(g, p, q, lab, opts);
      return g;
    };
    C.majFleche = function (g, p, q, lab, opts) {
      opts = opts || {};
      var x1 = X(p[0]), y1 = Y(p[1]), x2 = X(q[0]), y2 = Y(q[1]), dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
      g.innerHTML = '';
      if (L < 0.5) { g.setAttribute('data-nul', '1'); return; }
      g.removeAttribute('data-nul');
      var h = Math.min(opts.tete || 13, L * 0.45), lg = h * 0.42, ux = dx / L, uy = dy / L;
      var bx = x2 - ux * h, by = y2 - uy * h;
      svgEl('path', { d: 'M' + x1.toFixed(2) + ' ' + y1.toFixed(2) + 'L' + bx.toFixed(2) + ' ' + by.toFixed(2), class: 'vx-f-trait' }, g);
      svgEl('path', { d: 'M' + x2.toFixed(2) + ' ' + y2.toFixed(2) + 'L' + (bx - uy * lg).toFixed(2) + ' ' + (by + ux * lg).toFixed(2) + 'L' + (bx + uy * lg).toFixed(2) + ' ' + (by - ux * lg).toFixed(2) + 'Z', class: 'vx-f-tete' }, g);
      if (lab) {
        var s = opts.cote || 1, mx = (x1 + x2) / 2 - uy * 18 * s, my = (y1 + y2) / 2 + ux * 18 * s;
        var fo = svgEl('foreignObject', { x: (mx - 70).toFixed(1), y: (my - 17).toFixed(1), width: 140, height: 34, class: 'vx-fo' }, g);
        fo.innerHTML = '<div xmlns="http://www.w3.org/1999/xhtml" class="vx-f-lab">' + V.m(lab) + '</div>';
      }
    };
    /* étiquette mathématique centrée en p (décalée de dec pixels) */
    C.etiquette = function (p, tex, cls, parent, dec, larg) {
      dec = dec || [0, 0]; larg = larg || 150;
      var fo = svgEl('foreignObject', { x: (X(p[0]) + dec[0] - larg / 2).toFixed(1), y: (Y(p[1]) + dec[1] - 17).toFixed(1), width: larg, height: 34, class: 'vx-fo ' + (cls || '') }, parent || gUi);
      fo.innerHTML = '<div xmlns="http://www.w3.org/1999/xhtml" class="vx-f-lab">' + V.m(tex) + '</div>';
      return fo;
    };
    C.point = function (p, nom, cls, parent, dec, dessus) {
      var g = svgEl('g', { class: 'vx-point ' + (cls || ''), transform: 'translate(' + X(p[0]) + ' ' + Y(p[1]) + ')' }, parent || gObj);
      svgEl('circle', { r: 4.2, class: 'vx-pt' }, g);
      if (nom) {
        var d2 = dec || [12, -12], hote = g;
        if (dessus) { /* un bateau stationne sur ce point : le nom passe au-dessus des coques, le point reste dessous */
          hote = svgEl('g', { class: 'vx-point-nom ' + (cls || ''), transform: g.getAttribute('transform') }, gNoms);
          var retirer = g.remove; g.remove = function () { hote.remove(); retirer.call(g); };
        }
        svgEl('text', { x: d2[0], y: d2[1] + 5, class: 'vx-pt-nom', 'text-anchor': 'middle' }, hote).textContent = nom;
      }
      return g;
    };
    /* quai d'arrivée : un ponton de bois dont la bitte est exactement au point */
    C.quai = function (p, nom, cls) {
      var g = svgEl('g', { class: 'vx-quai ' + (cls || ''), transform: 'translate(' + X(p[0]) + ' ' + Y(p[1]) + ')' }, gObj);
      g.innerHTML = '<g class="d2"><rect x="-17" y="-17" width="34" height="34" rx="4" class="vx-quai-bois"/><path d="M-17 -6H17M-17 5H17" class="vx-quai-latte"/></g><circle r="6.5" class="vx-quai-bitte"/><circle r="2.6" class="vx-quai-c"/>' +
        (nom ? '<text x="0" y="-24" class="vx-pt-nom" text-anchor="middle">' + A.esc(nom) + '</text>' : '');
      return g;
    };
    C.bouee = function (p, nom, cls, dec) {
      var g = svgEl('g', { class: 'vx-bouee ' + (cls || ''), transform: 'translate(' + X(p[0]) + ' ' + Y(p[1]) + ')' }, gObj);
      var d2 = dec || [0, -18];
      g.innerHTML = '<g class="d2"><circle r="9" class="vx-bouee-c"/><path d="M-9 0H9" class="vx-bouee-b"/></g><circle r="3.2" class="vx-bouee-pt"/>' + (nom ? '<text x="' + d2[0] + '" y="' + (d2[1] + 5) + '" class="vx-pt-nom" text-anchor="middle">' + A.esc(nom) + '</text>' : '');
      return g;
    };
    C.recif = function (p) {
      var g = svgEl('g', { class: 'vx-recif', transform: 'translate(' + X(p[0]) + ' ' + Y(p[1]) + ')' }, gObj);
      g.innerHTML = '<g class="d2"><path d="M-14 6 L-9 -8 L-2 -12 L7 -9 L14 -1 L10 9 L-4 12 Z" class="vx-roc"/><path d="M-9 -8 L-1 0 L7 -9 M-1 0 L-4 12" class="vx-roc-l"/></g><circle r="15" class="vx-recif-zone"/>';
      return g;
    };
    /* chaîne verticale x = c (bouée qui coulisse) */
    C.chaine = function (xc) { return svgEl('path', { d: 'M' + X(xc) + ' ' + Y(F.y0) + 'V' + Y(F.y1), class: 'vx-chaine' }, gObj); };
    C.droite = function (p, q, cls) { /* droite (pq) dans la fenêtre */
      var dir = V.sub(q, p), s0 = -Infinity, s1 = Infinity;
      [[0, F.x0, F.x1], [1, F.y0, F.y1]].forEach(function (c) { var a = p[c[0]], b2 = dir[c[0]]; if (Math.abs(b2) < 1e-9) return; var a1 = (c[1] - a) / b2, a2 = (c[2] - a) / b2; s0 = Math.max(s0, Math.min(a1, a2)); s1 = Math.min(s1, Math.max(a1, a2)); });
      var p1 = V.add(p, V.mul(s0, dir)), p2 = V.add(p, V.mul(s1, dir));
      return svgEl('path', { d: 'M' + X(p1[0]) + ' ' + Y(p1[1]) + 'L' + X(p2[0]) + ' ' + Y(p2[1]), class: 'vx-droite ' + (cls || '') }, gObj);
    };

    /* ---- les bateaux ---- */
    C.bateau = function (p, cls, nom) {
      var g = svgEl('g', { class: 'vx-bateau ' + (cls || '') }, gBat), corps = svgEl('g', { class: 'vx-bt-rot' }, g);
      corps.innerHTML = Carte.bateauSVG();
      var nomT = nom ? svgEl('text', { class: 'vx-pt-nom vx-bt-nom', 'text-anchor': 'middle', y: -22 }, g) : null; if (nomT) nomT.textContent = nom;
      var B = { g: g, p: p.slice(), a: 0 };
      B.placer = function (q, angle) { B.p = q.slice(); if (angle != null) B.a = angle; g.setAttribute('transform', 'translate(' + X(q[0]).toFixed(2) + ' ' + Y(q[1]).toFixed(2) + ')'); corps.setAttribute('transform', 'rotate(' + (-B.a * 57.2958).toFixed(1) + ')'); if (B.surPlacer) B.surPlacer(B); };
      B.placer(p, 0);
      return B;
    };
    /* navigation : le bateau suit une suite de segments [[p0, p1], …] (un vecteur après l'autre) */
    C.naviguer = function (B, segs, o2) {
      o2 = o2 || {};
      var vit = o2.vitesse || 3.2, k = 0, t0 = null, raf = 0, stop = false, dureeSeg = segs.map(function (s) { return Math.max(0.25, Math.sqrt(V.n2(V.sub(s[1], s[0]))) / vit); });
      if (A.reduit) { if (segs.length) B.placer(segs[segs.length - 1][1], ang(segs[segs.length - 1])); if (o2.pas) segs.forEach(function (s, i) { o2.pas(i, s); }); setTimeout(function () { if (o2.fin) o2.fin(); }, 30); return { arreter: function () {} }; }
      function ang(s) { var d = V.sub(s[1], s[0]); return Math.atan2(d[1], d[0]); }
      if (segs.length) B.a = ang(segs[0]);
      function pas(t) {
        if (stop) return;
        if (t0 === null) t0 = t;
        var s = segs[k], u = Math.min(1, (t - t0) / 1000 / dureeSeg[k]), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        var cible = ang(s), da = ((cible - B.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; B.a += da * Math.min(1, 0.22);
        B.placer(V.add(s[0], V.mul(e, V.sub(s[1], s[0]))));
        if (o2.surPas) o2.surPas(k, e);
        if (u >= 1) { B.placer(s[1]); if (o2.pas) o2.pas(k, s); k++; t0 = t; if (k >= segs.length) { if (o2.fin) o2.fin(); return; } }
        raf = requestAnimationFrame(pas);
      }
      raf = requestAnimationFrame(pas);
      return { arreter: function () { stop = true; cancelAnimationFrame(raf); } };
    };

    /* ---- poignée à glisser, aimantée sur la grille (pas : 1 ou 1/2), clavier : flèches ---- */
    C.poignee = function (p, o3) {
      o3 = o3 || {};
      var pasG = o3.pas || 1, cur = p.slice();
      var g = svgEl('g', { class: 'vx-poignee ' + (o3.cls || ''), tabindex: '0', role: 'button', 'aria-label': o3.label || 'Poignée' }, gUi);
      g.innerHTML = '<circle r="22" class="vx-pg-zone"/><circle r="10" class="vx-pg-anneau"/><circle r="3.4" class="vx-pg-c"/>';
      function placer(q) { cur = q.slice(); g.setAttribute('transform', 'translate(' + X(q[0]) + ' ' + Y(q[1]) + ')'); }
      placer(cur);
      function aimanter(q) {
        var r;
        if (o3.base) { /* aimantation sur le quadrillage oblique : coordonnées dans (u, v) arrondies */
          var b = o3.base, Dt = V.det(b.u, b.v), w = V.sub(q, b.O || [0, 0]);
          var a = V.det(w, b.v) / Dt, c = V.det(b.u, w) / Dt;
          a = Math.round(a / pasG) * pasG; c = Math.round(c / pasG) * pasG;
          r = V.add(b.O || [0, 0], V.add(V.mul(a, b.u), V.mul(c, b.v)));
        } else r = [Math.round(q[0] / pasG) * pasG, Math.round(q[1] / pasG) * pasG];
        if (o3.contrainte) r = o3.contrainte(r);
        r[0] = Math.max(F.x0, Math.min(F.x1, r[0])); r[1] = Math.max(F.y0, Math.min(F.y1, r[1]));
        return r;
      }
      var tire = false;
      function surDown(e) { if (o3.inactif && o3.inactif()) return; tire = true; g.classList.add('tire'); try { g.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); A.son.jouer('prise'); }
      function surMove(e) {
        if (!tire) return;
        var q = A.ptSVG(svg, e.clientX, e.clientY), r = aimanter([q.x / U, -q.y / U]);
        if (!V.veq(r, cur)) { placer(r); A.son.jouer('tic'); if (o3.bouger) o3.bouger(r); }
      }
      function surUp() { if (!tire) return; tire = false; g.classList.remove('tire'); if (o3.lacher) o3.lacher(cur); }
      g.addEventListener('pointerdown', surDown); g.addEventListener('pointermove', surMove); g.addEventListener('pointerup', surUp); g.addEventListener('pointercancel', surUp);
      g.addEventListener('keydown', function (e) {
        if (o3.inactif && o3.inactif()) return;
        var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (!d) return; e.preventDefault();
        var q;
        if (o3.base) q = V.add(cur, V.add(V.mul(d[0] * pasG, o3.base.u), V.mul(d[1] * pasG, o3.base.v)));
        else q = V.add(cur, V.mul(pasG, d));
        var r = aimanter(q); if (!V.veq(r, cur)) { placer(r); A.son.jouer('tic'); if (o3.bouger) o3.bouger(r); if (o3.lacher) o3.lacher(r); }
      });
      /* toucher la carte : la poignée vient au point touché (pratique au doigt) */
      var surCarte = function (e) {
        if (o3.inactif && o3.inactif()) return;
        if (e.target.closest && e.target.closest('.vx-poignee')) return;
        if (!o3.toucherCarte) return;
        var q = A.ptSVG(svg, e.clientX, e.clientY), r = aimanter([q.x / U, -q.y / U]);
        if (!V.veq(r, cur)) { placer(r); A.son.jouer('tic'); if (o3.bouger) o3.bouger(r); if (o3.lacher) o3.lacher(r); }
      };
      svg.addEventListener('click', surCarte);
      return { g: g, valeur: function () { return cur.slice(); }, placer: function (q) { placer(q); }, detruire: function () { svg.removeEventListener('click', surCarte); g.remove(); } };
    };

    /* ---- la brume (masque la grille : on ne compte plus les carreaux) ---- */
    C.brume = function (on) {
      svg.classList.toggle('vx-en-brume', !!on);
      if (on && !gBrume.querySelector('.vx-volutes')) {
        var r = A.rng(29), d = '';
        for (var i = 0; i < 14; i++) { var cx = C.vb.x + r() * C.vb.w, cy = C.vb.y + r() * C.vb.h, rx = 60 + r() * 140, ry = 22 + r() * 40; d += '<ellipse cx="' + cx.toFixed(0) + '" cy="' + cy.toFixed(0) + '" rx="' + rx.toFixed(0) + '" ry="' + ry.toFixed(0) + '"/>'; }
        var g = svgEl('g', { class: 'vx-volutes', 'aria-hidden': 'true' }, gBrume); g.innerHTML = d;
      }
      if (!on) { var v = gBrume.querySelector('.vx-volutes'); if (v) v.remove(); }
    };
    C.vider = function () { [gObj, gVec, gBat, gUi].forEach(function (g) { g.innerHTML = ''; }); };
    C.grille(base, 1);
    return C;
  };
})();
