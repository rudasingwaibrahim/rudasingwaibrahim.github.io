/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — Entraînement interactif des chapitres (toutes classes)
   Questions flash (5 min) · QCM intermédiaire · Texte à trous · QCM final
   + « Approfondissement » (clé facultative approfondissement : comme le QCM intermédiaire, 6 questions par défaut)
   Données : /assets/quiz/<dossier>/chN.json (attribut data-quiz du bloc ; dossier de la classe
   dans data-quiz-dir, table _data/quiz.yml : seconde, tale-techno-commun…).
   Identifiants des scores et des statistiques : <dossier>/chN et <dossier>/revisions
   (inchangés pour la Seconde : seconde/chN, seconde/revisions).
   Vanilla, sans dépendance ; KaTeX utilisé s'il est présent (chargé sinon).
   Scores gardés sur l'appareil (localStorage « sigma-quiz-v1 »), sans compte.
   Échelle d'aide (pilote Seconde ch1, champs facultatifs de chN.json : erreurs, indice, correction, jumelle,
   methode, variante, indices ; melanger : ordre mélangé même à deux choix) : voir « Échelle d'aide » plus bas ; sans ces champs, comportement inchangé.
   Fin d'activité : événement « sigma-quiz-fin » (detail : sid, act, seul, aide, total), lu par le parcours guidé.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  /* Données de la saisie tolérante et du clavier mathématique (avant le retour anticipé : utilisées par SigmaQuiz). */
  var VARS = [];
  (function () {
    var base = [1.37, -2.21, 0.53, 3.09];
    for (var k = 0; k < base.length; k++) {
      var o = {}, L = 'abcdefghijklmnopqrstuvwxyz';
      for (var j = 0; j < L.length; j++) o[L[j]] = base[k] + 0.173 * j * (k + 1);
      VARS.push(o);
    }
  })();
  var KEYS = [['−', '-'], [',', ','], ['x', 'x'], ['²', '²'], ['√', '√'], ['π', 'π'], ['/', '/'], ['(', '('], [')', ')']];
  /* Vocabulaire de la lecture des formules (speak), avant le retour anticipé : utilisé aussi hors des pages à quiz. */
  var SAY = {
    infty: "l'infini", pi: 'pi', times: 'fois', cdot: 'fois', div: 'divisé par', pm: 'plus ou moins', mp: 'moins ou plus',
    leqslant: 'inférieur ou égal à', leq: 'inférieur ou égal à', le: 'inférieur ou égal à',
    geqslant: 'supérieur ou égal à', geq: 'supérieur ou égal à', ge: 'supérieur ou égal à',
    lt: 'inférieur à', gt: 'supérieur à', neq: 'différent de', ne: 'différent de', approx: 'environ égal à', simeq: 'environ égal à',
    sim: 'équivalent à', equiv: 'congru à', in: 'appartient à', notin: "n'appartient pas à", subset: 'inclus dans', subseteq: 'inclus dans',
    cup: 'union', cap: 'inter', setminus: 'privé de', varnothing: "l'ensemble vide", emptyset: "l'ensemble vide",
    mapsto: 'associe', to: 'vers', rightarrow: 'vers', iff: 'équivaut à', Leftrightarrow: 'équivaut à', Rightarrow: 'implique', implies: 'implique',
    perp: 'orthogonal à', parallel: 'parallèle à', wedge: 'vectoriel', vee: 'ou', dots: 'points de suspension', ldots: 'points de suspension', cdots: 'points de suspension',
    ln: 'logarithme népérien de', log: 'logarithme de', exp: 'exponentielle de', cos: 'cosinus', sin: 'sinus', tan: 'tangente',
    det: 'déterminant', arg: 'argument de', R: 'R', N: 'N', Z: 'Z', Q: 'Q', C: 'C',
    alpha: 'alpha', beta: 'bêta', gamma: 'gamma', delta: 'delta', Delta: 'delta', epsilon: 'epsilon', varepsilon: 'epsilon', theta: 'thêta',
    lambda: 'lambda', mu: 'mu', rho: 'rhô', sigma: 'sigma', Sigma: 'sigma', tau: 'tau', varphi: 'phi', phi: 'phi', omega: 'oméga', Omega: 'oméga',
    ell: 'l', imath: 'i', jmath: 'j', circ: 'rond', '%': 'pour cent', '_': 'tiret bas', '|': 'norme', '{': 'accolade ouvrante', '}': 'accolade fermante',
    '\\': ',', ',': ' ', ';': ' ', ':': ' ', '!': ' ', ' ': ' ', quad: ' ', qquad: ' '
  };
  var CHR = { '+': 'plus', '-': 'moins', '−': 'moins', '=': 'égale', '<': 'inférieur à', '>': 'supérieur à', '/': 'sur', '*': 'fois', '×': 'fois',
    '!': 'factorielle', "'": 'prime', '[': 'crochet ouvrant', ']': 'crochet fermant', '(': 'parenthèse', ')': 'fin de parenthèse',
    ';': 'point-virgule', ',': 'virgule', '|': 'barre', '&': ',', '~': ' ', ':': ',', '∞': "l'infini", '≤': 'inférieur ou égal à', '≥': 'supérieur ou égal à' };
  var SKIP = { left: 1, right: 1, big: 1, bigl: 1, bigr: 1, Big: 1, Bigl: 1, Bigr: 1, displaystyle: 1, limits: 1, nolimits: 1, mathrm: 2, mathbf: 2, mathit: 2, mathcal: 2, mathbb: 2, boldsymbol: 2, mathbin: 2 };
  /* Fonctions exportées pour les autres modules (devoirs en ligne) : saisie tolérante, clavier mathématique, rendu KaTeX. */
  window.SigmaQuiz = { norm: norm, evaluate: evaluate, accept: accept, sameValue: sameValue, md: md, tex: tex, esc: esc, mathPad: mathPad, needKatex: needKatex, speak: speak };
  var root = doc.querySelector('[data-quiz]');
  if (!root) return;
  var SRC = root.getAttribute('data-quiz');
  /* Mode « révisions » (page de classe) : data-quiz="liste" et data-quiz-list = fichiers des chapitres séparés par des virgules. */
  var LIST = (root.getAttribute('data-quiz-list') || '').split(',').filter(Boolean);
  var CH = root.getAttribute('data-quiz-ch') || '';
  /* Libellé de l'unité (« Chapitre » par défaut ; « Thème » en SNT) : attribut facultatif data-quiz-label. */
  var CHL = root.getAttribute('data-quiz-label') || 'Chapitre';
  var SKEY = 'sigma-quiz-v1';
  /* Dossier de données de la classe : attribut data-quiz-dir, sinon déduit du chemin du premier fichier. */
  var DIR = root.getAttribute('data-quiz-dir') || ((LIST[0] || SRC || '').match(/\/assets\/quiz\/([^\/]+)\//) || [])[1] || 'seconde';
  var SID = LIST.length ? DIR + '/revisions' : DIR + '/ch' + CH;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NB = ' ';
  /* Encouragements (phrases, applaudissements, bilan de progression) : module commun, chargé à la demande. */
  var encP = null;
  function needEnc() {
    if (window.SigmaEncourage) return Promise.resolve(window.SigmaEncourage);
    if (encP) return encP;
    encP = new Promise(function (res) {
      var s = doc.createElement('script'); s.src = '/assets/js/encouragements.js?v=3'; s.async = true;
      s.onload = function () { res(window.SigmaEncourage || null); }; s.onerror = function () { res(null); };
      doc.head.appendChild(s);
    });
    return encP;
  }
  function E() { return window.SigmaEncourage || null; }
  /* Répétition espacée (lot F2) : chaque question flash vue rejoint « Mes révisions du jour » (/reviser/). */
  var revP = null;
  function needRev() {
    if (window.SigmaRevision) return Promise.resolve(window.SigmaRevision);
    if (revP) return revP;
    revP = new Promise(function (res) {
      var s = doc.createElement('script'); s.src = '/assets/js/sigma-revision.js?v=1'; s.async = true;
      s.onload = function () { res(window.SigmaRevision || null); }; s.onerror = function () { res(null); };
      doc.head.appendChild(s);
    });
    return revP;
  }
  function noteRev(q, ok) {
    var ch = +(q.chap || CH);
    if (q._i == null || !ch) return;
    needRev().then(function (R) { if (R) R.noter(DIR, ch, q._i, !!ok, q.q); });
  }
  var ACT = {
    flash: { nom: 'Questions flash', court: 'flash' },
    qcm_inter: { nom: 'QCM intermédiaire', court: 'QCM' },
    trous: { nom: 'Texte à trous', court: 'trous' },
    qcm_final: { nom: 'QCM final', court: 'QCM final' },
    /* facultative : présente seulement si la clé existe dans chN.json ; correction immédiate, sans seuil */
    approfondissement: { nom: 'Approfondissement', court: 'approfondissement' }
  };

  /* ── Outils ─────────────────────────────────────────────────────── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function tex(t, disp) {
    if (window.katex) { try { return window.katex.renderToString(t, { throwOnError: false, displayMode: !!disp, macros: { '\\vv': '\\overrightarrow{#1}' } }); } catch (e) {} }
    return '<span class="qz-tex">' + esc(t) + '</span>';
  }
  /* Texte avec formules $…$ : rendu KaTeX des formules, texte échappé. */
  function md(s) {
    var parts = String(s == null ? '' : s).split('$'), out = '';
    for (var i = 0; i < parts.length; i++) {
      if (i % 2) {
        /* la ponctuation qui suit une formule courte reste collée à elle (pas de « . » seul en début de ligne) ;
           une formule longue garde ses coupures internes (pas de débordement sur téléphone) */
        var m = parts[i].length <= 16 ? (parts[i + 1] || '').match(/^[.,;:)!?\u00a0\u202f]+/) : null, p = m ? m[0] : '';
        if (p) parts[i + 1] = parts[i + 1].slice(p.length);
        out += p ? '<span class="qz-nw">' + tex(parts[i]) + esc(p) + '</span>' : tex(parts[i]);
      } else out += esc(parts[i]).replace(/\n/g, '<br>');
    }
    return out;
  }
  /* ── Lecture à voix haute d'une formule (nom accessible des réponses) ──
     Une réponse faite d'une seule formule n'a pas de nom calculable par tous les navigateurs
     (le MathML de KaTeX n'est pas toujours pris en compte) : on lui donne une transcription en français. */
  function speakTex(src) {
    var t = [], i = 0, s = String(src == null ? '' : src), m;
    while (i < s.length) {
      m = /^\\(?:text(?:tt|rm|bf|it)?|operatorname|mbox)\{((?:[^{}]|\{[^{}]*\})*)\}/.exec(s.slice(i));
      if (m) { t.push('\u0001' + m[1].replace(/\{([.,])\}/g, '$1').replace(/\\([ _%&#{}])/g, '$1').replace(/\\,/g, ' ')); i += m[0].length; continue; }
      if (s[i] === '\\') { m = /^\\([a-zA-Z]+|.)/.exec(s.slice(i)); t.push(m[0]); i += m[0].length; }
      else if (/\d/.test(s[i])) { m = /^\d+(\{,\}\d+|\.\d+)?/.exec(s.slice(i)); t.push(m[0]); i += m[0].length; }
      else if (/\s/.test(s[i])) i++;
      else t.push(s[i++]);
    }
    var p = 0;
    function arg() { /* un argument : groupe {…} ou un seul élément */
      if (t[p] === '{') { p++; var out = seq('}'); p++; return out; }
      if (/^\d\d/.test(t[p] || '')) { var x = t[p]; t[p] = x.slice(1); return x.charAt(0); } /* \dfrac12 : un chiffre par argument */
      return seq(null, 1);
    }
    function raw() { /* texte brut d'un groupe (\text, \operatorname, \begin) */
      if (t[p] !== '{') return t[p++] || '';
      var d = 0, out = ''; p++;
      while (p < t.length && !(t[p] === '}' && d === 0)) { if (t[p] === '{') d++; if (t[p] === '}') d--; out += t[p++].replace(/^\\/, ''); }
      p++; return out;
    }
    function simple(x) { return !/\s/.test(x.trim()) || /^-?\d+( virgule \d+)?$/.test(x.trim()); }
    /* Groupe sans opérateur (« 2 x », « moins x », « x au carré ») : lu tel quel. Sinon sa fin est dite (« fin d'exposant »,
       « fin d'indice »…), pour ne pas confondre e^{x+5} et e^x + 5, u_{n+1} et u_n + 1, f(x+1) et f(x) + 1. */
    function atom(x) {
      x = x.trim(); if (simple(x)) return true;
      var y = x.replace(/^moins /, '');
      return y.split(' ').length <= 3 && !/,|(^| )(plus|moins|sur|fois|égale|divisé|inférieur|supérieur|différent|environ|point-virgule|parenthèse|fraction|racine|puissance|indice|vers)( |$)/.test(y);
    }
    function seq(stop, one, lim) {
      var out = [], fun = false, depth = 0;
      while (p < t.length && (t[p] !== stop || depth)) {
        var k = t[p++], c = k.charAt(0) === '\\' ? k.slice(1) : null, w = '';
        if (stop === null && k === '}') { p--; break; }
        if (k.charAt(0) === '\u0001') w = k.slice(1);
        else if (k === '{') { w = seq('}'); p++; }
        else if (/^\d/.test(k)) w = k.replace(/\{,\}|\./, ' virgule ');
        else if (c !== null) {
          if (SKIP[c] === 1) continue;
          if (SKIP[c] === 2) w = arg();
          else if (c === 'frac' || c === 'dfrac' || c === 'tfrac') { var a = arg(), b = arg(); w = simple(a) && simple(b) ? a + ' sur ' + b + ',' : 'fraction de numérateur ' + a + ' et de dénominateur ' + b + (atom(b) ? ',' : ', fin de fraction,'); }
          else if (c === 'binom' || c === 'dbinom' || c === 'tbinom') { var n0 = arg(), k0 = arg(); w = k0 + ' parmi ' + n0; }
          else if (c === 'sqrt') {
            var nth = ''; if (t[p] === '[') { p++; nth = seq(']'); p++; }
            var r = arg(); w = (nth === '3' ? 'racine cubique de ' : nth ? 'racine ' + nth + '-ième de ' : simple(r) ? 'racine de ' : 'racine carrée de ') + r + (simple(r) ? '' : atom(r) ? ',' : ', fin de racine,');
          }
          else if (c === 'vec' || c === 'overrightarrow' || c === 'vv') w = 'vecteur ' + arg();
          else if (c === 'overline' || c === 'bar') w = arg() + ' barre';
          else if (c === 'widehat' || c === 'hat') w = 'angle ' + arg();
          else if (c === 'begin' || c === 'end') { if (/array|tabular/.test(raw()) && c === 'begin' && t[p] === '{') raw(); w = ','; }
          else if (c === 'lim') { w = 'limite'; while (SKIP[(t[p] || '').slice(1)] === 1) p++; if (t[p] === '_') { p++; w += ', quand ' + subLim() + ', de'; } }
          else if (c === 'int' || c === 'sum' || c === 'prod') {
            w = { int: 'intégrale', sum: 'somme', prod: 'produit' }[c];
            while (SKIP[(t[p] || '').slice(1)] === 1) p++;
            var lo = '', hi = '';
            for (var r2 = 0; r2 < 2; r2++) { if (t[p] === '_') { p++; lo = arg(); } else if (t[p] === '^') { p++; hi = arg(); } }
            if (lo || hi) w += (c === 'int' ? ' de ' : ' pour ') + lo + (hi ? (c === 'int' ? ' à ' : " jusqu'à ") + hi : '') + ',';
            if (c === 'int') w += ' de';
          }
          else if (c === 'to' && lim) w = 'tend vers';
          else if (c in SAY) w = SAY[c];
          else w = c;
        }
        else if (k === '^') {
          if (t[p] === '\\circ') { p++; w = 'degrés'; }
          else if (t[p] === '+' || t[p] === '-') { w = t[p++] === '+' ? 'plus' : 'moins'; }
          else if (t[p] === '*') { p++; w = 'étoile'; }
          else { var e = arg(); w = e === '2' ? 'au carré' : e === '3' ? 'au cube' : simple(e) ? 'puissance ' + e : 'puissance ' + e + (atom(e) ? ',' : ", fin d'exposant,"); }
        }
        else if (k === '_') { var sub = arg(); w = 'indice ' + sub + (atom(sub) ? '' : ", fin d'indice,"); }
        else if (k === '(' && fun) {
          var inner = seq(')'); p++; w = atom(inner) ? 'de ' + inner + (simple(inner) ? '' : ',') : 'de parenthèse ' + inner + ' fin de parenthèse';
        }
        else { if (stop === ')' && k === '(') depth++; if (stop === ')' && k === ')') depth--; w = CHR[k] != null ? CHR[k] : k; }
        out.push(w); fun = /^[fghkuvPCFG]$/.test(k) || (fun && k === "'");
        if (one) break;
      }
      return out.join(' ').replace(/\s+/g, ' ').replace(/ ,/g, ',').replace(/,+/g, ',').replace(/^,|,$/g, '').trim();
    }
    function subLim() { if (t[p] === '{') { p++; var o = seq('}', 0, 1); p++; return o; } return seq(null, 1, 1); }
    return seq(null);
  }
  /* Texte avec formules $…$ → texte à lire (formules transcrites). */
  function speak(s) {
    var parts = String(s == null ? '' : s).split('$'), out = [];
    for (var i = 0; i < parts.length; i++) out.push(i % 2 ? speakTex(parts[i]) : parts[i]);
    return out.join(' ').replace(/\s+/g, ' ').replace(/ ([,.;:!?])/g, '$1').replace(/,([.;:!?])/g, '$1').trim();
  }
  function fmtTime(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function dur(s) { s = Math.round(s); var m = Math.floor(s / 60), r = s % 60; return (m ? m + NB + 'min' + (r ? ' ' : '') : '') + (r || !m ? r + NB + 's' : ''); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function frDate(iso) { var p = (iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] : ''; }

  /* ── KaTeX à la demande ─────────────────────────────────────────── */
  var katexP = null;
  function needKatex() {
    if (window.katex) return Promise.resolve();
    if (katexP) return katexP;
    katexP = new Promise(function (res) {
      if (!doc.querySelector('link[href*="katex.min.css"]')) {
        var l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/lib/katex/katex.min.css'; doc.head.appendChild(l);
      }
      var s = doc.querySelector('script[src*="katex.min.js"]');
      if (!s) { s = doc.createElement('script'); s.src = '/assets/lib/katex/katex.min.js'; doc.head.appendChild(s); }
      var t0 = Date.now();
      (function wait() { if (window.katex || Date.now() - t0 > 8000) res(); else setTimeout(wait, 60); })();
    });
    return katexP;
  }

  /* ── Validation tolérante des réponses saisies ──────────────────── */
  function norm(s) {
    s = String(s == null ? '' : s).replace(/\$/g, '');
    s = s.replace(/\\(overrightarrow|vec)\{([^{}]*)\}/g, '$2');
    s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
      .replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)').replace(/\\(times|cdot)/g, '*').replace(/\\pi/g, 'pi')
      .replace(/\\(left|right)/g, '').replace(/\{,\}/g, ',').replace(/\\[,;!: ]/g, '').replace(/\\/g, '');
    s = s.replace(/[{}]/g, function (c) { return c === '{' ? '(' : ')'; });
    s = s.replace(/[−‒–—‐]/g, '-').replace(/[×·⋅∙✕]/g, '*').replace(/÷/g, '/')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt').replace(/π/g, 'pi')
      .replace(/[’`']/g, "'").replace(/\*\*/g, '^');
    s = s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    s = s.replace(/[\s  ]+/g, '').replace(/,/g, '.');
    s = s.replace(/([a-z)])\*/g, '$1').replace(/\*([a-z(])/g, '$1');
    s = s.replace(/sqrt\(([a-z0-9.]+)\)/g, 'sqrt$1').replace(/\^\(([-a-z0-9.]+)\)/g, '^$1');
    s = s.replace(/\(([a-z0-9.]+)\)\/\(([a-z0-9.]+)\)/g, '$1/$2');
    s = s.replace(/^\+/, '').replace(/\.$/, '');
    return s;
  }
  /* Petit évaluateur (nombres, lettres, + − × / ^, parenthèses, sqrt, pi, multiplication implicite). */
  function evaluate(str, vars) {
    var toks = [], i = 0, m;
    var re = /\s*(\d+\.?\d*|\.\d+|sqrt|pi|[a-z]|[-+*\/^()])/y;
    while (i < str.length) {
      re.lastIndex = i; m = re.exec(str);
      if (!m) throw new Error('jeton');
      toks.push(m[1]); i = re.lastIndex;
    }
    var p = 0;
    function peek() { return toks[p]; }
    function starts(t) { return t != null && (/^[\d.]/.test(t) || /^[a-z]/.test(t) || t === '('); }
    function expr() { var v = term(); while (peek() === '+' || peek() === '-') { var o = toks[p++]; var w = term(); v = o === '+' ? v + w : v - w; } return v; }
    function term() {
      var v = unary();
      for (;;) {
        var t = peek();
        if (t === '*' || t === '/') { p++; var w = unary(); v = t === '*' ? v * w : v / w; }
        else if (starts(t)) { v = v * power(); }
        else return v;
      }
    }
    function unary() { if (peek() === '-') { p++; return -unary(); } if (peek() === '+') { p++; return unary(); } return power(); }
    function power() { var b = primary(); if (peek() === '^') { p++; return Math.pow(b, unary()); } return b; }
    function primary() {
      var t = toks[p++];
      if (t == null) throw new Error('fin');
      if (t === '(') { var v = expr(); if (toks[p++] !== ')') throw new Error(')'); return v; }
      if (t === 'sqrt') { var a = power(); return Math.sqrt(a); }
      if (t === 'pi') return Math.PI;
      if (/^[\d.]/.test(t)) return parseFloat(t);
      if (/^[a-z]$/.test(t)) { if (!vars || !(t in vars)) throw new Error('var'); return vars[t]; }
      throw new Error('?');
    }
    var r = expr();
    if (p !== toks.length) throw new Error('reste');
    return r;
  }
  function sameValue(a, b, withVars) {
    try {
      var sets = withVars ? VARS : [null];
      for (var k = 0; k < sets.length; k++) {
        var x = evaluate(a, sets[k]), y = evaluate(b, sets[k]);
        if (!isFinite(x) || !isFinite(y) || Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(y))) return false;
      }
      return true;
    } catch (e) { return false; }
  }
  function stripParens(s) { var prev; do { prev = s; s = s.replace(/\([^()]*\)/g, 'P'); } while (s !== prev); return s; }
  function isProduct(s) { return s.indexOf('(') >= 0 && !/[+\-]/.test(stripParens(s).replace(/^-/, '')); }
  function sortProd(s) { return s.split('*').sort().join('*'); }
  function accept(input, q) {
    var a = norm(input);
    if (!a) return false;
    var reps = q.rep || [], mode = q.mode || 'txt';
    for (var i = 0; i < reps.length; i++) {
      var r = norm(reps[i]);
      if (a === r) return true;
      /* « num » : un nombre écrit simplement (entier ou décimal ; a/b seulement si la réponse attendue est une fraction),
         de même valeur que la réponse : recopier le calcul de l'énoncé ne suffit pas */
      if (mode === 'num' && (r.indexOf('/') >= 0 ? /^-?(\d+\.?\d*|\.\d+)(\/\d+)?$/ : /^-?(\d+\.?\d*|\.\d+)$/).test(a) && sameValue(a, r, false)) return true;
      if (mode === 'prod' && sortProd(a) === sortProd(r)) return true;
      if (mode === 'dev' && a.indexOf('(') < 0 && sameValue(a, r, true)) return true;
      if (mode === 'fact' && isProduct(a) && sameValue(a, r, true)) return true;
    }
    return false;
  }

  /* ── Scores (localStorage) ──────────────────────────────────────── */
  function sload() { try { var d = JSON.parse(localStorage.getItem(SKEY)); return d && d.s ? d : { v: 1, s: {} }; } catch (e) { return { v: 1, s: {} }; } }
  function ssave(d) { try { localStorage.setItem(SKEY, JSON.stringify(d)); } catch (e) {} }
  function record(act, score, total) {
    var SM = window.SigmaMemoire;
    if (SM && SM.quiz) { var res = SM.quiz.enregistrer(SID, act, score, total); paintBest(); return res.record; }
    var d = sload(), c = d.s[SID] || (d.s[SID] = {}), r = c[act], better = !r || score / total > r.b / r.t;
    if (better) c[act] = { b: score, t: total, d: today(), n: (r ? r.n : 0) + 1 };
    else { r.n = (r.n || 0) + 1; }
    ssave(d); paintBest();
    return better && !!r;
  }
  function paintBest() {
    var SM = window.SigmaMemoire, c = (SM && SM.quiz ? SM.quiz.lire() : sload()).s[SID] || {};
    root.querySelectorAll('[data-qz-best]').forEach(function (b) {
      var r = c[b.getAttribute('data-qz-best')];
      b.textContent = r ? 'Meilleur' + NB + ': ' + r.b + '/' + r.t + ' · ' + frDate(r.d) : 'Pas encore fait';
      b.classList.toggle('is-done', !!r);
    });
  }
  function gcount(act) {
    var gc = window.goatcounter;
    if (!gc || typeof gc.count !== 'function') return;
    try { gc.count({ path: 'quiz/' + SID + '/' + act, title: ACT[act].nom + (DIR === 'seconde' ? '' : ' — ' + DIR) + (LIST.length ? ' — révisions' : ' — chapitre ' + CH), event: true }); } catch (e) {}
  }
  function markVerified() {
    if (LIST.length) return false;
    var b = doc.querySelector('.prog-btn[data-prog="v"]');
    if (b && b.getAttribute('aria-pressed') !== 'true') { b.click(); return true; }
    return false;
  }

  /* ── Données ────────────────────────────────────────────────────── */
  var DATA = null, dataP = null, lastSeen = {};
  function loadData() {
    if (DATA) return Promise.resolve(DATA);
    if (dataP) return dataP;
    function get(u) { return fetch(u, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
    var p = LIST.length ? Promise.all(LIST.map(function (u) { return get(u).catch(function () { return null; }); })).then(function (all) {
      var qs = [];
      all.forEach(function (d) {
        if (!d || !d.flash || !d.flash.questions) return;
        d.flash.questions.forEach(function (q, qi) {
          var c = {}; for (var k in q) c[k] = q[k];
          c.chap = d.chapitre; c._i = qi; qs.push(c);
        });
      });
      if (!qs.length) throw new Error('vide');
      return { flash: { duree: 300, servir: 10, questions: qs } };
    }) : get(SRC).then(function (d) {
      /* rang de chaque question flash dans le fichier : identifiant de la question pour les révisions espacées */
      if (d && d.flash && d.flash.questions) d.flash.questions.forEach(function (q, qi) { q._i = qi; });
      return d;
    });
    dataP = p.then(function (d) { DATA = d; return d; })
      .catch(function (e) { dataP = null; throw e; });
    return dataP;
  }
  /* Tirage : ceux qui n'ont pas été servis à la partie précédente passent d'abord. */
  function draw(act, bank, n) {
    var seen = lastSeen[act] || {}, idx = shuffle(bank.map(function (_, i) { return i; }));
    var fresh = idx.filter(function (i) { return !seen[i]; }), old = idx.filter(function (i) { return seen[i]; });
    var pick = fresh.concat(old).slice(0, Math.min(n, bank.length));
    lastSeen[act] = {}; pick.forEach(function (i) { lastSeen[act][i] = 1; });
    return pick.map(function (i) { return bank[i]; });
  }
  function shuffledChoices(q) {
    var list = q.choix.map(function (c, i) { return { t: c, ok: i === q.bonne, i: i }; });
    return ((q.choix.length <= 2 && !q.melanger) || q.fixe) ? list : shuffle(list);
  }

  /* ── Fenêtre de l'activité ──────────────────────────────────────── */
  var dlg = el('div', 'qz-dialog');
  dlg.hidden = true;
  dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'qz-title');
  dlg.innerHTML =
    '<div class="qz-box">' +
      '<div class="qz-head">' +
        '<div class="qz-head-t"><p class="qz-kicker">' + (LIST.length ? 'Révisions · chapitres déjà vus' : esc(CHL) + ' ' + esc(CH) + ' · Entraînement') + '</p><h2 id="qz-title"></h2></div>' +
        '<span class="qz-timer" hidden></span>' +
        '<button class="qz-close" type="button" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span>Fermer</span></button>' +
      '</div>' +
      '<div class="qz-prog"><div class="qz-track" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="0" aria-label="Progression"><span></span></div><span class="qz-count"></span></div>' +
      '<div class="qz-body" tabindex="-1"></div>' +
      '<div class="qz-foot"></div>' +
      '<p class="sr-only qz-live" aria-live="polite"></p>' +
    '</div>';
  body.appendChild(dlg);
  var $title = dlg.querySelector('#qz-title'), $timer = dlg.querySelector('.qz-timer'), $body = dlg.querySelector('.qz-body'),
      $foot = dlg.querySelector('.qz-foot'), $track = dlg.querySelector('.qz-track'), $bar = $track.querySelector('span'),
      $count = dlg.querySelector('.qz-count'), $live = dlg.querySelector('[aria-live]'), $prog = dlg.querySelector('.qz-prog');
  var opener = null, run = null, timerId = null;

  function say(t) { $live.textContent = ''; setTimeout(function () { $live.textContent = t; }, 30); }
  function setProgress(i, n, label) {
    $prog.hidden = false;
    $track.setAttribute('aria-valuemax', n); $track.setAttribute('aria-valuenow', i);
    $bar.style.width = (n ? Math.round(100 * i / n) : 0) + '%';
    $count.textContent = label || '';
  }
  function focusables() {
    return Array.prototype.slice.call(dlg.querySelectorAll('button, input, [href], [tabindex]:not([tabindex="-1"])'))
      .filter(function (n) { return !n.disabled && n.offsetParent !== null; });
  }
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (doc.activeElement === first || doc.activeElement === $body)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (run && run.onKey) run.onKey(e);
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.querySelector('.qz-close').addEventListener('click', close);
  needEnc().then(function (enc) { if (enc) dlg.querySelector('.qz-head').insertBefore(enc.soundButton(), dlg.querySelector('.qz-close')); });

  /* Feuille de l'échelle d'aide : demandée à la première ouverture d'une activité. */
  function needEchelleCss() {
    if (doc.querySelector('link[href*="/assets/css/echelle.css"]')) return;
    var l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/css/echelle.css?v=2'; doc.head.appendChild(l);
  }
  function open(act, from) {
    needEchelleCss();
    opener = from || doc.activeElement;
    dlg.hidden = false; body.classList.add('qz-open');
    $title.textContent = ACT[act].nom;
    $timer.hidden = true; $prog.hidden = true;
    $body.innerHTML = '<p class="qz-loading" role="status">' + (LIST.length ? 'Je rassemble les questions de tes chapitres…' : 'Je prépare tes questions…') + '</p>'; $foot.innerHTML = '';
    dlg.querySelector('.qz-close').focus();
    gcount(act);
    Promise.all([loadData(), needKatex(), needEnc()]).then(function () {
      if (dlg.hidden) return;
      start(act);
    }).catch(function () {
      $body.innerHTML = '<p class="qz-msg qz-msg--ko" role="status">Les questions ne sont pas encore arrivées. Vérifie ta connexion, puis réessaie.</p>';
      $foot.innerHTML = '';
      var b = btn('Réessayer', 'btn btn--sm', function () { open(act, opener); }); $foot.appendChild(b);
    });
  }
  function close() {
    if (dlg.hidden) return;
    stopTimer(); run = null;
    dlg.hidden = true; body.classList.remove('qz-open');
    if (opener && opener.focus) opener.focus();
  }
  function btn(label, cls, fn) { var b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function scrollTop() { $body.scrollTop = 0; var box = dlg.querySelector('.qz-box'); if (box) box.scrollTop = 0; }

  /* ── Clavier mathématique (téléphone) ───────────────────────────── */
  function mathPad(getInput) {
    var pad = el('div', 'qz-pad');
    pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', 'Clavier mathématique');
    KEYS.forEach(function (k) {
      var b = el('button', 'qz-key', esc(k[0])); b.type = 'button';
      b.setAttribute('aria-label', { '−': 'moins', ',': 'virgule', '²': 'au carré', '√': 'racine carrée', 'π': 'pi', '/': 'fraction (barre)', '(': 'parenthèse ouvrante', ')': 'parenthèse fermante', 'x': 'x' }[k[0]]);
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () {
        var inp = getInput(); if (!inp || inp.disabled) return;
        var s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, t = inp.selectionEnd == null ? s : inp.selectionEnd;
        var ins = k[1] === '-' ? '−' : k[1];
        inp.value = inp.value.slice(0, s) + ins + inp.value.slice(t);
        try { inp.setSelectionRange(s + ins.length, s + ins.length); } catch (e) {}
        inp.focus(); inp.dispatchEvent(new Event('input'));
      });
      pad.appendChild(b);
    });
    return pad;
  }
  function numericOnly(q) { return (q.rep || []).every(function (r) { return /^[-−+]?[\d\s,./]+$/.test(r); }); }

  /* ── Démarrage d'une activité ───────────────────────────────────── */
  function start(act) {
    stopTimer(); $body.tabIndex = -1;
    var d = DATA[act];
    if (!d) { $body.innerHTML = '<p class="qz-msg">Cette activité n\'est pas encore prête.</p>'; return; }
    if (E()) E().reset();
    if (act === 'trous') return startTrous(d);
    return startQuiz(act, d);
  }

  /* ── Échelle d'aide (données facultatives de chN.json) ──────────────
     QCM (qcm_inter, approfondissement, rattrapage du QCM final) : erreurs[i] (explication propre à chaque choix faux),
       indice, correction (rédigée, « (car …) »), jumelle (même notion, autres nombres : à réussir du premier coup).
       1er échec : explication de l'erreur + indice, 2e essai ; 2e échec : correction rédigée puis question jumelle.
     Flash : methode (une ligne) après une erreur ; variante posée à la fin de la série.
     Trous : indices[k] (un par case) ; seule la case fausse est signalée, les cases justes restent acquises.
     Bouton « Je bloque » toujours présent : il fait monter d'un palier.
     Statut d'une question : « seul » (juste du premier coup, sans aide), « aide » (juste après aide, ou jumelle réussie),
     « revoir ». Score affiché à deux chiffres ; le meilleur score enregistré reste celui obtenu seul. */
  function hasLadder(q) { return !!(q && (q.erreurs || q.indice || q.correction || q.jumelle)); }
  function flashLadder(q) { return !!(q && (q.methode || q.variante)); }
  function tagStatut(s) { return '<span class="qz-tag ' + (s === 'seul' ? 'ok' : s === 'aide' ? 'aide' : 'ko') + '">' + (s === 'seul' ? 'Réussi sans aide' : s === 'aide' ? 'Réussi avec aide' : 'À revoir') + '</span>'; }

  /* Une question QCM avec échelle d'aide. o : { twin, pre (rang du choix faux déjà donné), progress: [i, n, label], next }
     fin(statut, réponse, { jumelle: statut de la jumelle }) */
  function ladderQ(q, o, fin) {
    o = o || {};
    var tries = 0, helped = false, done = false, kos = 0;
    $body.innerHTML = ''; $foot.innerHTML = ''; $body.tabIndex = -1;
    if (o.progress) setProgress(o.progress[0], o.progress[1], o.progress[2]);
    if (o.twin) $body.appendChild(el('p', 'qz-twin', '<span class="qz-twin-ic" aria-hidden="true">⇄</span><span><b>Question jumelle</b> : même notion, autres nombres. Réussis-la du premier coup pour valider la notion.</span>'));
    var qn = el('div', 'qz-q', md(q.q)); qn.id = 'qz-q'; $body.appendChild(qn);
    var list = el('div', 'qz-choices'); list.setAttribute('role', 'group');
    if (/\$/.test(q.q)) list.setAttribute('aria-label', speak(q.q)); else list.setAttribute('aria-labelledby', 'qz-q');
    var aide = el('div', 'qz-aide'); aide.hidden = true;
    var fb = el('div', 'qz-fb'); fb.hidden = true;
    var ch = shuffledChoices(q), btns = [];
    ch.forEach(function (c, k) {
      var b = el('button', 'qz-choice', '<span class="sr-only">' + 'ABCDEF'[k] + NB + ': ' + esc(speak(c.t)) + '</span>' +
        '<span class="qz-letter" aria-hidden="true">' + 'ABCDEF'[k] + '</span><span class="qz-ct" aria-hidden="true">' + md(c.t) + '</span>');
      b.type = 'button'; btns.push(b);
      b.addEventListener('click', function () { choisir(c, b); });
      list.appendChild(b);
    });
    $body.appendChild(list); $body.appendChild(aide); $body.appendChild(fb);
    var bBloque = btn('<span aria-hidden="true">✋</span> Je bloque', 'btn btn--ghost btn--sm qz-bloque', bloquer);
    $foot.appendChild(bBloque);
    $foot.appendChild(el('p', 'qz-foot-note', o.twin ? 'Un seul essai pour la jumelle.' : 'Deux essais, avec une aide après le premier.'));
    function premier() { for (var k = 0; k < btns.length; k++) if (!btns[k].disabled) return btns[k]; return null; }
    function montrerAide(c, phrase) {
      var ex = c && q.erreurs ? q.erreurs[c.i] : '';
      aide.hidden = false;
      aide.innerHTML = (ex ? '<p class="qz-aide-err"><b>Pourquoi ce n\'est pas ça' + NB + ':</b> ' + md(ex) + '</p>' : '') +
        (q.indice ? '<p class="qz-aide-ind"><span class="qz-aide-ic" aria-hidden="true">💡</span><span><b>Indice' + NB + ':</b> ' + md(q.indice) + '</span></p>' : '') +
        '<p class="qz-aide-go">' + esc(phrase) + '</p>';
      say(speak((ex ? 'Pourquoi ce n\'est pas ça : ' + ex + ' ' : '') + (q.indice ? 'Indice : ' + q.indice + ' ' : '') + phrase));
      helped = true;
    }
    function choisir(c, b) {
      if (done || b.disabled) return;
      if (c.ok) return finir(true, c);
      tries++; kos++;
      b.disabled = true; b.classList.add('is-ko');
      if (tries === 1 && !o.twin) {
        montrerAide(c, 'Essaie encore' + NB + ': tu as un deuxième essai.');
        var f = premier(); if (f) setTimeout(function () { f.focus({ preventScroll: true }); if (aide.scrollIntoView) aide.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); }, 30);
      } else finir(false, c);
    }
    function bloquer() {
      if (done) return;
      if (!helped && q.indice) {
        montrerAide(null, 'Choisis maintenant ta réponse.');
        bBloque.innerHTML = '<span aria-hidden="true">✋</span> Je bloque encore';
        var f = premier(); if (f) f.focus({ preventScroll: true });
      } else finir(false, null);
    }
    /* rattrapage du QCM final : la réponse fausse déjà donnée est marquée, son explication et l'indice sont affichés */
    if (o.rattrapage) {
      if (o.pre != null) ch.forEach(function (c, k) { if (c.i === o.pre) { btns[k].disabled = true; btns[k].classList.add('is-ko'); tries = 1; montrerAide(c, 'Tu as un deuxième essai.'); } });
      if (!tries) { if (q.indice) montrerAide(null, 'Choisis ta réponse.'); helped = true; }
    }
    function finir(ok, c) {
      done = true;
      btns.forEach(function (b, k) { b.disabled = true; if (ch[k].ok) b.classList.add('is-ok'); });
      bBloque.remove();
      var statut = ok ? (o.twin ? 'aide' : (tries === 0 && !helped ? 'seul' : 'aide')) : 'revoir';
      var good = q.choix[q.bonne];
      fb.hidden = false; fb.className = 'qz-fb ' + (ok ? 'qz-fb--ok' : 'qz-fb--ko');
      var ex = !ok && c && q.erreurs ? q.erreurs[c.i] : '';
      if (ok) fb.innerHTML = '<p class="qz-fb-t">Bonne réponse' + NB + '!' + (statut === 'aide' && !o.twin ? ' Réussie avec aide.' : '') + (o.twin ? ' La notion est validée.' : '') + '</p>' + (q.expl ? '<p class="qz-fb-e">' + md(q.expl) + '</p>' : '');
      else fb.innerHTML = (ex ? '<p class="qz-aide-err"><b>Pourquoi ce n\'est pas ça' + NB + ':</b> ' + md(ex) + '</p>' : '') +
        '<p class="qz-fb-t">Voici la correction, pas à pas' + NB + ':</p><p class="qz-fb-c">' + md(q.correction || q.expl || '') + '</p>' +
        (!o.twin && q.jumelle ? '<p class="qz-fb-j">Maintenant, une question jumelle' + NB + ': même notion, autres nombres. Tu vas y arriver.</p>' : '');
      if (ok) aide.hidden = true;
      var enc = E(), ph = enc ? (ok ? enc.ok({ into: fb, announce: false }) : enc.ko({ into: fb, hint: 'correction', announce: false })) : '';
      say((ok ? 'Bonne réponse !' : 'Voici la correction : ' + speak(q.correction || q.expl || good)) + (ph ? ' ' + ph : ''));
      $foot.innerHTML = '';
      var nx;
      if (!ok && !o.twin && q.jumelle) {
        nx = btn('Question jumelle <span aria-hidden="true">→</span>', 'btn btn--sm qz-main', function () {
          scrollTop();
          ladderQ(q.jumelle, { twin: true, progress: o.progress, next: o.next }, function (st2) { fin(st2 === 'aide' ? 'aide' : 'revoir', c ? c.t : '', { jumelle: st2 }); });
        });
      } else nx = btn(o.next || 'Question suivante', 'btn btn--sm qz-main', function () { fin(statut, c ? c.t : '', {}); });
      $foot.appendChild(nx);
      setTimeout(function () { nx.focus({ preventScroll: true }); if (fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); }, 30);
    }
    run.onKey = function (e) {
      if (e.target && e.target.tagName === 'INPUT') return;
      var n = '1234'.indexOf(e.key); if (n < 0) n = 'abcd'.indexOf((e.key || '').toLowerCase());
      if (n >= 0 && !e.ctrlKey && !e.metaKey && !e.altKey && btns[n] && !btns[n].disabled) { e.preventDefault(); btns[n].click(); }
    };
    setTimeout(function () { var f = premier(); if (f) f.focus({ preventScroll: true }); }, 30);
  }

  function startQuiz(act, d) {
    var qs = draw(act, d.questions, d.servir || (act === 'approfondissement' ? 6 : 10)), n0 = qs.length, i = 0, answers = [], t0 = Date.now(), dureeMax = d.duree || 0,
        doneInTime = null, chosen = null, isFinal = act === 'qcm_final', isFlash = act === 'flash';
    run = { act: act };
    if (isFlash) needRev();
    if (isFlash && dureeMax) {
      $timer.hidden = false; $timer.classList.remove('is-over');
      var tick = function () {
        var left = dureeMax - (Date.now() - t0) / 1000;
        if (left <= 0) {
          if (doneInTime === null) { doneInTime = answers.length; say('Temps écoulé. Tu peux finir les questions.'); $timer.classList.add('is-over'); }
          $timer.textContent = 'Temps écoulé'; $timer.setAttribute('aria-label', 'Temps écoulé');
        } else { $timer.textContent = fmtTime(left); $timer.setAttribute('aria-label', 'Temps restant ' + fmtTime(left)); }
      };
      tick(); timerId = setInterval(tick, 1000);
    }
    function suivante() { i++; if (i < qs.length) { show(); scrollTop(); } else end(); }
    function show() {
      var q = qs[i];
      chosen = null;
      /* QCM avec échelle d'aide (pas pendant le QCM final, qui reste une évaluation : l'aide vient au rattrapage) */
      if (!isFinal && !isFlash && hasLadder(q)) {
        return ladderQ(q, { progress: [i, n0, 'Question ' + (i + 1) + ' / ' + n0], next: i === qs.length - 1 ? 'Voir le bilan' : 'Question suivante' }, function (statut, rep, x) {
          answers.push({ q: q, ok: statut !== 'revoir', statut: statut, rep: rep, jumelle: x && x.jumelle });
          setProgress(i + 1, n0, 'Question ' + (i + 1) + ' / ' + n0);
          suivante();
        });
      }
      var reprise = !!q._var;
      setProgress(Math.min(i, n0), n0, reprise ? 'Question reprise' : 'Question ' + (i + 1) + ' / ' + n0);
      $body.innerHTML = ''; $foot.innerHTML = '';
      if (reprise) $body.appendChild(el('p', 'qz-twin', '<span class="qz-twin-ic" aria-hidden="true">↻</span><span><b>Question reprise</b> : la même notion, sous une autre forme.</span>'));
      var qn = el('div', 'qz-q', (q.chap ? '<span class="qz-chap">Chapitre ' + esc(q.chap) + '</span>' : '') + md(q.q)); qn.id = 'qz-q';
      $body.appendChild(qn);
      /* Énoncé avec formule : nom accessible transcrit en français (sinon, l'énoncé visible sert de nom). */
      var qLabel = /\$/.test(q.q) ? (q.chap ? 'Chapitre ' + q.chap + '. ' : '') + speak(q.q) : null;
      function labelBy(n) { if (qLabel) n.setAttribute('aria-label', qLabel); else n.setAttribute('aria-labelledby', 'qz-q'); }
      var fb = el('div', 'qz-fb'); fb.hidden = true;
      var lbBloque = isFlash && flashLadder(q._var || q) ? '<span aria-hidden="true">✋</span> Je bloque' : 'Je ne sais pas';
      if (q.type === 'saisie') {
        var wrap = el('div', 'qz-field');
        var inp = el('input', 'qz-input'); inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false;
        inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off');
        labelBy(inp); inp.setAttribute('enterkeyhint', 'done');
        inp.inputMode = numericOnly(q) ? 'decimal' : 'text';
        inp.placeholder = 'Ta réponse';
        wrap.appendChild(mathPad(function () { return inp; }));
        wrap.appendChild(inp);
        $body.appendChild(wrap); $body.appendChild(fb);
        var hint = el('p', 'qz-hint', 'Valide avec <kbd>Entrée</kbd>.'); $body.appendChild(hint);
        var validate = function () {
          if (!inp.value.trim()) { inp.focus(); say('Écris une réponse, ou touche « Je bloque ».'); inp.classList.add('is-empty'); return; }
          finishQ(accept(inp.value, q), inp.value, fb, inp);
        };
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (!inp.disabled) validate(); } });
        inp.addEventListener('input', function () { inp.classList.remove('is-empty'); });
        $foot.appendChild(btn(lbBloque, 'btn btn--ghost btn--sm qz-skip', function () { finishQ(false, '', fb, inp); }));
        $foot.appendChild(btn('Valider', 'btn btn--sm qz-main', validate));
        setTimeout(function () { inp.focus({ preventScroll: true }); }, 30);
      } else {
        var list = el('div', 'qz-choices'); list.setAttribute('role', 'group'); labelBy(list);
        var ch = shuffledChoices(q);
        ch.forEach(function (c, k) {
          /* Nom accessible explicite : lettre + réponse, formules transcrites en français (texte masqué visuellement) ;
             le rendu visuel (lettre, KaTeX) est caché des aides techniques pour ne pas être lu deux fois. */
          var b = el('button', 'qz-choice', '<span class="sr-only">' + 'ABCDEF'[k] + NB + ': ' + esc(speak(c.t)) + '</span>' +
            '<span class="qz-letter" aria-hidden="true">' + 'ABCDEF'[k] + '</span><span class="qz-ct" aria-hidden="true">' + md(c.t) + '</span>');
          b.type = 'button';
          if (isFinal) b.setAttribute('aria-pressed', 'false');
          b.addEventListener('click', function () {
            if (b.disabled) return;
            if (isFinal) {
              chosen = c;
              list.querySelectorAll('.qz-choice').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
              main.disabled = false;
            } else {
              list.querySelectorAll('.qz-choice').forEach(function (o, kk) {
                o.disabled = true;
                if (ch[kk].ok) o.classList.add('is-ok');
              });
              if (!c.ok) b.classList.add('is-ko');
              finishQ(c.ok, c.t, fb, null);
            }
          });
          list.appendChild(b);
        });
        $body.appendChild(list); $body.appendChild(fb);
        var main;
        if (isFinal) {
          main = btn(i === qs.length - 1 ? 'Valider et voir la correction' : 'Valider', 'btn btn--sm qz-main', function () {
            if (!chosen) return;
            answers.push({ q: q, ok: chosen.ok, statut: chosen.ok ? 'seul' : 'revoir', rep: chosen.t });
            suivante();
          });
          main.disabled = true;
          /* « Je bloque » : la question est passée ; elle sera reprise avec de l'aide après le bilan */
          if (hasLadder(q)) $foot.appendChild(btn('<span aria-hidden="true">✋</span> Je bloque, je passe', 'btn btn--ghost btn--sm qz-bloque', function () {
            answers.push({ q: q, ok: false, statut: 'revoir', rep: '' }); suivante();
          }));
          $foot.appendChild(el('p', 'qz-foot-note', hasLadder(q) ? 'Correction et aide à la fin.' : 'Correction détaillée à la fin.'));
          $foot.appendChild(main);
        } else if (isFlash && flashLadder(q._var || q)) {
          $foot.appendChild(btn(lbBloque, 'btn btn--ghost btn--sm qz-skip', function () {
            list.querySelectorAll('.qz-choice').forEach(function (o, kk) { o.disabled = true; if (ch[kk].ok) o.classList.add('is-ok'); });
            finishQ(false, '', fb, null);
          }));
        }
        setTimeout(function () { var f = list.querySelector('.qz-choice'); if (f) f.focus({ preventScroll: true }); }, 30);
      }
    }
    function finishQ(ok, rep, fb, inp) {
      var q = qs[i], orig = q._var || null, lad = isFlash && flashLadder(orig || q);
      if (orig) {
        /* variante d'une question flash manquée : elle décide du statut de la question d'origine */
        answers.forEach(function (a) { if (a.q === orig) { a.statut = ok ? 'aide' : 'revoir'; a.ok = ok; a.var = { q: q, ok: ok, rep: rep }; } });
      } else {
        answers.push({ q: q, ok: ok, statut: ok ? 'seul' : 'revoir', rep: rep });
        if (isFlash) noteRev(q, ok);
      }
      if (inp) { inp.disabled = true; inp.classList.add(ok ? 'is-ok' : 'is-ko'); var pd = $body.querySelector('.qz-pad'); if (pd) pd.hidden = true; }
      var good = q.type === 'saisie' ? (q.aff || q.rep[0]) : q.choix[q.bonne];
      var revient = lad && !ok && !orig && q.variante;
      if (revient) { var w = {}; for (var k in q.variante) w[k] = q.variante[k]; w._var = q; qs.push(w); }
      fb.hidden = false; fb.className = 'qz-fb ' + (ok ? 'qz-fb--ok' : 'qz-fb--ko');
      fb.innerHTML = '<p class="qz-fb-t">' + (ok ? 'Bonne réponse' + NB + '!' + (orig ? ' La notion est acquise, avec aide.' : '') : (rep ? 'Pas tout à fait.' : 'Voici la réponse.') + ' Réponse attendue' + NB + ': ' + md(good)) + '</p>' +
        (!ok && lad && (orig || q).methode ? '<p class="qz-fb-m"><span aria-hidden="true">🧭</span> <b>Méthode' + NB + ':</b> ' + md((orig || q).methode) + '</p>' : '') +
        (q.expl ? '<p class="qz-fb-e">' + md(q.expl) + '</p>' : '') +
        (revient ? '<p class="qz-fb-j"><span aria-hidden="true">↻</span> Cette notion reviendra, sous une autre forme, à la fin de la série.</p>' : '');
      var enc = E(), ph = enc ? (ok ? enc.ok({ into: fb, announce: false }) : enc.ko({ into: fb, hint: 'correction', announce: false })) : '';
      say((ok ? 'Bonne réponse' + NB + '!' : (rep ? 'Pas tout à fait.' : 'Voici la réponse.') + ' Réponse attendue' + NB + ': ' + speak(good) + '.' + (lad && (orig || q).methode ? ' Méthode : ' + speak((orig || q).methode) : '')) + (ph ? ' ' + ph : ''));
      $foot.innerHTML = '';
      var last = i === qs.length - 1;
      var nx = btn(last ? 'Voir le bilan' : 'Question suivante', 'btn btn--sm qz-main', suivante);
      $foot.appendChild(nx);
      setProgress(Math.min(i + 1, n0), n0, orig ? 'Question reprise' : 'Question ' + (i + 1) + ' / ' + n0);
      setTimeout(function () { nx.focus({ preventScroll: true }); if (fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); }, 30);
    }
    run.onKey = function (e) {
      if (e.target && e.target.tagName === 'INPUT') return;
      var n = '1234'.indexOf(e.key); if (n < 0) n = 'abcd'.indexOf((e.key || '').toLowerCase());
      if (n >= 0 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var cs = $body.querySelectorAll('.qz-choice'); if (cs[n] && !cs[n].disabled) { e.preventDefault(); cs[n].click(); cs[n].focus(); }
      }
    };
    var keyBase = run.onKey;
    function end() {
      stopTimer();
      run.onKey = keyBase;
      var el0 = (Date.now() - t0) / 1000, n = n0;
      var seul = answers.filter(function (a) { return a.statut === 'seul'; }).length, aide = answers.filter(function (a) { return a.statut === 'aide'; }).length;
      var rec = record(act, seul, n);
      var extra = '';
      if (isFlash && dureeMax) {
        if (doneInTime === null) extra = 'Terminé en ' + dur(el0) + ', avant la fin des 5' + NB + 'minutes.';
        else {
          var okIn = answers.slice(0, doneInTime).filter(function (a) { return a.statut === 'seul'; }).length;
          extra = 'En 5' + NB + 'min, tu as répondu à ' + Math.min(doneInTime, n) + ' question' + (doneInTime > 1 ? 's' : '') + ' sur ' + n + ' (' + okIn + ' juste' + (okIn > 1 ? 's' : '') + '). Tu as tout fini en ' + dur(el0) + '.';
        }
      }
      var verified = false, passMsg = '';
      if (isFinal) {
        var seuil = DATA.qcm_final.seuil || Math.ceil(0.75 * n);
        if (seul >= seuil) { verified = markVerified(); passMsg = 'QCM final réussi (seuil' + NB + ': ' + seuil + '/' + n + ').' + (verified ? ' L\'étape «' + NB + 'J\'ai vérifié mes acquis' + NB + '» est cochée dans Ma progression.' : ''); }
        else passMsg = 'Seuil de réussite' + NB + ': ' + seuil + '/' + n + '. Corrige tes erreurs avec l\'aide ci-dessous, puis retente ta chance' + NB + ': tu vas progresser.';
      }
      var ladder = answers.some(function (a) { return hasLadder(a.q) || flashLadder(a.q); });
      bilan(act, seul, n, extra, passMsg, rec, isFinal ? answers : answers.filter(function (a) { return a.statut !== 'seul'; }), isFinal, isFinal && seul >= (DATA.qcm_final.seuil || 9), ladder ? { seul: seul, aide: aide } : null);
    }
    show();
  }

  /* Rattrapage du QCM final : chaque question manquée est reprise avec l'échelle d'aide. */
  function rattrapage(act, liste, retour) {
    var k = 0, res = [];
    run = { act: act };
    function une() {
      var a = liste[k], q = a.q, pre = a.rep ? q.choix.indexOf(a.rep) : -1;
      ladderQ(q, { rattrapage: true, pre: pre >= 0 ? pre : null, progress: [k, liste.length, 'Correction ' + (k + 1) + ' / ' + liste.length], next: k === liste.length - 1 ? 'Voir le résultat' : 'Erreur suivante' }, function (statut) {
        res.push(statut); k++;
        if (k < liste.length) { une(); scrollTop(); } else fin();
      });
    }
    function fin() {
      var ok = res.filter(function (s) { return s === 'aide'; }).length;
      setProgress(liste.length, liste.length, 'Correction terminée');
      $body.innerHTML = ''; $foot.innerHTML = ''; $body.tabIndex = 0;
      var h = el('div', 'qz-score', '<p class="qz-score-n"><b>' + ok + '</b><span>/' + liste.length + '</span></p><div><p class="qz-score-m">' +
        (ok === liste.length ? 'Toutes tes erreurs sont corrigées' + NB + '! Un nouvel essai t\'attend.' : 'Erreurs corrigées avec aide' + NB + ': ' + ok + ' sur ' + liste.length + '. Relis les corrections, puis retente le QCM final.') + '</p>' +
        '<p class="qz-score-x">Le score du QCM final ne change pas' + NB + ': il compte ce que tu as réussi sans aide. Un nouvel essai, et il monte.</p></div>');
      $body.appendChild(h);
      $foot.appendChild(btn('Fermer', 'btn btn--ghost btn--sm', close));
      var again = btn('Retenter le QCM final', 'btn btn--sm qz-main', function () { scrollTop(); start(act); });
      $foot.appendChild(again);
      say('Correction terminée : ' + ok + ' sur ' + liste.length + ' réussies avec aide.');
      setTimeout(function () { again.focus({ preventScroll: true }); }, 30);
    }
    une();
  }

  function startTrous(d) {
    var texts = draw('trous', d.textes, d.servir || 4), i = 0, good = 0, total = 0, aideT = 0, wrong = [], anyLadder = false;
    run = { act: 'trous' };
    function show() {
      var T = texts[i], lad = !!(T.indices && T.indices.length);
      if (lad) anyLadder = true;
      setProgress(i, texts.length, 'Texte ' + (i + 1) + ' / ' + texts.length);
      $body.innerHTML = ''; $foot.innerHTML = '';
      $body.appendChild(el('h3', 'qz-ttitle', md(T.titre || 'Complète')));
      var holes = [], html = '', src = String(T.texte), inMath = false, mathBuf = '', txtBuf = '';
      function flushTxt() { if (txtBuf) { html += esc(txtBuf).replace(/\n/g, '<br>'); txtBuf = ''; } }
      function flushMath() { if (mathBuf.trim()) html += tex(mathBuf); mathBuf = ''; }
      var k = 0;
      while (k < src.length) {
        if (src.substr(k, 2) === '{{') {
          var e = src.indexOf('}}', k);
          var reps = src.slice(k + 2, e).split('|');
          if (inMath) flushMath(); else flushTxt();
          var n = holes.length;
          holes.push({ rep: reps, math: inMath, essais: 0, fini: false, statut: null, aide: false });
          var w = Math.max(3, Math.min(16, reps[0].replace(/\\[a-z]+/g, 'x').length + 1));
          html += '<span class="qz-hole"><input class="qz-input qz-input--hole" type="text" data-h="' + n + '" style="--w:' + w + 'ch" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Case ' + (n + 1) + '"></span>';
          k = e + 2; continue;
        }
        var c = src[k];
        if (c === '$') { if (inMath) { flushMath(); inMath = false; } else { flushTxt(); inMath = true; } k++; continue; }
        if (inMath) mathBuf += c; else txtBuf += c;
        k++;
      }
      if (inMath) flushMath(); else flushTxt();
      var lastInp = null;
      var pad = mathPad(function () { return lastInp; });
      $body.appendChild(pad);
      var p = el('div', 'qz-ttext', html); $body.appendChild(p);
      var inputs = p.querySelectorAll('input');
      function prochaine(apres) {
        for (var j = 0; j < inputs.length; j++) { var x = (apres + 1 + j) % inputs.length; if (!holes[x].fini) return inputs[x]; }
        return null;
      }
      inputs.forEach(function (inp, n) {
        inp.addEventListener('focus', function () { lastInp = inp; });
        inp.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); var nx = null; for (var j = n + 1; j < inputs.length; j++) if (!holes[j].fini) { nx = inputs[j]; break; } if (nx) nx.focus(); else check(); }
        });
        inp.addEventListener('input', function () { inp.classList.remove('is-ko'); });
      });
      lastInp = inputs[0];
      var fb = el('div', 'qz-fb'); fb.hidden = true; $body.appendChild(fb);
      $body.appendChild(el('p', 'qz-hint', lad ? '<kbd>Entrée</kbd> passe à la case suivante. Seules les cases fausses sont signalées.' : '<kbd>Entrée</kbd> passe au trou suivant.'));
      var checked = false;
      function sol(n) {
        var h = holes[n], s = el('span', 'qz-sol', '<span class="sr-only">Réponse attendue' + NB + ': ' + esc(h.math ? speakTex(h.rep[0]) : h.rep[0]) + '</span><span aria-hidden="true">' + (h.math ? tex(h.rep[0]) : esc(h.rep[0])) + '</span>');
        inputs[n].parentNode.appendChild(s);
      }
      function indice(n) {
        var h = holes[n], inp = inputs[n], id = 'qz-ind-' + i + '-' + n, s = doc.getElementById(id);
        if (!T.indices || !T.indices[n]) return false;
        if (!s) { s = el('span', 'qz-trou-ind', '<span aria-hidden="true">💡 </span>' + md(T.indices[n])); s.id = id; inp.parentNode.appendChild(s); inp.setAttribute('aria-describedby', id); }
        h.aide = true; return true;
      }
      function verrouiller(n, statut) {
        var h = holes[n], inp = inputs[n];
        h.fini = true; h.statut = statut; inp.disabled = true;
        inp.classList.remove('is-ko'); inp.classList.add(statut === 'revoir' ? 'is-ko' : 'is-ok');
        var ind = doc.getElementById('qz-ind-' + i + '-' + n); if (ind && statut !== 'revoir') ind.classList.add('is-vu');
        if (statut === 'revoir') sol(n);
      }
      function check() {
        if (!lad) return checkSimple();
        var nouv = 0, faux = [];
        inputs.forEach(function (inp, n) {
          var h = holes[n]; if (h.fini) return;
          if (accept(inp.value, { rep: h.rep })) { verrouiller(n, h.essais === 0 && !h.aide ? 'seul' : 'aide'); nouv++; return; }
          h.essais++;
          if (h.essais >= 2) verrouiller(n, 'revoir');
          else { inp.classList.add('is-ko'); indice(n); faux.push(n); }
        });
        var reste = holes.filter(function (h) { return !h.fini; }).length;
        if (!reste) return finTexte();
        fb.hidden = false; fb.className = 'qz-fb qz-fb--ko';
        var justes = holes.filter(function (h) { return h.fini && h.statut !== 'revoir'; }).length;
        fb.innerHTML = '<p class="qz-fb-t">' + justes + ' case' + (justes > 1 ? 's' : '') + ' juste' + (justes > 1 ? 's' : '') + ', gardée' + (justes > 1 ? 's' : '') + '. Corrige ' + (reste > 1 ? 'les ' + reste + ' cases marquées' : 'la case marquée') + NB + ': un indice est écrit dessous.</p>';
        say(justes + ' cases justes. ' + reste + ' case' + (reste > 1 ? 's' : '') + ' à corriger, avec un indice.');
        var f = prochaine(-1); if (f) setTimeout(function () { f.focus({ preventScroll: true }); try { f.select(); } catch (x) {} }, 30);
      }
      function bloquer() {
        var cible = lastInp && !holes[+lastInp.getAttribute('data-h')].fini ? lastInp : prochaine(-1);
        if (!cible) return;
        var n = +cible.getAttribute('data-h'), h = holes[n];
        if (!h.aide && T.indices && T.indices[n]) { indice(n); say('Indice pour la case ' + (n + 1) + ' : ' + speak(T.indices[n])); }
        else { verrouiller(n, 'revoir'); say('Réponse de la case ' + (n + 1) + ' affichée.'); if (!holes.filter(function (x) { return !x.fini; }).length) return finTexte(); }
        var f = holes[n].fini ? prochaine(n) : cible; if (f) f.focus({ preventScroll: true });
      }
      function finTexte() {
        if (checked) return; checked = true;
        var seul = holes.filter(function (h) { return h.statut === 'seul'; }).length, ai = holes.filter(function (h) { return h.statut === 'aide'; }).length, nb = holes.length;
        good += seul; aideT += ai; total += nb; pad.hidden = true;
        if (seul < nb) wrong.push({ T: T, ok: seul, n: nb, aide: ai });
        fb.hidden = false; fb.className = 'qz-fb ' + (seul === nb ? 'qz-fb--ok' : 'qz-fb--ko');
        fb.innerHTML = '<p class="qz-fb-t">' + (seul === nb ? 'Tout juste du premier coup' + NB + '!' : 'Texte terminé' + NB + ': ' + seul + ' case' + (seul > 1 ? 's' : '') + ' réussie' + (seul > 1 ? 's' : '') + ' sans aide, ' + ai + ' avec aide' + (nb - seul - ai ? ', ' + (nb - seul - ai) + ' à revoir (réponse en vert)' : '') + '.') + '</p>' +
          (T.expl ? '<p class="qz-fb-e">' + md(T.expl) + '</p>' : '');
        var enc = E(), ph = enc ? (seul + ai === nb ? enc.ok({ into: fb, announce: false }) : enc.ko({ into: fb, hint: 'correction', announce: false })) : '';
        say(seul + ' sur ' + nb + ' sans aide, ' + ai + ' avec aide' + (ph ? '. ' + ph : ''));
        $foot.innerHTML = '';
        var last = i === texts.length - 1;
        var nx = btn(last ? 'Voir le bilan' : 'Texte suivant', 'btn btn--sm qz-main', function () { i++; if (i < texts.length) { show(); scrollTop(); } else end(); });
        $foot.appendChild(nx);
        setProgress(i + 1, texts.length, 'Texte ' + (i + 1) + ' / ' + texts.length);
        setTimeout(function () { nx.focus({ preventScroll: true }); if (fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }, 30);
      }
      function checkSimple() {
        if (checked) return; checked = true;
        var ok = 0;
        inputs.forEach(function (inp, n) {
          var h = holes[n], r = accept(inp.value, { rep: h.rep });
          inp.disabled = true; inp.classList.add(r ? 'is-ok' : 'is-ko');
          if (r) ok++; else sol(n);
        });
        good += ok; total += inputs.length; pad.hidden = true;
        if (ok < inputs.length) wrong.push({ T: T, ok: ok, n: inputs.length });
        fb.hidden = false; fb.className = 'qz-fb ' + (ok === inputs.length ? 'qz-fb--ok' : 'qz-fb--ko');
        fb.innerHTML = '<p class="qz-fb-t">' + ok + ' trou' + (ok > 1 ? 's' : '') + ' juste' + (ok > 1 ? 's' : '') + ' sur ' + inputs.length + (ok === inputs.length ? NB + '!' : '. Les réponses attendues sont affichées en vert.') + '</p>' +
          (T.expl ? '<p class="qz-fb-e">' + md(T.expl) + '</p>' : '');
        var enc = E(), ph = enc ? (ok === inputs.length ? enc.ok({ into: fb, announce: false }) : enc.ko({ into: fb, hint: 'correction', announce: false })) : '';
        say(ok + ' sur ' + inputs.length + (ph ? '. ' + ph : ''));
        $foot.innerHTML = '';
        var last = i === texts.length - 1;
        var nx = btn(last ? 'Voir le bilan' : 'Texte suivant', 'btn btn--sm qz-main', function () { i++; if (i < texts.length) { show(); scrollTop(); } else end(); });
        $foot.appendChild(nx);
        setProgress(i + 1, texts.length, 'Texte ' + (i + 1) + ' / ' + texts.length);
        setTimeout(function () { nx.focus({ preventScroll: true }); if (fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }, 30);
      }
      if (lad) $foot.appendChild(btn('<span aria-hidden="true">✋</span> Je bloque', 'btn btn--ghost btn--sm qz-bloque', bloquer));
      $foot.appendChild(btn('Vérifier', 'btn btn--sm qz-main', check));
      setTimeout(function () { if (inputs[0]) inputs[0].focus({ preventScroll: true }); }, 30);
    }
    function end() {
      var rec = record('trous', good, total);
      bilan('trous', good, total, 'Sur ' + texts.length + ' textes.', '', rec, wrong.map(function (w) { return { T: w.T, ok: false, info: w.ok + '/' + w.n, aide: w.aide }; }), false, false, anyLadder ? { seul: good, aide: aideT, cases: true } : null);
    }
    show();
  }

  function bilan(act, score, n, extra, passMsg, record, review, isFinal, passed, deux) {
    setProgress(n, n, 'Bilan');
    var r = n ? (deux ? deux.seul / n : score / n) : 0;   /* le message suit ce qui est réussi sans aide */
    var msg = r >= .9 ? 'Excellent' + NB + '! Tu maîtrises ces notions.' : r >= .7 ? 'Très bien' + NB + '! Encore un petit effort pour tout réussir.' :
      r >= .5 ? 'C\'est en bonne voie. Regarde les corrections et recommence.' : 'Courage' + NB + ': relis le cours, puis recommence. Chaque essai te fait progresser.';
    $body.innerHTML = ''; $foot.innerHTML = '';
    $body.tabIndex = 0; /* bilan parfois long : zone défilable atteignable au clavier (flèches) */
    var u = deux && deux.cases ? 'case' : 'question';
    var head = el('div', 'qz-score' + (isFinal ? (passed ? ' is-pass' : ' is-fail') : '') + (deux ? ' qz-score--2' : ''),
      (deux ? '<p class="qz-score-2" role="group" aria-label="Score"><span class="qz-s2 qz-s2--seul"><b>' + deux.seul + '</b><small>/' + n + '</small><em>sans aide</em></span>' +
        '<span class="qz-s2 qz-s2--aide"><b>' + deux.aide + '</b><small>/' + n + '</small><em>avec aide</em></span></p>'
        : '<p class="qz-score-n"><b>' + score + '</b><span>/' + n + '</span></p>') +
      '<div><p class="qz-score-m">' + esc(msg) + '</p>' +
      (record ? '<p class="qz-record">Nouveau meilleur score' + NB + '!</p>' : '') +
      (deux && n - deux.seul - deux.aide > 0 ? '<p class="qz-score-x">' + (n - deux.seul - deux.aide) + ' ' + u + (n - deux.seul - deux.aide > 1 ? 's' : '') + ' à revoir' + NB + ': ' + (n - deux.seul - deux.aide > 1 ? 'leur correction est ci-dessous.' : 'sa correction est ci-dessous.') + '</p>' : '') +
      (extra ? '<p class="qz-score-x">' + esc(extra) + '</p>' : '') +
      (passMsg ? '<p class="qz-score-x qz-pass">' + esc(passMsg) + '</p>' : '') + '</div>');
    $body.appendChild(head);
    if (act === 'flash') head.querySelector('div').appendChild(el('p', 'qz-score-x', 'Ces questions reviendront au bon moment dans <a href="/reviser/">Mes révisions du jour</a>.'));
    var enc = E(), eb = enc ? enc.bilan({ key: 'quiz/' + SID + '/' + act, score: score, total: n, into: head.querySelector('div'), announce: false, noHead: true }) : null;
    var aRattraper = isFinal ? review.filter(function (a) { return !a.ok && hasLadder(a.q); }) : [];
    if (review.length) {
      $body.appendChild(el('h3', 'qz-rev-t', isFinal ? 'Correction détaillée' : (act === 'trous' ? 'Textes à revoir' : 'Tes erreurs, corrigées')));
      var ol = el('ol', 'qz-rev');
      review.forEach(function (a) {
        var li = el('li', a.ok ? 'is-ok' : 'is-ko');
        if (a.T) {
          li.innerHTML = '<p class="qz-rev-q"><b>' + md(a.T.titre || '') + '</b> — ' + esc(a.info) + ' juste(s) du premier coup' + (a.aide ? ', ' + a.aide + ' avec aide' : '') + '</p><p class="qz-rev-a">' + md(a.T.texte.replace(/\{\{([^|}]*)[^}]*\}\}/g, '⟦$1⟧')) + '</p>' + (a.T.expl ? '<p class="qz-rev-e">' + md(a.T.expl) + '</p>' : '');
          li.querySelectorAll('.qz-rev-a').forEach(function (p) { p.innerHTML = p.innerHTML.replace(/⟦/g, '<mark>').replace(/⟧/g, '</mark>'); });
        } else {
          var q = a.q, good = q.type === 'saisie' ? (q.aff || q.rep[0]) : q.choix[q.bonne];
          var tag = a.statut ? tagStatut(a.statut) : '<span class="qz-tag ' + (a.ok ? 'ok' : 'ko') + '">' + (a.ok ? 'Juste' : 'À revoir') + '</span>';
          li.innerHTML = '<p class="qz-rev-q">' + md(q.q) + '</p>' +
            '<p class="qz-rev-a">' + tag + ' ' +
            (a.ok && a.statut !== 'aide' ? 'Ta réponse' + NB + ': ' + md(good) : (a.rep ? 'Ta réponse' + NB + ': <s>' + (q.type === 'saisie' ? esc(a.rep) : md(a.rep)) + '</s> · ' : '') + 'Réponse attendue' + NB + ': <b>' + md(good) + '</b>') + '</p>' +
            (!a.ok && q.erreurs && a.rep && q.choix && q.choix.indexOf(a.rep) >= 0 && q.erreurs[q.choix.indexOf(a.rep)] ? '<p class="qz-rev-e"><b>Pourquoi ce n\'est pas ça' + NB + ':</b> ' + md(q.erreurs[q.choix.indexOf(a.rep)]) + '</p>' : '') +
            (q.correction && !a.ok ? '<p class="qz-rev-e">' + md(q.correction) + '</p>' : q.expl ? '<p class="qz-rev-e">' + md(q.expl) + '</p>' : '') +
            (q.methode && a.statut !== 'seul' ? '<p class="qz-rev-e"><b>Méthode' + NB + ':</b> ' + md(q.methode) + '</p>' : '');
        }
        ol.appendChild(li);
      });
      $body.appendChild(ol);
    } else {
      $body.appendChild(el('p', 'qz-msg qz-msg--ok', 'Aucune erreur' + NB + ': bravo' + NB + '!'));
    }
    $foot.appendChild(btn('Fermer', 'btn btn--ghost btn--sm', close));
    var again;
    if (aRattraper.length) {
      $foot.appendChild(btn('Recommencer', 'btn btn--ghost btn--sm', function () { scrollTop(); start(act); }));
      again = btn('Corriger mes ' + aRattraper.length + ' erreur' + (aRattraper.length > 1 ? 's' : '') + ' avec de l\'aide', 'btn btn--sm qz-main', function () { scrollTop(); rattrapage(act, aRattraper); });
    } else again = btn('Recommencer (nouveau tirage)', 'btn btn--sm qz-main', function () { scrollTop(); start(act); });
    $foot.appendChild(again);
    say('Bilan : ' + (deux ? deux.seul + ' sur ' + n + ' sans aide, ' + deux.aide + ' avec aide' : score + ' sur ' + n) + (eb ? '. ' + eb.text : ''));
    scrollTop();
    try { window.dispatchEvent(new CustomEvent('sigma-quiz-fin', { detail: { sid: SID, act: act, seul: deux ? deux.seul : score, aide: deux ? deux.aide : 0, total: n } })); } catch (x) {}
    setTimeout(function () { again.focus({ preventScroll: true }); }, 30);
  }

  /* ── Branchement des cartes ─────────────────────────────────────── */
  /* Page de classe (révisions) : rien n'est téléchargé à l'ouverture de la page. Les quiz des chapitres et KaTeX
     sont demandés dès que l'élève s'approche du bouton (survol, focus, toucher), sinon au clic. */
  function warm() { loadData().catch(function () {}); needKatex(); }
  doc.querySelectorAll('[data-qz-open]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); open(b.getAttribute('data-qz-open'), b); });
    if (LIST.length) ['pointerenter', 'pointerdown', 'focus'].forEach(function (ev) { b.addEventListener(ev, warm, { once: true, passive: true }); });
  });
  paintBest();
  window.addEventListener('storage', function (e) { if (e.key === SKEY) paintBest(); });
  /* Les cartes de la page de classe ne citent que des fichiers existants (liste construite par le site) : pas de vérification préalable. */
  if (LIST.length) return;
  /* Chapitre : KaTeX chargé dès maintenant s'il manque, pour que la première activité s'ouvre sans attente. */
  if ('requestIdleCallback' in window) window.requestIdleCallback(needKatex); else setTimeout(needKatex, 300);
  /* N'affiche que les activités présentes dans le fichier (les autres cartes sont masquées). */
  loadData().then(function (d) {
    var any = false;
    doc.querySelectorAll('[data-qz-open]').forEach(function (b) {
      var a = b.getAttribute('data-qz-open'), ok = !!(d[a] && ((d[a].questions && d[a].questions.length) || (d[a].textes && d[a].textes.length)));
      var item = b.closest('[data-qz-item]') || b;
      item.hidden = !ok; if (ok) any = true;
    });
    doc.querySelectorAll('[data-qz-block]').forEach(function (x) { x.hidden = !any; });
  }).catch(function () {});
})();
