/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « L'atelier » : moteur de jeux d'activités (v2)
   noyau.js : outils DOM/SVG, écriture mathématique, sons, stockage,
   thème, animation, personnage, carte des niveaux, déroulé d'un niveau.
   Aucune dépendance. Les mécaniques (tuiles, curseurs, courbe, axe,
   chaîne, chrono) sont dans des fichiers voisins qui complètent
   window.Atelier.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier = window.Atelier || {};
  var doc = document, NS = 'http://www.w3.org/2000/svg';

  /* ---------- DOM / SVG ---------- */
  A.el = function (tag, cls, html, attrs) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };
  A.svg = function (tag, attrs, parent) {
    var e = doc.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  A.attr = function (e, attrs) { for (var k in attrs) e.setAttribute(k, attrs[k]); return e; };
  A.bouton = function (html, cls, fn, attrs) {
    var b = A.el('button', 'at-b ' + (cls || ''), html, attrs);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  };
  A.esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  /* point du pointeur dans le repère d'un SVG */
  A.ptSVG = function (svg, cx, cy) {
    var m = svg.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    var p = svg.createSVGPoint(); p.x = cx; p.y = cy;
    p = p.matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  /* ---------- nombres ---------- */
  A.nb = function (v, dec) {
    if (dec != null) v = Math.round(v * Math.pow(10, dec)) / Math.pow(10, dec);
    return String(v).replace('-', '\u2212').replace('.', ',');
  };
  A.lireNombre = function (s) {
    s = String(s).replace(/\s+/g, '').replace(/[\u2212\u2013]/g, '-').replace(/,/g, '.');
    var m = /^([+-]?\d+(?:\.\d+)?)(?:\/([+-]?\d+(?:\.\d+)?))?$/.exec(s);
    if (!m) return NaN;
    var v = parseFloat(m[1]);
    if (m[2] !== undefined) { var d = parseFloat(m[2]); if (d === 0) return NaN; v /= d; }
    return v;
  };

  /* ---------- écriture mathématique : sous-ensemble LaTeX → HTML ---------- */
  function groupe(s, i) {
    var d = 0;
    for (var k = i; k < s.length; k++) {
      if (s[k] === '{') d++;
      else if (s[k] === '}') { d--; if (!d) return [s.slice(i + 1, k), k + 1]; }
    }
    return [s.slice(i + 1), s.length];
  }
  var MACROS = { '\\ldots': ['…', 0], '\\quad': ['\u2003', 0], '\\times': ['×', 1], '\\iff': ['⟺', 1], '\\neq': ['≠', 1],
    '\\geq': ['⩾', 1], '\\leq': ['⩽', 1], '\\approx': ['≈', 1], '\\cdot': ['·', 1], '\\square': ['<span class="at-trou"></span>', 0] };
  function maths(s) {
    var out = '', i = 0, op = true;
    function bin(c) { out += op ? c : '\u2009' + c + '\u2009'; op = true; }
    while (i < s.length) {
      var c = s[i], mac = null;
      if (c === '\\') {
        if (s.startsWith('\\frac', i)) {
          var g1 = groupe(s, i + 5), g2 = groupe(s, g1[1]);
          out += '<span class="fr"><span>' + maths(g1[0]) + '</span><span>' + maths(g2[0]) + '</span></span>';
          i = g2[1]; op = false; continue;
        }
        if (s.startsWith('\\c{', i)) { /* \c{classe}{contenu} : morceau coloré */
          var h1 = groupe(s, i + 2), h2 = groupe(s, h1[1]);
          out += '<span class="at-c-' + h1[0] + '">' + maths(h2[0]) + '</span>';
          i = h2[1]; op = false; continue;
        }
        for (var k in MACROS) if (s.startsWith(k, i)) { mac = k; break; }
        if (mac) { out += MACROS[mac][1] ? '\u2009' + MACROS[mac][0] + '\u2009' : MACROS[mac][0]; op = !!MACROS[mac][1]; i += mac.length; continue; }
        i++; continue;
      }
      if (c === ' ') { i++; continue; }
      if (c === '^') {
        if (s[i + 1] === '{') { var g = groupe(s, i + 1); out += '<sup>' + maths(g[0]) + '</sup>'; i = g[1]; }
        else { out += '<sup>' + maths(s[i + 1]) + '</sup>'; i += 2; }
        op = false; continue;
      }
      if (c === '-') { bin('\u2212'); i++; continue; }
      if (c === '+' || c === '=') { bin(c); i++; continue; }
      if (c === '<' || c === '>') { bin(c === '<' ? '&lt;' : '&gt;'); i++; continue; }
      if (c === '*') { bin('×'); i++; continue; }
      if (c === '(' || c === '[') { out += c; op = true; i++; continue; }
      if (c === '{' || c === '}') { i++; continue; }
      if (c === ')' || c === ']') { out += c; op = false; i++; continue; }
      if (/[a-z]/.test(c)) { out += '<i>' + c + '</i>'; op = false; i++; continue; }
      if (/[A-Z]/.test(c)) {
        var r = /^[A-Z]+/.exec(s.slice(i))[0];
        out += r.length === 1 ? '<i>' + r + '</i>' : r; op = false; i += r.length; continue;
      }
      if (c === ',' || c === ';') { out += c + (c === ';' ? '\u2009' : ''); i++; continue; }
      if (c === '/') { out += '/'; op = true; i++; continue; }
      out += A.esc(c); op = false; i++;
    }
    return out;
  }
  A.maths = maths;
  A.fmt = function (t) {
    return String(t == null ? '' : t).split('$').map(function (p, k) {
      if (k % 2) return '<span class="m">' + maths(p) + '</span>';
      return A.esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    }).join('');
  };
  A.m = function (s) { return '<span class="m">' + maths(s) + '</span>'; };

  /* ---------- mouvement ---------- */
  A.reduit = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  A.ease = {
    sortie: function (t) { return 1 - Math.pow(1 - t, 3); },
    entree: function (t) { return t * t * t; },
    ressort: function (t) { var c = 1.70158 * 1.3; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    douce: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  };
  /* tween(durée ms, f(progression 0..1), fin, courbe) → fonction d'arrêt */
  A.tween = function (duree, f, fin, courbe) {
    courbe = courbe || A.ease.sortie;
    if (A.reduit || duree <= 0) { f(1); if (fin) fin(); return function () {}; }
    var t0 = null, stop = false;
    function pas(t) {
      if (stop) return;
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / duree);
      f(courbe(p));
      if (p < 1) requestAnimationFrame(pas); else if (fin) fin();
    }
    requestAnimationFrame(pas);
    return function () { stop = true; };
  };
  A.attendre = function (ms, f) { return setTimeout(f, A.reduit ? Math.min(ms, 60) : ms); };
  A.secouer = function (e) {
    if (A.reduit || !e) return;
    e.classList.remove('at-secoue'); void e.getBoundingClientRect(); e.classList.add('at-secoue');
    setTimeout(function () { e.classList.remove('at-secoue'); }, 500);
  };

  /* ---------- hasard reproductible (v3) : même graine → même niveau pour toute la classe ---------- */
  A.fnv = function (str) { var h = 0x811c9dc5; str = unescape(encodeURIComponent(String(str))); for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
  A.rng = function (graine) {
    var s = graine >>> 0;
    var f = function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.entier = function (a, b) { return a + Math.floor(f() * (b - a + 1)); };
    f.choix = function (l) { return l[Math.floor(f() * l.length)]; };
    f.melanger = function (l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; };
    return f;
  };
  A.aujourdhui = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };

  /* ---------- stockage (le jeu fonctionne sans) ---------- */
  var CLE = 'sigma-atelier-v1', CLE_SON = 'sigma-jumeaux-son';
  A.store = {
    lire: function (id) { try { var s = JSON.parse(localStorage.getItem(CLE) || '{}') || {}; return s[id] || {}; } catch (e) { return {}; } },
    ecrire: function (id, v) {
      try { var s = JSON.parse(localStorage.getItem(CLE) || '{}') || {}; s[id] = v; localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {}
    }
  };

  /* ---------- sons synthétisés (Web Audio, aucun fichier) ---------- */
  /* son coupé par défaut (v3) : il ne s'active que si l'élève l'a choisi */
  var actif = false; try { actif = localStorage.getItem(CLE_SON) === '1'; } catch (e) {}
  var ac = null, bruitBuf = null;
  function ctx() {
    if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
    if (ac.state === 'suspended') try { ac.resume(); } catch (e) {}
    return ac;
  }
  function bruit(a) {
    if (bruitBuf) return bruitBuf;
    bruitBuf = a.createBuffer(1, a.sampleRate * 0.6, a.sampleRate);
    var d = bruitBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return bruitBuf;
  }
  function ton(a, f, t, dur, type, vol, f2) {
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function souffle(a, t, dur, freq, vol, q) {
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = bruit(a); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1.2;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + dur + 0.02);
  }
  var SONS = {
    prise: function (a, t) { ton(a, 520, t, 0.07, 'sine', 0.05, 700); },
    pose: function (a, t) { souffle(a, t, 0.05, 2400, 0.25, 3); ton(a, 180, t, 0.09, 'sine', 0.12, 120); },        /* « clac » de céramique */
    refus: function (a, t) { ton(a, 300, t, 0.12, 'sine', 0.05, 250); ton(a, 250, t + 0.09, 0.14, 'sine', 0.04, 210); },
    ok: function (a, t) { ton(a, 660, t, 0.16); ton(a, 990, t + 0.08, 0.22); },
    ko: function (a, t) { ton(a, 330, t, 0.2, 'sine', 0.05); ton(a, 294, t + 0.11, 0.24, 'sine', 0.04); },
    clic: function (a, t) { ton(a, 1200, t, 0.03, 'square', 0.015); },
    tic: function (a, t) { ton(a, 1800, t, 0.02, 'sine', 0.02); },
    casse: function (a, t) { souffle(a, t, 0.5, 700, 0.35, 0.6); ton(a, 220, t, 0.45, 'sawtooth', 0.04, 55); ton(a, 1400, t + 0.05, 0.08, 'square', 0.02, 900); },
    saut: function (a, t) { ton(a, 300, t, 0.18, 'triangle', 0.06, 900); },
    chute: function (a, t) { ton(a, 700, t, 0.5, 'triangle', 0.05, 90); },
    balise: function (a, t) { ton(a, 880, t, 0.06, 'triangle', 0.05); ton(a, 1320, t + 0.05, 0.1, 'triangle', 0.04); },
    souffle: function (a, t) { souffle(a, t, 0.25, 900, 0.08, 0.7); },
    fanfare: function (a, t) { [523, 659, 784, 1047].forEach(function (f, k) { ton(a, f, t + k * 0.11, 0.32, 'triangle', 0.07); }); ton(a, 1568, t + 0.5, 0.6, 'sine', 0.04); },
    etoile: function (a, t) { ton(a, 1175, t, 0.25, 'sine', 0.06); ton(a, 1760, t + 0.04, 0.3, 'sine', 0.03); },
    /* v3 : sons musicaux (gamme pentatonique de do, les combos montent la gamme) */
    piece: function (a, t) { ton(a, 1568, t, 0.07, 'square', 0.025); ton(a, 2093, t + 0.06, 0.16, 'square', 0.02); },
    woosh: function (a, t) { souffle(a, t, 0.35, 1200, 0.18, 0.8); },
    boing: function (a, t) { ton(a, 160, t, 0.25, 'sine', 0.14, 420); },
    oups: function (a, t) { ton(a, 900, t, 0.55, 'sine', 0.06, 160); ton(a, 1350, t + 0.02, 0.5, 'sine', 0.015, 240); },
    tambour: function (a, t) { souffle(a, t, 0.08, 180, 0.5, 0.7); ton(a, 110, t, 0.12, 'sine', 0.15, 60); },
    go: function (a, t) { ton(a, 784, t, 0.12, 'square', 0.03); ton(a, 1047, t + 0.1, 0.3, 'square', 0.03); },
    fusion: function (a, t) { [523, 784, 1047, 1319, 1568].forEach(function (f, k) { ton(a, f, t + k * 0.05, 0.4 - k * 0.04, 'sine', 0.05); }); },
    tampon: function (a, t) { souffle(a, t, 0.09, 300, 0.6, 0.5); ton(a, 90, t, 0.18, 'sine', 0.2, 50); }
  };
  var PENTA = [0, 2, 4, 7, 9];
  /* note(degré) : degré 0 = do4 ; 5 = do5 … */
  function note(a, t, deg, type, dur, vol) {
    var o = Math.floor(deg / 5), k = ((deg % 5) + 5) % 5, f = 261.63 * Math.pow(2, o + PENTA[k] / 12);
    ton(a, f, t, dur || 0.22, type || 'triangle', vol || 0.07); ton(a, f * 2, t + 0.005, (dur || 0.22) * 0.6, 'sine', (vol || 0.07) * 0.25);
  }
  A.son = {
    actif: function () { return actif; },
    basculer: function () { actif = !actif; try { localStorage.setItem(CLE_SON, actif ? '1' : '0'); } catch (e) {} if (actif) A.son.jouer('clic'); return actif; },
    note: function (deg, type, dur, vol) { if (!actif) return; try { var a = ctx(); if (a) note(a, a.currentTime, deg, type, dur, vol); } catch (e) {} },
    arpege: function (degs, pas, type) { if (!actif) return; try { var a = ctx(); if (a) degs.forEach(function (d, k) { note(a, a.currentTime + k * (pas || 0.08), d, type, 0.3, 0.06); }); } catch (e) {} },
    jouer: function (nom, delai) {
      if (!actif || !SONS[nom]) return;
      try { var a = ctx(); if (a) SONS[nom](a, a.currentTime + (delai || 0)); } catch (e) {}
    }
  };

  /* ---------- thème (clé du site) ---------- */
  A.theme = {
    clair: function () { return doc.documentElement.getAttribute('data-theme') === 'light'; },
    basculer: function () {
      var c = !A.theme.clair();
      if (c) doc.documentElement.setAttribute('data-theme', 'light'); else doc.documentElement.removeAttribute('data-theme');
      try { localStorage.setItem('sigma-theme', c ? 'light' : 'dark'); } catch (e) {}
      doc.dispatchEvent(new CustomEvent('atelier-theme'));
    }
  };

  /* ---------- confettis : des petites tuiles (canvas, ≤ 1,6 s) ---------- */
  A.confettis = function (x, y, n) {
    if (A.reduit) return;
    var cv = A.el('canvas', 'at-confettis'); cv.setAttribute('aria-hidden', 'true');
    var W = innerWidth, H = innerHeight, r = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * r; cv.height = H * r; doc.body.appendChild(cv);
    var c = cv.getContext('2d'); c.scale(r, r);
    var cols = ['#f08bd3', '#5fd3a0', '#9aa6c8', '#e8c766', '#86a2ff'], P = [];
    x = x == null ? W / 2 : x; y = y == null ? H / 3 : y;
    for (var i = 0; i < (n || 70); i++) {
      var ang = Math.random() * Math.PI * 2, v = 4 + Math.random() * 7;
      P.push({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 5, s: 5 + Math.random() * 7, w: Math.random() * 0.6 + 0.4,
        a: Math.random() * 6, va: (Math.random() - .5) * .3, col: cols[i % cols.length] });
    }
    var t0 = performance.now();
    (function pas(t) {
      var e = (t - t0) / 1600;
      c.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va;
        c.save(); c.globalAlpha = Math.max(0, 1 - e * e); c.translate(p.x, p.y); c.rotate(p.a);
        c.fillStyle = p.col; c.fillRect(-p.s / 2, -p.s * p.w / 2, p.s, p.s * p.w); c.restore();
      });
      if (e < 1) requestAnimationFrame(pas); else cv.remove();
    })(t0);
  };

  /* ---------- Nia, l'artisane de l'atelier (personnage original, SVG) ----------
     humeurs : calme, joie, surprise, reflexion, fierte */
  A.nia = function (humeur) {
    var bouche = {
      calme: '<path d="M41 61 q7 5 14 0" fill="none" stroke="#3a1d12" stroke-width="2.4" stroke-linecap="round"/>',
      joie: '<path d="M39 59 q9 11 18 0 z" fill="#3a1d12"/><path d="M42 61 q6 4 12 0" fill="#f3a3a0"/>',
      surprise: '<ellipse cx="48" cy="62" rx="4" ry="5" fill="#3a1d12"/>',
      reflexion: '<path d="M42 63 q6 -3 12 1" fill="none" stroke="#3a1d12" stroke-width="2.4" stroke-linecap="round"/>',
      fierte: '<path d="M40 59 q8 8 16 0" fill="none" stroke="#3a1d12" stroke-width="2.6" stroke-linecap="round"/>'
    }[humeur] || '';
    var sourcils = humeur === 'surprise' ? '<path d="M32 36 q5 -5 10 -1 M54 35 q5 -4 10 1" fill="none" stroke="#1d1412" stroke-width="2.2" stroke-linecap="round"/>'
      : humeur === 'reflexion' ? '<path d="M32 39 q5 -2 10 0 M54 37 q5 -3 10 -1" fill="none" stroke="#1d1412" stroke-width="2.2" stroke-linecap="round"/>'
      : '<path d="M32 38 q5 -3 10 0 M54 38 q5 -3 10 0" fill="none" stroke="#1d1412" stroke-width="2.2" stroke-linecap="round"/>';
    var yeux = humeur === 'joie' || humeur === 'fierte'
      ? '<path d="M33 48 q4 -4 8 0 M55 48 q4 -4 8 0" fill="none" stroke="#1d1412" stroke-width="2.6" stroke-linecap="round"/>'
      : '<g class="at-nia-yeux"><ellipse cx="37" cy="47" rx="3" ry="3.6" fill="#1d1412"/><ellipse cx="59" cy="47" rx="3" ry="3.6" fill="#1d1412"/><circle cx="38" cy="45.6" r="1" fill="#fff"/><circle cx="60" cy="45.6" r="1" fill="#fff"/></g>';
    return '<svg class="at-nia" viewBox="0 0 96 96" aria-hidden="true">' +
      '<circle cx="48" cy="48" r="47" class="at-nia-fond"/>' +
      '<clipPath id="nia-c"><circle cx="48" cy="48" r="47"/></clipPath><g clip-path="url(#nia-c)">' +
      '<path d="M14 96 q4 -20 34 -22 q30 2 34 22 z" fill="#2f4ac4"/>' +                     /* tablier */
      '<rect x="30" y="80" width="10" height="10" rx="1.5" fill="#f08bd3"/><rect x="42" y="80" width="10" height="10" rx="1.5" fill="#5fd3a0"/><rect x="54" y="80" width="10" height="10" rx="1.5" fill="#9aa6c8"/>' +
      '<rect x="42" y="64" width="12" height="12" fill="#8a5434"/>' +
      '<circle cx="48" cy="12" r="15" fill="#1d1412"/>' +                                       /* chignon */
      '<ellipse cx="48" cy="46" rx="23" ry="25" fill="#9a6142"/>' +
      '<path d="M25 44 q0 -24 23 -24 q23 0 23 24 q-4 -12 -23 -13 q-19 1 -23 13z" fill="#1d1412"/>' +
      '<rect x="22" y="22" width="52" height="5" rx="2.5" fill="#e8c766"/>' +                   /* bandeau d'atelier */
      sourcils + yeux +
      '<circle cx="31" cy="56" r="3.5" fill="#c9705a" opacity=".45"/><circle cx="65" cy="56" r="3.5" fill="#c9705a" opacity=".45"/>' +
      bouche + '</g></svg>';
  };

  /* ---------- icônes ---------- */
  var ICO = {
    retour: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    son: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path class="ondes" d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/></svg>',
    theme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>',
    carte: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    etoile: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z"/></svg>'
  };
  A.ICO = ICO;
  A.etoiles = function (n, cls) {
    var s = '<span class="at-etoiles ' + (cls || '') + '" role="img" aria-label="' + n + ' étoile' + (n > 1 ? 's' : '') + ' sur 3">';
    for (var k = 0; k < 3; k++) s += '<span class="' + (k < n ? 'pleine' : 'vide') + '">' + ICO.etoile + '</span>';
    return s + '</span>';
  };

  /* ═══════════ Le jeu : carte des niveaux + déroulé ═══════════
     A.jeu({ id, titre, sousTitre, retour:{href,texte}, histoire, source, niveaux:[{ id, titre, partie, resume, construire(ctx) }], retenir:[…] }) */
  A.jeu = function (J) {
    var racine = doc.getElementById('jeu');
    var P = A.store.lire(J.id); P.niveaux = P.niveaux || {};
    function sauver() { A.store.ecrire(J.id, P); }
    var nettoyages = [];
    function nettoyer() { nettoyages.forEach(function (f) { try { f(); } catch (e) {} }); nettoyages = []; }

    /* barre haute */
    var bar = A.el('header', 'at-bar');
    var ret = A.el('a', 'at-retour', ICO.retour + '<span>' + A.esc(J.retour.texte) + '</span>', { href: J.retour.href });
    var titre = A.el('div', 'at-bar-titre');
    var outils = A.el('div', 'at-bar-outils');
    var bCarte = A.bouton(ICO.carte + '<span class="at-vh">Carte des niveaux</span>', 'at-icone', function () { aller(-1); }, { title: 'Carte des niveaux' });
    var bSon = A.bouton(ICO.son + '<span class="at-vh">Son</span>', 'at-icone', function () { A.son.basculer(); majSon(); }, {});
    function majSon() { bSon.setAttribute('aria-pressed', A.son.actif() ? 'true' : 'false'); bSon.title = A.son.actif() ? 'Couper le son' : 'Activer le son'; bSon.classList.toggle('coupe', !A.son.actif()); }
    var bTh = A.bouton(ICO.theme + '<span class="at-vh">Thème clair ou sombre</span>', 'at-icone', function () { A.theme.basculer(); }, { title: 'Thème clair ou sombre' });
    majSon();
    outils.appendChild(bCarte); outils.appendChild(bSon); outils.appendChild(bTh);
    bar.appendChild(ret); bar.appendChild(titre); bar.appendChild(outils);
    var main = A.el('main', 'at-main');
    racine.innerHTML = ''; racine.appendChild(bar); racine.appendChild(main);
    var annonce = A.el('div', 'at-vh', '', { 'aria-live': 'polite' }); racine.appendChild(annonce);
    A.annoncer = function (t) { annonce.textContent = ''; setTimeout(function () { annonce.textContent = t.replace(/\$/g, ''); }, 30); };

    function totalEtoiles() { var t = 0; J.niveaux.forEach(function (n) { t += (P.niveaux[n.id] || {}).etoiles || 0; }); return t; }

    /* ----- carte ----- */
    function carte() {
      nettoyer(); main.innerHTML = ''; main.className = 'at-main at-main-carte';
      titre.innerHTML = '<span>' + A.esc(J.sousTitre) + '</span>';
      var c = A.el('section', 'at-carte');
      var tete = A.el('div', 'at-carte-tete');
      tete.innerHTML = '<h1 class="at-carte-titre">' + A.fmt(J.titre) + '</h1>';
      var hist = A.el('div', 'at-histoire');
      hist.innerHTML = A.nia('joie') + '<div class="at-bulle"><b class="at-qui">Nia</b>' + J.histoire.map(function (p) { return '<p>' + A.fmt(p) + '</p>'; }).join('') + '</div>';
      tete.appendChild(hist);
      c.appendChild(tete);
      var liste = A.el('ol', 'at-chemin');
      var prochain = -1;
      J.niveaux.forEach(function (n, k) {
        var st = P.niveaux[n.id] || {};
        if (prochain < 0 && !st.fait) prochain = k;
        var li = A.el('li', 'at-etape' + (st.fait ? ' faite' : ''));
        var b = A.el('button', 'at-noeud', '', { type: 'button' });
        b.innerHTML = '<span class="at-noeud-num" aria-hidden="true">' + (k + 1) + '</span><span class="at-noeud-txt"><span class="at-noeud-partie">' + A.fmt(n.partie) + '</span><b>' + A.fmt(n.titre) + '</b><small>' + A.fmt(n.resume) + '</small></span>' + A.etoiles(st.etoiles || 0, 'petit');
        b.setAttribute('aria-label', 'Niveau ' + (k + 1) + ' : ' + n.titre.replace(/\$/g, '') + (st.fait ? ', terminé, ' + st.etoiles + ' étoiles sur 3' : ''));
        b.addEventListener('click', function () { aller(k); });
        li.appendChild(b); liste.appendChild(li);
      });
      c.appendChild(liste);
      var pied = A.el('div', 'at-carte-pied');
      var tot = totalEtoiles(), max = 3 * J.niveaux.length;
      pied.innerHTML = '<span class="at-total">' + ICO.etoile + '<b>' + tot + '</b>&thinsp;/&thinsp;' + max + '</span>';
      var go = A.bouton(prochain < 0 ? 'Rejouer depuis le niveau 1' : (prochain === 0 ? 'Commencer' : 'Continuer : niveau ' + (prochain + 1)), 'pri grand', function () { aller(prochain < 0 ? 0 : prochain); });
      pied.appendChild(go);
      c.appendChild(pied);
      if (P.niveaux && Object.keys(P.niveaux).length && prochain < 0 && J.retenir) {
        var r = A.el('div', 'at-retenir'); r.innerHTML = '<h2>Ce que tu as découvert</h2>' + J.retenir.map(function (t) { return '<p>' + A.fmt(t) + '</p>'; }).join('');
        c.appendChild(r);
      }
      c.appendChild(A.el('p', 'at-source', A.fmt(J.source)));
      main.appendChild(c);
      try { go.focus({ preventScroll: true }); } catch (e) {}
    }

    /* ----- niveau ----- */
    function niveau(k) {
      nettoyer(); main.innerHTML = ''; main.className = 'at-main at-main-niveau';
      var N = J.niveaux[k];
      titre.innerHTML = '<span class="at-bar-niv">Niveau ' + (k + 1) + '/' + J.niveaux.length + '</span><b>' + A.fmt(N.titre) + '</b>';
      var zone = A.el('section', 'at-niveau' + (N.classe ? ' ' + N.classe : ''));
      var scene = A.el('div', 'at-scene');
      var pan = A.el('div', 'at-panneau');
      var tete = A.el('div', 'at-nia-zone');
      var avatar = A.el('div', 'at-nia-av', A.nia('calme'));
      var bulle = A.el('div', 'at-bulle', '', { 'aria-live': 'polite' });
      tete.appendChild(avatar); tete.appendChild(bulle);
      var pips = A.el('div', 'at-pips', '', { 'aria-hidden': 'true' });
      var cons = A.el('div', 'at-consigne');
      var ctrl = A.el('div', 'at-ctrl');
      var retour = A.el('div', 'at-retourm', '', { 'aria-live': 'polite' });
      var actions = A.el('div', 'at-actions');
      pan.appendChild(pips); pan.appendChild(tete); pan.appendChild(cons); pan.appendChild(ctrl); pan.appendChild(retour); pan.appendChild(actions);
      zone.appendChild(scene); zone.appendChild(pan);
      main.appendChild(zone);
      var erreurs = 0, fini = false, humeurT = null;
      var ctx = {
        niveau: N, index: k, scene: scene, panneau: pan, ctrl: ctrl, actions: actions, erreurs: function () { return erreurs; },
        nettoyer: function (f) { nettoyages.push(f); },
        humeur: function (h) { avatar.innerHTML = A.nia(h); },
        dire: function (t, h) {
          bulle.innerHTML = '<b class="at-qui">Nia</b><p>' + A.fmt(t) + '</p>';
          bulle.classList.remove('pop'); void bulle.offsetWidth; bulle.classList.add('pop');
          if (h) ctx.humeur(h);
        },
        consigne: function (num, t) {
          cons.innerHTML = (num ? '<span class="at-num">' + A.esc(num) + '</span>' : '') + '<p>' + A.fmt(t) + '</p>';
          A.annoncer((num ? num + ' ' : '') + t);
        },
        pips: function (n, i) { pips.innerHTML = ''; for (var q = 0; q < n; q++) pips.appendChild(A.el('i', q < i ? 'f' : q === i ? 'c' : '')); },
        vider: function () { ctrl.innerHTML = ''; actions.innerHTML = ''; retour.className = 'at-retourm'; retour.innerHTML = ''; },
        bravo: function (t, titreB) {
          A.son.jouer('ok');
          retour.className = 'at-retourm ok'; retour.innerHTML = '<b>' + A.esc(titreB || hasard(BRAVO)) + '</b>' + (t ? '<p>' + A.fmt(t) + '</p>' : '');
          ctx.humeur('joie'); clearTimeout(humeurT); humeurT = setTimeout(function () { ctx.humeur('calme'); }, 2200);
        },
        erreur: function (t, cible) {
          erreurs++; A.son.jouer('ko');
          retour.className = 'at-retourm revoir'; retour.innerHTML = '<b>' + A.esc(hasard(PRESQUE)) + '</b>' + (t ? '<p>' + A.fmt(t) + '</p>' : '');
          ctx.humeur('reflexion'); A.secouer(cible);
        },
        info: function (t) { retour.className = 'at-retourm info'; retour.innerHTML = '<p>' + A.fmt(t) + '</p>'; },
        effacerRetour: function () { retour.className = 'at-retourm'; retour.innerHTML = ''; },
        penalite: function () { erreurs++; },
        bouton: function (txt, cls, fn) { var b = A.bouton(A.fmt(txt), cls, fn); actions.appendChild(b); return b; },
        suite: function (txt, fn) {
          var b = A.bouton(A.fmt(txt || 'Continuer'), 'pri', function () { b.disabled = true; fn(); });
          actions.appendChild(b);
          setTimeout(function () { try { b.focus({ preventScroll: true }); if (innerWidth < 900) b.scrollIntoView({ block: 'nearest', behavior: A.reduit ? 'auto' : 'smooth' }); } catch (e) {} }, 80);
          return b;
        },
        terminer: function (retenir) { if (!fini) { fini = true; finNiveau(k, erreurs, retenir); } }
      };
      N.construire(ctx);
      try { (pan.querySelector('.at-consigne') || pan).scrollTop = 0; } catch (e) {}
      window.scrollTo(0, 0);
    }

    function finNiveau(k, erreurs, retenir) {
      var N = J.niveaux[k];
      var et = erreurs === 0 ? 3 : erreurs <= 2 ? 2 : 1;
      var st = P.niveaux[N.id] || {};
      st.fait = true; st.etoiles = Math.max(st.etoiles || 0, et); st.dernier = et; P.niveaux[N.id] = st; sauver();
      var v = A.el('div', 'at-voile');
      var f = A.el('div', 'at-fin', '', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'at-fin-t' });
      var msg = et === 3 ? 'Sans une seule erreur. Du travail d’orfèvre !' : et === 2 ? 'Très beau travail : tu as su corriger tes essais.' : 'Niveau terminé : chaque essai t’a fait avancer. Rejoue-le quand tu veux pour viser trois étoiles.';
      f.innerHTML = '<div class="at-fin-nia">' + A.nia('fierte') + '</div><h2 id="at-fin-t">Niveau ' + (k + 1) + ' réussi</h2>' + A.etoiles(et, 'grand anime') + '<p>' + msg + '</p>' +
        (retenir ? '<div class="at-retenir court"><h3>À retenir</h3>' + [].concat(retenir).map(function (t) { return '<p>' + A.fmt(t) + '</p>'; }).join('') + '</div>' : '');
      var act = A.el('div', 'at-fin-act');
      var suiv = k < J.niveaux.length - 1;
      var bS = A.bouton(suiv ? 'Niveau ' + (k + 2) + ' : ' + A.fmt(J.niveaux[k + 1].titre) : 'Retour à la carte', 'pri grand', function () { fermer(); aller(suiv ? k + 1 : -1); });
      act.appendChild(bS);
      act.appendChild(A.bouton('Rejouer ce niveau', 'discret', function () { fermer(); aller(k); }));
      if (suiv) act.appendChild(A.bouton('Carte', 'discret', function () { fermer(); aller(-1); }));
      f.appendChild(act); v.appendChild(f); doc.body.appendChild(v);
      function clav(e) { if (e.key === 'Escape') { fermer(); aller(-1); } if (e.key === 'Tab') { var bs = f.querySelectorAll('button'); if (e.shiftKey && doc.activeElement === bs[0]) { e.preventDefault(); bs[bs.length - 1].focus(); } else if (!e.shiftKey && doc.activeElement === bs[bs.length - 1]) { e.preventDefault(); bs[0].focus(); } } }
      doc.addEventListener('keydown', clav);
      function fermer() { doc.removeEventListener('keydown', clav); v.remove(); }
      nettoyages.push(fermer);
      A.son.jouer('fanfare');
      for (var q = 0; q < et; q++) A.son.jouer('etoile', 0.55 + q * 0.18);
      var r = f.getBoundingClientRect(); A.confettis(innerWidth / 2, Math.max(80, r.top + 60), 90);
      setTimeout(function () { try { bS.focus(); } catch (e) {} }, 50);
    }

    function aller(k) {
      var h = k < 0 ? '' : '#n=' + (k + 1);
      if (location.hash !== h) { try { history.pushState(null, '', h || location.pathname + location.search); } catch (e) { location.hash = h; } }
      route();
    }
    function route() {
      var m = /n=(\d+)/.exec(location.hash), k = m ? +m[1] - 1 : -1;
      if (k >= 0 && k < J.niveaux.length) niveau(k); else carte();
    }
    window.addEventListener('popstate', route);
    window.addEventListener('hashchange', route);
    A.aller = aller;
    route();
  };
  var BRAVO = ['Bravo !', 'Exactement !', 'Bien vu !', 'C’est juste !', 'Parfait !', 'Très bien !'];
  var PRESQUE = ['Pas encore…', 'Presque !', 'Regarde de plus près…', 'On réessaie ?'];
  function hasard(t) { return t[Math.floor(Math.random() * t.length)]; }

  /* ---------- question à choix (une seule bonne réponse) ----------
     A.choix(ctx, { options:[html…], bonne, explications:{i: texte}, indice, apres(i) , rendu:'m'|'txt', colonnes }) */
  A.choix = function (ctx, o) {
    var box = A.el('div', 'at-choix' + (o.colonnes ? ' col' + o.colonnes : ''), '', { role: 'group' });
    var essais = 0;
    o.options.forEach(function (t, i) {
      var b = A.bouton(A.fmt(t), 'at-opt', function () {
        if (b.disabled) return;
        if (i === o.bonne) {
          [].forEach.call(box.children, function (x) { x.disabled = true; });
          b.classList.add('juste'); ctx.bravo(o.explication || '');
          if (o.apres) o.apres(i);
        } else {
          essais++; b.disabled = true; b.classList.add('faux');
          ctx.erreur((o.explications && o.explications[i]) || o.indice || '', b);
          if (o.surErreur) o.surErreur(i);
          if (essais >= 2 && !box.querySelector('.at-voir')) {
            var v = A.bouton('Voir la réponse', 'discret at-voir', function () { v.remove(); box.children[o.bonne].click(); });
            ctx.actions.appendChild(v);
          }
        }
      });
      b.__ok = i === o.bonne; /* propriété JS (pas d'attribut) : utilisée par les tests automatiques */
      box.appendChild(b);
    });
    ctx.ctrl.appendChild(box);
    return box;
  };

  /* ---------- champ numérique (clavier numérique sur téléphone) ---------- */
  A.champ = function (o) {
    var w = A.el('label', 'at-champ' + (o.cls ? ' ' + o.cls : ''));
    if (o.etiquette) w.appendChild(A.el('span', 'at-champ-et', A.fmt(o.etiquette)));
    var i = A.el('input', '', null, { type: 'text', inputmode: o.decimal ? 'decimal' : 'numeric', autocomplete: 'off', spellcheck: 'false', 'aria-label': (o.aria || o.etiquette || 'réponse').replace(/\$/g, '') });
    if (o.largeur) i.style.width = o.largeur;
    w.appendChild(i);
    w.input = i;
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter' && o.entree) { e.preventDefault(); o.entree(); } });
    return w;
  };
})();
