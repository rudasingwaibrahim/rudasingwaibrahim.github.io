/* ses-outils-ch1.js — outils en ligne du chapitre 1 de SES (Seconde), pages /en-ligne/ses2-ch1-a2/ et -a3/.
   Blocs (champ « type » dans _data/activites_en_ligne.yml), rendus dans <section data-ses1="…"> par _includes/activite-en-ligne.html :
     ses-correl : corrélation ou causalité ? Nuage de points de données réelles (pays, 2023), coloration selon une variable cachée,
                  comparaison de deux pays ; puis nuage de points construit avec ses propres nombres (non envoyés, non conservés) ;
     ses-echant : un échantillon, ça varie ! Tirages au hasard dans une population FICTIVE, proportion calculée par l'élève et vérifiée,
                  dispersion selon la taille de l'échantillon, échantillon non représentatif (sortie du CDI).
   Aucun compte, aucune requête externe, aucun stockage : tout est calculé sur l'appareil.
   Affichage par textContent / createElement(NS) uniquement (aucun innerHTML). Styles : classes de ses-outils.css. */
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'cls') e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function sv(tag, attrs, txt) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (txt != null) e.textContent = txt;
    return e;
  }
  function num(s) {
    if (s == null) return NaN;
    s = String(s).replace(/[\s  %€]/g, '').replace(/^[−–]/, '-').replace(/^\+/, '').replace(',', '.');
    if (!/^-?\d{1,9}(\.\d{1,6})?$/.test(s)) return NaN;
    return parseFloat(s);
  }
  function fr(x, d) {
    if (!isFinite(x)) return '—';
    return x.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: d == null ? 1 : d }).replace('-', '−');
  }
  // nombre de décimales fixe (13,0 ; 1,20) et arrondi au plus proche, comme dans les documents du chapitre
  function arr(x, d) { var k = Math.pow(10, d); return Math.round(x * k + 1e-9) / k; }
  function fx(x, d) {
    if (!isFinite(x)) return '—';
    return arr(x, d).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  }
  var BRAVO = ['Bravo !', 'Exact, bien joué !', 'Parfait !', 'Juste : continue comme ça !'];
  function bravo() { return BRAVO[Math.floor(Math.random() * BRAVO.length)]; }
  var uid = 0;
  function nid(p) { uid += 1; return 'ses1-' + p + '-' + uid; }
  function champ(label, val, aide) {
    var id = nid('c');
    var inp = el('input', { id: id, type: 'text', inputmode: 'decimal', autocomplete: 'off', maxlength: '14', value: val == null ? '' : String(val), cls: 'ses-in' });
    var lab = el('label', { 'for': id, cls: 'ses-lbl' }, [label]);
    if (aide) lab.appendChild(el('small', { text: ' ' + aide }));
    return { wrap: el('div', { cls: 'ses-champ' }, [lab, inp]), input: inp };
  }
  function selecteur(label, options) {
    var id = nid('s');
    var s = el('select', { id: id, cls: 'ses-sel' });
    options.forEach(function (o) { s.appendChild(el('option', { value: o[0], text: o[1] })); });
    return { wrap: el('div', { cls: 'ses-champ' }, [el('label', { 'for': id, cls: 'ses-lbl', text: label }), s]), sel: s };
  }
  // signe de la tendance (sans afficher de coefficient : hors programme)
  function tendance(pts) {
    var n = pts.length; if (n < 3) return 0;
    var mx = 0, my = 0; pts.forEach(function (p) { mx += p[0]; my += p[1]; }); mx /= n; my /= n;
    var sxy = 0, sx = 0, sy = 0;
    pts.forEach(function (p) { sxy += (p[0] - mx) * (p[1] - my); sx += (p[0] - mx) * (p[0] - mx); sy += (p[1] - my) * (p[1] - my); });
    if (sx === 0 || sy === 0) return 0;
    var r = sxy / Math.sqrt(sx * sy);
    return r > 0.5 ? 1 : r < -0.5 ? -1 : 0;
  }
  function graduations(a, b) {
    var e = b - a; if (!(e > 0)) { a -= 1; b += 1; e = 2; }
    var pas = Math.pow(10, Math.floor(Math.log(e / 5) / Math.LN10));
    [1, 2, 5, 10].some(function (m) { if (e / (pas * m) <= 6) { pas *= m; return true; } return false; });
    var lo = Math.floor(a / pas) * pas, hi = Math.ceil(b / pas) * pas, t = [];
    for (var v = lo; v <= hi + pas / 2; v += pas) t.push(Math.round(v / pas) * pas);
    return { lo: lo, hi: hi, t: t };
  }
  /* Nuage de points SVG : pts = [{x, y, nom, coul}] */
  function nuage(titreX, titreY, pts, description) {
    var W = 360, H = 250, g = { l: 46, r: 24, t: 12, b: 42 };
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': description, style: 'width:100%;max-width:600px;height:auto;display:block;overflow:visible' });
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var GX = graduations(Math.min.apply(null, xs.concat([0])), Math.max.apply(null, xs)), GY = graduations(Math.min.apply(null, ys.concat([0])), Math.max.apply(null, ys));
    function X(v) { return g.l + (v - GX.lo) / (GX.hi - GX.lo) * (W - g.l - g.r); }
    function Y(v) { return H - g.b - (v - GY.lo) / (GY.hi - GY.lo) * (H - g.t - g.b); }
    GX.t.forEach(function (v) {
      svg.appendChild(sv('line', { x1: X(v), x2: X(v), y1: g.t, y2: H - g.b, stroke: 'currentColor', 'stroke-opacity': '0.15' }));
      svg.appendChild(sv('text', { x: X(v), y: H - g.b + 13, 'text-anchor': 'middle', 'font-size': '10', fill: 'currentColor' }, fr(v, 2)));
    });
    GY.t.forEach(function (v) {
      svg.appendChild(sv('line', { x1: g.l, x2: W - g.r, y1: Y(v), y2: Y(v), stroke: 'currentColor', 'stroke-opacity': '0.15' }));
      svg.appendChild(sv('text', { x: g.l - 5, y: Y(v) + 3, 'text-anchor': 'end', 'font-size': '10', fill: 'currentColor' }, fr(v, 2)));
    });
    svg.appendChild(sv('text', { x: (g.l + W - g.r) / 2, y: H - 6, 'text-anchor': 'middle', 'font-size': '10.5', fill: 'currentColor' }, titreX));
    svg.appendChild(sv('text', { x: 11, y: (g.t + H - g.b) / 2, 'text-anchor': 'middle', 'font-size': '10.5', fill: 'currentColor', transform: 'rotate(-90 11 ' + (g.t + H - g.b) / 2 + ')' }, titreY));
    var cercles = pts.map(function (p) {
      // motif : 0 = disque plein ; 1 = disque à bord épais ; 2 = anneau (la couleur n'est jamais le seul repère)
      var coul = p.coul || 'var(--gold,#e8c766)';
      var st = p.motif === 2 ? 'fill:transparent;stroke:' + coul + ';stroke-width:2.6' : 'fill:' + coul + ';stroke:currentColor;stroke-width:' + (p.motif === 1 ? '2.6' : '0.8');
      var c = sv('circle', { cx: X(p.x), cy: Y(p.y), r: 5, style: st });
      if (p.nom) c.appendChild(sv('title', null, p.nom));
      svg.appendChild(c); return c;
    });
    return { svg: svg, cercles: cercles };
  }

  /* ───────────── Corrélation ou causalité ? ───────────── */
  function correl(host, cfg) {
    var pays = (cfg.pays || []).filter(function (p) { return isFinite(p.internet) && isFinite(p.fecondite) && isFinite(p.pib); });
    var VAR = { internet: 'Internautes (% de la population)', fecondite: 'Enfants par femme', pib: 'PIB par habitant (dollars)' };
    var COUL = ['#ff9b9b', '#e8c766', '#6fd39a'];
    var GROUPES = [[0, 10000, 'moins de 10 000 dollars'], [10000, 30000, 'de 10 000 à 30 000 dollars'], [30000, Infinity, 'plus de 30 000 dollars']];
    function groupe(p) { for (var i = 0; i < GROUPES.length; i++) if (p.pib >= GROUPES[i][0] && p.pib < GROUPES[i][1]) return i; return 2; }

    if (pays.length) {
      var sx = selecteur('En abscisse', [['internet', VAR.internet], ['pib', VAR.pib]]);
      var sy = selecteur('En ordonnée', [['fecondite', VAR.fecondite], ['internet', VAR.internet]]);
      var idC = nid('k');
      var cache = el('input', { type: 'checkbox', id: idC });
      var zone = el('div', { cls: 'ses-scroll' });
      var legende = el('p', { cls: 'ael-note' });
      var info = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite', text: 'Touche un point, ou choisis un pays dans la liste, pour lire ses valeurs.' });
      var liste = selecteur('Lire un pays', [['', '— choisir —']].concat(pays.map(function (p, i) { return [String(i), p.nom]; })));
      var rep = el('ul', { cls: 'ses-verif', 'aria-live': 'polite' });
      var bt = ['positive', 'négative', 'aucune'].map(function (k) { return el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: k === 'aucune' ? 'Pas de corrélation' : 'Corrélation ' + k, 'data-k': k }); });
      var lire = function (p) {
        info.textContent = p.nom + ' (2023) : ' + fx(p.internet, 1) + ' % d’internautes ; ' + fx(p.fecondite, 2) + ' enfant' + (arr(p.fecondite, 2) >= 2 ? 's' : '') + ' par femme ; PIB par habitant : ' + fr(Math.round(p.pib), 0) + ' dollars (groupe : ' + GROUPES[groupe(p)][2] + ').';
      };
      var dessine = function () {
        if (sx.sel.value === sy.sel.value) sy.sel.value = sx.sel.value === 'internet' ? 'fecondite' : 'internet';
        var kx = sx.sel.value, ky = sy.sel.value, col = cache.checked;
        var pts = pays.map(function (p) { return { x: p[kx], y: p[ky], nom: p.nom, coul: col ? COUL[groupe(p)] : null, motif: col ? groupe(p) : 0 }; });
        var n = nuage(VAR[kx], VAR[ky], pts, 'Nuage de points : ' + VAR[ky] + ' selon ' + VAR[kx] + ', ' + pays.length + ' pays, 2023.');
        n.cercles.forEach(function (c, i) { c.style.cursor = 'pointer'; c.addEventListener('click', function () { lire(pays[i]); liste.sel.value = String(i); }); });
        zone.textContent = ''; zone.appendChild(n.svg);
        legende.textContent = col ? 'PIB par habitant : disque rouge = ' + GROUPES[0][2] + ' ; disque jaune à bord épais = ' + GROUPES[1][2] + ' ; anneau vert = ' + GROUPES[2][2] + '. Le groupe est aussi indiqué quand on lit un pays.' : 'Coche la case pour colorer les pays selon leur PIB par habitant (la variable cachée).';
        rep.textContent = '';
      };
      bt.forEach(function (b) {
        b.addEventListener('click', function () {
          var kx = sx.sel.value, ky = sy.sel.value;
          var t = tendance(pays.map(function (p) { return [p[kx], p[ky]]; }));
          var juste = t > 0 ? 'positive' : t < 0 ? 'négative' : 'aucune';
          rep.textContent = '';
          if (b.getAttribute('data-k') === juste) rep.appendChild(el('li', { cls: 'ses-ok', text: bravo() + (juste === 'aucune' ? ' Les points ne dessinent pas de tendance nette.' : ' Les points ' + (t > 0 ? 'montent' : 'descendent') + ' de gauche à droite : corrélation ' + juste + '.') }));
          else rep.appendChild(el('li', { cls: 'ses-ko', text: 'À revoir : regarde si, de gauche à droite, les points montent (positive), descendent (négative) ou restent dispersés.' }));
          rep.appendChild(el('li', { text: 'Attention : une corrélation ne prouve pas une causalité. Coche la case « variable cachée » et compare des pays de la même couleur.' }));
        });
      });
      [sx.sel, sy.sel].forEach(function (s) { s.addEventListener('change', dessine); });
      cache.addEventListener('change', dessine);
      liste.sel.addEventListener('change', function () { var i = liste.sel.value; if (i !== '') lire(pays[+i]); });

      /* comparer deux pays */
      var c1 = selecteur('Pays 1', pays.map(function (p, i) { return [String(i), p.nom]; }));
      var c2 = selecteur('Pays 2', pays.map(function (p, i) { return [String(i), p.nom]; }));
      c2.sel.value = String(Math.min(1, pays.length - 1));
      var cmp = el('ul', { cls: 'ses-verif', 'aria-live': 'polite' });
      var compare = function () {
        var a = pays[+c1.sel.value], b = pays[+c2.sel.value]; cmp.textContent = '';
        if (a === b) { cmp.appendChild(el('li', { text: 'Choisis deux pays différents.' })); return; }
        var ei = Math.abs(arr(a.internet, 1) - arr(b.internet, 1)), ef = Math.abs(arr(a.fecondite, 2) - arr(b.fecondite, 2));
        cmp.appendChild(el('li', { text: 'Internautes : ' + fx(a.internet, 1) + ' % et ' + fx(b.internet, 1) + ' %, soit ' + fx(ei, 1) + (arr(ei, 1) >= 2 ? ' points' : ' point') + ' d’écart.' }));
        cmp.appendChild(el('li', { text: 'Fécondité : ' + fx(a.fecondite, 2) + ' et ' + fx(b.fecondite, 2) + ' enfant(s) par femme, soit ' + fx(ef, 2) + ' d’écart.' }));
        cmp.appendChild(el('li', { text: 'PIB par habitant : ' + fr(Math.round(a.pib), 0) + ' et ' + fr(Math.round(b.pib), 0) + ' dollars.' }));
        if (Math.abs(a.internet - b.internet) <= 3 && Math.abs(a.fecondite - b.fecondite) >= 0.4) cmp.appendChild(el('li', { cls: 'ses-ok', text: 'Part d’internautes presque égale, fécondité très différente : Internet ne suffit pas à expliquer la fécondité.' }));
      };
      [c1.sel, c2.sel].forEach(function (s) { s.addEventListener('change', compare); });

      var p1 = el('div', { cls: 'ses-partie' }, [
        el('h3', { cls: 'ses-h3', text: '1. Des données réelles : ' + pays.length + ' pays en 2023' }),
        el('div', { cls: 'ses-grille' }, [sx.wrap, sy.wrap, liste.wrap]),
        el('label', { 'for': idC, cls: 'su-switch' }, [cache, ' Colorer selon le PIB par habitant (variable cachée)']),
        zone, legende, info,
        el('p', { cls: 'ael-lbl', text: 'La corrélation entre les deux variables affichées est…' }),
        el('div', { cls: 'ael-btns' }, bt), rep,
        el('p', { cls: 'ael-lbl', text: 'Comparer deux pays' }),
        el('div', { cls: 'ses-grille' }, [c1.wrap, c2.wrap]), cmp
      ]);
      if (cfg.source) p1.appendChild(el('p', { cls: 'ael-src', text: cfg.source }));
      host.appendChild(p1);
      dessine(); compare();
    }

    /* Partie 2 : mon propre nuage de points */
    var f = cfg.fictif || {};
    var nx = champ('Nom de la variable en abscisse', f.nom_x || 'Variable 1', ''), ny = champ('Nom de la variable en ordonnée', f.nom_y || 'Variable 2', '');
    [nx, ny].forEach(function (c) { c.input.setAttribute('inputmode', 'text'); c.input.setAttribute('maxlength', '40'); });
    var lignes = [];
    var tab = el('table', { cls: 'gr-tab ses-tab' });
    tab.appendChild(el('caption', { text: 'Jusqu’à 12 points (laisse vides les lignes inutiles)' }));
    tab.appendChild(el('thead', null, [el('tr', null, [el('th', { scope: 'col', text: 'Point' }), el('th', { scope: 'col', text: 'Abscisse' }), el('th', { scope: 'col', text: 'Ordonnée' })])]));
    var tb = el('tbody');
    for (var i = 0; i < 12; i++) {
      var d = (f.points || [])[i] || ['', ''];
      var ix = el('input', { type: 'text', inputmode: 'decimal', maxlength: '12', cls: 'ses-in', value: String(d[0]), 'aria-label': 'Point ' + (i + 1) + ', abscisse', style: 'width:7em' });
      var iy = el('input', { type: 'text', inputmode: 'decimal', maxlength: '12', cls: 'ses-in', value: String(d[1]), 'aria-label': 'Point ' + (i + 1) + ', ordonnée', style: 'width:7em' });
      lignes.push([ix, iy]);
      tb.appendChild(el('tr', null, [el('td', { text: String(i + 1) }), el('td', null, [ix]), el('td', null, [iy])]));
    }
    tab.appendChild(tb);
    var z2 = el('div', { cls: 'ses-scroll' });
    var msg = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite' });
    var b2 = ['positive', 'négative', 'aucune'].map(function (k) { return el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: k === 'aucune' ? 'Pas de corrélation' : 'Corrélation ' + k, 'data-k': k }); });
    var r2 = el('ul', { cls: 'ses-verif', 'aria-live': 'polite' });
    var bCache = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Une piste pour la variable cachée', 'aria-expanded': 'false' });
    var piste = el('p', { cls: 'ses-corr', hidden: '', text: f.cachee || 'Cherche un phénomène qui agit à la fois sur les deux variables.' });
    function points() {
      var pts = [], bad = 0;
      lignes.forEach(function (l) {
        var a = l[0].value.trim(), b = l[1].value.trim();
        if (a === '' && b === '') return;
        var x = num(a), y = num(b);
        if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) { bad++; return; }
        pts.push([x, y]);
      });
      return { pts: pts, bad: bad };
    }
    function trace() {
      var r = points(); z2.textContent = ''; r2.textContent = '';
      var t = (r.bad ? r.bad + ' ligne' + (r.bad > 1 ? 's' : '') + ' ignorée' + (r.bad > 1 ? 's' : '') + ' (nombres entre −1 000 000 et 1 000 000, virgule acceptée). ' : '');
      if (r.pts.length < 2) { msg.textContent = t + 'Saisis au moins deux points.'; return; }
      msg.textContent = t + r.pts.length + ' points affichés.';
      var nomx = nx.input.value.trim().slice(0, 40) || 'Abscisse', nomy = ny.input.value.trim().slice(0, 40) || 'Ordonnée';
      z2.appendChild(nuage(nomx, nomy, r.pts.map(function (p) { return { x: p[0], y: p[1] }; }), 'Nuage de points : ' + nomy + ' selon ' + nomx + ', ' + r.pts.length + ' points.').svg);
    }
    lignes.forEach(function (l) { l.forEach(function (inp) { inp.addEventListener('input', trace); }); });
    [nx, ny].forEach(function (c) { c.input.addEventListener('input', trace); });
    b2.forEach(function (b) {
      b.addEventListener('click', function () {
        var r = points(); r2.textContent = '';
        if (r.pts.length < 3) { r2.appendChild(el('li', { text: 'Il faut au moins trois points pour juger une tendance.' })); return; }
        var t = tendance(r.pts), juste = t > 0 ? 'positive' : t < 0 ? 'négative' : 'aucune';
        if (b.getAttribute('data-k') === juste) r2.appendChild(el('li', { cls: 'ses-ok', text: bravo() + ' Maintenant, une causalité ? Cherche un mécanisme, et une variable cachée.' }));
        else r2.appendChild(el('li', { cls: 'ses-ko', text: 'À revoir : de gauche à droite, les points montent-ils, descendent-ils, ou sont-ils dispersés sans tendance ?' }));
      });
    });
    bCache.addEventListener('click', function () {
      var h = piste.hasAttribute('hidden');
      if (h) piste.removeAttribute('hidden'); else piste.setAttribute('hidden', '');
      bCache.setAttribute('aria-expanded', h ? 'true' : 'false');
    });
    var p2 = el('div', { cls: 'ses-partie' }, [
      el('h3', { cls: 'ses-h3', text: '2. Mon propre nuage de points' }),
      el('p', { cls: 'ael-note', text: f.texte || 'Les nombres saisis restent sur ton appareil : ils ne sont ni envoyés ni conservés.' }),
      el('div', { cls: 'ses-grille' }, [nx.wrap, ny.wrap]),
      el('div', { cls: 'ses-scroll' }, [tab]), msg, z2,
      el('div', { cls: 'ael-btns' }, b2), r2,
      el('div', { cls: 'ael-btns' }, [bCache]), piste
    ]);
    host.appendChild(p2);
    trace();
  }

  /* ───────────── Un échantillon, ça varie ! ───────────── */
  function echant(host, cfg) {
    var N = Math.round(cfg.population || 1000), L = Math.round(cfg.lecteurs || 400);
    var C = cfg.cdi || { effectif: 200, lecteurs: 140 };
    if (!(N > 0 && N <= 100000 && L >= 0 && L <= N)) { N = 1000; L = 400; }
    var cE = Math.min(Math.round(C.effectif), N), cL = Math.min(Math.round(C.lecteurs), cE, L);
    // population : [cdi, lecteur]
    var pop = [], i;
    for (i = 0; i < N; i++) {
      var cdi = i < cE, lect = cdi ? i < cL : (i - cE) < (L - cL);
      pop.push([cdi ? 1 : 0, lect ? 1 : 0]);
    }
    var vraie = L / N * 100;
    function tire(n, seulementCdi) {
      var base = seulementCdi ? pop.filter(function (p) { return p[0] === 1; }) : pop.slice();
      n = Math.min(n, base.length); var k = 0;
      for (var j = 0; j < n; j++) { var r = j + Math.floor(Math.random() * (base.length - j)); var t = base[j]; base[j] = base[r]; base[r] = t; k += base[j][1]; }
      return { n: n, k: k };
    }
    var taille = selecteur('Taille de l’échantillon', [['10', '10 élèves'], ['50', '50 élèves'], ['200', '200 élèves'], ['500', '500 élèves']]);
    taille.sel.value = '50';
    var mode = selecteur('Où interroger ?', [['hasard', 'au hasard dans tout le lycée'], ['cdi', 'à la sortie du CDI']]);
    var bT = el('button', { type: 'button', cls: 'btn btn--gold btn--sm', text: 'Tirer un échantillon' });
    var b20 = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Tirer 20 échantillons d’un coup' });
    var bR = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: '↺ Tout effacer' });
    var res = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite', text: 'Choisis une taille, puis tire un échantillon.' });
    var rep = champ('Proportion de lecteurs dans mon échantillon', '', '(en %, arrondie au dixième)');
    var bV = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Vérifier' });
    var out = el('p', { cls: 'ses-res', 'aria-live': 'polite' });
    var zone = el('div', { cls: 'ses-scroll' });
    var bilan = el('ul', { cls: 'ses-verif', 'aria-live': 'polite' });
    var hist = [], dernier = null;
    var vraieVue = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Afficher la vraie proportion de la population', 'aria-expanded': 'false' });
    var montrer = false;

    function dessine() {
      var W = 360, H = 64 + 22 * 5, g = 40, d = W - g - 12;
      var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Proportions de lecteurs obtenues, une ligne par taille et mode d’échantillon.', style: 'width:100%;max-width:600px;height:auto;display:block' });
      function X(v) { return g + v / 100 * d; }
      [0, 20, 40, 60, 80, 100].forEach(function (v) {
        svg.appendChild(sv('line', { x1: X(v), x2: X(v), y1: 6, y2: H - 18, stroke: 'currentColor', 'stroke-opacity': '0.15' }));
        svg.appendChild(sv('text', { x: X(v), y: H - 5, 'text-anchor': 'middle', 'font-size': '10', fill: 'currentColor' }, v + ' %'));
      });
      var cat = [['10', 'hasard'], ['50', 'hasard'], ['200', 'hasard'], ['500', 'hasard'], ['*', 'cdi']];
      cat.forEach(function (c, j) {
        var y = 18 + j * 22;
        svg.appendChild(sv('text', { x: g - 4, y: y + 3, 'text-anchor': 'end', 'font-size': '9.5', fill: 'currentColor' }, c[1] === 'cdi' ? 'CDI' : 'n = ' + c[0]));
        hist.filter(function (h) { return c[1] === 'cdi' ? h.mode === 'cdi' : (h.mode === 'hasard' && String(h.n) === c[0]); }).forEach(function (h) {
          svg.appendChild(sv('circle', { cx: X(h.p), cy: y, r: 3.6, style: 'fill:' + (c[1] === 'cdi' ? '#ff9b9b' : 'var(--gold,#e8c766)') + ';fill-opacity:0.75;stroke:currentColor;stroke-width:0.5' }));
        });
      });
      if (montrer) {
        svg.appendChild(sv('line', { x1: X(vraie), x2: X(vraie), y1: 4, y2: H - 18, style: 'stroke:#6fd39a;stroke-width:2' }));
        svg.appendChild(sv('text', { x: X(vraie) + 3, y: 10, 'font-size': '9.5', fill: 'currentColor' }, 'population : ' + fr(vraie) + ' %'));
      }
      zone.textContent = ''; zone.appendChild(svg);
      bilan.textContent = '';
      ['10', '50', '200', '500'].forEach(function (n) {
        var v = hist.filter(function (h) { return h.mode === 'hasard' && String(h.n) === n; }).map(function (h) { return h.p; });
        if (v.length >= 2) bilan.appendChild(el('li', { text: 'Échantillons de ' + n + ' tirés au hasard (' + v.length + ') : de ' + fr(Math.min.apply(null, v)) + ' % à ' + fr(Math.max.apply(null, v)) + ' %.' }));
      });
      var vc = hist.filter(function (h) { return h.mode === 'cdi'; }).map(function (h) { return h.p; });
      if (vc.length) bilan.appendChild(el('li', { cls: 'ses-ko', text: 'Échantillons pris à la sortie du CDI (' + vc.length + ') : de ' + fr(Math.min.apply(null, vc)) + ' % à ' + fr(Math.max.apply(null, vc)) + ' %. Ils ne sont pas représentatifs.' }));
    }
    function un() {
      var n = +taille.sel.value, m = mode.sel.value;
      var t = tire(n, m === 'cdi');
      dernier = { n: t.n, k: t.k, p: t.k / t.n * 100, mode: m };
      hist.push(dernier); if (hist.length > 400) hist.shift();
      res.textContent = 'Échantillon de ' + t.n + ' élèves ' + (m === 'cdi' ? 'interrogés à la sortie du CDI' : 'tirés au hasard') + (t.n < n ? ' (le CDI ne compte que ' + t.n + ' élèves : tous sont interrogés)' : '') + ' : ' + t.k + ' lecteurs. Calcule la proportion de lecteurs, puis vérifie.';
      rep.input.value = ''; out.textContent = '';
    }
    bT.addEventListener('click', function () { un(); dessine(); });
    b20.addEventListener('click', function () { for (var j = 0; j < 20; j++) un(); res.textContent = '20 échantillons tirés. Dernier : ' + dernier.k + ' lecteurs sur ' + dernier.n + '.'; dessine(); });
    bR.addEventListener('click', function () { hist = []; dernier = null; out.textContent = ''; res.textContent = 'Choisis une taille, puis tire un échantillon.'; dessine(); });
    bV.addEventListener('click', function () {
      if (!dernier) { out.textContent = 'Tire d’abord un échantillon.'; return; }
      var u = num(rep.input.value), p = dernier.p, a = Math.round(p * 10) / 10;
      if (!isFinite(u)) { out.textContent = 'Écris un nombre, par exemple 42 ou 37,5.'; return; }
      if (Math.abs(u - a) < 0.051 || (Math.abs(p - Math.round(p)) < 1e-9 && u === Math.round(p))) out.textContent = bravo() + ' ' + dernier.k + ' ÷ ' + dernier.n + ' × 100 ' + (Math.abs(p - a) < 1e-9 ? '=' : '≈') + ' ' + fr(a) + ' %.';
      else if (Math.abs(u - dernier.k / dernier.n) < 0.0051) out.textContent = 'Presque : multiplie aussi par 100 pour obtenir un pourcentage.';
      else if (Math.abs(u - dernier.k / N * 100) < 0.051) out.textContent = 'Attention : divise par la taille de l’échantillon (' + dernier.n + '), pas par toute la population.';
      else out.textContent = 'À revoir : nombre de lecteurs ÷ taille de l’échantillon × 100.';
    });
    vraieVue.addEventListener('click', function () {
      montrer = !montrer; vraieVue.setAttribute('aria-expanded', montrer ? 'true' : 'false');
      vraieVue.textContent = montrer ? 'Masquer la vraie proportion' : 'Afficher la vraie proportion de la population'; dessine();
    });

    host.appendChild(el('div', { cls: 'ses-partie' }, [
      el('h3', { cls: 'ses-h3', text: 'Tirer des échantillons dans un lycée imaginaire de ' + fr(N, 0) + ' élèves' }),
      el('div', { cls: 'ses-grille' }, [taille.wrap, mode.wrap]),
      el('div', { cls: 'ael-btns' }, [bT, b20, bR]), res,
      el('div', { cls: 'ses-grille' }, [rep.wrap]), el('div', { cls: 'ael-btns' }, [bV]), out,
      zone, bilan, el('div', { cls: 'ael-btns' }, [vraieVue])
    ]));
    if (cfg.source) host.appendChild(el('p', { cls: 'ael-src', text: cfg.source }));
    dessine();
  }

  function init() {
    document.querySelectorAll('[data-ses1]').forEach(function (sec) {
      var j = sec.querySelector('script[type="application/json"]'), cfg = {};
      try { cfg = JSON.parse(j ? j.textContent : '{}'); } catch (e) { cfg = {}; }
      var host = sec.querySelector('[data-ses1-app]'); if (!host) return;
      host.textContent = '';
      var t = sec.getAttribute('data-ses1');
      try {
        if (t === 'ses-correl') correl(host, cfg);
        else if (t === 'ses-echant') echant(host, cfg);
      } catch (e) {
        host.textContent = '';
        host.appendChild(el('p', { cls: 'ael-note', text: 'L’outil n’a pas pu démarrer sur cet appareil. La version papier de l’activité suffit.' }));
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
