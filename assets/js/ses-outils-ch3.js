/* ses-outils-ch3.js — simulateur offre-demande des SES (Seconde, chapitre 3) pour /en-ligne/ses2-ch3-aK/.
   Bloc « ses-marche » de _data/activites_en_ligne.yml :
     mode        : "equilibre" (du barème à l'équilibre, excès à un prix choisi) ou "taxe" (taxe ou subvention par unité) ;
     prix, demande, offre : barème de départ (listes de même longueur, prix croissants) ;
     unite_q     : unité des quantités (texte) ; taxe, subvention : montants proposés en mode « taxe » ; aide.
   Modèle : courbes affines par morceaux entre les points du barème (aucune extrapolation).
   Taxe t versée par les vendeurs : au prix payé P, le vendeur garde P − t et offre ce qu'il offrait à P − t.
   Subvention s : il reçoit P + s. Aucun compte, aucune requête, aucun stockage ; affichage par textContent seulement. */
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var MAXP = 1000000, MAXQ = 1000000000, MAXCOL = 8;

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
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (txt != null) e.textContent = txt;
    return e;
  }
  function num(s) {
    if (s == null) return NaN;
    s = String(s).replace(/[\s  €%]/g, '').replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(s) || s.length > 15) return NaN;
    return parseFloat(s);
  }
  function deuxDec(s) { return /^[^,.]*([,.]\d{1,2})?$/.test(String(s).replace(/[\s  €%]/g, '')); }
  function egal(x, d) { var m = Math.pow(10, d); return Math.abs(x * m - Math.round(x * m)) < 1e-7 ? '=' : '≈'; }
  function fr(x, d) {
    if (!isFinite(x)) return '—';
    var dd = d == null ? 2 : d; if (Math.abs(x) < 0.5 * Math.pow(10, -dd)) x = 0;
    return x.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: d == null ? 2 : d }).replace('-', '−');
  }
  function eur(x) { return Math.abs(x - Math.round(x)) < 1e-9 ? fr(x, 0) : x.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace('-', '−'); }
  var BRAVO = ['Bravo !', 'Exact, bien joué !', 'Parfait !', 'Juste : continue comme ça !'];
  function bravo() { return BRAVO[Math.floor(Math.random() * BRAVO.length)]; }
  var uid = 0;
  function nid(p) { uid += 1; return 'sm-' + p + '-' + uid; }
  function champ(label, val, aide) {
    var id = nid('c');
    var inp = el('input', { id: id, type: 'text', inputmode: 'decimal', autocomplete: 'off', maxlength: '15', value: val == null ? '' : String(val), cls: 'ses-in' });
    var lab = el('label', { 'for': id, cls: 'ses-lbl' }, [label]);
    if (aide) lab.appendChild(el('small', { text: ' ' + aide }));
    return { wrap: el('div', { cls: 'ses-champ' }, [lab, inp]), input: inp };
  }

  /* ── Calculs ── */
  function interp(xs, ys, x) {
    var n = xs.length;
    if (!(x >= xs[0] - 1e-9 && x <= xs[n - 1] + 1e-9)) return null;
    for (var i = 0; i < n - 1; i++) {
      if (x <= xs[i + 1] + 1e-9) {
        var a = xs[i], b = xs[i + 1];
        return ys[i] + (ys[i + 1] - ys[i]) * (Math.min(Math.max(x, a), b) - a) / (b - a);
      }
    }
    return ys[n - 1];
  }
  // k > 0 : taxe (le vendeur garde P − k) ; k < 0 : subvention (il reçoit P − k = P + s)
  function offreDecalee(B, k, P) { return interp(B.prix, B.offre, P - k); }
  function equilibre(B, k) {
    var n = B.prix.length, lo = Math.max(B.prix[0], B.prix[0] + k), hi = Math.min(B.prix[n - 1], B.prix[n - 1] + k);
    if (!(lo <= hi)) return null;
    var pts = [lo, hi];
    B.prix.forEach(function (p) { [p, p + k].forEach(function (x) { if (x > lo && x < hi) pts.push(x); }); });
    pts.sort(function (a, b) { return a - b; });
    var f = function (P) { return interp(B.prix, B.demande, P) - offreDecalee(B, k, P); };
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], fa = f(a);
      if (Math.abs(fa) < 1e-9) return { p: a, q: interp(B.prix, B.demande, a) };
      if (i < pts.length - 1) {
        var b = pts[i + 1], fb = f(b);
        if (fa * fb < 0) { var p = a + (b - a) * fa / (fa - fb); return { p: p, q: interp(B.prix, B.demande, p) }; }
      }
    }
    return null;
  }

  /* ── Graphique (SVG) ── */
  function pas(etendue, n) { // pas « rond » (1, 2, 2,5 ou 5 × 10^k) pour environ n graduations
    var brut = etendue / n, e = Math.pow(10, Math.floor(Math.log10(brut))), r = brut / e;
    return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * e;
  }
  function graphique(zone, B, k, E0, E1, prixChoisi, uq) {
    zone.textContent = '';
    var W = 360, H = 262, L = 50, R = 14, T = 26, Bm = 40;
    var pmin = B.prix[0], pmax = B.prix[B.prix.length - 1];
    if (k) { pmin = Math.min(pmin, pmin + k); pmax = Math.max(pmax, pmax + k); }
    var dp = (pmax - pmin) || 1;
    var sp = pas(dp * 1.15, 5); pmin = Math.max(0, Math.floor((pmin - dp * 0.04) / sp) * sp); pmax = Math.ceil((pmax + dp * 0.04) / sp) * sp;
    var qm = Math.max.apply(null, B.demande.concat(B.offre)) || 1, sq = pas(qm * 1.05, qm >= 100000 ? 3 : 6), qmax = Math.ceil(qm * 1.05 / sq) * sq;
    var X = function (q) { return L + (W - L - R) * q / qmax; };
    var Y = function (p) { return H - Bm - (H - T - Bm) * (p - pmin) / (pmax - pmin); };
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'sm-svg', role: 'img', 'aria-label': 'Graphique du marché : prix en ordonnée, quantité en abscisse' });
    svg.appendChild(sv('line', { x1: L, y1: H - Bm, x2: W - R, y2: H - Bm, 'class': 'sm-axe' }));
    svg.appendChild(sv('line', { x1: L, y1: T, x2: L, y2: H - Bm, 'class': 'sm-axe' }));
    for (var p = pmin, i = 0; p <= pmax + sp / 2 && i < 40; p += sp, i++) {
      svg.appendChild(sv('text', { x: L - 4, y: Y(p) + 3, 'text-anchor': 'end', 'class': 'sm-gr' }, fr(p, 2)));
      svg.appendChild(sv('line', { x1: L, y1: Y(p), x2: W - R, y2: Y(p), 'class': 'sm-grille' }));
    }
    for (var q = 0, j = 0; q <= qmax + sq / 2 && j < 40; q += sq, j++) {
      svg.appendChild(sv('text', { x: X(q), y: H - Bm + 13, 'text-anchor': 'middle', 'class': 'sm-gr' }, fr(q, 2)));
      svg.appendChild(sv('line', { x1: X(q), y1: T, x2: X(q), y2: H - Bm, 'class': 'sm-grille' }));
    }
    svg.appendChild(sv('text', { x: (L + W - R) / 2, y: H - 6, 'text-anchor': 'middle', 'class': 'sm-tit' }, 'Quantité (' + uq + ')'));
    svg.appendChild(sv('text', { x: 6, y: 12, 'class': 'sm-tit' }, 'Prix (€)'));
    var poly = function (qs, ps, cls) {
      svg.appendChild(sv('polyline', { points: qs.map(function (q, j) { return X(q).toFixed(1) + ',' + Y(ps[j]).toFixed(1); }).join(' '), 'class': cls }));
    };
    poly(B.demande, B.prix, 'sm-dem');
    poly(B.offre, B.prix, 'sm-off');
    B.prix.forEach(function (p, j) {
      svg.appendChild(sv('circle', { cx: X(B.demande[j]).toFixed(1), cy: Y(p).toFixed(1), r: 3, 'class': 'sm-m-dem' }));
      svg.appendChild(sv('rect', { x: (X(B.offre[j]) - 3).toFixed(1), y: (Y(p) - 3).toFixed(1), width: 6, height: 6, 'class': 'sm-m-off' }));
    });
    if (k) poly(B.offre, B.prix.map(function (p) { return p + k; }), 'sm-off2');
    var pt = function (E, cls, lab) {
      if (!E) return;
      svg.appendChild(sv('line', { x1: L, y1: Y(E.p), x2: X(E.q), y2: Y(E.p), 'class': 'sm-pointille' }));
      svg.appendChild(sv('line', { x1: X(E.q), y1: Y(E.p), x2: X(E.q), y2: H - Bm, 'class': 'sm-pointille' }));
      svg.appendChild(sv('circle', { cx: X(E.q), cy: Y(E.p), r: 4, 'class': cls }));
      svg.appendChild(sv('text', { x: X(E.q) + 6, y: Y(E.p) - 6, 'class': 'sm-lab' }, lab));
    };
    pt(E0, 'sm-pt', 'E');
    pt(E1, 'sm-pt2', 'E′');
    if (prixChoisi != null && prixChoisi >= pmin && prixChoisi <= pmax) svg.appendChild(sv('line', { x1: L, y1: Y(prixChoisi), x2: W - R, y2: Y(prixChoisi), 'class': 'sm-prix' }));
    zone.appendChild(svg);
    var leg = el('p', { cls: 'sm-leg' }, [el('span', { cls: 'sm-l sm-l-dem', text: 'Demande (ronds)' }), ' ', el('span', { cls: 'sm-l sm-l-off', text: 'Offre (carrés)' })]);
    if (k) leg.appendChild(el('span', { cls: 'sm-l sm-l-off2', text: k > 0 ? 'Offre avec la taxe (pointillés)' : 'Offre avec la subvention (pointillés)' }));
    zone.appendChild(leg);
  }

  /* ── Outil ── */
  function marche(host, cfg) {
    var mode = cfg.mode === 'taxe' ? 'taxe' : 'equilibre';
    var uq = String(cfg.unite_q || 'unités').slice(0, 60);
    var depart = { prix: (cfg.prix || [10, 20]).slice(0, MAXCOL), demande: (cfg.demande || [100, 50]).slice(0, MAXCOL), offre: (cfg.offre || [50, 100]).slice(0, MAXCOL) };

    /* Barème modifiable */
    var tab = el('table', { cls: 'gr-tab ses-tab sm-bareme' });
    var cellules = { prix: [], demande: [], offre: [] };
    var noms = { prix: 'Prix (€)', demande: 'Quantité demandée', offre: 'Quantité offerte' };
    tab.appendChild(el('caption', { text: 'Barème (modifiable) : chaque colonne associe un prix à deux quantités' }));
    var tb = el('tbody');
    ['prix', 'demande', 'offre'].forEach(function (lg) {
      var tr = el('tr', null, [el('th', { scope: 'row', text: noms[lg] })]);
      depart[lg].forEach(function (v, j) {
        var inp = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', maxlength: '15', cls: 'ses-in sm-cell', value: fr(v, 2).replace(/\s/g, ''), 'aria-label': noms[lg] + ', colonne ' + (j + 1) });
        inp.addEventListener('input', maj);
        cellules[lg].push(inp);
        tr.appendChild(el('td', null, [inp]));
      });
      tb.appendChild(tr);
    });
    tab.appendChild(tb);
    var bReset = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Revenir au barème de la fiche' });
    bReset.addEventListener('click', function () {
      ['prix', 'demande', 'offre'].forEach(function (lg) { cellules[lg].forEach(function (c, j) { c.value = fr(depart[lg][j], 2).replace(/\s/g, ''); }); });
      if (choixP) choixP.input.value = ''; if (kChamp) kChamp.input.value = fr(cfg.taxe || 1, 2).replace(/\s/g, ''); if (sens) sens.value = 'taxe';
      vOut.textContent = ''; maj();
    });
    var msg = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite' });
    var zoneG = el('div', { cls: 'sm-graph' });

    function lireBareme() {
      var B = { prix: [], demande: [], offre: [] }, n = cellules.prix.length;
      for (var j = 0; j < n; j++) {
        var p = num(cellules.prix[j].value), d = num(cellules.demande[j].value), o = num(cellules.offre[j].value);
        if (!isFinite(p) || !isFinite(d) || !isFinite(o)) return { err: 'Chaque case du barème doit contenir un nombre (la virgule est acceptée).' };
        if (!deuxDec(cellules.prix[j].value) || !deuxDec(cellules.demande[j].value) || !deuxDec(cellules.offre[j].value)) return { err: 'Écris au plus deux chiffres après la virgule dans le barème.' };
        if (p < 0 || p > MAXP || d < 0 || d > MAXQ || o < 0 || o > MAXQ) return { err: 'Saisis des prix entre 0 et 1 000 000 et des quantités entre 0 et 1 000 000 000.' };
        B.prix.push(p); B.demande.push(d); B.offre.push(o);
      }
      for (var i = 0; i < n - 1; i++) {
        if (!(B.prix[i + 1] > B.prix[i])) return { err: 'Les prix doivent être rangés du plus petit au plus grand, sans répétition.' };
        if (B.demande[i + 1] > B.demande[i]) return { err: 'Dans ce modèle simple, la demande décroît avec le prix : vérifie la ligne « quantité demandée ».' };
        if (B.offre[i + 1] < B.offre[i]) return { err: 'Dans ce modèle simple, l’offre croît avec le prix : vérifie la ligne « quantité offerte ».' };
      }
      if (Math.max.apply(null, B.demande.concat(B.offre)) <= 0) return { err: 'Au moins une quantité doit être positive.' };
      return { B: B };
    }

    /* Mode équilibre : prix choisi + vérification */
    var choixP = null, kChamp = null, sens = null;
    var vOut = el('ul', { cls: 'ses-verif', 'aria-live': 'polite' });
    var situ = el('ul', { cls: 'ses-verif', 'aria-live': 'polite' });
    var monP = champ('Mon prix', '', mode === 'taxe' ? '(nouveau prix d’équilibre, en €)' : '(prix d’équilibre, en €)');
    var monQ = champ('Ma quantité', '', mode === 'taxe' ? '(nouvelle quantité d’équilibre)' : '(quantité d’équilibre)');
    var bV = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Vérifier' });
    var bC = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Afficher la correction', 'aria-expanded': 'false' });
    var corr = el('div', { cls: 'ses-corr', hidden: '' });

    if (mode === 'equilibre') {
      choixP = champ('Un prix à tester', '', '(en €)');
      choixP.input.addEventListener('input', maj);
    } else {
      var idS = nid('s');
      sens = el('select', { id: idS, cls: 'ses-sel' }, [el('option', { value: 'taxe', text: 'une taxe par unité (versée par les vendeurs)' }), el('option', { value: 'sub', text: 'une subvention par unité (versée aux vendeurs)' })]);
      kChamp = champ('Montant par unité', fr(cfg.taxe || 1, 2).replace(/\s/g, ''), '(en €)');
      var bT = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Taxe de la fiche (' + eur(cfg.taxe || 1) + ' €)' });
      var bS = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Subvention de la fiche (' + eur(cfg.subvention || 1) + ' €)' });
      bT.addEventListener('click', function () { sens.value = 'taxe'; kChamp.input.value = fr(cfg.taxe || 1, 2).replace(/\s/g, ''); vOut.textContent = ''; maj(); });
      bS.addEventListener('click', function () { sens.value = 'sub'; kChamp.input.value = fr(cfg.subvention || 1, 2).replace(/\s/g, ''); vOut.textContent = ''; maj(); });
      sens.addEventListener('change', maj); kChamp.input.addEventListener('input', maj);
    }

    var etat = {};
    function maj() {
      situ.textContent = ''; corr.textContent = '';
      var r = lireBareme();
      if (r.err) { msg.textContent = r.err; zoneG.textContent = ''; etat = {}; return; }
      var B = r.B, E0 = equilibre(B, 0), k = 0, E1 = null, pc = null;
      if (mode === 'taxe') {
        var m = num(kChamp.input.value);
        if (!isFinite(m) || m < 0 || m > MAXP || !deuxDec(kChamp.input.value)) { msg.textContent = 'Saisis un montant positif (au plus 1 000 000 €, deux chiffres après la virgule au plus).'; graphique(zoneG, B, 0, E0, null, null, uq); etat = {}; return; }
        k = sens.value === 'taxe' ? m : -m;
        E1 = m > 0 ? equilibre(B, k) : E0;
      } else if (choixP.input.value.trim() !== '') {
        pc = num(choixP.input.value);
        if (!isFinite(pc) || pc < 0 || pc > MAXP) pc = NaN;
      }
      msg.textContent = E0 ? 'Le graphique est tracé à partir du barème.' : 'Les courbes ne se coupent pas dans les prix du barème : élargis les prix (colonnes de gauche et de droite).';
      if (mode === 'taxe' && E0 && !E1) msg.textContent = 'Avec ce montant, le nouvel équilibre sort des prix du barème : choisis un montant plus petit ou élargis les prix.';
      graphique(zoneG, B, k, E0, (mode === 'taxe' && k) ? E1 : null, isFinite(pc) ? pc : null, uq);
      etat = { B: B, E0: E0, E1: E1, k: k };
      if (mode === 'equilibre' && pc !== null) {
        if (!isFinite(pc)) situ.appendChild(el('li', { text: 'Écris un prix (un nombre positif).' }));
        else {
          var qd = interp(B.prix, B.demande, pc), qo = interp(B.prix, B.offre, pc);
          if (qd === null) situ.appendChild(el('li', { text: 'Choisis un prix compris entre ' + fr(B.prix[0]) + ' € et ' + fr(B.prix[B.prix.length - 1]) + ' € (le modèle ne sort pas du barème).' }));
          else {
            situ.appendChild(el('li', { text: 'À ' + fr(pc) + ' € : quantité demandée ' + fr(qd) + ', quantité offerte ' + fr(qo) + ' (' + uq + ').' }));
            var ec = qo - qd;
            if (Math.abs(ec) < 1e-6) situ.appendChild(el('li', { cls: 'ses-ok', text: 'Les deux quantités sont égales : c’est le prix d’équilibre.' }));
            else if (ec > 0) situ.appendChild(el('li', { cls: 'ses-ko', text: 'Excès d’offre de ' + fr(ec) + ' : des invendus, le prix tend à baisser.' }));
            else situ.appendChild(el('li', { cls: 'ses-ko', text: 'Excès de demande de ' + fr(-ec) + ' : des acheteurs ne sont pas servis, le prix tend à monter.' }));
          }
        }
      }
      correction();
    }
    function cible() { return mode === 'taxe' ? etat.E1 : etat.E0; }
    function proche(u, v, tol) { return isFinite(u) && Math.abs(u - v) <= Math.max(tol, Math.abs(v) * 0.005); }
    function verifier() {
      vOut.textContent = '';
      var E = cible();
      if (!E) { vOut.appendChild(el('li', { text: 'Pas d’équilibre calculable avec ces données.' })); return; }
      var n = 0;
      [[monP, E.p, 'Prix', 0.05, 'Lis le prix en ordonnée, au point où les deux courbes se coupent.'], [monQ, E.q, 'Quantité', 0.5, 'Lis la quantité en abscisse, sous le point d’intersection.']].forEach(function (t) {
        var s = t[0].input.value.trim(); if (s === '') return;
        var v = num(s.replace(/[^\d,.\-−\s  ]+$/, '').replace('−', '-'));
        if (!isFinite(v)) { vOut.appendChild(el('li', { text: t[2] + ' : écris un nombre (la virgule est acceptée).' })); return; }
        var ok = proche(v, t[1], t[3]); if (ok) n++;
        vOut.appendChild(el('li', { cls: ok ? 'ses-ok' : 'ses-ko', text: t[2] + ' : ' + (ok ? bravo() : 'à revoir. ' + t[4] + (mode === 'taxe' && etat.k ? (etat.k > 0 ? ' Avec la taxe' : ' Avec la subvention') + ', utilise la courbe d’offre décalée.' : '')) }));
      });
      if (!vOut.childNodes.length) vOut.appendChild(el('li', { text: 'Écris au moins un résultat avant de vérifier.' }));
      else if (n === 2) vOut.appendChild(el('li', { cls: 'ses-ok', text: 'Prix et quantité justes : tu sais lire l’équilibre !' }));
    }
    function correction() {
      corr.textContent = '';
      var E0 = etat.E0; if (!E0) return;
      var L = ['Équilibre de départ : prix ' + eur(E0.p) + ' €, quantité ' + fr(E0.q) + ' (quantité demandée = quantité offerte).'];
      if (mode === 'taxe' && etat.E1 && etat.k) {
        var E1 = etat.E1, k = etat.k, m = Math.abs(k), garde = E1.p - k;
        L.push((k > 0 ? 'Avec la taxe de ' : 'Avec la subvention de ') + eur(m) + ' € : nouvel équilibre à ' + eur(E1.p) + ' € et ' + fr(E1.q) + '.');
        L.push('Le vendeur ' + (k > 0 ? 'garde ' : 'reçoit ') + eur(E1.p) + (k > 0 ? ' − ' : ' + ') + eur(m) + ' = ' + eur(garde) + ' € par unité.');
        var tp = (E1.p - E0.p) / E0.p * 100, tq = (E1.q - E0.q) / E0.q * 100;
        if (E0.p > 0) L.push('Prix payé par l’acheteur : (' + fr(E1.p) + ' − ' + fr(E0.p) + ') ÷ ' + fr(E0.p) + ' × 100 ' + egal(tp, 1) + ' ' + fr(tp, 1) + ' %.');
        else L.push('Prix de départ nul : le taux de variation du prix ne se calcule pas (on ne divise pas par 0).');
        if (E0.q > 0) L.push('Quantité échangée : (' + fr(E1.q) + ' − ' + fr(E0.q) + ') ÷ ' + fr(E0.q) + ' × 100 ' + egal(tq, 1) + ' ' + fr(tq, 1) + ' %.');
        if (k > 0) L.push('Partage de la taxe : acheteurs ' + eur(E1.p - E0.p) + ' €, vendeurs ' + eur(E0.p - garde) + ' €. Recette de l’État : ' + eur(m) + ' × ' + fr(E1.q) + ' = ' + eur(m * E1.q) + ' €.');
        else L.push('Coût pour l’État : ' + eur(m) + ' × ' + fr(E1.q) + ' = ' + eur(m * E1.q) + ' €.');
      }
      var ol = el('ol'); L.forEach(function (t) { ol.appendChild(el('li', { text: t })); }); corr.appendChild(ol);
    }
    bV.addEventListener('click', verifier);
    bC.addEventListener('click', function () {
      var cache = corr.hasAttribute('hidden');
      if (cache) corr.removeAttribute('hidden'); else corr.setAttribute('hidden', '');
      bC.setAttribute('aria-expanded', cache ? 'true' : 'false');
      bC.textContent = cache ? 'Masquer la correction' : 'Afficher la correction';
    });

    host.appendChild(el('div', { cls: 'ses-scroll' }, [tab]));
    host.appendChild(el('div', { cls: 'ael-btns' }, [bReset]));
    if (mode === 'taxe') {
      host.appendChild(el('div', { cls: 'ael-btns', role: 'group', 'aria-label': 'Montants de la fiche' }, [bT, bS]));
      host.appendChild(el('div', { cls: 'ses-grille' }, [el('div', { cls: 'ses-champ' }, [el('label', { 'for': idS, cls: 'ses-lbl', text: 'L’État crée' }), sens]), kChamp.wrap]));
    }
    host.appendChild(msg);
    host.appendChild(zoneG);
    if (mode === 'equilibre') { host.appendChild(el('div', { cls: 'ses-grille' }, [choixP.wrap])); host.appendChild(situ); }
    host.appendChild(el('p', { cls: 'ael-lbl', text: 'Mes résultats (lis-les d’abord sur ton graphique papier)' }));
    host.appendChild(el('div', { cls: 'ses-grille' }, [monP.wrap, monQ.wrap]));
    host.appendChild(el('div', { cls: 'ael-btns' }, [bV, bC]));
    host.appendChild(vOut);
    host.appendChild(corr);
    maj();
  }

  function init() {
    document.querySelectorAll('[data-ses-marche]').forEach(function (sec) {
      var j = sec.querySelector('script[type="application/json"]'), cfg = {};
      try { cfg = JSON.parse(j ? j.textContent : '{}'); } catch (e) { cfg = {}; }
      var host = sec.querySelector('[data-ses-marche-app]'); if (!host) return;
      host.textContent = '';
      marche(host, cfg);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
