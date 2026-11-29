/* ses-outils-ch4.js — outil en ligne du chapitre 4 de SES (Seconde) pour /en-ligne/ses2-ch4-a2/.
   Bloc (champ « type » dans _data/activites_en_ligne.yml) :
     ses-repart : atelier des chiffres « proportion et pourcentage de répartition »
                  (1. d'une proportion à un effectif ; 2. pourcentage de répartition ; 3. quelle phrase est juste ?).
   Les sections portent l'attribut data-ses4 (et non data-ses) : ses-outils.js, chargé sur la même page, ne les touche pas.
   Aucun compte, aucune requête externe, aucune donnée envoyée ni stockée : tout est calculé sur l'appareil.
   Affichage uniquement par textContent / createElement (aucun innerHTML avec des saisies). */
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
  /* Nombre saisi : virgule ou point décimal, espaces, symbole « % » et signe « + » en tête tolérés ; au plus 12 caractères utiles. */
  function num(s) {
    if (s == null) return NaN;
    s = String(s).replace(/[\s  %]/g, '').replace(',', '.').replace(/^\+/, '');
    if (s.length > 12 || !/^\d+(\.\d+)?$/.test(s)) return NaN;
    return parseFloat(s);
  }
  function fr(x, d) {
    if (!isFinite(x)) return '—';
    return x.toLocaleString('fr-FR', { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d });
  }
  function arr1(x) { return Math.round(x * 10 + 1e-9) / 10; }
  function proche(u, v) { return Math.abs(u - v) <= 0.06; }
  /* Réponse juste : la saisie s'arrondit au même dixième que la valeur exacte (249,1 ou 249,07 pour 249,0705 ; pas 249,0 ni 249,2). */
  function juste1(u, v) { return Math.abs(u - v) <= 0.05 + 1e-9 && arr1(u) === arr1(v); }
  var BRAVO = ['Bravo !', 'Exact, bien joué !', 'Parfait !', 'Juste : continue comme ça !'];
  function bravo() { return BRAVO[Math.floor(Math.random() * BRAVO.length)]; }
  var uid = 0;
  function nid(p) { uid += 1; return 'ses4-' + p + '-' + uid; }
  function champ(label, aide) {
    var id = nid('c');
    var inp = el('input', { id: id, type: 'text', inputmode: 'decimal', autocomplete: 'off', maxlength: '16', cls: 'ses-in' });
    var lab = el('label', { 'for': id, cls: 'ses-lbl' }, [label]);
    if (aide) lab.appendChild(el('small', { text: ' ' + aide }));
    return { wrap: el('div', { cls: 'ses-champ' }, [lab, inp]), input: inp };
  }
  function selecteur(lignes, label) {
    var id = nid('s');
    var sel = el('select', { id: id, cls: 'ses-sel' });
    lignes.forEach(function (l, i) { sel.appendChild(el('option', { value: String(i), text: l.nom })); });
    return { wrap: el('div', { cls: 'ses-champ' }, [el('label', { 'for': id, cls: 'ses-lbl', text: label }), sel]), sel: sel };
  }

  function repart(host, cfg) {
    var lignes = (cfg.lignes || []).filter(function (l) { return isFinite(l.total) && isFinite(l.part) && l.total > 0 && l.part >= 0 && l.part <= 100; });
    var ens = cfg.ensemble;
    if (!lignes.length || !ens || !(ens.total > 0)) { host.appendChild(el('p', { cls: 'ael-note', text: 'Données indisponibles : utilise la version papier de l’activité.' })); return; }
    var U = cfg.unite || 'milliers';
    var Fem = function (l) { return l.total * l.part / 100; };
    var TF = Fem(ens);                       // total des licences féminines (valeur exacte)
    var de = function (l) { return l.de || ('de ' + l.nom.toLowerCase()); };

    /* Tableau des données */
    var tab = el('table', { cls: 'gr-tab ses-tab' });
    tab.appendChild(el('caption', { text: cfg.titre_tableau || 'Données' }));
    tab.appendChild(el('thead', null, [el('tr', null, [el('th', { scope: 'col', text: 'Fédération' }), el('th', { scope: 'col', text: 'Licences (' + U + ')' }), el('th', { scope: 'col', text: 'Part féminine (%)' })])]));
    var tb = el('tbody');
    lignes.concat([ens]).forEach(function (l) { tb.appendChild(el('tr', null, [el('th', { scope: 'row', text: l.nom }), el('td', { text: fr(l.total) }), el('td', { text: fr(l.part) })])); });
    tab.appendChild(tb);
    host.appendChild(el('div', { cls: 'ses-scroll' }, [tab]));
    if (cfg.source_lignes) host.appendChild(el('p', { cls: 'ael-src', text: cfg.source_lignes }));

    /* Partie 1 : d'une proportion à un effectif */
    (function () {
      var s = selecteur(lignes, 'Fédération');
      var c = champ('Licences féminines', '(en ' + U + ', arrondi au dixième)');
      var out = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite' });
      var calc = el('p', { cls: 'ses-corr', hidden: '' });
      var bV = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Vérifier' });
      var bC = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Voir le calcul' });
      var raz = function () { out.textContent = ''; c.input.value = ''; calc.setAttribute('hidden', ''); calc.textContent = ''; };
      s.sel.addEventListener('change', raz);
      bV.addEventListener('click', function () {
        var l = lignes[+s.sel.value], u = num(c.input.value), juste = Fem(l);
        if (!isFinite(u)) { out.textContent = 'Écris un nombre positif, par exemple 123,4.'; return; }
        if (juste1(u, juste)) out.textContent = bravo() + ' Environ ' + fr(arr1(juste)) + ' ' + U + ' de licences ' + de(l) + ' sont féminines.';
        else if (proche(u, l.part)) out.textContent = 'Tu as recopié la part (' + fr(l.part) + ' %). Il faut l’appliquer au total : licences × part ÷ 100.';
        else if (proche(u, l.total * l.part)) out.textContent = 'Presque : tu as oublié de diviser par 100.';
        else if (proche(u, l.total - juste)) out.textContent = 'C’est le nombre de licences masculines. Multiplie le total par la part FÉMININE, puis divise par 100.';
        else if (juste1(u / 1000, juste) || Math.abs(u / 1000 - juste) < 0.5) out.textContent = 'Attention à l’unité : la réponse est attendue en ' + U + ' (divise par 1 000).';
        else if (Math.abs(u - juste) < 0.5) out.textContent = 'Presque : ton calcul semble bon, mais arrondis au dixième le plus proche.';
        else out.textContent = 'À revoir. Effectif = total des licences × part féminine ÷ 100.';
      });
      bC.addEventListener('click', function () {
        var l = lignes[+s.sel.value];
        calc.textContent = fr(l.total) + ' × ' + fr(l.part) + ' ÷ 100 ≈ ' + fr(arr1(Fem(l))) + ' ' + U + '.';
        calc.removeAttribute('hidden');
      });
      host.appendChild(el('div', { cls: 'ses-partie' }, [
        el('h3', { cls: 'ses-h3', text: '1. D’une proportion à un effectif' }),
        el('p', { text: 'La part féminine est une proportion : sa base est l’ensemble des licences de la fédération.' }),
        el('div', { cls: 'ses-grille' }, [s.wrap, c.wrap]),
        el('div', { cls: 'ael-btns' }, [bV, bC]), out, calc
      ]));
    })();

    /* Partie 2 : pourcentage de répartition des licences féminines */
    (function () {
      var cT = champ('Total des licences féminines, toutes fédérations', '(en ' + U + ', au dixième)');
      var outT = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite' });
      var bT = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Vérifier le total' });
      bT.addEventListener('click', function () {
        var u = num(cT.input.value);
        if (!isFinite(u)) { outT.textContent = 'Écris un nombre positif.'; return; }
        if (juste1(u, TF)) outT.textContent = bravo() + ' ' + fr(ens.total) + ' × ' + fr(ens.part) + ' ÷ 100 ≈ ' + fr(arr1(TF)) + ' ' + U + '.';
        else if (proche(u, ens.total * ens.part)) outT.textContent = 'Presque : tu as oublié de diviser par 100.';
        else if (Math.abs(u / 1000 - TF) < 0.5) outT.textContent = 'Attention à l’unité : la réponse est attendue en ' + U + ' (divise par 1 000).';
        else if (Math.abs(u - TF) < 0.5) outT.textContent = 'Presque : ton calcul semble bon, mais arrondis au dixième le plus proche.';
        else outT.textContent = 'À revoir. Utilise la dernière ligne du tableau : total × part féminine ÷ 100.';
      });
      var s = selecteur(lignes, 'Fédération');
      var c = champ('Part de cette fédération dans les licences féminines', '(en %, au dixième)');
      var out = el('p', { cls: 'ses-res', role: 'status', 'aria-live': 'polite' });
      var calc = el('p', { cls: 'ses-corr', hidden: '' });
      var bV = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Vérifier' });
      var bC = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Voir le calcul' });
      s.sel.addEventListener('change', function () { out.textContent = ''; c.input.value = ''; calc.setAttribute('hidden', ''); });
      bV.addEventListener('click', function () {
        var l = lignes[+s.sel.value], u = num(c.input.value), juste = Fem(l) / TF * 100;
        if (!isFinite(u)) { out.textContent = 'Écris un nombre positif, par exemple 4,2.'; return; }
        if (juste1(u, juste)) out.textContent = bravo() + ' Sur 100 licences féminines, environ ' + fr(arr1(juste)) + ' sont des licences ' + de(l) + '.';
        else if (proche(u, l.part)) out.textContent = 'Attention à la base : ' + fr(l.part) + ' % est la part des femmes PARMI les licences ' + de(l) + '. Ici, la base est l’ensemble des licences féminines.';
        else if (proche(u, l.total / ens.total * 100)) out.textContent = 'C’est la part de cette fédération dans TOUTES les licences. Ici, on ne garde que les licences féminines.';
        else if (Math.abs(u - juste) < 0.1) out.textContent = 'Presque : vérifie ton arrondi au dixième le plus proche.';
        else out.textContent = 'À revoir. Licences féminines de la fédération ÷ total des licences féminines × 100.';
      });
      bC.addEventListener('click', function () {
        var l = lignes[+s.sel.value];
        calc.textContent = fr(arr1(Fem(l))) + ' ÷ ' + fr(arr1(TF)) + ' × 100 ≈ ' + fr(arr1(Fem(l) / TF * 100)) + ' %.';
        calc.removeAttribute('hidden');
      });
      host.appendChild(el('div', { cls: 'ses-partie' }, [
        el('h3', { cls: 'ses-h3', text: '2. Pourcentage de répartition des licences féminines' }),
        el('p', { text: 'Calcule d’abord le total des licences féminines, puis la part de chaque fédération dans ce total (la base change !).' }),
        el('div', { cls: 'ses-grille' }, [cT.wrap]), el('div', { cls: 'ael-btns' }, [bT]), outT,
        el('div', { cls: 'ses-grille' }, [s.wrap, c.wrap]),
        el('div', { cls: 'ael-btns' }, [bV, bC]), out, calc,
        el('p', { cls: 'ael-note', text: 'Le tableau ne montre que ' + lignes.length + ' fédérations : leurs parts ne totalisent donc pas 100. Le reste revient aux autres fédérations agréées.' })
      ]));
    })();

    /* Partie 3 : quelle phrase est juste ? */
    (function () {
      var s = selecteur(lignes, 'Fédération');
      var zone = el('div', { cls: 'ses-phrases', role: 'group', 'aria-label': 'Phrases à juger' });
      var out = el('ul', { cls: 'ses-verif', 'aria-live': 'polite' });
      var bV = el('button', { type: 'button', cls: 'btn btn--sm', text: 'Vérifier mes choix' });
      var items = [], montre = false;
      var bA = el('button', { type: 'button', cls: 'btn btn--ghost btn--sm', text: 'Afficher les phrases' });
      bV.setAttribute('hidden', '');
      var dessine = function () {
        zone.textContent = ''; out.textContent = ''; items = [];
        if (!montre) return;
        var l = lignes[+s.sel.value], r = arr1(Fem(l) / TF * 100), p = fr(l.part), rr = fr(r);
        var P = [
          ['Sur 100 licences ' + de(l) + ', environ ' + p + ' sont féminines.', true, 'Juste : c’est la proportion, base = licences ' + de(l) + '.'],
          ['Sur 100 licences féminines, environ ' + rr + ' sont des licences ' + de(l) + '.', true, 'Juste : c’est le pourcentage de répartition, base = toutes les licences féminines.'],
          [p + ' % des femmes licenciées ont une licence ' + de(l) + '.', false, 'Faux : ' + p + ' % a pour base les licences ' + de(l) + ', pas l’ensemble des licences féminines.'],
          [rr + ' % des licences ' + de(l) + ' sont féminines.', false, 'Faux : ' + rr + ' % a pour base toutes les licences féminines.']
        ];
        // ordre fixe mais différent selon la fédération (pas de hasard : affichage reproductible)
        var k = (+s.sel.value) % 4; P = P.slice(k).concat(P.slice(0, k));
        P.forEach(function (ph) {
          var id = nid('p');
          var cb = el('input', { type: 'checkbox', id: id });
          zone.appendChild(el('div', { cls: 'ses-choix' }, [cb, el('label', { 'for': id, text: ' ' + ph[0] })]));
          items.push({ cb: cb, juste: ph[1], expl: ph[2] });
        });
      };
      s.sel.addEventListener('change', dessine);
      bA.addEventListener('click', function () { montre = true; bA.setAttribute('hidden', ''); bV.removeAttribute('hidden'); dessine(); });
      bV.addEventListener('click', function () {
        out.textContent = ''; var ok = 0;
        items.forEach(function (it, i) {
          var bon = it.cb.checked === it.juste; if (bon) ok++;
          out.appendChild(el('li', { cls: bon ? 'ses-ok' : 'ses-ko', text: 'Phrase ' + (i + 1) + ' : ' + (bon ? 'bien vu' : (it.juste ? 'il fallait la cocher' : 'il ne fallait pas la cocher')) + '. ' + it.expl }));
        });
        out.appendChild(el('li', { cls: ok === items.length ? 'ses-ok' : 'ses-ko', text: ok === items.length ? bravo() + ' Tu sais repérer la base d’un pourcentage.' : ok + ' réponse(s) juste(s) sur ' + items.length + '. Demande-toi à chaque fois : « parmi qui ? ».' }));
      });
      host.appendChild(el('div', { cls: 'ses-partie' }, [
        el('h3', { cls: 'ses-h3', text: '3. Quelles phrases sont justes ?' }),
        el('p', { text: 'Termine d’abord la partie 2 : les phrases utilisent ses résultats. Affiche-les ensuite, coche les phrases justes, puis vérifie.' }),
        el('div', { cls: 'ses-grille' }, [s.wrap]), zone, el('div', { cls: 'ael-btns' }, [bA, bV]), out
      ]));
      dessine();
    })();
  }

  function init() {
    document.querySelectorAll('[data-ses4]').forEach(function (sec) {
      var j = sec.querySelector('script[type="application/json"]'), cfg = {};
      try { cfg = JSON.parse(j ? j.textContent : '{}'); } catch (e) { cfg = {}; }
      var host = sec.querySelector('[data-ses4-app]'); if (!host) return;
      host.textContent = '';
      if (sec.getAttribute('data-ses4') === 'ses-repart') repart(host, cfg);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
