/* ses-outils-ch5.js — outils en ligne du chapitre 5 de SES (Seconde) pour les pages /en-ligne/ses2-ch5-aK/.
   Blocs (champ « type » dans _data/activites_en_ligne.yml) :
     ses-scrutin  : simulateur de scrutins (mêmes voix fictives : majoritaire à deux tours ou à un tour par circonscription,
                    proportionnelle à la plus forte moyenne sur tout le pays) + vérification des calculs de l'élève ;
     ses-pouvoirs : « Qui fait quoi ? » (institutions et séparation des pouvoirs).
   Règles du simulateur (identiques à la référence Python tests/scrutin.py) :
     - majoritaire à deux tours : élu au 1er tour si plus de 50 % des exprimés de la circonscription ; sinon 2d tour entre les deux
       premiers ; les électeurs d'un parti éliminé reportent « taux de report » % de leurs voix sur le finaliste le plus proche dans
       l'ordre des partis (A, B, C…), moitié-moitié à égale distance ; les autres s'abstiennent ; égalité parfaite : premier dans l'ordre, et l'égalité est signalée à l'élève ;
     - majoritaire à un tour : le premier de la circonscription est élu (égalité : premier dans l'ordre, signalée) ;
     - proportionnelle : voix additionnées sur le pays, listes sous le seuil exclues, autant de sièges que de circonscriptions,
       plus forte moyenne (égalité : la liste qui a le plus de voix, puis l'ordre, signalée).
   Aucun compte, aucune requête externe, aucun stockage : tout est calculé sur l'appareil.
   Affichage uniquement par textContent / createElement (aucun innerHTML). */
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var LETTRES = ['A', 'B', 'C', 'D', 'E', 'F'];
  var MAXV = 10000000, MAXC = 12, MINC = 1, MAXP = 6, MINP = 2;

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
  function sv(tag, attrs) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k === 'cls' ? 'class' : k, attrs[k]); return e; }
  function entier(s) {
    if (s == null) return NaN;
    s = String(s).replace(/[\s  ]/g, '');
    if (!/^\d{1,9}$/.test(s)) return NaN;
    return parseInt(s, 10);
  }
  function num(s) {
    if (s == null) return NaN;
    s = String(s).replace(/[\s  %]/g, '').replace(/(points?|pts?|si[eè]ges?)$/i, '').replace(/^[−–]/, '-').replace(/^\+/, '').replace(',', '.');
    if (!/^-?\d{1,7}(\.\d{1,4})?$/.test(s)) return NaN;
    return parseFloat(s);
  }
  function fr(x, d) {
    if (!isFinite(x)) return '—';
    return x.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: d == null ? 1 : d }).replace('-', '−');
  }
  function arr1(x) { return Math.round(x * 10) / 10; }
  var BRAVO = ['Bravo !', 'Exact, bien joué !', 'Parfait !', 'Juste : continue comme ça !'];
  function bravo() { return BRAVO[Math.floor(Math.random() * BRAVO.length)]; }
  var uid = 0;
  function nid(p) { uid += 1; return 'ses5-' + p + '-' + uid; }
  function champ(id, label, val, aide, mode) {
    var inp = el('input', { id: id, type: 'text', inputmode: mode || 'decimal', autocomplete: 'off', maxlength: '12', value: val == null ? '' : String(val), cls: 'ses-in' });
    var lab = el('label', { 'for': id, cls: 'ses-lbl' }, [label]);
    if (aide) lab.appendChild(el('small', { text: ' ' + aide }));
    return { wrap: el('div', { cls: 'ses-champ' }, [lab, inp]), input: inp };
  }

  /* ───────────── Calculs (exportés pour les essais) ───────────── */
  function tour2(v, report) {
    var n = v.length, tot = 0, i, k;
    for (i = 0; i < n; i++) tot += v[i];
    if (tot === 0) return null;
    var m = -1, im = 0;
    for (i = 0; i < n; i++) if (v[i] > m) { m = v[i]; im = i; }
    if (m * 2 > tot) return { gagnant: im, tour: 1 };
    var ordre = []; for (i = 0; i < n; i++) ordre.push(i);
    ordre.sort(function (a, b) { return v[b] - v[a] || a - b; });
    var f1 = ordre[0], f2 = ordre[1], s1 = v[f1], s2 = v[f2];
    var egal1 = n > 2 && v[ordre[1]] === v[ordre[2]];
    for (k = 0; k < n; k++) {
      if (k === f1 || k === f2) continue;
      var d1 = Math.abs(k - f1), d2 = Math.abs(k - f2);
      if (d1 < d2) s1 += report * v[k];
      else if (d2 < d1) s2 += report * v[k];
      else { s1 += report * v[k] / 2; s2 += report * v[k] / 2; }
    }
    s1 = Math.round(s1); s2 = Math.round(s2);
    var g = (s1 > s2 || (s1 === s2 && f1 < f2)) ? f1 : f2;
    return { gagnant: g, tour: 2, f1: f1, f2: f2, s1: s1, s2: s2, egal1: egal1, egal2: s1 === s2 };
  }
  function tour1(v) {
    var m = -1, im = 0, tot = 0;
    for (var i = 0; i < v.length; i++) { tot += v[i]; if (v[i] > m) { m = v[i]; im = i; } }
    var nb = 0; for (i = 0; i < v.length; i++) if (v[i] === m) nb += 1;
    return tot === 0 ? null : { gagnant: im, tour: 1, egal: nb > 1 };
  }
  function majoritaire(circos, report, deuxTours) {
    var n = circos[0].length, s = [], det = [];
    for (var i = 0; i < n; i++) s.push(0);
    circos.forEach(function (v) { var r = deuxTours ? tour2(v, report) : tour1(v); det.push(r); if (r) s[r.gagnant] += 1; });
    return { sieges: s, detail: det };
  }
  function dhondt(tot, nb, seuil) {
    var n = tot.length, T = 0, i, s = [], ok = [], journal = [], egal = false;
    for (i = 0; i < n; i++) T += tot[i];
    for (i = 0; i < n; i++) { s.push(0); ok.push(T > 0 && tot[i] > 0 && tot[i] * 100 >= seuil * T); }
    for (var j = 0; j < nb; j++) {
      var best = -1, bq = -1;
      for (i = 0; i < n; i++) {
        if (!ok[i]) continue;
        var q = tot[i] / (s[i] + 1);
        if (best < 0 || q > bq + 1e-12 || (Math.abs(q - bq) <= 1e-12 && tot[i] > tot[best])) { best = i; bq = q; }
      }
      if (best < 0) break;
      s[best] += 1; journal.push({ liste: best, moyenne: bq });
    }
    for (i = 0; i < n; i++) for (var k = i + 1; k < n; k++) if (ok[i] && ok[k] && tot[i] === tot[k] && s[i] !== s[k]) egal = true;
    return { sieges: s, admis: ok, journal: journal, egal: egal };
  }
  window.SesScrutin = { tour2: tour2, majoritaire: majoritaire, dhondt: dhondt };

  /* ───────────── Simulateur de scrutins ───────────── */
  function scrutin(host, cfg) {
    var scenarios = (cfg.scenarios || []).filter(function (s) { return s && s.circos && s.circos.length; });
    var etat = { circos: scenarios.length ? scenarios[0].circos.map(function (r) { return r.slice(); }) : [[4000, 3500, 2500], [3000, 4000, 3000]] };
    var reportDef = cfg.report != null ? cfg.report : 80, seuilDef = cfg.seuil != null ? cfg.seuil : 5;

    /* Scénarios */
    var bScen = el('div', { cls: 'ael-btns', role: 'group', 'aria-label': 'Élections fictives proposées' });
    scenarios.forEach(function (sc) {
      var b = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: sc.nom });
      b.addEventListener('click', function () { etat.circos = sc.circos.map(function (r) { return r.slice(); }); dessinerTable(); calculer(); viderVerif(); });
      bScen.appendChild(b);
    });

    /* Paramètres */
    var idMode = nid('mode'), idRep = nid('rep'), idSeuil = nid('seuil');
    var mode = el('select', { id: idMode, cls: 'ses-sel' }, [el('option', { value: '2', text: 'majoritaire à deux tours' }), el('option', { value: '1', text: 'majoritaire à un tour' })]);
    var rep = champ(idRep, 'Taux de report au 2d tour', reportDef, '(en %, de 0 à 100)', 'numeric');
    var seuil = el('select', { id: idSeuil, cls: 'ses-sel' });
    [0, 3, 5, 10].forEach(function (x) { var o = el('option', { value: String(x), text: x === 0 ? 'aucun seuil' : x + ' % des exprimés' }); if (x === seuilDef) o.selected = true; seuil.appendChild(o); });
    var params = el('div', { cls: 'ses-grille' }, [
      el('div', { cls: 'ses-champ' }, [el('label', { 'for': idMode, cls: 'ses-lbl', text: 'Scrutin dans les circonscriptions' }), mode]),
      rep.wrap,
      el('div', { cls: 'ses-champ' }, [el('label', { 'for': idSeuil, cls: 'ses-lbl', text: 'Seuil de la proportionnelle' }), seuil])
    ]);

    /* Table des voix */
    var tZone = el('div', { cls: 'ses-scroll' });
    var bCirc = el('div', { cls: 'ael-btns', role: 'group', 'aria-label': 'Taille de l’élection' });
    var bAddC = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: '+ circonscription' });
    var bDelC = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: '− circonscription' });
    var bAddP = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: '+ parti' });
    var bDelP = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: '− parti' });
    [bAddC, bDelC, bAddP, bDelP].forEach(function (b) { bCirc.appendChild(b); });
    bAddC.addEventListener('click', function () { if (etat.circos.length < MAXC) { var z = []; for (var i = 0; i < etat.circos[0].length; i++) z.push(1000); etat.circos.push(z); dessinerTable(); calculer(); } });
    bDelC.addEventListener('click', function () { if (etat.circos.length > MINC) { etat.circos.pop(); dessinerTable(); calculer(); } });
    bAddP.addEventListener('click', function () { if (etat.circos[0].length < MAXP) { etat.circos.forEach(function (r) { r.push(500); }); dessinerTable(); calculer(); } });
    bDelP.addEventListener('click', function () { if (etat.circos[0].length > MINP) { etat.circos.forEach(function (r) { r.pop(); }); dessinerTable(); calculer(); } });

    var erreurs = el('p', { cls: 'ses-res ses-alerte', role: 'alert' });
    function dessinerTable() {
      tZone.textContent = '';
      var np = etat.circos[0].length;
      var t = el('table', { cls: 'gr-tab ses-tab ses5-voix' });
      t.appendChild(el('caption', { text: 'Voix au 1er tour (élection fictive) : modifie les nombres si tu veux' }));
      var h = el('tr', null, [el('th', { scope: 'col', text: 'Circ.' })]);
      for (var p = 0; p < np; p++) h.appendChild(el('th', { scope: 'col', text: 'Parti ' + LETTRES[p] }));
      t.appendChild(el('thead', null, [h]));
      var tb = el('tbody');
      etat.circos.forEach(function (row, i) {
        var tr = el('tr', null, [el('th', { scope: 'row', text: String(i + 1) })]);
        row.forEach(function (v, p) {
          var inp = el('input', { type: 'text', inputmode: 'numeric', maxlength: '10', autocomplete: 'off', cls: 'ses-in ses5-cell', value: String(v), 'aria-label': 'Voix du parti ' + LETTRES[p] + ', circonscription ' + (i + 1) });
          inp.addEventListener('input', function () { etat.circos[i][p] = entier(inp.value); calculer(); viderVerif(); });
          tr.appendChild(el('td', null, [inp]));
        });
        tb.appendChild(tr);
      });
      t.appendChild(tb); tZone.appendChild(t);
      bAddC.disabled = etat.circos.length >= MAXC; bDelC.disabled = etat.circos.length <= MINC;
      bAddP.disabled = np >= MAXP; bDelP.disabled = np <= MINP;
    }

    /* Résultats */
    var resume = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite' });
    var rZone = el('div', { cls: 'ses-scroll' });
    var graph = el('div', { cls: 'ses5-graph' });
    var bDet = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Afficher le détail des circonscriptions', 'aria-expanded': 'false' });
    var det = el('div', { cls: 'ses-corr', hidden: '' });
    var bMoy = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Afficher le calcul de la plus forte moyenne', 'aria-expanded': 'false' });
    var moy = el('div', { cls: 'ses-corr ses-scroll', hidden: '' });
    function bascule(b, z, t1, t2) { b.addEventListener('click', function () { var o = z.hasAttribute('hidden'); if (o) z.removeAttribute('hidden'); else z.setAttribute('hidden', ''); b.setAttribute('aria-expanded', o ? 'true' : 'false'); b.textContent = o ? t2 : t1; }); }
    bascule(bDet, det, 'Afficher le détail des circonscriptions', 'Masquer le détail des circonscriptions');
    bascule(bMoy, moy, 'Afficher le calcul de la plus forte moyenne', 'Masquer le calcul de la plus forte moyenne');

    var dernier = null;
    function lire() {
      var pb = [];
      etat.circos.forEach(function (r, i) {
        var t = 0;
        r.forEach(function (v) { if (!isFinite(v) || v < 0 || v > MAXV) pb.push('circonscription ' + (i + 1)); else t += v; });
        if (t === 0 && pb.indexOf('circonscription ' + (i + 1)) < 0) pb.push('circonscription ' + (i + 1) + ' (aucune voix)');
      });
      var r = num(rep.input.value), deux = mode.value === '2';
      if (deux && (!isFinite(r) || r < 0 || r > 100)) pb.push('taux de report');
      return { pb: pb, report: isFinite(r) ? r / 100 : 0 };
    }
    function calculer() {
      rZone.textContent = ''; graph.textContent = ''; det.textContent = ''; moy.textContent = ''; dernier = null;
      rep.input.disabled = mode.value !== '2';
      var x = lire();
      if (x.pb.length) {
        erreurs.textContent = 'À corriger : ' + x.pb.filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ') + '. Les voix sont des nombres entiers de 0 à 10 000 000 (au moins une voix par circonscription) ; le taux de report va de 0 à 100.';
        resume.textContent = ''; return;
      }
      erreurs.textContent = '';
      var np = etat.circos[0].length, nc = etat.circos.length, deux = mode.value === '2', sl = parseFloat(seuil.value);
      var tot = []; for (var p = 0; p < np; p++) tot.push(0);
      etat.circos.forEach(function (r) { r.forEach(function (v, p) { tot[p] += v; }); });
      var T = tot.reduce(function (a, b) { return a + b; }, 0);
      var maj = majoritaire(etat.circos, x.report, deux), pro = dhondt(tot, nc, sl);
      var majAbs = Math.floor(nc / 2) + 1;
      dernier = { tot: tot, T: T, maj: maj.sieges, pro: pro.sieges, nc: nc };

      function ecart(a, b) { var e = arr1(arr1(a) - arr1(b)); return (e > 0 ? '+' : '') + fr(e) + ' pt'; }
      var t = el('table', { cls: 'gr-tab ses-tab' });
      t.appendChild(el('caption', { text: 'Résultats : ' + nc + ' siège' + (nc > 1 ? 's' : '') + ' à pourvoir ; majorité absolue : ' + majAbs + ' siège' + (majAbs > 1 ? 's' : '') }));
      var cols = ['Parti', 'Voix', 'Part des voix', 'Sièges (majoritaire)', 'Part des sièges', 'Écart', 'Sièges (proportionnelle)', 'Part des sièges', 'Écart'];
      t.appendChild(el('thead', null, [el('tr', null, cols.map(function (c) { return el('th', { scope: 'col', text: c }); }))]));
      var tb = el('tbody');
      for (p = 0; p < np; p++) {
        var pv = tot[p] / T * 100, pm = maj.sieges[p] / nc * 100, pp = pro.sieges[p] / nc * 100;
        tb.appendChild(el('tr', null, [
          el('th', { scope: 'row', text: LETTRES[p] }), el('td', { text: fr(tot[p], 0) }), el('td', { text: fr(pv) + ' %' }),
          el('td', { text: String(maj.sieges[p]) }), el('td', { text: fr(pm) + ' %' }), el('td', { text: ecart(pm, pv) }),
          el('td', { text: String(pro.sieges[p]) + (pro.admis[p] ? '' : ' (sous le seuil)') }), el('td', { text: fr(pp) + ' %' }), el('td', { text: ecart(pp, pv) })
        ]));
      }
      t.appendChild(tb); rZone.appendChild(t);
      rZone.appendChild(el('p', { cls: 'ael-note', text: 'Écart = part des sièges − part des voix, en points (parts arrondies au dixième). Écart positif : parti surreprésenté ; négatif : sous-représenté.' }));

      function qui(s) { for (var i = 0; i < s.length; i++) if (s[i] >= majAbs) return LETTRES[i]; return null; }
      var qm = qui(maj.sieges), qp = qui(pro.sieges);
      resume.textContent = (deux ? 'Majoritaire à deux tours' : 'Majoritaire à un tour') + ' : ' + (qm ? 'le parti ' + qm + ' a la majorité absolue.' : 'aucun parti n’a la majorité absolue.') +
        ' Proportionnelle : ' + (qp ? 'le parti ' + qp + ' a la majorité absolue.' : 'aucun parti n’a la majorité absolue : il faudrait une coalition.');
      var eg = [];
      maj.detail.forEach(function (r, i) { if (r && (r.egal || r.egal1 || r.egal2)) eg.push(String(i + 1)); });
      if (eg.length || pro.egal) resume.textContent += ' Attention : égalité parfaite de voix' + (eg.length ? ' (circonscription' + (eg.length > 1 ? 's ' : ' ') + eg.join(', ') + ')' : '') + (pro.egal ? (eg.length ? ' et' : '') + ' pour un siège de la proportionnelle' : '') + '. L’outil retient alors le premier parti dans l’ordre des lettres : modifie une voix pour départager. Dans une vraie élection législative, la loi désigne le candidat le plus âgé.';

      /* Graphique : part des voix et des sièges */
      var W = 560, bh = 9, gap = 4, gh = 3 * bh + 2 * gap + 14, H = np * gh + 34, x0 = 34, wmax = W - x0 - 60;
      var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', cls: 'ses5-svg' });
      var desc = 'Parts des voix et des sièges : ' + tot.map(function (v, i) { return LETTRES[i] + ' ' + fr(v / T * 100) + ' % des voix, ' + fr(maj.sieges[i] / nc * 100) + ' % des sièges au majoritaire, ' + fr(pro.sieges[i] / nc * 100) + ' % à la proportionnelle'; }).join(' ; ');
      svg.setAttribute('aria-label', desc);
      var series = [['voix', 'ses5-b0'], ['majoritaire', 'ses5-b1'], ['proportionnelle', 'ses5-b2']];
      for (p = 0; p < np; p++) {
        var y = 6 + p * gh;
        var tl = sv('text', { x: 4, y: y + gh / 2, cls: 'ses5-lab' }); tl.textContent = LETTRES[p]; svg.appendChild(tl);
        [tot[p] / T * 100, maj.sieges[p] / nc * 100, pro.sieges[p] / nc * 100].forEach(function (val, j) {
          var yy = y + j * (bh + gap);
          svg.appendChild(sv('rect', { x: x0, y: yy, width: Math.max(0.5, val / 100 * wmax), height: bh, cls: series[j][1] }));
          var tv = sv('text', { x: x0 + val / 100 * wmax + 4, y: yy + bh - 1, cls: 'ses5-val' }); tv.textContent = fr(val) + ' %'; svg.appendChild(tv);
        });
      }
      var ly = H - 10;
      series.forEach(function (s, j) {
        svg.appendChild(sv('rect', { x: x0 + j * 170, y: ly - 8, width: 10, height: 10, cls: s[1] }));
        var lt = sv('text', { x: x0 + j * 170 + 14, y: ly + 1, cls: 'ses5-val' }); lt.textContent = j === 0 ? 'part des voix' : 'sièges : ' + s[0]; svg.appendChild(lt);
      });
      graph.appendChild(svg);

      /* Détail des circonscriptions */
      var ol = el('ol');
      maj.detail.forEach(function (r, i) {
        var v = etat.circos[i], ti = v.reduce(function (a, b) { return a + b; }, 0), txt;
        var prem = v.map(function (n, k) { return LETTRES[k] + ' ' + fr(n / ti * 100) + ' %'; }).join(', ');
        if (r.tour === 1 && deux) txt = '1er tour : ' + prem + '. ' + LETTRES[r.gagnant] + ' a plus de 50 % des exprimés : élu dès le 1er tour.';
        else if (r.tour === 1) txt = 'Tour unique : ' + prem + '. ' + (r.egal ? 'Égalité parfaite en tête : l’outil retient ' + LETTRES[r.gagnant] + ' (premier dans l’ordre des lettres).' : LETTRES[r.gagnant] + ' arrive en tête : élu.');
        else txt = '1er tour : ' + prem + '. Personne n’a plus de 50 % : 2d tour entre ' + LETTRES[r.f1] + ' et ' + LETTRES[r.f2] + ' ; avec les reports, ' + LETTRES[r.f1] + ' ' + fr(r.s1, 0) + ' voix, ' + LETTRES[r.f2] + ' ' + fr(r.s2, 0) + ' voix : ' + (r.egal2 ? 'égalité parfaite, l’outil retient ' + LETTRES[r.gagnant] + ' (premier dans l’ordre des lettres).' : LETTRES[r.gagnant] + ' est élu.') + (r.egal1 ? ' Remarque : égalité pour la deuxième place au 1er tour ; l’outil a retenu ' + LETTRES[r.f2] + '.' : '');
        ol.appendChild(el('li', { text: 'Circonscription ' + (i + 1) + ' — ' + txt }));
      });
      det.appendChild(ol);
      if (deux) det.appendChild(el('p', { cls: 'ael-note', text: 'Hypothèse fictive : les partis sont rangés de A à ' + LETTRES[np - 1] + ' selon leurs idées ; ' + fr(x.report * 100, 1) + ' % des électeurs d’un parti éliminé votent pour le finaliste le plus proche, les autres s’abstiennent (à égale distance : moitié-moitié).' }));

      /* Plus forte moyenne */
      var nd = Math.min(nc, 12), tm = el('table', { cls: 'gr-tab ses-tab' });
      tm.appendChild(el('caption', { text: 'Moyennes : voix ÷ 1, ÷ 2, ÷ 3… Les ' + nc + ' plus grandes (en gras) donnent un siège' }));
      var hh = el('tr', null, [el('th', { scope: 'col', text: 'Parti' })]);
      for (var d = 1; d <= nd; d++) hh.appendChild(el('th', { scope: 'col', text: '÷ ' + d }));
      tm.appendChild(el('thead', null, [hh]));
      var tbm = el('tbody');
      for (p = 0; p < np; p++) {
        var tr = el('tr', null, [el('th', { scope: 'row', text: LETTRES[p] + (pro.admis[p] ? '' : ' (sous le seuil)') })]);
        for (d = 1; d <= nd; d++) tr.appendChild(el('td', pro.admis[p] && d <= pro.sieges[p] ? { cls: 'ses5-pris', text: fr(tot[p] / d, 0) } : { text: pro.admis[p] ? fr(tot[p] / d, 0) : '—' }));
        tbm.appendChild(tr);
      }
      tm.appendChild(tbm); moy.appendChild(tm);
      moy.appendChild(el('p', { cls: 'ael-note', text: 'Seuil : ' + (sl === 0 ? 'aucun' : sl + ' % des suffrages exprimés du pays') + '. Cette règle sert seulement à arrondir ; l’essentiel : la part des sièges est proche de la part des voix.' }));
    }
    [mode, seuil].forEach(function (s) { s.addEventListener('change', function () { calculer(); viderVerif(); }); });
    rep.input.addEventListener('input', function () { calculer(); viderVerif(); });

    /* Vérification des calculs de l'élève */
    var idP = nid('vp');
    var vParti = el('select', { id: idP, cls: 'ses-sel' });
    function majParti() {
      var cur = vParti.value; vParti.textContent = '';
      for (var p = 0; p < etat.circos[0].length; p++) vParti.appendChild(el('option', { value: String(p), text: 'Parti ' + LETTRES[p] }));
      if (cur && parseInt(cur, 10) < etat.circos[0].length) vParti.value = cur;
    }
    var v = {
      voix: champ(nid('vv'), 'Sa part des voix', '', '(en %, au dixième)'),
      sm: champ(nid('vs'), 'Ses sièges au majoritaire', '', '', 'numeric'),
      pm: champ(nid('vm'), 'Sa part des sièges au majoritaire', '', '(en %, au dixième)'),
      ec: champ(nid('ve'), 'Écart (sièges − voix)', '', '(en points)'),
      sp: champ(nid('vpr'), 'Ses sièges à la proportionnelle', '', '', 'numeric')
    };
    var vOut = el('ul', { cls: 'ses-verif', 'aria-live': 'polite' });
    var bVerif = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Vérifier mes calculs' });
    function viderVerif() { vOut.textContent = ''; majParti(); }
    bVerif.addEventListener('click', function () {
      vOut.textContent = '';
      if (!dernier) { vOut.appendChild(el('li', { cls: 'ses-ko', text: 'Corrige d’abord les données de l’élection.' })); return; }
      var p = parseInt(vParti.value, 10), D = dernier;
      var pv = arr1(D.tot[p] / D.T * 100), pm = arr1(D.maj[p] / D.nc * 100), ec = arr1(pm - pv);
      var tests = [
        [v.voix, pv, 0.05, 'Part des voix : ' + fr(D.tot[p], 0) + ' ÷ ' + fr(D.T, 0) + ' × 100 ≈ ' + fr(pv) + ' %'],
        [v.sm, D.maj[p], 0, 'Sièges au majoritaire : ' + D.maj[p] + ' (compte les circonscriptions gagnées)'],
        [v.pm, pm, 0.05, 'Part des sièges : ' + D.maj[p] + ' ÷ ' + D.nc + ' × 100 ≈ ' + fr(pm) + ' %'],
        [v.ec, ec, 0.1, 'Écart : ' + fr(pm) + ' − ' + fr(pv) + ' = ' + fr(ec) + ' points'],
        [v.sp, D.pro[p], 0, 'Sièges à la proportionnelle : ' + D.pro[p]]
      ];
      var vu = 0, justes = 0;
      tests.forEach(function (t) {
        var s = t[0].input.value.trim(); if (!s) return; vu += 1;
        var x = num(s);
        if (!isFinite(x)) { vOut.appendChild(el('li', { cls: 'ses-ko', text: 'Je n’ai pas compris « ' + s.slice(0, 20) + ' » : écris un nombre (virgule acceptée).' })); return; }
        var ok = Math.abs(x - t[1]) <= t[2] + 1e-9;
        if (ok) justes += 1;
        vOut.appendChild(el('li', { cls: ok ? 'ses-ok' : 'ses-ko', text: (ok ? bravo() + ' ' : 'Pas encore. ') + t[3] + (ok ? '' : (t[0] === v.ec && Math.abs(x + t[1]) <= 0.1 + 1e-9 ? ' (attention au signe : sièges − voix)' : '')) + '.' }));
      });
      if (!vu) vOut.appendChild(el('li', { text: 'Écris au moins un résultat, puis vérifie.' }));
      else if (justes === vu) vOut.appendChild(el('li', { cls: 'ses-ok', text: 'Tout est juste : tu sais comparer la part des voix et la part des sièges !' }));
    });

    host.appendChild(el('div', { cls: 'ses-partie' }, [
      el('h3', { cls: 'ses-h3', text: '1. Choisis une élection fictive et les règles' }),
      scenarios.length ? el('p', { cls: 'ael-lbl', text: 'Élections fictives proposées' }) : null, bScen, params, bCirc, tZone, erreurs
    ]));
    host.appendChild(el('div', { cls: 'ses-partie' }, [
      el('h3', { cls: 'ses-h3', text: '2. Compare les sièges obtenus avec les mêmes voix' }),
      resume, rZone, graph, el('div', { cls: 'ael-btns' }, [bDet, bMoy]), det, moy
    ]));
    host.appendChild(el('div', { cls: 'ses-partie' }, [
      el('h3', { cls: 'ses-h3', text: '3. Vérifie tes calculs pour un parti' }),
      el('p', { cls: 'ael-note', text: 'Calcule d’abord sur ta feuille (le tableau des résultats peut rester ouvert : refais les calculs toi-même), puis vérifie.' }),
      el('div', { cls: 'ses-grille' }, [el('div', { cls: 'ses-champ' }, [el('label', { 'for': idP, cls: 'ses-lbl', text: 'Parti' }), vParti]), v.voix.wrap, v.sm.wrap, v.pm.wrap, v.ec.wrap, v.sp.wrap]),
      bVerif, vOut
    ]));
    dessinerTable(); majParti(); calculer();
  }

  /* ───────────── Qui fait quoi ? ───────────── */
  function pouvoirs(host, cfg) {
    var inst = (cfg.institutions || []).filter(function (i) { return i && i.k && i.nom; });
    var items = (cfg.actions || []).filter(function (a) { return a && a.action && a.rep; });
    var sel = [], lignes = [];
    var liste = el('ol', { cls: 'ses5-pv' });
    items.forEach(function (a, i) {
      var id = nid('pv');
      var s = el('select', { id: id, cls: 'ses-sel' }, [el('option', { value: '', text: '— choisir —' })]);
      inst.forEach(function (x) { s.appendChild(el('option', { value: x.k, text: x.nom })); });
      var fb = el('p', { cls: 'ses5-fb', 'aria-live': 'polite' });
      s.addEventListener('change', function () { fb.textContent = ''; fb.className = 'ses5-fb'; });
      sel.push(s); lignes.push(fb);
      liste.appendChild(el('li', { cls: 'ses-champ' }, [el('label', { 'for': id, cls: 'ses-lbl', text: a.action }), s, fb]));
    });
    var res = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite' });
    var bV = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Vérifier' });
    var bR = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Recommencer' });
    bV.addEventListener('click', function () {
      var ok = 0, vus = 0;
      items.forEach(function (a, i) {
        var v = sel[i].value, fb = lignes[i];
        if (!v) { fb.textContent = ''; fb.className = 'ses5-fb'; return; }
        vus += 1;
        var nom = ''; inst.forEach(function (x) { if (x.k === a.rep) nom = x.nom; });
        if (v === a.rep) { ok += 1; fb.className = 'ses5-fb ses-ok'; fb.textContent = bravo() + ' ' + nom + ' — ' + a.pouvoir + (a.expl ? ' : ' + a.expl : '.'); }
        else { fb.className = 'ses5-fb ses-ko'; fb.textContent = 'Pas encore. Réponse attendue : ' + nom + ' — ' + a.pouvoir + (a.expl ? ' : ' + a.expl : '.'); }
      });
      if (!vus) res.textContent = 'Choisis au moins une institution, puis vérifie.';
      else res.textContent = ok + ' bonne' + (ok > 1 ? 's' : '') + ' réponse' + (ok > 1 ? 's' : '') + ' sur ' + vus + (ok === items.length ? ' : sans faute, bravo !' : ok === vus ? ' : tout est juste, continue !' : '. Relis le doc 2 du dossier 2, puis recommence.');
    });
    bR.addEventListener('click', function () { sel.forEach(function (s) { s.value = ''; }); lignes.forEach(function (f) { f.textContent = ''; f.className = 'ses5-fb'; }); res.textContent = ''; });
    host.appendChild(liste);
    host.appendChild(el('div', { cls: 'ael-btns' }, [bV, bR]));
    host.appendChild(res);
  }

  function init() {
    document.querySelectorAll('[data-ses5]').forEach(function (sec) {
      var j = sec.querySelector('script[type="application/json"]'), cfg = {};
      try { cfg = JSON.parse(j ? j.textContent : '{}'); } catch (e) { cfg = {}; }
      var host = sec.querySelector('[data-ses-app]'); if (!host) return;
      host.textContent = '';
      var t = sec.getAttribute('data-ses5');
      if (t === 'ses-scrutin') scrutin(host, cfg);
      else if (t === 'ses-pouvoirs') pouvoirs(host, cfg);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
