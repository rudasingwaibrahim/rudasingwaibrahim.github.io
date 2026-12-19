/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — Carnets guidés : exercice avec échelle d'aide (cellule « exo » de l'Atelier)
   ---------------------------------------------------------------------
   Modèle « Capytale » des carnets de π Pi, porté vers Sigma, avec Python (Pyodide du site, /assets/pyodide/).
   Un carnet = consignes + outil + réponses + rendu (téléchargement, envoi au professeur facultatif), moteur de
   l'Atelier (assets/js/atelier.js : sauvegarde sur l'appareil, fichier de travail, envoi « atelier-rendre »).
   Données : _data/carnets.yml (clé = chapitre, ex. seconde-ch1), page /carnet/<clé>/ (_includes/carnet-guide.html).

   Échelle d'aide, à chaque échec (ou sur « Je bloque ») :
     1 erreur expliquée en français clair (erreur Python traduite ; cas qui échoue : « pour x = 2 tu renvoies 5,5,
       on attendait 0,1667 » ; piège reconnu : parenthèses oubliées…) ;
     2 indice ciblé ; 3 méthode en mots (algorithme en français) ; 4 programme / feuille / calcul à trous ;
     5 solution commentée ligne par ligne, avec exécution pas à pas (tableau des variables, calculé par Python) ;
     6 exercice jumeau à refaire seul.
   Outils : python (mode « fonction » : appels comparés à la solution ; mode « sortie » : affichage comparé à celui
   de la solution), tableur (tableur Sigma, porté de π Pi : colonnes vérifiées), calculatrice (calculatrice Sigma,
   portée de π Pi : réponse et historique ; touches sin, cos, tan et réciproques, en degrés, si « trigo: true » ;
   touches ln et eˣ si « analyse: true », avec un commutateur DEG/RAD, DEG au départ, si « trigo: true » aussi), nombre (réponse seule).
   Le nombre d'essais, le niveau d'aide atteint et le jumeau sont enregistrés dans le travail rendu.
   API : window.SigmaEchelle = { monterCarnet(), evaluerX(expr, x) }.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.SigmaAtelier;
  if (!A || !A.types || window.SigmaEchelle) return;
  var O = A.outils, el = O.el, attr = O.attr, btn = O.btn, esc = O.esc, Py = O.Py, hex = O.hex, NB = ' ';
  var doc = document;
  var RUNGS = ['Erreur expliquée', 'Indice', 'Méthode', 'À trous', 'Solution commentée', 'Exercice jumeau'];

  /* ── Nombres ───────────────────────────────────────────────────── */
  function frn(v) {
    if (typeof v !== 'number' || !isFinite(v)) return String(v);
    if (Math.abs(v - Math.round(v)) < 1e-12) return String(Math.round(v)).replace('-', '−');
    var s = (Math.round(v * 10000) / 10000).toString();
    return (s.replace('.', ',') + (Math.abs(v * 10000 - Math.round(v * 10000)) > 1e-6 ? ' (environ)' : '')).replace('-', '−');
  }
  function lireNombre(s) {
    s = String(s == null ? '' : s).replace(/[\s  ]/g, '').replace(/[−–]/g, '-').replace(',', '.');
    if (!s) return null;
    var m = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(s);
    if (m) { var d = parseFloat(m[2]); return d === 0 ? null : parseFloat(m[1]) / d; }
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : null;
  }
  /* expression en x (nombres, x, + − * / ^, parenthèses) → nombre (NaN ou ±Infinity si impossible) */
  function evaluerX(expr, x) {
    var t = String(expr).replace(/\s+/g, '').replace(/[−–]/g, '-'), p = 0;
    function voir() { return t[p]; }
    function add() { var a = mul(); while (voir() === '+' || voir() === '-') { var o = t[p++], b = mul(); a = o === '+' ? a + b : a - b; } return a; }
    function mul() { var a = un(); while (voir() === '*' || voir() === '/') { var o = t[p++], b = un(); a = o === '*' ? a * b : (b === 0 ? NaN : a / b); } return a; }
    function un() { if (voir() === '-') { p++; return -un(); } if (voir() === '+') { p++; return un(); } return pw(); }
    function pw() { var a = prim(); if (voir() === '^') { p++; return Math.pow(a, un()); } return a; }
    function prim() {
      var c = voir();
      if (c === '(') { p++; var v = add(); p++; return v; }
      if (c === 'x') { p++; return x; }
      var m = /^\d+(\.\d+)?/.exec(t.slice(p)); if (m) { p += m[0].length; return parseFloat(m[0]); }
      throw new Error('expression');
    }
    return add();
  }

  /* ── Erreurs Python traduites en français clair ────────────────── */
  function traduire(msg, code) {
    var m = /^(?:Ligne (\d+) : )?(\w+) : ([\s\S]*)$/.exec(String(msg).trim());
    if (!m) return esc(msg);
    var L = m[1] ? 'Ligne ' + m[1] + NB + ': ' : '', t = m[2], d = m[3].trim(), r;
    if (t === 'NameError') { var n = (/name '([^']+)'/.exec(d) || [])[1] || '?'; r = 'Python ne connaît pas «' + NB + esc(n) + NB + '». Vérifie l\'orthographe (majuscules comprises), ou définis «' + NB + esc(n) + NB + '» avant de l\'utiliser.'; }
    else if (t === 'IndentationError') r = /unexpected indent/.test(d) ? 'cette ligne est décalée alors qu\'elle ne devrait pas l\'être.' : 'la ligne doit être décalée de 4 espaces sous la ligne qui finit par «' + NB + ':' + NB + '» (def, for, if, else).';
    else if (t === 'SyntaxError') {
      if (/invalid decimal literal/.test(d)) r = 'un nombre est collé à une lettre (par exemple 2x). En Python, la multiplication s\'écrit avec *' + NB + ': 2*x.';
      else if (/expected ':'/.test(d)) r = 'il manque les deux-points «' + NB + ':' + NB + '» à la fin de la ligne (après def, for, if, else).';
      else if (/was never closed/.test(d)) r = 'une parenthèse ouverte n\'est jamais fermée.';
      else if (/unmatched '\)'/.test(d)) r = 'il y a une parenthèse fermante en trop.';
      else if (/forgot a comma/.test(d)) r = 'il manque un opérateur ou une virgule entre deux éléments (par exemple 2(x+1) s\'écrit 2*(x+1)).';
      else if (/cannot assign|Maybe you meant '=='/.test(d)) r = 'pour comparer deux valeurs, Python utilise ==' + NB + '; un seul = sert à donner une valeur à une variable.';
      else r = 'Python ne comprend pas cette ligne. Vérifie les parenthèses, les deux-points «' + NB + ':' + NB + '» et les opérateurs (* pour multiplier, ** pour la puissance).';
    }
    else if (t === 'ZeroDivisionError') r = 'division par zéro' + NB + ': pour la valeur testée, le dénominateur vaut 0.';
    else if (t === 'TypeError') {
      if (/NoneType/.test(d)) r = 'un calcul utilise une valeur vide (None). Une fonction ne renvoie rien' + NB + '? Il manque peut-être return.';
      else if (/object is not callable/.test(d)) r = 'un nombre est écrit juste devant une parenthèse, par exemple 2(x+1)' + NB + ': écris 2*(x+1).';
      else if (/missing \d+ required positional argument/.test(d)) r = 'la fonction attend une valeur entre ses parenthèses.';
      else if (/takes \d+ positional argument/.test(d)) r = 'la fonction reçoit trop de valeurs entre ses parenthèses.';
      else if (/can only concatenate str|unsupported operand type\(s\) for [+-]: '(int|float)' and 'str'|'str' and '(int|float)'/.test(d)) r = 'tu essaies de calculer avec un texte (entre guillemets) et un nombre.';
      else if (/\^/.test(d)) r = 'en Python, la puissance s\'écrit **' + NB + ': x**2.';
      else r = 'une opération porte sur des valeurs qui ne vont pas ensemble (' + esc(d) + ').';
    }
    else if (t === 'RuntimeError' && /input\(\)/.test(d)) r = esc(d);
    else r = esc(t + ' : ' + d);
    var plus = '';
    if (code && /\^/.test(code) && t !== 'TypeError') plus = ' Attention' + NB + ': en Python, la puissance s\'écrit ** (x**2), pas ^.';
    return '<b>' + esc(L) + '</b>' + r + plus;
  }

  /* ── Harnais Python (exécuté après le programme de l'élève, dans son espace de noms) ── */
  var HARNAIS = [
    'import json as _sgj, io as _sgio, contextlib as _sgcl, sys as _sgsys',
    'def _sg_val(v):',
    '    if isinstance(v, bool): return {"t": "b", "r": repr(v)}',
    '    if isinstance(v, (int, float)): return {"t": "n", "v": (v if v == v and abs(v) != float("inf") else None), "r": repr(v)}',
    '    return {"t": "a", "r": repr(v)[:80]}',
    'def _sg_appels(ns, appels):',
    '    out = []',
    '    for a in appels:',
    '        buf = _sgio.StringIO()',
    '        try:',
    '            with _sgcl.redirect_stdout(buf):',
    '                v = eval(a, ns)',
    '            out.append({"ok": 1, "v": _sg_val(v), "p": buf.getvalue()[:300]})',
    '        except BaseException as e:',
    '            out.append({"ok": 0, "e": type(e).__name__, "m": str(e)[:200], "p": buf.getvalue()[:300]})',
    '    return out',
    'def _sg_ref(src, appels):',
    '    ns = {"__name__": "__main__"}',
    '    buf = _sgio.StringIO()',
    '    try:',
    '        with _sgcl.redirect_stdout(buf):',
    '            exec(compile(src, "<ref>", "exec"), ns)',
    '    except BaseException as e:',
    '        return {"err": type(e).__name__ + ": " + str(e), "sortie": buf.getvalue()[:4000]}',
    '    return {"cas": (_sg_appels(ns, appels) if appels else []), "sortie": buf.getvalue()[:4000]}',
    'def _sg_test(cfg):',
    '    ap = cfg.get("appels") or []',
    '    res = {"eleve": _sg_appels(globals(), ap), "ref": _sg_ref(cfg["solution"], ap), "pieges": [_sg_ref(p, ap) for p in (cfg.get("pieges") or [])]}',
    '    print("\\u00a7CAS\\u00a7" + _sgj.dumps(res))',
    'class _SgStop(Exception): pass',
    'def _sg_trace(src, appel, maxpas):',
    '    pas = []',
    '    def tr(f, ev, arg):',
    '        if f.f_code.co_filename != "<solution>": return tr',
    '        if ev in ("line", "return"):',
    '            d = {}',
    '            for k, v in list(f.f_locals.items()):',
    '                if k.startswith("_") or callable(v) or type(v).__name__ == "module": continue',
    '                d[k] = repr(v)[:40]',
    '            pas.append({"l": f.f_lineno, "ev": ev, "v": d, "f": f.f_code.co_name, "r": (repr(arg)[:40] if ev == "return" else None)})',
    '            if len(pas) >= maxpas: raise _SgStop()',
    '        return tr',
    '    ns = {"__name__": "__main__"}',
    '    buf = _sgio.StringIO()',
    '    fin = 0',
    '    _sgsys.settrace(tr)',
    '    try:',
    '        with _sgcl.redirect_stdout(buf):',
    '            exec(compile(src, "<solution>", "exec"), ns)',
    '            if appel: ns["_sg_r"] = eval(compile(appel, "<appel>", "eval"), ns)',
    '        fin = 1',
    '    except _SgStop: pass',
    '    finally: _sgsys.settrace(None)',
    '    print("\\u00a7TRACE\\u00a7" + _sgj.dumps({"pas": pas, "sortie": buf.getvalue()[:2000], "fin": fin, "r": (repr(ns.get("_sg_r")) if appel else None)}))'
  ].join('\n') + '\n';
  function pyExec(src) { return 'exec(bytes.fromhex("' + hex(src) + '").decode("utf-8"))'; }
  function pyJSON(o) { return '_sgj.loads(bytes.fromhex("' + hex(JSON.stringify(o)) + '").decode("utf-8"))'; }
  /* exécute : programme de l'élève puis appels ; rappel(sortie, erreur, marqueurs) */
  function lancerPy(code, suite, rappel, surSortie) {
    var sortie = '', erreur = '', mq = {}, fini = false;
    var msgs = [{ type: 'run', code: code || 'pass' }, { type: 'eval', code: pyExec(HARNAIS) }].concat(suite || []);
    var garde = setTimeout(function () { if (!fini) Py.arreter(); }, 12000);
    Py.lancer({
      messages: msgs,
      sortie: function (type, t) {
        if (type === 'out') t.split('\n').forEach(function (l, i, a) {
          var m = /^§(CAS|TRACE)§(.*)$/.exec(l);
          if (m) { try { mq[m[1]] = JSON.parse(m[2]); } catch (x) {} return; }
          if (i === a.length - 1 && l === '') return;
          sortie += l + '\n'; if (surSortie) surSortie(l + '\n', false);
        });
        else { erreur += t; if (surSortie) surSortie(t, true); }
      },
      fin: function (arrete) { fini = true; clearTimeout(garde); rappel(sortie, arrete ? 'Arret : Programme arrêté (trop long ? une boucle sans fin ?)' : erreur, mq, !!arrete); }
    });
  }

  /* ── Comparaisons ──────────────────────────────────────────────── */
  function memeValeur(a, b) {
    if (!a || !b) return false;
    if (a.t === 'n' && b.t === 'n') return a.v != null && b.v != null && Math.abs(a.v - b.v) <= 1e-9 * Math.max(1, Math.abs(b.v));
    return a.r === b.r;
  }
  function memeCas(x, y) { return x.ok === y.ok && (x.ok ? memeValeur(x.v, y.v) : x.e === y.e); }
  function aff(v) { return v.t === 'n' && v.v != null ? frn(v.v) : v.r; }
  function lignesNorm(s) { return String(s || '').replace(/\r/g, '').split('\n').map(function (l) { return l.trim().replace(/\s+/g, ' '); }).filter(function (l) { return l !== ''; }); }
  function memeLigne(a, b) {
    if (a === b) return true;
    var A1 = a.split(' '), B1 = b.split(' ');
    if (A1.length !== B1.length) return false;
    return A1.every(function (x, i) { var p = parseFloat(x), q = parseFloat(B1[i]); return x === B1[i] || (!isNaN(p) && !isNaN(q) && /^[-\d.e+]+$/.test(x) && /^[-\d.e+]+$/.test(B1[i]) && Math.abs(p - q) <= 1e-9 * Math.max(1, Math.abs(q))); });
  }

  /* « À consolider » : réussi avec aide, tant que l'exercice jumeau n'a pas été réussi seul (du premier coup). */
  function aConsolider(d, e) { return !!(d.jumeau && e.ok && e.statut === 'aide' && !(e.jum && e.jum.ok && !(+e.jum.essais))); }

  /* ═══ Cellule « exo » ═══════════════════════════════════════════ */
  function CExo(at, def, n) { A.Cellule.call(this, at, def, n); }
  CExo.prototype = Object.create(A.Cellule.prototype);
  CExo.prototype.total = function () { return 1; };
  CExo.prototype.reussies = function () { return this.etat().ok ? 1 : 0; };
  CExo.prototype.monter = function (sec) {
    var self = this, d = this.def, e = this.etat(), at = this.at, ou = d.outil || { type: 'nombre' };
    this.sec = sec; this.type = ou.type;
    if (at.lecture) {
      sec.classList.add('atl-exo', 'ech-cell');
      this.entete(sec, 'Exercice', '?');
      sec.appendChild(el('div', 'ech ech--lu', CExo.doc(d, e, esc)));
      if (this.chip) { this.chip.hidden = false; this.chip.textContent = e.ok ? (aConsolider(d, e) ? 'avec aide · à consolider' : e.statut === 'seul' ? '✓ sans aide' : '✓ avec aide') : 'non réussi'; }
      return;
    }
    sec.classList.add('atl-exo', 'ech-cell');
    sec.insertBefore(O.pastille(d.puce || String(this.n), 'atl-disc--exo'), sec.firstChild);
    this.entete(sec, 'Exercice', { python: '&gt;_', tableur: '▦', calculatrice: '▤', nombre: '?' }[ou.type] || '?');
    var box = el('div', 'ech'); sec.appendChild(box);
    if (d.ligne) box.appendChild(el('p', 'ech-ligne', '<span class="ech-ligne-ic" aria-hidden="true">' + (d.ligne_ico || '▶') + '</span><span>' + d.ligne + '</span>'));
    if (d.consigne) box.appendChild(el('div', 'ech-consigne', d.consigne));
    this.zoneOutil = el('div', 'ech-outil'); box.appendChild(this.zoneOutil);
    this.monterOutil(this.zoneOutil, e, false);
    var bar = el('div', 'ech-btns');
    this.bV = btn(ou.type === 'python' ? '<span aria-hidden="true">▶</span> Exécuter et vérifier' : '<span aria-hidden="true">✓</span> Vérifier', 'btn--gold');
    this.bV.addEventListener('click', function () { self.verifier(false); });
    bar.appendChild(this.bV);
    if (ou.type === 'python') { var bS = btn('<span aria-hidden="true">■</span> Arrêter'); bS.addEventListener('click', function () { Py.arreter(); }); bar.appendChild(bS); }
    this.bB = btn('<span aria-hidden="true">✋</span> Je bloque', 'btn--ghost ech-bloque'); this.bB.addEventListener('click', function () { self.bloquer(); });
    bar.appendChild(this.bB);
    box.appendChild(bar);
    this.retour = el('div', 'atl-retour'); attr(this.retour, { 'aria-live': 'polite' }); box.appendChild(this.retour);
    this.ech = el('ol', 'ech-echelle'); attr(this.ech, { 'aria-label': 'Échelle d\'aide' }); box.appendChild(this.ech);
    RUNGS.forEach(function (r, i) { var li = el('li', null, '<span aria-hidden="true">' + (i + 1) + '</span> ' + r); self.ech.appendChild(li); });
    this.aides = el('div', 'ech-aides'); box.appendChild(this.aides);
    this.zoneJ = el('div', 'ech-jumeau-zone'); box.appendChild(this.zoneJ);
    this.bilanP = el('p', 'ech-bilan'); attr(this.bilanP, { 'aria-live': 'off' }); box.appendChild(this.bilanP);
    this.peindre(false);
  };

  /* ── Outils ── */
  CExo.prototype.monterOutil = function (z, e, jumeau) {
    var self = this, d = this.def, ou = d.outil || { type: 'nombre' }, at = this.at, pre = at.pre + this.id + (jumeau ? '-j' : '');
    var J = jumeau ? (d.jumeau || {}) : null, st = jumeau ? (e.jum || (e.jum = {})) : e;
    var o = { };
    if (ou.type === 'python') {
      var dep = jumeau ? (J.code != null ? J.code : ou.code || '') : (ou.code || '');
      o.ed = new O.Editeur({ lang: 'python', valeur: st.code != null ? st.code : dep, etiquette: 'Programme Python' + (jumeau ? ' de l\'exercice jumeau' : ''), lignes: ou.lignes || 8,
        surChangement: function (v) { st.code = v; at.sauverPlusTard(); }, surExecuter: function () { if (jumeau) self.verifierJ(); else self.verifier(false); } });
      o.dep = dep;
      z.appendChild(el('p', 'atl-lbl', 'Programme <small>(Ctrl + Entrée : exécuter)</small>'));
      z.appendChild(o.ed.racine);
      o.etat = el('p', 'ech-etat'); attr(o.etat, { role: 'status' }); z.appendChild(o.etat);
      o.etat.textContent = Py.pret ? 'Python est lancé.' : 'Python démarre sur ton appareil (la première fois, quelques secondes)…';
      Py.abonnes.push(function (t) { o.etat.textContent = t; });
      z.appendChild(el('p', 'atl-lbl', 'Console'));
      o.out = el('pre', 'ech-console'); attr(o.out, { tabindex: '0', 'aria-label': 'Console : affichages du programme' });
      if (st.sortie) o.out.textContent = st.sortie;
      z.appendChild(o.out);
    } else if (ou.type === 'tableur' && !jumeau) {
      z.appendChild(htmlTableur(pre, ou));
      var sT = z.querySelector('[data-tableur]'), ta = sT.querySelector('[data-tb-code]');
      if (st.feuille) ta.value = st.feuille;
      o.tb = window.SigmaTableur ? window.SigmaTableur.monter(sT) : null;
      ta.addEventListener('input', function () { st.feuille = ta.value; at.sauverPlusTard(); });
      this.tbTa = ta;
    } else if (ou.type === 'calculatrice' && !jumeau) {
      z.appendChild(htmlCalc(pre, ou));
      var sC = z.querySelector('[data-calc]'), tc = sC.querySelector('[data-calc-code]');
      if (st.calc) tc.value = st.calc;
      o.calc = window.SigmaCalculatrice ? window.SigmaCalculatrice.monter(sC) : null;
      tc.addEventListener('input', function () { st.calc = tc.value; at.sauverPlusTard(); });
      this.calcTa = tc;
    }
    var rep = jumeau ? J.reponse : d.reponse;
    if (rep) {
      var w = el('div', 'ech-champ'), id = pre + '-rep';
      w.innerHTML = '<label for="' + id + '">' + (rep.libelle || 'Ta réponse') + '</label>';
      o.inp = el('input'); attr(o.inp, { id: id, type: 'text', inputmode: 'text', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done' });
      o.inp.value = st.reponse || '';
      o.inp.addEventListener('input', function () { st.reponse = o.inp.value; o.inp.classList.remove('is-ko'); at.sauverPlusTard(); });
      o.inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); if (jumeau) self.verifierJ(); else self.verifier(false); } });
      w.appendChild(o.inp);
      if (rep.apres) w.appendChild(el('span', null, rep.apres));
      z.appendChild(w);
    }
    if (jumeau) this.oj = o; else this.o = o;
  };
  function htmlTableur(id, b) {
    var s = el('section', 'sg-tab');
    attr(s, { 'data-tableur': '', 'aria-label': b.titre || 'Tableur' });
    s.innerHTML = (b.aide ? '<div class="ael-aide">' + b.aide + '</div>' : '') +
      '<div class="tb-barre"><span class="tb-ref" data-tb-ref aria-hidden="true">A1</span><span class="tb-fx" aria-hidden="true">fx</span>' +
      '<input class="tb-saisie" id="' + id + '-s" data-tb-saisie type="text" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" enterkeyhint="done" aria-label="Contenu de la cellule choisie : nombre, texte ou formule commençant par =">' +
      '<button class="tb-ok" type="button" data-tb-act="valider" aria-label="Valider le contenu de la cellule">✓</button></div>' +
      '<div class="tb-zone"><table class="tb-grille" data-tb-grille aria-label="Feuille de calcul"></table></div>' +
      '<div class="tb-recopie"><button class="btn btn--ghost btn--sm" type="button" data-tb-act="recopier">↓ Recopier vers le bas</button>' +
      '<label>jusqu\'à la ligne <input type="text" data-tb-jusque inputmode="numeric" aria-label="Dernière ligne de la recopie"></label>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-tb-act="formules" aria-pressed="false">Afficher les formules</button>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-tb-act="effacer">Effacer la cellule</button>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-tb-act="reset"><span aria-hidden="true">↺</span> Feuille de départ</button></div>' +
      '<p class="tb-etat" data-tb-etat role="status" aria-live="polite"></p>' +
      '<script type="application/json"></script><textarea data-tb-code hidden aria-hidden="true" tabindex="-1"></textarea>';
    s.querySelector('script').textContent = JSON.stringify({ colonnes: b.colonnes || 6, lignes: b.lignes || 24 });
    var ta = s.querySelector('textarea'), c0 = JSON.stringify(b.cellules || {});
    ta.defaultValue = c0; ta.value = c0;
    return s;
  }
  function htmlCalc(id, b) {
    var s = el('section', 'sg-calc'); attr(s, { 'data-calc': '', 'aria-label': b.titre || 'Calculatrice' });
    function k(t, v, cls, lab) { return '<button type="button" class="calc-k' + (cls ? ' ' + cls : '') + '" data-calc-k="' + v + '"' + (lab ? ' aria-label="' + lab + '"' : '') + '>' + t + '</button>'; }
    s.innerHTML = (b.aide ? '<div class="ael-aide">' + b.aide + '</div>' : '') + '<div class="calc-corps"><div class="calc-ecran">' +
      '<ol class="calc-hist" data-calc-hist aria-label="Historique des calculs"></ol>' +
      '<label class="sr-only" for="' + id + '-calc">Calcul à effectuer</label>' +
      '<input class="calc-saisie" id="' + id + '-calc" data-calc-saisie type="text" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" enterkeyhint="done" placeholder="Écris ou tape ton calcul">' +
      '<p class="calc-res" data-calc-res role="status" aria-live="polite"></p></div>' +
      /* touches de trigonométrie (en degrés), seulement si le carnet le demande : outil { type: calculatrice, trigo: true } ;
         avec « analyse: true » : touches ln et eˣ, et commutateur DEG/RAD si « trigo: true » (unité lue par sigma-calculatrice.js) */
      (b.trigo && !b.analyse ? '<div class="calc-claviers"><div class="calc-clavier calc-clavier--trigo" role="group" aria-label="Touches de trigonométrie, en degrés" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:6px">' +
        k('sin', 'sin(', 'calc-k--f', 'sinus, angle en degrés') + k('cos', 'cos(', 'calc-k--f', 'cosinus, angle en degrés') + k('tan', 'tan(', 'calc-k--f', 'tangente, angle en degrés') +
        k('sin⁻¹', 'sin⁻¹(', 'calc-k--f', 'sinus inverse, résultat en degrés') + k('cos⁻¹', 'cos⁻¹(', 'calc-k--f', 'cosinus inverse, résultat en degrés') + k('tan⁻¹', 'tan⁻¹(', 'calc-k--f', 'tangente inverse, résultat en degrés') +
        '</div>' : '') +
      (b.analyse ? '<div class="calc-claviers"><div class="calc-clavier calc-clavier--analyse" role="group" aria-label="Touches de fonctions' + (b.trigo ? ' (angles selon le mode DEG ou RAD)' : '') + '" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:6px">' +
        (b.trigo ? '<button type="button" class="calc-k calc-k--f" data-calc-angle aria-pressed="false" aria-label="Unité d\'angle : degrés. Touche pour passer en radians.">DEG</button>' : '') +
        k('ln', 'ln(', 'calc-k--f', 'logarithme népérien') + k('eˣ', 'exp(', 'calc-k--f', 'exponentielle') +
        (b.trigo ? k('sin', 'sin(', 'calc-k--f', 'sinus') + k('cos', 'cos(', 'calc-k--f', 'cosinus') + k('tan', 'tan(', 'calc-k--f', 'tangente') +
          k('sin⁻¹', 'sin⁻¹(', 'calc-k--f', 'sinus inverse') + k('cos⁻¹', 'cos⁻¹(', 'calc-k--f', 'cosinus inverse') + k('tan⁻¹', 'tan⁻¹(', 'calc-k--f', 'tangente inverse') : '') +
        '</div>' : '') +
      '<div class="calc-clavier" role="group" aria-label="Clavier de la calculatrice">' +
      k('√', '√(', 'calc-k--f', 'racine carrée') + k('x²', '²', 'calc-k--f', 'au carré') + k('xⁿ', '^', 'calc-k--f', 'puissance') + k('π', 'π', 'calc-k--f') + k('rép', 'rép', 'calc-k--f', 'résultat précédent') +
      k('7', '7') + k('8', '8') + k('9', '9') + k('(', '(', 'calc-k--f') + k(')', ')', 'calc-k--f') +
      k('4', '4') + k('5', '5') + k('6', '6') + k('×', '×', 'calc-k--op', 'multiplié par') + k('÷', '÷', 'calc-k--op', 'divisé par') +
      k('1', '1') + k('2', '2') + k('3', '3') + k('+', '+', 'calc-k--op', 'plus') + k('−', '−', 'calc-k--op', 'moins') +
      k('0', '0') + k(',', ',', '', 'virgule') + k('⌫', 'DEL', 'calc-k--del', 'Effacer le dernier caractère') + k('AC', 'AC', 'calc-k--del', 'Tout effacer') + k('=', 'EXE', 'calc-k--exe', 'Calculer') +
      '</div>' + (b.trigo || b.analyse ? '</div>' : '') + '</div><div class="ech-btns"><button class="btn btn--ghost btn--sm" type="button" data-calc-vider>Effacer l\'historique</button></div>' +
      '<textarea data-calc-code hidden aria-hidden="true" tabindex="-1"></textarea>';
    return s;
  }

  /* ── Vérifications : résultat { ok, diag (HTML, palier 1), cas } ── */
  CExo.prototype.verifier = function (silencieux) {
    var self = this;
    this.controler(this.def, this.o, false, function (r) { self.conclure(r); });
  };
  CExo.prototype.controler = function (D, o, jumeau, fin) {
    var self = this, ou = this.def.outil || { type: 'nombre' }, V = D.verif || {}, st = jumeau ? this.etat().jum : this.etat();
    if (ou.type === 'python') {
      var code = o.ed.valeur(); st.code = code;
      if (!code.trim()) return fin({ ok: false, diag: 'Ton programme est vide' + NB + ': écris-le dans l\'éditeur, puis touche «' + NB + 'Exécuter et vérifier' + NB + '».' });
      o.out.textContent = ''; var s0 = el('span', 'info'); s0.textContent = '>>> exécution du programme\n'; o.out.appendChild(s0);
      this.bV.disabled = true; if (this.bVJ) this.bVJ.disabled = true;
      var cfg = { solution: V.solution || '', appels: V.mode === 'sortie' ? [] : (V.appels || []), pieges: (D.pieges || []).map(function (p) { return p.code || 'pass'; }) };
      lancerPy(code, [{ type: 'eval', code: '_sg_test(' + pyJSON(cfg) + ')' }], function (sortie, erreur, mq, arrete) {
        self.bV.disabled = false; if (self.bVJ) self.bVJ.disabled = false;
        st.sortie = (sortie + (erreur ? erreur : '')).slice(0, 6000);
        if (!sortie && !erreur && V.mode !== 'sortie' && (V.appels || []).length) {
          var si = el('span', 'info'); si.textContent = '(rien à afficher : ta fonction a été appelée pour ' + (V.param || 'x') + ' = ' + V.appels.map(function (a) { return a.replace(/^[^(]*\(/, '').replace(/\)\s*$/, ''); }).join(' ; ') + ')\n'; o.out.appendChild(si);
        }
        self.at.sauverPlusTard(true);
        fin(self.analyserPy(D, V, code, sortie, erreur, mq.CAS, arrete));
      }, function (t, err) { var sp = el('span', err ? 'err' : null); sp.textContent = t; o.out.appendChild(sp); o.out.scrollTop = o.out.scrollHeight; });
      return;
    }
    if (ou.type === 'tableur' && (V.suites || V.fonctions)) return fin(this.analyserTableur(D, V));
    /* calculatrice, nombre : réponse */
    var rep = D.reponse || {}, v = lireNombre(o.inp ? o.inp.value : '');
    if (o.inp && !o.inp.value.trim()) return fin({ ok: false, vide: true, diag: 'Écris ta réponse dans la case' + NB + ', puis touche «' + NB + 'Vérifier' + NB + '».' });
    if (v === null) return fin({ ok: false, diag: 'Écris un nombre' + NB + ': par exemple −4, 0,25 ou 7/3.' });
    var tol = rep.tolerance || 1e-9;
    if (Math.abs(v - rep.valeur) <= tol) return fin({ ok: true });
    var hist = []; try { hist = (JSON.parse((this.calcTa && this.calcTa.value) || '{}').h || []); } catch (x) {}
    /* d'abord le piège qui correspond à la valeur saisie, ensuite seulement le dernier calcul de la calculatrice */
    var PG = (D.pieges || []).filter(function (p) { return p.valeur != null; });
    var pg = PG.filter(function (p) { return Math.abs(v - p.valeur) <= (p.tolerance || tol); })[0];
    if (!pg && ou.type === 'calculatrice' && !jumeau && hist.length) {
      var dernier = lireNombre(String(hist[hist.length - 1][1]).replace(/ /g, '').replace('−', '-'));
      if (dernier != null) pg = PG.filter(function (p) { return Math.abs(dernier - p.valeur) <= (p.tolerance || tol); })[0];
    }
    if (pg) return fin({ ok: false, diag: pg.msg });
    return fin({ ok: false, diag: (D.erreur || 'Ce n\'est pas le bon résultat.') + (rep.arrondi ? ' Pense à arrondir ' + rep.arrondi + '.' : '') });
  };
  CExo.prototype.analyserPy = function (D, V, code, sortie, erreur, C, arrete) {
    var nomF = V.nom || 'la fonction', param = V.param || 'x';
    if (arrete) return { ok: false, diag: '<b>Programme arrêté.</b> Il tournait encore après plusieurs secondes' + NB + ': une boucle ne s\'arrête peut-être jamais.' };
    if (erreur && !(V.mode === 'sortie' && C && !erreur.trim())) {
      var prem = erreur.trim().split('\n')[0];
      if (V.mode !== 'sortie' || !/ZeroDivisionError/.test(prem)) return { ok: false, diag: traduire(prem, code) };
    }
    var motif = (D.pieges || []).filter(function (p) { try { return p.motif && new RegExp(p.motif).test(code); } catch (x) { return false; } })[0];
    if (motif) return { ok: false, diag: motif.msg };
    if (!C || !C.ref) return { ok: false, diag: 'La vérification n\'a pas pu se faire. Touche à nouveau «' + NB + 'Exécuter et vérifier' + NB + '».' };
    var pieges = D.pieges || [];
    if (V.mode === 'sortie') {
      var att = lignesNorm(C.ref.sortie), moi = lignesNorm(sortie);
      for (var k = 0; k < pieges.length; k++) { var pr = C.pieges[k]; if (pieges[k].code && pr && (!pr.err || erreur) && lignesNorm(pr.sortie).join('\n') === moi.join('\n') && moi.length) return { ok: false, diag: pieges[k].msg }; }
      if (erreur && /ZeroDivisionError/.test(erreur)) return { ok: false, diag: traduire(erreur.trim().split('\n')[0], code) + (moi.length < att.length ? ' Ton programme s\'arrête après «' + NB + esc(moi[moi.length - 1] || '') + NB + '»' + NB + '; la ligne suivante attendue est «' + NB + esc(att[moi.length]) + NB + '».' : '') + (V.zero ? ' ' + V.zero : '') };
      for (var i = 0; i < Math.max(att.length, moi.length); i++) {
        if (i >= moi.length) return { ok: false, diag: 'Ton programme affiche ' + moi.length + ' ligne' + (moi.length > 1 ? 's' : '') + ', on en attendait ' + att.length + '. La ligne suivante attendue est «' + NB + esc(att[i]) + NB + '».' + (V.fin ? ' ' + V.fin : '') };
        if (i >= att.length) return { ok: false, diag: 'Ton programme affiche des lignes en trop' + NB + ': à partir de «' + NB + esc(moi[i]) + NB + '».' };
        if (!memeLigne(moi[i], att[i])) return { ok: false, diag: 'Ligne ' + (i + 1) + ' de l\'affichage' + NB + ': tu affiches «' + NB + esc(moi[i]) + NB + '», on attendait «' + NB + esc(att[i]) + NB + '».' };
      }
      return { ok: true };
    }
    var E1 = C.eleve || [], R1 = (C.ref.cas || []), ap = V.appels || [];
    for (var p = 0; p < pieges.length; p++) {
      var P = C.pieges[p];
      if (pieges[p].code && P && P.cas && P.cas.length && E1.length && E1.every(function (x, j) { return memeCas(x, P.cas[j]); }) && !E1.every(function (x, j) { return memeCas(x, R1[j]); })) return { ok: false, diag: pieges[p].msg };
    }
    for (var j = 0; j < ap.length; j++) {
      var x = E1[j], r = R1[j], val = ap[j].replace(/^[^(]*\(/, '').replace(/\)\s*$/, '');
      if (!x || !r) continue;
      var pour = 'Pour ' + param + ' = ' + esc(val.replace('-', '−'));
      if (!x.ok) {
        if (x.e === 'NameError') {
          var inconnu = (/name '([^']+)'/.exec(x.m || '') || [])[1] || '';
          if (!inconnu || inconnu === nomF) return { ok: false, diag: 'Python ne trouve pas ' + esc(nomF) + '. Vérifie son nom (majuscules comprises) dans la ligne «' + NB + 'def ' + esc(nomF) + '(' + esc(param) + '):' + NB + '».' };
          var nl = 0, re = new RegExp('(^|[^\\w])' + inconnu.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^\\w]|$)');
          code.split('\n').some(function (l, k) { if (re.test(l)) { nl = k + 1; return true; } return false; });
          return { ok: false, diag: 'Python ne connaît pas «' + NB + esc(inconnu) + NB + '»' + (nl ? ' (ligne ' + nl + ')' : '') + NB + ': vérifie l\'orthographe et les majuscules.' };
        }
        return { ok: false, diag: pour + ', ta fonction s\'arrête sur une erreur' + NB + ': ' + traduire(x.e + ' : ' + x.m, code) };
      }
      if (!r.ok) continue;
      if (x.v.t === 'a' && x.v.r === 'None') return { ok: false, diag: pour + ', ta fonction ne renvoie rien (None)' + (x.p ? ' mais elle affiche «' + NB + esc(x.p.trim()) + NB + '»' : '') + '. Il faut renvoyer le résultat avec return, pas l\'afficher avec print.' };
      if (!memeValeur(x.v, r.v)) return { ok: false, diag: pour + ', ta fonction renvoie ' + esc(aff(x.v)) + NB + '; on attendait ' + esc(aff(r.v)) + '.', cas: ap[j] };
    }
    return { ok: true };
  };
  CExo.prototype.analyserTableur = function (D, V) {
    var tb = this.o.tb; if (!tb) return { ok: false, diag: 'Le tableur n\'a pas pu démarrer.' };
    tb.peindre(); var F = tb.valeurs, Err = window.SigmaTableur.Erreur, cells = tb.cells;
    function brut(r) { var b = cells[r]; return b == null ? '' : String(b); }
    var suites = V.suites || [], fns = V.fonctions || [];
    for (var s = 0; s < suites.length; s++) {
      var S = suites[s];
      for (var l = S.de; l <= S.a; l++) {
        var r = S.col + l, v = F.val(r), att = S.debut + (l - S.de) * S.pas;
        if (v == null || v === '') return { ok: false, diag: 'La cellule ' + r + ' est vide' + NB + ': la colonne ' + S.col + ' doit aller de ' + frn(S.debut) + ' à ' + frn(S.debut + (S.a - S.de) * S.pas) + ' (lignes ' + S.de + ' à ' + S.a + ').' + (l === S.de + 1 ? ' ' + (S.aide || '') : ' Recopie vers le bas jusqu\'à la ligne ' + S.a + '.') };
        if (v instanceof Err) return { ok: false, diag: r + ' affiche ' + v.code + NB + ': ' + (v.code === '#NOM?' ? 'le tableur ne comprend pas la formule. Elle commence par = et utilise une adresse de cellule (par exemple =' + S.col + (l - 1) + '+1).' : 'vérifie la formule.') };
        if (typeof v !== 'number' || Math.abs(v - att) > 1e-9) return { ok: false, diag: 'En ' + r + ', tu as ' + (typeof v === 'number' ? frn(v) : '«' + NB + esc(v) + NB + '»') + NB + '; on attendait ' + frn(att) + '.' };
      }
    }
    for (var f = 0; f < fns.length; f++) {
      var G = fns[f], pieges = (D.pieges || []).filter(function (p) { return p.col === G.col; });
      var formuleVue = false, ecart = null;
      for (var l2 = G.de; l2 <= G.a; l2++) {
        var rx = G.x + l2, ry = G.col + l2, x = F.val(rx), y = F.val(ry), b = brut(ry), att2 = evaluerX(G.expr, x), impossible = !isFinite(att2);
        if (b.charAt(0) === '=') formuleVue = true;
        if (y == null || y === '') return { ok: false, diag: 'La cellule ' + ry + ' est vide' + NB + ': ' + (l2 === G.de ? 'écris en ' + ry + ' la formule qui calcule ' + esc(G.nom || '') + ' à partir de ' + rx + ', puis recopie-la vers le bas jusqu\'à la ligne ' + G.a + '.' : 'recopie la formule de ' + G.col + G.de + ' vers le bas jusqu\'à la ligne ' + G.a + '.') };
        if (b && b.charAt(0) !== '=') return { ok: false, diag: ry + ' contient un nombre tapé à la main' + NB + ': utilise une formule (elle commence par =) qui calcule à partir de ' + rx + '.' };
        if (y instanceof Err && y.code === '#NOM?') return { ok: false, diag: ry + ' affiche #NOM?' + NB + ': le tableur ne comprend pas ta formule. Elle commence par = et utilise ' + rx + ' à la place de x (pas la lettre x).' };
        if (ecart) continue;
        if (impossible) {
          if (!(y instanceof Err)) ecart = { diag: 'Pour ' + (G.param || 'x') + ' = ' + frn(x) + ' (ligne ' + l2 + '), le dénominateur vaut 0' + NB + ': le tableur devrait afficher #DIV/0!. Or ' + ry + ' affiche ' + (typeof y === 'number' ? frn(y) : esc(String(y))) + '. Vérifie le dénominateur de ta formule.' };
          continue;
        }
        if (y instanceof Err) {
          ecart = { diag: y.code === '#DIV/0!' ? 'Pour ' + (G.param || 'x') + ' = ' + frn(x) + ', ' + ry + ' affiche #DIV/0!, mais le dénominateur ne vaut pas 0 pour cette valeur. Vérifie le dénominateur de ta formule (et ses parenthèses).' : ry + ' affiche ' + y.code + NB + ': vérifie ta formule.' };
          continue;
        }
        if (typeof y !== 'number' || Math.abs(y - att2) > 1e-9 * Math.max(1, Math.abs(att2))) ecart = { l: l2, x: x, y: y, att: att2, ry: ry };
      }
      if (ecart) {
        for (var p = 0; p < pieges.length; p++) {
          var ok2 = true;
          for (var l3 = G.de; l3 <= G.a; l3++) { var xx = F.val(G.x + l3), yy = F.val(G.col + l3), pv = evaluerX(pieges[p].expr, xx); if (!isFinite(pv) ? !(yy instanceof Err) : (typeof yy !== 'number' || Math.abs(yy - pv) > 1e-9 * Math.max(1, Math.abs(pv)))) { ok2 = false; break; } }
          if (ok2) return { ok: false, diag: pieges[p].msg };
        }
        if (ecart.diag) return { ok: false, diag: ecart.diag };
        var vals = []; for (var l4 = G.de; l4 <= G.a; l4++) vals.push(F.val(G.col + l4));
        if (vals.every(function (z) { return typeof z === 'number' && z === vals[0]; })) return { ok: false, diag: 'Toute la colonne ' + G.col + ' affiche la même valeur' + NB + ': ta formule utilise toujours la même cellule. Écris ' + G.x + G.de + ' sans $ en ' + G.col + G.de + ', puis recopie vers le bas.' };
        return { ok: false, diag: 'Pour ' + (G.param || 'x') + ' = ' + frn(ecart.x) + ' (ligne ' + ecart.l + '), ta cellule ' + ecart.ry + ' affiche ' + (typeof ecart.y === 'number' ? frn(ecart.y) : esc(String(ecart.y))) + NB + '; on attendait ' + frn(ecart.att) + '.', cas: ecart.ry };
      }
      if (!formuleVue) return { ok: false, diag: 'Utilise une formule dans la colonne ' + G.col + '.' };
    }
    return { ok: true };
  };

  /* ── Conclusion d'un essai et paliers ── */
  CExo.prototype.conclure = function (r) {
    var e = this.etat(), at = this.at;
    if (r.vide) { this.dire(r.diag, 'info'); if (this.o.inp) this.o.inp.focus(); return; }
    if (r.ok) {
      var premier = !e.ok;
      e.ok = true; if (!e.statut) e.statut = (!(e.essais > 0) && !(e.niveau > 0)) ? 'seul' : 'aide';
      e.reussiLe = new Date().toISOString();
      if (this.o.inp) { this.o.inp.classList.remove('is-ko'); this.o.inp.classList.add('is-ok'); }
      this.retour.innerHTML = '';
      this.retour.appendChild(el('p', 'ech-ok', '<span aria-hidden="true">✓</span> ' + (e.statut === 'seul' ? 'Réussi sans aide, du premier coup' + NB + '!' : 'Réussi, avec aide' + NB + '!')));
      O.encourager(this.retour, 'ok', this.chip, e.statut === 'aide' && this.def.jumeau && !(e.jum && e.jum.ok) ? 'Pour t\'assurer que c\'est acquis, refais sans aide l\'exercice jumeau ci-dessous.' : '');
      if (e.statut === 'aide' && this.def.jumeau) this.montrerJumeau();
      this.peindre(true); at.majBilan(); at.sauverPlusTard(true);
      return;
    }
    e.essais = (e.essais || 0) + 1;
    if (this.o.inp) this.o.inp.classList.add('is-ko');
    var nv = Math.min(6, Math.max(e.niveau || 0, e.essais));
    e.niveau = nv; e.diag = r.diag;
    this.montrerDiag(r.diag);
    this.peindre(true); at.majBilan(); at.sauverPlusTard(true);
  };
  CExo.prototype.bloquer = function () {
    var e = this.etat();
    if (e.ok && !(this.def.jumeau)) { this.dire('C\'est déjà réussi' + NB + '! Passe à la suite.', 'info'); return; }
    e.niveau = Math.min(6, (e.niveau || 0) + 1);
    if (e.niveau === 1 && !e.diag) e.diag = this.def.erreur_bloque || 'Pas de souci' + NB + ': voici de l\'aide, palier par palier. Lis l\'indice ci-dessous.';
    if (e.niveau === 1) e.niveau = 2;
    this.peindre(true); this.at.sauverPlusTard(true);
    var der = this.aides.lastElementChild; if (der) { der.setAttribute('tabindex', '-1'); der.focus({ preventScroll: false }); }
  };
  CExo.prototype.dire = function (h, cls) { this.retour.innerHTML = '<p class="ech-aide' + (cls === 'info' ? '' : ' ech-aide--err') + '">' + h + '</p>'; O.annoncer(h.replace(/<[^>]+>/g, '')); };
  CExo.prototype.montrerDiag = function (h) {
    this.retour.innerHTML = '';
    O.encourager(this.retour, 'ko', null, '');
    O.annoncer('Erreur expliquée : ' + String(h).replace(/<[^>]+>/g, ''));
  };
  /* Paliers affichés (de 1 au niveau atteint) ; le palier 6 (jumeau) s'ouvre après la solution. */
  CExo.prototype.peindre = function (annonce) {
    var self = this, d = this.def, e = this.etat(), nv = e.niveau || 0;
    Array.prototype.forEach.call(this.ech.children, function (li, i) { li.className = i < nv ? (i === nv - 1 ? 'is-cour' : 'is-vu') : ''; });
    this.ech.hidden = !nv;
    this.aides.innerHTML = '';
    function carte(n, titre, html, cls) {
      var c = el('div', 'ech-aide' + (cls ? ' ' + cls : ''));
      c.innerHTML = '<p class="ech-aide-t"><span class="ech-aide-n" aria-hidden="true">' + n + '</span>' + titre + '</p>' + html;
      self.aides.appendChild(c); return c;
    }
    if (nv >= 1 && e.diag) carte(1, 'Ce qui ne va pas', '<p>' + e.diag + '</p>', 'ech-aide--err');
    if (nv >= 2 && d.indice) carte(2, 'Indice', '<p>' + d.indice + '</p>');
    if (nv >= 3 && d.methode) carte(3, 'Méthode en mots', '<ol>' + d.methode.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>');
    if (nv >= 4 && d.trous) {
      var ct = carte(4, (d.outil || {}).type === 'python' ? 'Programme à trous' : (d.outil || {}).type === 'tableur' ? 'Formules à trous' : 'Calcul à trous', '');
      if ((d.outil || {}).type === 'python') {
        var pr = el('pre', 'ech-code-lu'); pr.textContent = d.trous; ct.appendChild(pr);
        ct.appendChild(el('p', null, 'Remplace chaque … par ce qui manque.'));
        var bT = btn('Mettre ce programme à trous dans l\'éditeur'); bT.addEventListener('click', function () { self.o.ed.valeur(d.trous); self.etat().code = d.trous; self.at.sauverPlusTard(true); self.o.ed.ta.focus(); O.annoncer('Programme à trous placé dans l\'éditeur.'); });
        ct.appendChild(el('div', 'ech-btns')).appendChild(bT);
      } else ct.insertAdjacentHTML('beforeend', '<p>' + d.trous + '</p>');
    }
    if (nv >= 5 && d.solution) this.carteSolution(carte(5, 'Solution commentée', '', 'ech-aide--sol'), d.solution, false);
    if (!e.ok && nv === 5) carte('★', 'À toi', '<p>Lis la solution ligne par ligne, refais-la dans ton outil et vérifie. Ensuite, un exercice jumeau t\'attend, à faire sans aide.</p>');
    if ((nv >= 6 || aConsolider(d, e)) && d.jumeau) this.montrerJumeau();
    e.consolider = aConsolider(d, e);
    this.bB.hidden = !!e.ok || nv >= 6;
    var lib = { seul: 'réussi sans aide', aide: 'réussi avec aide' };
    this.bilanP.innerHTML = '<b>Essais' + NB + ':</b> ' + ((e.essais || 0) + (e.ok ? 1 : 0)) + ' · <b>Aide reçue' + NB + ':</b> ' + (nv ? 'palier ' + nv + ' (' + RUNGS[nv - 1].toLowerCase() + ')' : 'aucune') +
      (e.ok ? ' · <b>' + lib[e.statut] + '</b>' + (e.consolider ? ' · <b class="ech-consol">à consolider' + NB + ': refais le jumeau sans aide</b>' : '') : '') + (e.jum && e.jum.ok ? ' · <b>jumeau réussi' + (e.jum.essais ? ' après ' + (e.jum.essais + 1) + ' essais' : ' du premier coup') + '</b>' : '');
    this.majChip();
    if (this.chip && e.ok) { this.chip.textContent = e.statut === 'seul' ? '✓ sans aide' : e.consolider ? '✓ avec aide · à consolider' : '✓ avec aide'; this.chip.setAttribute('aria-label', e.statut === 'seul' ? 'Réussi sans aide' : e.consolider ? 'Réussi avec aide, à consolider' : 'Réussi avec aide'); this.chip.classList.toggle('is-consol', !!e.consolider); }
    this.at.katex();
  };
  CExo.prototype.carteSolution = function (c, S, jumeau) {
    var self = this, py = (this.def.outil || {}).type === 'python';
    if (S.intro) c.insertAdjacentHTML('beforeend', '<p>' + S.intro + '</p>');
    if (S.lignes) {
      var g = el('div', 'ech-sol-l');
      S.lignes.forEach(function (l) { var cd = el('code'); cd.textContent = l[0]; g.appendChild(cd); g.appendChild(el('span', null, l[1] || '')); });
      c.appendChild(g);
    }
    if (S.conclusion) c.insertAdjacentHTML('beforeend', '<p>' + S.conclusion + '</p>');
    if (S.pas) c.appendChild(tableau(S.pas.entetes, S.pas.lignes, S.pas.titre));
    if (py && S.lignes) {
      var w = el('div', 'ech-btns'), b = btn('<span aria-hidden="true">▶</span> Exécuter pas à pas' + (S.appel ? ' : ' + esc(S.appel) : '')); w.appendChild(b); c.appendChild(w);
      var zone = el('div', 'ech-trace-wrap'); c.appendChild(zone);
      b.addEventListener('click', function () {
        b.disabled = true; zone.textContent = 'Python exécute la solution ligne par ligne…';
        var src = S.lignes.map(function (l) { return l[0]; }).join('\n') + '\n';
        lancerPy('pass', [{ type: 'eval', code: '_sg_trace(bytes.fromhex("' + hex(src) + '").decode("utf-8"), ' + JSON.stringify(S.appel || '') + ', ' + (S.max || 60) + ')' }], function (so, er, mq) {
          b.disabled = false; zone.innerHTML = '';
          var T = mq.TRACE; if (!T) { zone.textContent = 'L\'exécution pas à pas n\'a pas pu se faire.'; return; }
          zone.appendChild(traceTable(T, src.split('\n')));
        });
      });
    }
  };
  function tableau(ent, lignes, titre) {
    var w = el('div', 'ech-trace-wrap'), t = el('table', 'ech-trace');
    t.innerHTML = (titre ? '<caption>' + titre + '</caption>' : '') + '<thead><tr>' + ent.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      lignes.map(function (l) { return '<tr>' + l.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
    w.appendChild(t); return w;
  }
  function traceTable(T, src) {
    var vars = [];
    var pas = T.pas.filter(function (p) { return !(p.ev === 'return' && p.f === '<module>'); });
    pas.forEach(function (p) { Object.keys(p.v).forEach(function (k) { if (vars.indexOf(k) < 0) vars.push(k); }); });
    var ent = ['Étape', 'Ligne', 'Instruction'].concat(vars.map(function (v) { return '<code>' + esc(v) + '</code>'; })).concat(['Renvoie']);
    var lignes = pas.map(function (p, i) {
      return [String(i + 1), String(p.l), '<code>' + esc((src[p.l - 1] || '').trim()) + '</code>'].concat(vars.map(function (v) { return p.v[v] != null ? esc(p.v[v]) : ''; })).concat([p.ev === 'return' && p.r != null ? esc(p.r) : '']);
    });
    var w = tableau(ent, lignes, 'Exécution pas à pas : à chaque étape, la ligne exécutée et la valeur des variables');
    if (T.sortie) { var pr = el('pre', 'ech-console'); pr.textContent = T.sortie; var f = doc.createDocumentFragment(); f.appendChild(w); f.appendChild(el('p', 'atl-lbl', 'Affichage')); f.appendChild(pr); var d = el('div'); d.appendChild(f); return d; }
    if (!T.fin) w.appendChild(el('p', 'ech-etat', 'Exécution coupée après ' + T.pas.length + ' étapes (la suite se déroule de la même façon).'));
    return w;
  }

  /* ── Exercice jumeau (palier 6) : à refaire seul ── */
  CExo.prototype.montrerJumeau = function () {
    var self = this, d = this.def, J = d.jumeau, e = this.etat();
    if (!J || this.jMonte) return;
    this.jMonte = true;
    var z = el('div', 'ech-jumeau'); this.zoneJ.appendChild(z);
    z.innerHTML = '<p class="ech-aide-t"><span class="ech-aide-n" aria-hidden="true">6</span>Exercice jumeau' + NB + ': même notion, autres nombres. Fais-le sans aide.</p>' + (J.consigne || '');
    var zo = el('div', 'ech-outil'); z.appendChild(zo);
    this.monterOutil(zo, e, true);
    var bar = el('div', 'ech-btns');
    this.bVJ = btn((d.outil || {}).type === 'python' ? '<span aria-hidden="true">▶</span> Exécuter et vérifier le jumeau' : '<span aria-hidden="true">✓</span> Vérifier le jumeau', 'btn--gold');
    this.bVJ.addEventListener('click', function () { self.verifierJ(); });
    bar.appendChild(this.bVJ); z.appendChild(bar);
    this.retourJ = el('div', 'atl-retour'); attr(this.retourJ, { 'aria-live': 'polite' }); z.appendChild(this.retourJ);
    if (e.jum && e.jum.ok && !(+e.jum.essais)) this.retourJ.appendChild(el('p', 'ech-ok', '<span aria-hidden="true">✓</span> Jumeau réussi sans aide' + NB + ': la notion est acquise.'));
    else if (e.jum && e.jum.ok) this.boutonRefaire();
    this.at.katex();
  };
  CExo.prototype.verifierJ = function () {
    var self = this, e = this.etat(), J = this.def.jumeau, jum = e.jum || (e.jum = {});
    /* le jumeau d'un exercice de tableur se fait dans la même feuille ; celui d'une calculatrice, avec la même calculatrice */
    var o = this.oj; if ((this.def.outil || {}).type === 'tableur') o = this.o;
    this.controler(J, o, true, function (r) {
      self.retourJ.innerHTML = '';
      if (r.vide) { self.retourJ.appendChild(el('p', 'ech-aide', r.diag)); return; }
      if (r.ok) {
        jum.ok = true; jum.reussiLe = new Date().toISOString();
        if (!e.ok) { e.ok = true; e.statut = 'aide'; }
        self.retourJ.appendChild(el('p', 'ech-ok', '<span aria-hidden="true">✓</span> ' + (jum.essais ? 'Jumeau réussi' + NB + '! Pour consolider, refais-le sans aide, du premier coup.' : 'Jumeau réussi du premier coup' + NB + ': la notion est acquise.')));
        O.encourager(self.retourJ, 'ok', self.chip, '');
        if (jum.essais) self.boutonRefaire();
      } else {
        jum.essais = (jum.essais || 0) + 1;
        self.retourJ.appendChild(el('p', 'ech-aide ech-aide--err', '<b>Ce qui ne va pas' + NB + ':</b> ' + r.diag));
        if (jum.essais >= 2 && J.solution) {
          var c = el('div', 'ech-aide ech-aide--sol'); c.innerHTML = '<p class="ech-aide-t"><span class="ech-aide-n" aria-hidden="true">✓</span>Solution du jumeau</p>';
          self.carteSolution(c, J.solution, true); self.retourJ.appendChild(c);
        } else if (J.indice) self.retourJ.appendChild(el('p', 'ech-aide', '<b>Indice' + NB + ':</b> ' + J.indice));
        O.annoncer('Jumeau : ' + String(r.diag).replace(/<[^>]+>/g, ''));
      }
      self.peindre(false); self.at.majBilan(); self.at.sauverPlusTard(true);
    });
  };
  /* jumeau réussi après des erreurs : un nouvel essai, seul, remet le jumeau à zéro */
  CExo.prototype.boutonRefaire = function () {
    var self = this, e = this.etat(), J = this.def.jumeau, w = el('div', 'ech-btns'), b = btn('<span aria-hidden="true">↻</span> Refaire le jumeau sans aide');
    b.addEventListener('click', function () {
      var jm = e.jum || (e.jum = {}); Object.keys(jm).forEach(function (k) { delete jm[k]; });   /* même objet : l'éditeur du jumeau y écrit */
      if (self.oj && self.oj.ed) self.oj.ed.valeur(J.code || (self.def.outil || {}).code || '');
      if (self.oj && self.oj.inp) { self.oj.inp.value = ''; self.oj.inp.classList.remove('is-ok', 'is-ko'); }
      self.retourJ.innerHTML = ''; self.peindre(false); self.at.sauverPlusTard(true);
      O.annoncer('Nouvel essai du jumeau : fais-le sans aide.');
    });
    w.appendChild(b); this.retourJ.appendChild(w);
  };
  CExo.prototype.detail = function () {
    var e = this.etat();
    return (this.def.titre || this.id) + ' : ' + (e.ok ? (e.statut === 'seul' ? 'réussi sans aide' : 'réussi avec aide') : 'non réussi') + ', ' + ((e.essais || 0) + (e.ok ? 1 : 0)) + ' essai(s), aide palier ' + (e.niveau || 0) + (e.jum && (e.jum.ok || e.jum.essais) ? ', jumeau ' + (e.jum.ok ? 'réussi' : 'tenté') : '') + (aConsolider(this.def, e) ? ', à consolider' : '');
  };
  CExo.prototype.charger = function () {
    var e = this.etat(), o = this.o;
    if (o.ed) o.ed.valeur(e.code != null ? e.code : o.dep);
    if (o.out) o.out.textContent = e.sortie || '';
    if (o.inp) o.inp.value = e.reponse || '';
    if (this.tbTa) { this.tbTa.value = e.feuille || this.tbTa.defaultValue; this.tbTa.dispatchEvent(new Event('tb-restaure')); }
    if (this.calcTa) { this.calcTa.value = e.calc || ''; this.calcTa.dispatchEvent(new Event('calc-restaure')); }
    this.peindre(false);
  };
  CExo.prototype.reinitialiser = function () {
    var e = this.etat(); Object.keys(e).forEach(function (k) { delete e[k]; });
    this.zoneJ.innerHTML = ''; this.jMonte = false; this.retour.innerHTML = '';
    this.charger();
  };
  /* fichier rendu : statut, essais, niveau d'aide, travail */
  CExo.doc = function (c, e, esc) {
    var h = [], ou = c.outil || {};
    if (c.consigne) h.push(c.consigne);
    h.push('<p class="' + (e.ok ? 'ok' : 'ko') + '"><b>' + (e.ok ? (e.statut === 'seul' ? '✓ Réussi sans aide' : '✓ Réussi avec aide') : '○ Non réussi') + '</b> · Essais' + NB + ': ' + ((+e.essais || 0) + (e.ok ? 1 : 0)) +
      ' · Aide reçue' + NB + ': ' + (+e.niveau ? 'palier ' + (+e.niveau) + ' sur 6 (' + RUNGS[(+e.niveau) - 1].toLowerCase() + ')' : 'aucune') +
      (e.jum && (e.jum.ok || +e.jum.essais) ? ' · Exercice jumeau' + NB + ': ' + (e.jum.ok ? 'réussi' + (+e.jum.essais ? ' après ' + (+e.jum.essais + 1) + ' essais' : ' du premier coup') : 'tenté ' + (+e.jum.essais) + ' fois, pas encore réussi') : (e.jum ? ' · Exercice jumeau' + NB + ': proposé, pas encore fait' : '')) + (aConsolider(c, e) ? ' · <b>À consolider</b> (jumeau pas encore réussi seul)' : '') + '</p>');
    if (ou.type === 'python') {
      h.push('<p class="f">Programme</p><pre>' + esc(e.code != null ? e.code : ou.code || '') + '</pre>');
      if (e.sortie) h.push('<p class="f">Console (dernière exécution)</p><pre>' + esc(e.sortie) + '</pre>');
      if (e.jum && e.jum.code != null) h.push('<p class="f">Programme de l\'exercice jumeau</p><pre>' + esc(e.jum.code) + '</pre>');
    }
    if (ou.type === 'tableur') {
      var T = window.SigmaTableur;
      h.push('<p class="f">Feuille de calcul</p>' + (T && T.tableauHTML ? T.tableauHTML(e.feuille || JSON.stringify(ou.cellules || {}), ou) : '<pre>' + esc(e.feuille || '') + '</pre>'));
    }
    if (ou.type === 'calculatrice') {
      var K = window.SigmaCalculatrice;
      h.push('<p class="f">Calculs faits à la calculatrice</p>' + (K ? K.historiqueHTML(e.calc || '') : ''));
    }
    if (c.reponse) h.push('<p class="f">Réponse</p><p class="rep">' + esc(e.reponse || '(sans réponse)') + '</p>');
    if (c.jumeau && c.jumeau.reponse && e.jum) h.push('<p class="f">Réponse à l\'exercice jumeau</p><p class="rep">' + esc(e.jum.reponse || '(sans réponse)') + '</p>');
    return h.join('\n');
  };
  A.types.exo = CExo;

  /* ═══ Montage d'une page de carnet guidé (_includes/carnet-guide.html) ═══ */
  function definition(cle, C) {
    var cel = [];
    if (C.intro) cel.push({ type: 'texte', id: 'intro', role: 'contexte', html: C.intro });
    (C.etapes || []).forEach(function (s, i) {
      if (s.type === 'redaction') cel.push({ type: 'etape', id: s.id, etiquette: String(i + 1), puce: String(i + 1), titre: s.titre, html: (s.ligne ? '<p class="ech-ligne"><span class="ech-ligne-ic" aria-hidden="true">✎</span><span>' + s.ligne + '</span></p>' : '') + (s.consigne || '') });
      else { var c = {}; for (var k in s) c[k] = s[k]; c.type = 'exo'; c.puce = String(i + 1); cel.push(c); }
    });
    return { id: 'carnet-' + cle, version: C.version || 1, mode: 'carnet', titre: C.titre, classe: C.classe || '', theme: C.chapitre || '',
      duree: C.duree || '', outils: C.outils || '', source: C.source || '', cellules: cel };
  }
  function monterCarnet() {
    var R = doc.querySelector('[data-carnet-guide]'); if (!R) return;
    var C; try { C = JSON.parse(R.querySelector('script[data-carnet-donnees]').textContent); } catch (x) { return; }
    var def = definition(R.getAttribute('data-carnet-guide'), C);
    var racine = doc.createElement('div'); R.insertBefore(racine, R.firstChild);
    var nav = R.querySelector('.ael-retour');
    Array.prototype.forEach.call(R.querySelectorAll('[data-carnet-sans]'), function (x) { x.remove(); });
    var at = A.monter(racine, def, { envoi: (R.getAttribute('data-envoi') || '').trim(), url: location.pathname, entete: nav });
    R.classList.add('is-carnet');
    /* arrivée depuis le parcours guidé (« Continuer » avant le DS blanc) : premier jumeau à refaire */
    if (location.hash === '#consolider') setTimeout(function () {
      var c = (at.cellules || []).filter(function (x) { return x instanceof CExo && x.etat().consolider; })[0];
      if (c && c.zoneJ) { c.zoneJ.scrollIntoView({ block: 'start' }); var f = c.zoneJ.querySelector('textarea, input'); if (f) f.focus({ preventScroll: true }); }
    }, 300);
  }
  window.SigmaEchelle = { monterCarnet: monterCarnet, definition: definition, aConsolider: aConsolider, evaluerX: evaluerX, traduire: traduire };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', monterCarnet); else monterCarnet();
})();
