/* ses-outils.js — outils en ligne des SES (Seconde) pour les pages /en-ligne/ses2-chN-aK/.
   Blocs (champ « type » dans _data/activites_en_ligne.yml) :
     ses-rentab  : rentabilité simplifiée d'un diplôme (coût total, gain annuel, année de rentabilité) + vérification des calculs de l'élève ;
     ses-atelier : atelier des chiffres (taux de chômage à partir d'un tableau de répartition ; comparer deux valeurs).
   Aucun compte, aucune requête externe, aucune donnée envoyée : tout est calculé sur l'appareil.
   Affichage uniquement par textContent / createElement (pas d'innerHTML avec des saisies). */
(function () {
  'use strict';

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
  function num(s) {
    if (s == null) return NaN;
    s = String(s).replace(/[\s  €%]/g, '').replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
    return parseFloat(s);
  }
  function fr(x, d) {
    if (!isFinite(x)) return '—';
    return x.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: d == null ? 1 : d }).replace('-', '−');
  }
  function arr1(x) { return Math.round(x * 10) / 10; }
  var BRAVO = ['Bravo !', 'Exact, bien joué !', 'Parfait !', 'Juste : continue comme ça !'];
  function bravo() { return BRAVO[Math.floor(Math.random() * BRAVO.length)]; }
  function champ(id, label, val, aide) {
    var inp = el('input', { id: id, type: 'text', inputmode: 'decimal', autocomplete: 'off', value: val == null ? '' : String(val), cls: 'ses-in' });
    var lab = el('label', { 'for': id, cls: 'ses-lbl' }, [label]);
    if (aide) lab.appendChild(el('small', { text: ' ' + aide }));
    return { wrap: el('div', { cls: 'ses-champ' }, [lab, inp]), input: inp };
  }
  var uid = 0;
  function nid(p) { uid += 1; return 'ses-' + p + '-' + uid; }

  /* ───────────── Rentabilité d'un diplôme ───────────── */
  function rentab(host, cfg) {
    var p0 = (cfg.choix && cfg.choix[0]) || { duree: 2, frais: 0, sans: 1370, avec: 1500 };
    var f = {
      duree: champ(nid('d'), 'Durée des études', p0.duree, '(en années)'),
      frais: champ(nid('f'), 'Dépenses d’études par an', p0.frais, '(en €)'),
      renonce: champ(nid('r'), 'Salaire mensuel auquel on renonce pendant les études', p0.renonce != null ? p0.renonce : p0.sans, '(en €)'),
      sans: champ(nid('s'), 'Salaire mensuel ensuite, sans le diplôme', p0.sans, '(en €)'),
      avec: champ(nid('a'), 'Salaire mensuel ensuite, avec le diplôme', p0.avec, '(en €)')
    };
    var boutons = el('div', { cls: 'ael-btns', role: 'group', 'aria-label': 'Choix de la fiche' });
    (cfg.choix || []).forEach(function (c) {
      var b = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: c.nom });
      b.addEventListener('click', function () {
        f.duree.input.value = c.duree; f.frais.input.value = c.frais; f.renonce.input.value = c.renonce != null ? c.renonce : c.sans; f.sans.input.value = c.sans; f.avec.input.value = c.avec;
        maj(); viderVerif();
      });
      boutons.appendChild(b);
    });
    var grille = el('div', { cls: 'ses-grille' }, [f.duree.wrap, f.frais.wrap, f.renonce.wrap, f.sans.wrap, f.avec.wrap]);

    /* Vérification des calculs de l'élève */
    var v = {
      cout: champ(nid('vc'), 'Mon coût total', '', '(€)'),
      gain: champ(nid('vg'), 'Mon gain annuel', '', '(€)'),
      annee: champ(nid('va'), 'Rentable au cours de l’année n°', '', '')
    };
    var vOut = el('ul', { cls: 'ses-verif', 'aria-live': 'polite' });
    var bVerif = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Vérifier mes calculs' });
    var bVoir = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Afficher la correction détaillée', 'aria-expanded': 'false' });
    var corr = el('div', { cls: 'ses-corr', hidden: '' });
    var res = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite' });
    var tabZone = el('div', { cls: 'ses-scroll' });

    function lire() {
      var d = num(f.duree.input.value), fr_ = num(f.frais.input.value), r = num(f.renonce.input.value), s = num(f.sans.input.value), a = num(f.avec.input.value);
      var MAX = 1000000;
      var ok = isFinite(d) && d > 0 && d <= 10 && Math.round(d) === d && isFinite(fr_) && fr_ >= 0 && fr_ <= MAX && isFinite(r) && r >= 0 && r <= MAX && isFinite(s) && s >= 0 && s <= MAX && isFinite(a) && a >= 0 && a <= MAX;
      return { ok: ok, d: d, f: fr_, r: r, s: s, a: a };
    }
    function calc(x) {
      var dep = x.d * x.f, ren = x.r * 12 * x.d, cout = dep + ren, gain = (x.a - x.s) * 12;
      // rentable dès que les gains cumulés atteignent le coût : arrondi à l'année supérieure
      var annee = gain > 0 ? Math.max(1, Math.ceil(cout / gain - 1e-9)) : null;
      return { dep: dep, ren: ren, cout: cout, gain: gain, q: gain > 0 ? cout / gain : NaN, annee: annee };
    }
    function maj() {
      var x = lire();
      corr.textContent = ''; tabZone.textContent = '';
      if (!x.ok) { res.textContent = 'Saisis des nombres positifs, au plus 1 000 000 (durée : un nombre entier d’années, de 1 à 10).'; return; }
      var c = calc(x);
      if (c.annee == null) res.textContent = 'Avec ces hypothèses, le diplôme ne rapporte pas plus chaque année : il n’est jamais rentable en euros (pense à l’emploi et aux capabilités).';
      else if (c.annee > 100) res.textContent = 'Avec ces hypothèses, il faudrait plus de 100 années de travail : le diplôme n’est pas rentable en euros au cours d’une carrière (pense à l’emploi et aux capabilités).';
      else res.textContent = 'Le diplôme devient rentable au cours de la ' + c.annee + (c.annee === 1 ? 're' : 'e') + ' année de travail.';
      var L = [
        'Dépenses d’études : ' + fr(x.d, 0) + ' × ' + fr(x.f, 2) + ' = ' + fr(c.dep, 2) + ' €',
        'Salaire auquel on renonce : ' + fr(x.r, 2) + ' × 12 × ' + fr(x.d, 0) + ' = ' + fr(c.ren, 2) + ' €',
        'Coût total : ' + fr(c.dep, 2) + ' + ' + fr(c.ren, 2) + ' = ' + fr(c.cout, 2) + ' €',
        'Gain annuel : (' + fr(x.a, 2) + ' − ' + fr(x.s, 2) + ') × 12 = ' + fr(c.gain, 2) + ' €'
      ];
      if (c.annee != null) {
        L.push('Coût total ÷ gain annuel ≈ ' + fr(c.q, 2) + (c.annee > 1 ? ' : après ' + (c.annee - 1) + ' an' + (c.annee - 1 > 1 ? 's' : '') + ', ' + fr(c.gain * (c.annee - 1), 2) + ' € de gains (moins que le coût) ;' : ' :') + ' après ' + c.annee + ' an' + (c.annee > 1 ? 's' : '') + ', ' + fr(c.gain * c.annee, 2) + ' € (au moins le coût).');
      }
      var ol = el('ol'); L.forEach(function (t) { ol.appendChild(el('li', { text: t })); }); corr.appendChild(ol);
      if (c.annee != null) {
        var n = Math.min(c.annee, 45);
        var t = el('table', { cls: 'gr-tab ses-tab' });
        var cap = el('caption', { text: 'Gains cumulés année après année, comparés au coût total (' + fr(c.cout, 2) + ' €)' });
        t.appendChild(cap);
        var th = el('tr', null, [el('th', { scope: 'col', text: 'Année de travail' }), el('th', { scope: 'col', text: 'Gains cumulés (€)' }), el('th', { scope: 'col', text: 'Comparés au coût' })]);
        t.appendChild(el('thead', null, [th]));
        var tb = el('tbody');
        for (var k = 1; k <= n; k++) {
          var g = c.gain * k;
          tb.appendChild(el('tr', g >= c.cout ? { cls: 'ses-ok' } : null, [el('td', { text: String(k) }), el('td', { text: fr(g, 2) }), el('td', { text: g >= c.cout ? 'au moins égaux : rentable' : 'inférieurs' })]));
        }
        t.appendChild(tb); tabZone.appendChild(t);
        if (c.annee > 45) tabZone.appendChild(el('p', { cls: 'ael-note', text: 'Tableau limité à 45 années.' }));
      }
    }
    function viderVerif() { vOut.textContent = ''; [v.cout, v.gain, v.annee].forEach(function (c) { c.input.value = ''; }); }
    function verifier() {
      vOut.textContent = '';
      var x = lire(); if (!x.ok) { vOut.appendChild(el('li', { text: 'Corrige d’abord les hypothèses.' })); return; }
      var c = calc(x);
      var tests = [
        [v.cout, c.cout, 'Coût total', 'Pense aux deux parties : dépenses d’études ET salaire auquel on renonce (× 12 mois × nombre d’années).'],
        [v.gain, c.gain, 'Gain annuel', 'Différence de salaire mensuel, multipliée par 12.'],
        [v.annee, c.annee, 'Année de rentabilité', 'Divise le coût total par le gain annuel, puis arrondis à l’année SUPÉRIEURE.']
      ];
      var justes = 0;
      tests.forEach(function (t) {
        var s = t[0].input.value.trim(); if (s === '') return;
        var u = num(s), ok = t[1] != null && isFinite(u) && (t[0] === v.annee ? u === t[1] : Math.abs(u - t[1]) < 0.5);
        if (ok) justes++;
        vOut.appendChild(el('li', { cls: ok ? 'ses-ok' : 'ses-ko', text: t[2] + ' : ' + (ok ? bravo() : 'à revoir. ' + t[3]) }));
      });
      if (!vOut.childNodes.length) vOut.appendChild(el('li', { text: 'Écris au moins un résultat avant de vérifier.' }));
      else if (justes === 3) vOut.appendChild(el('li', { cls: 'ses-ok', text: 'Les trois calculs sont justes : tu maîtrises la méthode !' }));
    }
    bVerif.addEventListener('click', verifier);
    bVoir.addEventListener('click', function () {
      var cache = corr.hasAttribute('hidden');
      if (cache) corr.removeAttribute('hidden'); else corr.setAttribute('hidden', '');
      bVoir.setAttribute('aria-expanded', cache ? 'true' : 'false');
      bVoir.textContent = cache ? 'Masquer la correction détaillée' : 'Afficher la correction détaillée';
    });
    [f.duree, f.frais, f.renonce, f.sans, f.avec].forEach(function (c) { c.input.addEventListener('input', function () { maj(); }); });

    host.appendChild(el('p', { cls: 'ael-lbl', text: 'Hypothèses' }));
    if (cfg.choix && cfg.choix.length) host.appendChild(boutons);
    host.appendChild(grille);
    host.appendChild(el('p', { cls: 'ael-lbl', text: 'Mes résultats (fais d’abord les calculs sur ta feuille)' }));
    host.appendChild(el('div', { cls: 'ses-grille' }, [v.cout.wrap, v.gain.wrap, v.annee.wrap]));
    host.appendChild(el('div', { cls: 'ael-btns' }, [bVerif, bVoir]));
    host.appendChild(vOut);
    host.appendChild(corr);
    corr.appendChild(document.createTextNode(''));
    host.appendChild(res);
    host.appendChild(tabZone);
    // la conclusion et le tableau ne s'affichent qu'avec la correction
    var vis = function () { var h = corr.hasAttribute('hidden'); res.hidden = h; tabZone.hidden = h; };
    new MutationObserver(vis).observe(corr, { attributes: true, attributeFilter: ['hidden'] });
    maj(); vis();
  }

  /* ───────────── Atelier des chiffres ───────────── */
  function atelier(host, cfg) {
    /* Partie 1 : taux de chômage à partir d'un tableau de répartition */
    var lignes = cfg.lignes || [];
    if (lignes.length) {
      var idSel = nid('l');
      var sel = el('select', { id: idSel, cls: 'ses-sel' });
      lignes.forEach(function (l, i) { sel.appendChild(el('option', { value: String(i), text: l.nom })); });
      var tab = el('table', { cls: 'gr-tab ses-tab' });
      var rep = champ(nid('t'), 'Mon taux de chômage', '', '(en %, arrondi au dixième)');
      var out = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite' });
      var bV = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Vérifier' });
      var bC = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Voir le calcul' });
      var calcul = el('p', { cls: 'ses-corr', hidden: '' });
      var dessine = function () {
        var l = lignes[+sel.value]; tab.textContent = '';
        tab.appendChild(el('caption', { text: l.nom + ' (en %)' }));
        tab.appendChild(el('thead', null, [el('tr', null, [el('th', { scope: 'col', text: 'En emploi' }), el('th', { scope: 'col', text: 'Au chômage' }), el('th', { scope: 'col', text: 'Inactifs' }), el('th', { scope: 'col', text: 'Total' })])]));
        tab.appendChild(el('tbody', null, [el('tr', null, [el('td', { text: fr(l.emploi) }), el('td', { text: fr(l.chomage) }), el('td', { text: fr(l.inactifs) }), el('td', { text: '100' })])]));
        out.textContent = ''; rep.input.value = ''; calcul.setAttribute('hidden', ''); calcul.textContent = '';
      };
      var verif = function () {
        var l = lignes[+sel.value], u = num(rep.input.value);
        var juste = arr1(l.chomage / (l.emploi + l.chomage) * 100);
        if (!isFinite(u)) { out.textContent = 'Écris un nombre, par exemple 12,3.'; return; }
        if (Math.abs(u - juste) < 0.051) out.textContent = bravo() + ' ' + fr(juste) + ' % des actifs sont au chômage.';
        else if (Math.abs(u - l.chomage) < 0.051) out.textContent = 'Presque : tu as gardé la part des chômeurs dans TOUTE la population. Le taux de chômage se calcule parmi les actifs (en emploi + chômeurs).';
        else if (Math.abs(u - arr1(l.chomage / l.emploi * 100)) < 0.051) out.textContent = 'Attention au dénominateur : divise par les actifs (en emploi + chômeurs), pas seulement par les personnes en emploi.';
        else out.textContent = 'À revoir. Calcule d’abord les actifs : en emploi + chômeurs. Puis chômeurs ÷ actifs × 100.';
      };
      sel.addEventListener('change', dessine);
      bV.addEventListener('click', verif);
      bC.addEventListener('click', function () {
        var l = lignes[+sel.value], a = arr1(l.emploi + l.chomage);
        calcul.textContent = 'Actifs : ' + fr(l.emploi) + ' + ' + fr(l.chomage) + ' = ' + fr(a) + '. Taux de chômage : ' + fr(l.chomage) + ' ÷ ' + fr(a) + ' × 100 ≈ ' + fr(arr1(l.chomage / a * 100)) + ' %.';
        calcul.removeAttribute('hidden');
      });
      var p1 = el('div', { cls: 'ses-partie' }, [
        el('h3', { cls: 'ses-h3', text: '1. Du tableau de répartition au taux de chômage' }),
        el('label', { 'for': idSel, cls: 'ses-lbl', text: 'Ligne du tableau' }), sel, el('div', { cls: 'ses-scroll' }, [tab]), rep.wrap,
        el('div', { cls: 'ael-btns' }, [bV, bC]), out, calcul
      ]);
      if (cfg.source_lignes) p1.appendChild(el('p', { cls: 'ael-src', text: cfg.source_lignes }));
      host.appendChild(p1);
      dessine();
    }

    /* Partie 2 : comparer deux valeurs */
    var vd = champ(nid('vd'), 'Valeur de départ (référence)', '', '');
    var va = champ(nid('va'), 'Valeur d’arrivée (comparée)', '', '');
    var idU = nid('u');
    var unite = el('select', { id: idU, cls: 'ses-sel' }, [el('option', { value: 'eur', text: 'des euros' }), el('option', { value: 'pct', text: 'des pourcentages (taux, parts)' })]);
    var sortie = el('ul', { cls: 'ses-verif', 'aria-live': 'polite' });
    var exemples = el('div', { cls: 'ael-btns', role: 'group', 'aria-label': 'Données de l’Insee' });
    var srcEx = el('p', { cls: 'ael-src' });
    (cfg.donnees || []).forEach(function (d) {
      var b = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: d.nom });
      b.addEventListener('click', function () { vd.input.value = fr(d.vd, 2).replace(/\s/g, ''); va.input.value = fr(d.va, 2).replace(/\s/g, ''); unite.value = d.unite; srcEx.textContent = d.lecture + ' Source : ' + d.source; compare(); });
      exemples.appendChild(b);
    });
    function compare() {
      sortie.textContent = '';
      var a = num(vd.input.value), b = num(va.input.value);
      if (!isFinite(a) || !isFinite(b)) { sortie.appendChild(el('li', { text: 'Saisis deux nombres (la virgule est acceptée).' })); return; }
      if (a < 0.01 || a > 1e9 || b < 0 || b > 1e9) { sortie.appendChild(el('li', { text: 'Saisis deux valeurs positives (départ : au moins 0,01 ; au plus 1 000 000 000).' })); return; }
      var pct = unite.value === 'pct';
      var ec = b - a;
      sortie.appendChild(el('li', { text: 'Écart (arrivée − départ) : ' + fr(b, 2) + ' − ' + fr(a, 2) + ' = ' + fr(ec, 2) + (pct ? ' points de pourcentage' : ' €') + (pct ? ' (et non des %)' : '') }));
      sortie.appendChild(el('li', { text: 'Taux de variation : (' + fr(b, 2) + ' − ' + fr(a, 2) + ') ÷ ' + fr(a, 2) + ' × 100 ≈ ' + fr(ec / a * 100) + ' %' }));
      sortie.appendChild(el('li', { text: 'Coefficient multiplicateur (rapport) : ' + fr(b, 2) + ' ÷ ' + fr(a, 2) + ' ≈ ' + fr(b / a, 2) + (b > a ? ' : la valeur d’arrivée est environ ' + fr(b / a, 1) + ' fois plus élevée.' : b === a ? ' : les deux valeurs sont égales.' : ' : la valeur d’arrivée est plus faible.') }));
      if (b > a) sortie.appendChild(el('li', { text: 'Dans l’autre sens : la valeur de départ est inférieure de ' + fr(ec / b * 100) + ' % à la valeur d’arrivée. Le pourcentage change quand la base change.' }));
    }
    [vd, va].forEach(function (c) { c.input.addEventListener('input', compare); });
    unite.addEventListener('change', compare);
    host.appendChild(el('div', { cls: 'ses-partie' }, [
      el('h3', { cls: 'ses-h3', text: '2. Comparer deux valeurs : écart, taux de variation, « fois plus »' }),
      (cfg.donnees && cfg.donnees.length) ? el('p', { cls: 'ael-lbl', text: 'Données de l’Insee (ou tes propres nombres)' }) : null,
      exemples, srcEx,
      el('div', { cls: 'ses-grille' }, [vd.wrap, va.wrap, el('div', { cls: 'ses-champ' }, [el('label', { 'for': idU, cls: 'ses-lbl', text: 'On compare' }), unite])]),
      sortie
    ]));
    compare();
  }

  function init() {
    document.querySelectorAll('[data-ses]').forEach(function (sec) {
      var j = sec.querySelector('script[type="application/json"]'), cfg = {};
      try { cfg = JSON.parse(j ? j.textContent : '{}'); } catch (e) { cfg = {}; }
      var host = sec.querySelector('[data-ses-app]'); if (!host) return;
      host.textContent = '';
      if (sec.getAttribute('data-ses') === 'ses-rentab') rentab(host, cfg);
      else if (sec.getAttribute('data-ses') === 'ses-atelier') atelier(host, cfg);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
