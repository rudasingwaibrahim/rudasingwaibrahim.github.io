/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « Le chariot » v6 : la course de Mateo (Seconde, chapitre 1 : expressions fractionnaires).
   Mateo court SUR LA COURBE de la fonction de chaque tronçon (le graphe exact, comme les rails de la v4) ; la droite graduée
   est dessous, comme repère. À chaque valeur interdite, la courbe s'envole : la piste est coupée (gouffre), ou un point manque
   (crevasse, cachée jusqu'au dernier moment). Il ramasse des escabeaux en courant et les pose
   sur les trous avant d'y arriver (un escabeau posé où il n'y a pas de trou est perdu). Portails de fractions,
   points de passage « boss », vitesse qui monte. Deux modes : Course libre (après une chute, on repart au début
   du tronçon raté) et Défi (une vie, record de distance, défi du jour commun à la classe, code partageable).
   La logique et le moteur sont dans course.js (testés hors navigateur) ; ce fichier dessine et écoute.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier, K = window.Chariot, C = window.ChariotCourse, doc = document;
  var HIS = window.HistoireCh1 ? window.HistoireCh1.chariot : null, ANNEE = window.HistoireCh1 || null;
  var CLE = 'sigma-jeux-v3', ID = 'chariot', PREFIXE = 'CHA';
  var TOUT = /[?&]tout\b/.test(location.search) || window.SIGMA_TOUT === true;
  function lireTout() { try { return JSON.parse(localStorage.getItem(CLE) || '{}') || {}; } catch (e) { return {}; } }
  function ecrireTout(s) { try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} }
  var P = lireTout()[ID] || {};
  P.libre = P.libre || { pp: 0, record: 0, score: 0, courses: 0 }; P.jour = P.jour || {}; P.records = P.records || []; P.vu = P.vu || {}; P.niv = P.niv || {}; P.choix = P.choix || {}; P.reglages = P.reglages || { rythme: 'normal' };
  function sauver() { var S = lireTout(); S[ID] = P; ecrireTout(S); }
  var DIAG = window.SigmaDiagnostic ? window.SigmaDiagnostic.creer({ id: ID, types: K.ERREURS }) : null;
  var NOMS_BOSS = ['Les montagnes du Pont-Haut', 'Le grand huit des galeries', 'Le convoi de l’éclat'];
  var NOMS_MONDES = ['Les ponts troués', 'Les galeries de la forge', 'Les canaux jumeaux'];
  var HV = 450;

  /* ═════════════ dessins originaux (SVG) : Mateo (sans chariot), ses tenues, l'escabeau ═════════════ */
  var TENUES = {
    classique: { nom: 'L’écharpe du livreur', veste: '#2c6f6a', echarpe: '#e8a33c', pant: '#2b3150', acc: '', pp: 0 },
    ocean: { nom: 'Le bonnet des canaux', veste: '#24457a', echarpe: '#5fb8e8', pant: '#1d2a44', acc: 'bonnet', pp: 1 },
    forge: { nom: 'Le tablier de la forge', veste: '#7a4a2e', echarpe: '#f0a33c', pant: '#3a2a20', acc: 'tablier', pp: 2 },
    cadran: { nom: 'La couronne du Cadran', veste: '#5a3f9a', echarpe: '#e8c766', pant: '#2b2450', acc: 'couronne', pp: 3 },
    lanterne: { nom: 'La lanterne de la Nuit', veste: '#e9e4d6', echarpe: '#f08bd3', pant: '#3a3f5a', acc: 'lanterne', record: 300 }
  };
  function tenueDispo(id) { var s = TENUES[id]; if (!s) return false; if (TOUT) return true; if (s.record) return ((P.records[0] || {}).d || 0) >= s.record || P.libre.record >= s.record; return P.libre.pp >= s.pp; }
  function tenue() { var id = P.choix.tenue; return TENUES[id] && tenueDispo(id) ? id : 'classique'; }
  function styleTenue(id) { var t = TENUES[id] || TENUES.classique; return '--m-veste:' + t.veste + ';--m-echarpe:' + t.echarpe + ';--m-pant:' + t.pant; }
  var ESC = '<path class="pied" d="M-23 0 L-5 -50 M23 0 L5 -50"/><path class="barreau" d="M-18 -14 H18 M-13 -27 H13 M-9 -39 H9"/><rect class="tete" x="-9" y="-55" width="18" height="7" rx="2"/>';
  var ACC = {
    bonnet: '<path d="M-17 -6 q0 -22 19 -22 q19 0 18 18 z" class="acc-bonnet"/><circle cx="2" cy="-30" r="5" class="acc-pompon"/>',
    couronne: '<path d="M-12 -14 l4 -14 l6 9 l5 -12 l5 12 l6 -9 l3 14 z" class="acc-or"/>',
    tablier: '', lanterne: ''
  };
  function mateoSVG(id) {
    var t = TENUES[id] || TENUES.classique;
    var jambe = function (c) { return '<g class="' + c + '"><rect x="-5.5" y="0" width="11" height="25" rx="5" class="pant"/><g class="tibia" transform="translate(0 23)"><rect x="-5" y="0" width="10" height="22" rx="5" class="pant"/><path d="M-6 20 h13 q6 0 6 5 v2 h-19 z" class="chaus"/></g></g>'; };
    var bras = function (c) { return '<g class="' + c + '"><rect x="-4.5" y="0" width="9" height="28" rx="4.5" class="manche"/><circle cx="0" cy="30" r="4.8" class="peau"/></g>'; };
    return '<ellipse class="ombre" cx="0" cy="2" rx="22" ry="5"/>' +
      '<g class="corps">' + jambe('j-arr') + bras('b-arr') + '<g class="dos"></g>' +
      '<path class="echarpe-queue" d="M-6 -86 q-16 4 -30 -2"/>' +
      '<rect x="-14" y="-86" width="28" height="44" rx="11" class="veste"/><path d="M-14 -50 h28" class="ceinture"/><rect x="2" y="-66" width="8" height="7" rx="2" class="poche"/>' +
      (t.acc === 'tablier' ? '<path d="M-10 -70 h22 v30 q-11 6 -22 0 z" class="acc-tablier"/>' : '') +
      (t.acc === 'lanterne' ? '<g class="acc-lanterne"><path d="M10 -50 v8" class="fil"/><rect x="5" y="-42" width="11" height="14" rx="3" class="verre-l"/></g>' : '') +
      '<path d="M-12 -86 q12 8 24 0 l-2 7 q-10 5 -20 0z" class="echarpe"/>' +
      '<g class="tete" transform="translate(3 -101)"><circle r="16" class="peau"/><circle cx="-12" cy="1" r="4" class="peau"/>' +
      '<path d="M-17 -2 q-3 -16 15 -17 q19 0 19 14 q-8 -7 -17 -6 q-11 0 -17 9z" class="cheveux"/><circle cx="-12" cy="-10" r="5" class="cheveux"/><circle cx="-3" cy="-16" r="5.5" class="cheveux"/><circle cx="8" cy="-16" r="5.5" class="cheveux"/>' +
      (ACC[t.acc] || '') +
      '<g class="lunettes"><rect x="-17" y="-12" width="34" height="6" rx="3" class="bandeau"/><circle cx="4" cy="-9" r="4.8" class="verre"/><circle cx="13" cy="-9" r="4" class="verre"/></g>' +
      '<ellipse cx="9" cy="1" rx="2" ry="2.6" class="oeil"/><path d="M5 8 q5 4 9 -1" class="bouche"/><circle cx="3" cy="6" r="3" class="joue"/></g>' +
      jambe('j-av') + bras('b-av') + '</g>';
  }
  /* les escabeaux portés sur le dos (le stock) */
  function dosSVG(n) { var d = ''; for (var i = 0; i < Math.min(5, n); i++) d += '<g class="cr-esc mini" transform="translate(' + (-17 - i * 4) + ' ' + (-50 - i * 2) + ') scale(.42) rotate(' + (-8 - i * 4) + ')">' + ESC + '</g>'; return d; }
  function refsMateo(g) { var q = function (s) { return g.querySelector(s); }; return { corps: q('.corps'), ja: q('.j-arr'), jv: q('.j-av'), ta: q('.j-arr .tibia'), tv: q('.j-av .tibia'), ba: q('.b-arr'), bv: q('.b-av'), queue: q('.echarpe-queue'), tete: q('.tete'), lun: q('.lunettes') }; }
  function poser(R, p) {
    var a = p.amp, s1 = Math.sin(p.ph), s2 = Math.sin(p.ph + Math.PI), c1 = Math.cos(p.ph), c2 = Math.cos(p.ph + Math.PI);
    var bob = -Math.abs(Math.cos(p.ph)) * 3 * a;
    R.corps.setAttribute('transform', 'translate(0 ' + bob.toFixed(1) + ') rotate(' + (p.pench || 0).toFixed(1) + ' 0 -46)');
    R.jv.setAttribute('transform', 'translate(1 -46) rotate(' + (-34 * s1 * a).toFixed(1) + ')');
    R.ja.setAttribute('transform', 'translate(-1 -46) rotate(' + (-34 * s2 * a).toFixed(1) + ')');
    R.tv.setAttribute('transform', 'translate(0 23) rotate(' + ((10 + 42 * (0.5 + 0.5 * c1)) * a).toFixed(1) + ')');
    R.ta.setAttribute('transform', 'translate(0 23) rotate(' + ((10 + 42 * (0.5 + 0.5 * c2)) * a).toFixed(1) + ')');
    var lb = p.bras || 0;
    R.bv.setAttribute('transform', 'translate(3 -80) rotate(' + (40 * s2 * a * (1 - lb) - 160 * lb + 20 * lb * Math.sin(p.ph * 3)).toFixed(1) + ')');
    R.ba.setAttribute('transform', 'translate(-3 -80) rotate(' + (40 * s1 * a * (1 - lb) - 150 * lb - 20 * lb * Math.sin(p.ph * 3)).toFixed(1) + ')');
    var w = Math.sin(p.ph * 1.3) * 5 * (0.4 + a);
    R.queue.setAttribute('d', 'M-6 -86 q-14 ' + (4 + w).toFixed(1) + ' -30 ' + (-2 - w * 0.6).toFixed(1));
  }

  /* ═════════════ la coquille : barre, écrans ═════════════ */
  var racine = doc.getElementById('jeu');
  var bar = A.el('header', 'at-bar'), titre = A.el('div', 'at-bar-titre'), outilsB = A.el('div', 'at-bar-outils');
  var ICO = A.ICO;
  var ICM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/></svg>';
  var bAccueil = A.bouton(ICM + '<span class="at-vh">Accueil du jeu</span>', 'at-icone', function () { accueil(); }, { title: 'Accueil du jeu' });
  var bSon = A.bouton(ICO.son + '<span class="at-vh">Son</span>', 'at-icone', function () { A.son.basculer(); majSon(); });
  function majSon() { bSon.setAttribute('aria-pressed', A.son.actif() ? 'true' : 'false'); bSon.title = A.son.actif() ? 'Couper le son' : 'Activer le son'; bSon.classList.toggle('coupe', !A.son.actif()); }
  var bTh = A.bouton(ICO.theme + '<span class="at-vh">Thème clair ou sombre</span>', 'at-icone', function () { A.theme.basculer(); }, { title: 'Thème clair ou sombre' });
  var b3d = A.bouton('<span class="v4-3d-txt"></span>', 'at-icone v4-bascule3d', function () { A.vue3d.basculer(); maj3d(); });
  function maj3d() { var on = A.vue3d.actif(); b3d.querySelector('.v4-3d-txt').textContent = on ? '3D' : '2D'; b3d.setAttribute('aria-pressed', on ? 'true' : 'false'); b3d.title = on ? 'Vue en relief (3D) : passer à la vue à plat (2D)' : 'Vue à plat (2D) : passer en relief (3D)'; b3d.setAttribute('aria-label', on ? 'Vue en relief activée : passer en 2D' : 'Vue à plat : passer en 3D'); b3d.hidden = !A.vue3d.possible(); }
  majSon(); maj3d();
  outilsB.appendChild(bAccueil); outilsB.appendChild(b3d); outilsB.appendChild(bSon); outilsB.appendChild(bTh);
  bar.appendChild(A.el('a', 'at-retour', ICO.retour + '<span>Jeux du chapitre</span>', { href: '/jeux/seconde-ch1/' })); bar.appendChild(titre); bar.appendChild(outilsB);
  var main = A.el('main', 'at-main v3-main');
  racine.innerHTML = ''; racine.className = 'v3 v3-chariot cr'; racine.appendChild(bar); racine.appendChild(main);
  var annonce = A.el('div', 'at-vh', '', { 'aria-live': 'polite' }); racine.appendChild(annonce);
  A.annoncer = function (t) { annonce.textContent = ''; setTimeout(function () { annonce.textContent = String(t).replace(/\$/g, '').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1 sur $2').replace(/<[^>]+>/g, ''); }, 30); };
  function toast(t) { var e = A.el('div', 'v3-toast', A.esc(t), { role: 'status' }); doc.body.appendChild(e); setTimeout(function () { e.classList.add('part'); }, 2600); setTimeout(function () { e.remove(); }, 3200); }
  A.toast = toast;
  var nettoyage = null;
  function nettoyer() { if (nettoyage) try { nettoyage(); } catch (e) { if (window.console) console.error(e); } nettoyage = null; [].forEach.call(doc.querySelectorAll('.v3-voile'), function (o) { o.remove(); }); }
  function ecran(cls, t) { nettoyer(); main.innerHTML = ''; main.className = 'at-main v3-main ' + cls; titre.innerHTML = t || ''; window.scrollTo(0, 0); bAccueil.style.visibility = cls === 'v3-accueil' ? 'hidden' : ''; }

  /* ═════ accueil ═════ */
  function accueil() {
    ecran('v3-accueil', '<span>Seconde, chapitre 1 : expressions fractionnaires</span>');
    var w = A.el('section', 'v3-hero'), vit = A.el('div', 'v3-vitrine cr-vitrine', '', { 'aria-hidden': 'true' }), col = A.el('div', 'v3-hero-txt');
    col.innerHTML = '<h1 class="v3-titre">La course de Mateo</h1><p class="cr-sous">Expressions fractionnaires</p><p class="v3-accroche">Mateo court sur la courbe de ' + A.m('A(x)') + '. Là où un dénominateur s’annule, la courbe s’envole et la piste est coupée : pose un escabeau sur cette graduation pour sauter par-dessus.</p>';
    var menu = A.el('div', 'v3-menu'), pp = P.libre.pp;
    menu.appendChild(A.bouton(pp ? 'Course libre : reprendre' : 'Course libre : partir', 'pri grand v3-go', function () { departLibre(); }));
    var grille = A.el('div', 'v3-modes');
    function mode(ico, nom, sous, fn, cls) { var b = A.bouton('<span class="v3-mode-ico" aria-hidden="true">' + ico + '</span><span class="v3-mode-txt"><b>' + nom + '</b><small>' + sous + '</small></span>', 'v3-mode ' + (cls || ''), fn); grille.appendChild(b); return b; }
    var dj = P.jour[A.aujourdhui()];
    mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>', 'Défi du jour', dj ? 'Ton record aujourd’hui : ' + dj + ' m' : 'Une seule vie, la même route pour toute la classe', function () { lancerCourse({ mode: 'jour' }); }, 'jour');
    mode('<svg viewBox="0 0 24 24"><path d="M4 4h16v12H8l-4 4z"/></svg>', 'Relever un défi', 'Entre un code reçu', saisirCode);
    if (DIAG) { var prio = DIAG.prioritaire(); mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>', 'Mes points à travailler', prio ? 'À revoir : ' + DIAG.types[prio].nom.replace(/\$/g, '') : 'Tes erreurs repérées, et des tronçons ciblés', points, 'v4-mode-points' + (prio ? ' alerte' : '')); }
    if (HIS && ANNEE) mode('<svg viewBox="0 0 24 24"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>', 'L’atelier de Nia', 'La carte de Tessel et l’histoire', atelierNia, 'v4-mode-carte');
    mode('<svg viewBox="0 0 24 24"><path d="M5 20l3-14h8l3 14M7 13h10M6.5 16.5h11"/></svg>', 'La garde-robe de Mateo', 'Records et tenues débloquées', collection);
    mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5"/></svg>', 'Comment jouer', 'Les commandes, en trente secondes', aide);
    menu.appendChild(grille); col.appendChild(menu);
    w.appendChild(col); w.appendChild(vit); main.appendChild(w);
    nettoyage = vitrine(vit);
    main.appendChild(A.el('p', 'at-source v3-source', 'Jeu original sous licence CC BY-SA 3.0, d’après le cours de Seconde (BO n° 14 du 2 avril 2026). Aucune donnée personnelle : la progression reste sur cet appareil.'));
    try { menu.querySelector('.v3-go').focus({ preventScroll: true }); } catch (e) {}
  }
  /* vitrine : Mateo court sur la courbe de 1/(x−1) + x/4 et saute le gouffre grâce à l'escabeau debout sur la graduation 1 */
  function vitrine(el) {
    var s = A.svg('svg', { viewBox: '0 0 400 400', role: 'img', 'aria-label': 'Mateo court sur la courbe de 1 sur (x moins 1) ; en x = 1, valeur interdite, il saute par-dessus le gouffre grâce à l’escabeau posé sur la graduation 1' }, el);
    var U = 62, fx = function (x) { return 1 / (x - 1) + x / 4; }, Y = function (y) { return 235 - y * 34; }, XM = 140;
    s.innerHTML = '<rect width="400" height="400" rx="18" class="cr-vit-fond"/><g class="cr-vit-monde"></g><foreignObject x="18" y="18" width="364" height="70"><div xmlns="http://www.w3.org/1999/xhtml" class="cr-vit-f">' + A.m('A(x)=\\frac{1}{x-1}+\\frac{x}{4}') + '</div></foreignObject>';
    var mw = s.querySelector('.cr-vit-monde'), xa = 0.62, xb = 1.32, d = '', seg = '', lev = true;
    for (var i = 0; i <= 500; i++) { var x = -4 + 11 * i / 500; if (x > xa && x < xb) { lev = true; continue; } var y = fx(x); seg += (lev ? 'M' : 'L') + (x * U).toFixed(1) + ' ' + Y(y).toFixed(1); lev = false; }
    d += '<path d="' + seg + '" class="cr-rail-ombre"/><path d="' + seg + '" class="cr-rail"/>';
    for (var n = -4; n <= 7; n++) d += '<path d="M' + n * U + ' 318v10" class="cr-tick"/><text x="' + n * U + '" y="352" class="cr-et" text-anchor="middle">' + A.nb(n) + '</text>';
    d += '<path d="M' + (-4 * U) + ' 318H' + 7 * U + '" class="cr-regle-trait"/>';
    var A1 = [xa * U, Y(fx(xa))], B1 = [xb * U, Y(fx(xb))];
    d += '<path d="M' + U + ' 96V318" class="cr-asym"/><text x="' + (U + 6) + '" y="112" class="cr-asym-t">x = 1 interdit</text><g class="cr-esc-bois" transform="translate(' + U + ' 309)">' + escabeauBoisSVG(309 - Math.min(A1[1], B1[1]) + 6) + '</g>';
    mw.innerHTML = d;
    var gm = A.svg('g', { class: 'cr-mateo', style: styleTenue(tenue()) }, s); gm.innerHTML = mateoSVG(tenue()); gm.querySelector('.dos').innerHTML = dosSVG(2); var R = refsMateo(gm);
    var sommet = Math.min(A1[1], B1[1]) - 46, cq = 2 * sommet - (A1[1] + B1[1]) / 2;
    function alt(x) { if (x > xa && x < xb) { var u = (x - xa) / (xb - xa); return (1 - u) * (1 - u) * A1[1] + 2 * u * (1 - u) * cq + u * u * B1[1]; } return Y(fx(x)); }
    var stop = false, t0 = performance.now(), raf = 0, ph = 0, tp = t0;
    (function pas(t) {
      if (stop) return;
      var dt = Math.min(0.05, (t - tp) / 1000); tp = t; ph += dt * 11;
      var u = ((t - t0) / 6400) % 1, x = -2.6 + u * 7, pen = Math.atan((alt(x + 0.05) - alt(x - 0.05)) / (0.1 * U)) * 57.3 * 0.6;
      mw.setAttribute('transform', 'translate(' + (XM - x * U).toFixed(1) + ' 0)');
      gm.setAttribute('transform', 'translate(' + XM + ' ' + alt(x).toFixed(1) + ') scale(.85)');
      poser(R, { ph: ph, amp: 1, pench: Math.max(-25, Math.min(25, pen)) + 5 });
      if (A.reduit) { poser(R, { ph: 0.6, amp: 0.6, pench: 4 }); return; }
      raf = requestAnimationFrame(pas);
    })(t0);
    return function () { stop = true; cancelAnimationFrame(raf); };
  }
  /* l'escabeau en bois, DEBOUT sur la droite graduée à l'abscisse interdite (pied en (0, 0), hauteur h) — un objet, jamais la piste */
  function escabeauBoisSVG(h) {
    h = Math.max(60, h); var e0 = 18, e1 = 5, d = '<path d="M' + (-e0) + ' 0 L' + (-e1) + ' ' + (-h) + ' M' + e0 + ' 0 L' + e1 + ' ' + (-h) + '" class="montant-b"/>', r = '';
    for (var y = 20; y < h - 8; y += 22) { var w = e1 + (e0 - e1) * (1 - y / h); r += 'M' + (-w).toFixed(1) + ' ' + (-y) + 'H' + w.toFixed(1); }
    return d + '<path d="' + r + '" class="barreau-b"/><rect x="-9" y="' + (-h - 6) + '" width="18" height="8" rx="2" class="tete-b"/>';
  }

  /* ═════ départ de la course libre ═════ */
  function departLibre() {
    var pp = Math.min(P.libre.pp, C.passages());
    if (!pp && !TOUT) return lancerCourse({ mode: 'libre', depart: 0 });
    ecran('v3-code-ecran', '<b>Course libre</b>');
    var s = A.el('section', 'v3-panneau-simple cr-depart');
    s.innerHTML = '<h1 class="v3-h1">Course libre</h1><p>Après une chute, tu repars au début du tronçon raté. Choisis ton départ :</p>';
    var l = A.el('div', 'cr-departs');
    var max = TOUT ? C.passages() : pp;
    for (var i = max; i >= 0; i--) (function (i) {
      l.appendChild(A.bouton('<b>' + (i === 0 ? 'Depuis le départ' : i < 3 ? 'Point de passage ' + i + ' : ' + NOMS_MONDES[i] : 'Point de passage ' + i + ' : la route continue') + '</b><small>' + (i === 0 ? 'Les ponts troués, tronçon 1' : 'Après le boss « ' + NOMS_BOSS[Math.min(2, i - 1)] + ' »') + '</small>', i === max ? 'pri cr-dep' : 'cr-dep', function () { lancerCourse({ mode: 'libre', depart: i }); }));
    })(i);
    s.appendChild(l);
    var rg = A.el('div', 'cr-rythme', '<span>Rythme</span>');
    [['normal', 'Normal'], ['doux', 'Doux (plus lent)']].forEach(function (r) { var b = A.bouton(r[1], 'cr-ry' + (P.reglages.rythme === r[0] ? ' pris' : ''), function () { P.reglages.rythme = r[0]; sauver(); [].forEach.call(rg.querySelectorAll('button'), function (x) { x.classList.toggle('pris', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }, { 'aria-pressed': P.reglages.rythme === r[0] ? 'true' : 'false' }); rg.appendChild(b); });
    s.appendChild(rg);
    main.appendChild(s);
    try { l.querySelector('.pri').focus(); } catch (e) {}
  }

  /* ═════════════ la course ═════════════ */
  function lancerCourse(o) {
    if (o.mode === 'jour') { o.graine = A.fnv('chariot|course|' + A.aujourdhui()); o.defi = true; }
    else if (o.mode === 'code') { o.defi = true; }
    else if (o.mode === 'libre') o.graine = A.fnv('chariot|libre|' + Date.now());
    else if (o.mode === 'cible') o.graine = A.fnv('chariot|cible|' + o.type + '|' + Date.now());
    var lib = o.mode === 'jour' ? 'Défi du jour' : o.mode === 'code' ? 'Défi reçu' : o.mode === 'cible' ? 'Tronçons ciblés' : 'Course libre';
    ecran('v3-jeu cr-ecran', '<span class="at-bar-niv">' + lib + '</span><b class="cr-bar-monde"></b>');
    if (o.mode === 'libre' && HIS && !P.vu['o' + (o.depart || 0)] && (o.depart || 0) < 3) {
      P.vu['o' + (o.depart || 0)] = A.aujourdhui(); sauver();
      return A.scene(HIS.ouverture[o.depart || 0], function () { nettoyage = course(o); });
    }
    nettoyage = course(o);
  }

  function course(o) {
    var libre = o.mode === 'libre', defi = !!o.defi;
    var file = null;
    if (o.mode === 'cible') { file = []; for (var i = 0; i < 3; i++) { var T = C.ciblerTroncon(o.type, o.graine, i); if (T) file.push({ T: T }); } if (!file.length) { setTimeout(points, 0); return function () {}; } }
    var CO = C.course({ graine: o.graine, depart: o.depart || 0, file: file });
    var M = C.moteur({ course: CO, defi: defi, facteur: libre && P.reglages.rythme === 'doux' ? 0.72 : 1 });
    var fini = false, pause = false, raf = 0, tPrec = 0, timers = [];
    var z = A.el('section', 'cr-jeu'); main.appendChild(z);

    /* ---------- DOM ---------- */
    var scene = A.el('div', 'cr-scene'), pan = A.el('aside', 'cr-panneau', '', { 'aria-label': 'Expression du tronçon, escabeaux et portails' });
    var hud = A.el('div', 'cr-hud');
    hud.innerHTML = '<span class="cr-h dist"><b class="h-dist">0</b> m</span><span class="cr-h pts"><b class="h-pts">0</b> pts</span><span class="cr-h combo" hidden>×<b class="h-combo">1</b></span>' +
      '<span class="cr-h stock" aria-label="Escabeaux en stock"><i class="cr-ico-esc" aria-hidden="true"></i><b class="h-stock">0</b></span><span class="cr-h tr">Tronçon <b class="h-tr">1</b></span><span class="cr-h lent" hidden>Ralenti</span>';
    var bPause = A.bouton('<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg><span class="at-vh">Pause</span>', 'cr-pause', function () { basculerPause(); }, { title: 'Pause (P)', 'aria-keyshortcuts': 'P' });
    hud.appendChild(bPause);
    var boite = A.el('div', 'cr-boite');
    var svg = A.svg('svg', { class: 'cr-svg', viewBox: '0 0 1000 ' + HV, role: 'img', 'aria-label': 'La courbe de A(x), Mateo et la droite graduée' });
    svg.innerHTML = '<defs><linearGradient id="cr-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="c1"/><stop offset="1" class="c2"/></linearGradient>' +
      '<linearGradient id="cr-brume" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-opacity="0" class="b"/><stop offset=".12" stop-opacity=".5" class="b"/><stop offset="1" stop-opacity=".62" class="b"/></linearGradient>' +
      '<pattern id="cr-pl" width="30" height="24" patternUnits="userSpaceOnUse"><rect width="30" height="24" class="pl1"/><path d="M29 0v24" class="pl2"/><path d="M0 7h30" class="pl3"/></pattern>' +
      '<pattern id="cr-pi" width="48" height="24" patternUnits="userSpaceOnUse"><rect width="48" height="24" class="pi1"/><path d="M0 12h48M24 0v12M12 12v12M36 12v12" class="pi2"/></pattern></defs>';
    var gCiel = A.svg('rect', { x: 0, y: 0, width: 1000, height: HV, class: 'cr-ciel d2' }, svg);
    var gPara = A.svg('g', { class: 'cr-para d2' }, svg);
    var gMonde = A.svg('g', { class: 'cr-monde' }, svg);
    var gMonde2 = A.svg('g', { class: 'cr-monde2' }, svg), gCerf = A.svg('g', { class: 'cr-cerf', visibility: 'hidden' }, svg);
    gCerf.innerHTML = '<path class="fil" d="M0 0 L0 0"/><g class="voile"><path d="M0 -46 L30 0 L0 40 L-30 0 Z" class="papier"/><path d="M0 -46 V40 M-30 0 H30" class="pli"/><circle cx="-8" cy="-6" r="3" class="oeil"/><circle cx="8" cy="-6" r="3" class="oeil"/><path d="M-8 8 q8 6 16 0" class="bouche"/></g><path class="queue" d="M0 40 q-10 20 4 36 q12 16 -2 30"/>';
    var gM = A.svg('g', { class: 'cr-mateo d2', style: styleTenue(tenue()) }, svg);
    var gFx = A.svg('g', { class: 'cr-fx' }, svg);
    gM.innerHTML = mateoSVG(tenue()); var RM = refsMateo(gM), gDos = gM.querySelector('.dos');
    var gBrumeBoss = A.svg('rect', { x: 0, y: 0, height: HV, class: 'cr-brume-boss', visibility: 'hidden' }, svg);
    boite.appendChild(svg);
    var voilePret = A.el('div', 'cr-pret', '', { role: 'group', 'aria-label': 'Départ' });
    boite.appendChild(voilePret);
    scene.appendChild(hud); scene.appendChild(boite);
    var carte = A.el('div', 'cr-carte', '', { 'aria-live': 'polite' });
    var bulle = A.el('div', 'cr-bulle'); bulle.innerHTML = '<div class="cr-bulle-av"></div><div class="cr-bulle-t" aria-live="polite"></div>';
    var porteBox = A.el('div', 'cr-portails', '', { role: 'radiogroup', hidden: '' });
    var pose = A.el('div', 'cr-pose');
    pose.innerHTML = '<div class="cr-ligne-pose"><label class="cr-champ-lab" for="cr-champ">' + A.m('x=') + '</label><input id="cr-champ" class="cr-champ" type="text" inputmode="none" autocomplete="off" spellcheck="false" aria-describedby="cr-pose-aide" placeholder="valeur"></div><p id="cr-pose-aide" class="at-vh">Tape une valeur (entier, fraction comme 7/3), puis Entrée : un escabeau est posé sur la route en x égale cette valeur. Le temps ralentit pendant la saisie.</p>';
    var champ = pose.querySelector('.cr-champ');
    var bPoser = A.bouton('Poser', 'pri cr-poser', function () { valider(); }, { 'aria-label': 'Poser un escabeau à cette valeur' });
    pose.querySelector('.cr-ligne-pose').appendChild(bPoser);
    var pave = A.el('div', 'cr-pave', '', { role: 'group', 'aria-label': 'Pavé numérique' });
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '−', '/', ',', '⌫'].forEach(function (k) {
      pave.appendChild(A.bouton(k, 'cr-touche' + (k === '⌫' ? ' eff' : ''), function () { touche(k); }, { 'aria-label': k === '⌫' ? 'Effacer' : k === '−' ? 'moins' : k === '/' ? 'barre de fraction' : k === ',' ? 'virgule' : k, tabindex: '-1' }));
    });
    pose.appendChild(pave);
    var ctrl = A.el('div', 'cr-ctrl');
    var bLent = A.bouton('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17h13a5 5 0 0 0 0-10c-3 0-5 2-5 5v2M16 7l2-3M19 8l3-1"/><circle cx="12" cy="13" r="0.1"/></svg><span>Ralentir</span>', 'cr-lent', function () { M.ralenti = !M.ralenti; majLent(); }, { 'aria-pressed': 'false', title: 'Ralentir (R)', 'aria-keyshortcuts': 'R' });
    var bAide = A.bouton('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l6-6M14 4l6 6-8 8-6-6z"/></svg><span>La forge</span>', 'cr-aide', function () { ouvrirForge(); }, { title: 'La forge : résoudre l’équation (A)', 'aria-keyshortcuts': 'A' });
    var bStop = A.bouton(libre ? 'Arrêter' : o.mode === 'cible' ? 'Quitter' : 'Abandonner', 'discret cr-stop', function () { terminer('arret'); });
    ctrl.appendChild(bLent); ctrl.appendChild(bAide); ctrl.appendChild(bStop);
    var forgeZ = A.el('div', 'cr-forge', '', { 'aria-live': 'polite', hidden: '' });
    pan.appendChild(carte); pan.appendChild(bulle); pan.appendChild(forgeZ); pan.appendChild(porteBox); pan.appendChild(pose); pan.appendChild(ctrl);
    z.appendChild(scene); z.appendChild(pan);
    var h = function (s) { return hud.querySelector(s); }, hDist = h('.h-dist'), hPts = h('.h-pts'), hCombo = h('.h-combo'), hStock = h('.h-stock'), hTr = h('.h-tr');

    /* ---------- géométrie ---------- */
    var W = 1000, U = 120, XR = 270;
    function cadrer() {
      var r = boite.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return;
      var nw = Math.round(Math.max(560, Math.min(1500, HV * r.width / r.height)));
      var nU = Math.round(Math.max(80, Math.min(124, nw / 8.8)));
      if (nw === W && nU === U) return;
      W = nw; U = nU; XR = Math.round(W * 0.27);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + HV); gCiel.setAttribute('width', W);
      gBrumeBoss.setAttribute('width', Math.round(W * 0.16));
      decor(); Object.keys(rendus).forEach(function (k) { retirerTroncon(+k); }); assurerRendus(); rendre();
      if (v3d) v3d.geometrie({ U: U, XR: XR, W: W });
    }
    var ro = window.ResizeObserver ? new ResizeObserver(function () { cadrer(); }) : null; if (ro) ro.observe(boite);

    /* ---------- décor parallaxe (2D) ---------- */
    var monde = -1;
    function decor() {
      var m = monde < 0 ? 0 : monde, d = '';
      for (var t = 0; t < 2; t++) {
        var ox = t * 1200;
        if (m === 0) { for (var k = 0; k < 4; k++) d += '<ellipse cx="' + (ox + 150 + k * 300) + '" cy="' + (470 + (k % 2) * 30) + '" rx="190" ry="44" class="nuage"/>'; d += '<path d="M' + (ox + 60) + ' 300 h300 M' + (ox + 700) + ' 270 h320" class="pont-loin"/><path d="M' + (ox + 90) + ' 300 v120 M' + (ox + 330) + ' 300 v120 M' + (ox + 730) + ' 270 v150 M' + (ox + 990) + ' 270 v150" class="pile-loin"/>'; }
        else if (m === 1) { for (var a = 0; a < 5; a++) d += '<path d="M' + (ox + a * 240) + ' 560 v-300 q120 -120 240 0 v300" class="arche"/>'; for (var b = 0; b < 10; b++) d += '<circle cx="' + (ox + 60 + b * 117) + '" cy="' + (240 + (b * 47) % 160) + '" r="' + (2 + b % 3) + '" class="braise"/>'; }
        else { d += '<rect x="' + ox + '" y="440" width="1200" height="120" class="eau"/>'; for (var c = 0; c < 6; c++) d += '<path d="M' + (ox + c * 200) + ' 470 q50 -12 100 0 t100 0" class="vague"/>'; d += '<path d="M' + (ox + 200) + ' 440 a160 160 0 0 1 320 0 M' + (ox + 760) + ' 440 a140 140 0 0 1 280 0" class="arc-canal"/>'; }
      }
      gPara.innerHTML = d; gPara.setAttribute('class', 'cr-para d2 m' + m);
    }

    /* ---------- géométrie verticale : la piste est le graphe exact de chaque tronçon ----------
       Chaque tronçon a sa fenêtre [bas, haut] (course.js) dessinée sur une bande de C.BANDE unités SVG ; la droite graduée
       est dessous. Les tronçons sont raccordés : la station du tronçon k est à l'altitude où finit la courbe du tronçon k − 1. */
    function geo(e) {
      if (e.geo) return e.geo;
      var Q = e.Q, Uy = C.BANDE / (Q.fen.haut - Q.fen.bas), prec = e.k > 0 ? CO.get(e.k - 1) : null, f0 = C.f(Q, C.DOM[0]), Hs, base;
      if (!prec) { base = 330; Hs = base - (f0 - Q.fen.bas) * Uy; }
      else { var gp = geo(prec); Hs = gp.Y(C.f(prec.Q, C.DOM[1])); base = Hs + (f0 - Q.fen.bas) * Uy; }
      var G = { Uy: Uy, base: base, Hs: Hs, haut: base - C.BANDE, regle: base + 46 };
      G.Y = function (y) { return base - (y - Q.fen.bas) * Uy; };
      return (e.geo = G);
    }
    function entree(s) { for (var k = Math.max(0, M.k - 2); k <= M.k + 2; k++) { var e = CO.get(k); if (e && s >= e.S && s < e.E) return e; } return M.troncon(); }
    function couvert(e, r) { return !!(e.etat && e.etat.couverts.some(function (w) { return K.feq(w, r); })); }
    function fsur(e, x) { var y = C.f(e.Q, x); return isFinite(y) ? y : C.f(e.Q, x + 1e-4); }
    /* altitude SVG (monde) de la piste en s ; au-dessus d'un gouffre couvert, la parabole du saut (rien n'est dessiné à travers) */
    function alt(s) {
      var e = entree(s), G = geo(e);
      if (s < e.L) return G.Hs;
      for (var i = 0; i < e.gouffres.length; i++) { var g = e.gouffres[i]; if (s > g.a && s < g.b) { var u = (s - g.a) / (g.b - g.a), ya = G.Y(g.ya), yb = G.Y(g.yb), som = Math.min(ya, yb) - (g.type === 'asym' ? 46 : 34), cq = 2 * som - (ya + yb) / 2; return (1 - u) * (1 - u) * ya + 2 * u * (1 - u) * cq + u * u * yb; } }
      return G.Y(fsur(e, C.DOM[0] + Math.min(e.E, s) - e.L));
    }
    function centreBande(e) { var G = geo(e); return (G.haut - 36 + G.regle + 34) / 2; }
    function cibleCam(s) {
      var e = entree(s), c = centreBande(e), G = geo(e);
      /* une tour à trois portes : on cadre toute la tour, puis on revient sur la bande du tronçon */
      if (e.Q.portail) { var ct = G.Hs - 150, w = s < e.porteG - 2 ? Math.max(0, (s - (e.porteG - 3.5)) / 1.5) : s < e.L + 0.4 ? 1 : Math.max(0, 1 - (s - e.L - 0.4) / 1.5); c = c + (ct - c) * Math.min(1, w); }
      if (s < e.L && e.k > 0 && !e.Q.portail) { var u = Math.max(0, Math.min(1, (s - e.S) / Math.max(0.5, e.st))); u = u * u * (3 - 2 * u); var cp = centreBande(CO.get(e.k - 1)); c = cp + (c - cp) * u; }
      return HV / 2 - c;
    }
    /* points SVG (monde) de la courbe d'un tronçon, coupée à chaque gouffre (asymptote) */
    function piste(e) {
      var G = geo(e), xs = [], segs = [], seg = [], gs = e.Q.ecarts.map(function (g) { return g.type === 'asym' ? g : { xa: K.fv(g.r) - 0.06, xb: K.fv(g.r) + 0.06 }; });
      for (var i = 0; i <= 720; i++) xs.push(C.DOM[0] + 12 * i / 720);
      gs.forEach(function (g) { xs.push(g.xa, g.xb); }); xs.sort(function (a, b) { return a - b; });
      xs.forEach(function (x) {
        if (gs.some(function (g) { return x > g.xa + 1e-9 && x < g.xb - 1e-9; })) { if (seg.length > 1) segs.push(seg); seg = []; return; }
        seg.push([(e.L + x - C.DOM[0]) * U, G.Y(fsur(e, x))]);
      });
      if (seg.length > 1) segs.push(seg);
      return segs;
    }
    function dPath(pts) { return pts.map(function (sg) { return 'M' + sg.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L'); }).join(''); }
    function traverses(pts) {
      var d = '';
      pts.forEach(function (sg) { var acc = 0; for (var i = 1; i < sg.length; i++) { var dx = sg[i][0] - sg[i - 1][0], dy = sg[i][1] - sg[i - 1][1], l = Math.hypot(dx, dy); acc += l; if (acc > 24) { acc = 0; var nx = -dy / l * 9, ny = dx / l * 9; d += 'M' + (sg[i][0] - nx * 0.4).toFixed(1) + ' ' + (sg[i][1] - ny * 0.4).toFixed(1) + 'l' + (nx * 1.6).toFixed(1) + ' ' + (ny * 1.6).toFixed(1); } } });
      return d;
    }

    /* ---------- tronçons dessinés (2D) ---------- */
    var rendus = {};
    function tx(g) { return (g * U).toFixed(1); }
    function rendreTroncon(k) {
      var e = CO.get(k); if (!e || rendus[k]) return;
      var G = geo(e), g = A.svg('g', { class: 'cr-tr' + (e.boss != null ? ' boss' : '') }, gMonde), d = '', pts = piste(e);
      e.__pts = pts;
      /* repère : grille verticale aux entiers, axe des abscisses s'il est dans la fenêtre, droite graduée dessous */
      var gr = '', et = '', tk = '';
      for (var n = C.DOM[0]; n <= C.DOM[1]; n++) {
        var x = (e.L + n - C.DOM[0]) * U;
        gr += 'M' + x.toFixed(1) + ' ' + (G.haut - 30).toFixed(1) + 'V' + (G.regle - 6).toFixed(1);
        tk += 'M' + x.toFixed(1) + ' ' + (G.regle - 9).toFixed(1) + 'v18';
        if (n < C.DOM[1]) tk += 'M' + (x + U / 2).toFixed(1) + ' ' + (G.regle - 4).toFixed(1) + 'v8';
        et += '<text x="' + x.toFixed(1) + '" y="' + (G.regle + 32).toFixed(1) + '" class="cr-et" text-anchor="middle">' + A.nb(n) + '</text>';
      }
      d += '<path d="' + gr + '" class="cr-grille"/>';
      if (0 >= e.Q.fen.bas && 0 <= e.Q.fen.haut) d += '<path d="M' + tx(e.L) + ' ' + G.Y(0).toFixed(1) + 'H' + tx(e.E) + '" class="cr-axe0"/>';
      d += '<path d="M' + tx(e.L - 0.1) + ' ' + G.regle.toFixed(1) + 'H' + tx(e.E + 0.1) + '" class="cr-regle-trait"/><path d="' + tk + '" class="cr-tick"/>' + et;
      /* la station : une plateforme de pierre à l'altitude où la course arrive */
      d += '<rect x="' + tx(e.S) + '" y="' + G.Hs.toFixed(1) + '" width="' + tx(e.st) + '" height="22" rx="3" class="cr-pierre d2"/><path d="M' + tx(e.S + 0.3) + ' ' + (G.Hs + 22).toFixed(1) + 'v300 M' + tx(e.L - 0.3) + ' ' + (G.Hs + 22).toFixed(1) + 'v300" class="cr-pile d2"/>';
      /* la piste : la courbe exacte (rails dorés et traverses) */
      pts.forEach(function (sg) { d += '<path d="' + dPath([sg]) + '" class="cr-rail-ombre d2"/><path d="' + traverses([sg]) + '" class="cr-trav d2"/><path d="' + dPath([sg]) + '" class="cr-rail d2"/>'; });
      /* les deux branches restent séparées (butoirs) ; point manquant en point ouvert ; trait vertical en pointillé et étiquette « x = … interdit » une fois la valeur trouvée */
      e.Q.ecarts.forEach(function (gg) { if (gg.type !== 'point') return; d += '<circle cx="' + ((e.L + K.fv(gg.r) - C.DOM[0]) * U).toFixed(1) + '" cy="' + G.Y(gg.ya).toFixed(1) + '" r="6" class="cr-point-ouvert"/>'; });
      /* (le trait vertical en pointillé de chaque valeur interdite n'est dessiné qu'une fois l'escabeau posé : voir dessinerEsc) */
      e.Q.ecarts.forEach(function (gg) { if (gg.type !== 'asym') return; [[gg.xa, gg.ya], [gg.xb, gg.yb]].forEach(function (p) { d += '<circle cx="' + ((e.L + p[0] - C.DOM[0]) * U).toFixed(1) + '" cy="' + G.Y(p[1]).toFixed(1) + '" r="5" class="cr-butoir d2"/>'; }); });
      g.innerHTML = d;
      /* le panneau de la station */
      var place = e.Q.portail ? e.porteG - 0.4 - e.S : e.st, lg = Math.min(place * U - 20, 330);
      if (lg > 140) {
        var pn = A.svg('g', { class: 'cr-panneau-st', transform: 'translate(' + tx(e.S + place - 0.12 - lg / 2 / U) + ' ' + (G.Hs - 150).toFixed(1) + ')' }, g);
        pn.innerHTML = '<path d="M' + (-lg / 2 + 16) + ' 0 v150 M' + (lg / 2 - 16) + ' 0 v150" class="poteau"/><rect x="' + (-lg / 2) + '" y="-52" width="' + lg + '" height="74" rx="8" class="planche"/>' +
          '<foreignObject x="' + (-lg / 2 + 6) + '" y="-50" width="' + (lg - 12) + '" height="70"><div xmlns="http://www.w3.org/1999/xhtml" class="cr-st-txt"><small>' + (e.cible ? 'Tronçon ciblé' : e.boss != null ? 'Boss · ' + (e.part + 1) + '/3' : 'Tronçon ' + (e.slot.i + 1)) + '</small>' + A.m('A(x)=' + e.Q.tex) + '</div></foreignObject>';
      }
      /* escabeaux à ramasser */
      var st = e.etat || {}, gp = A.svg('g', { class: 'cr-ramasse d2' }, g); gp.__l = [];
      e.ramasser.forEach(function (x, j) { var q = A.svg('g', { class: 'cr-pick', transform: 'translate(' + tx(x) + ' ' + (G.Hs - 72).toFixed(1) + ')' }, gp); q.innerHTML = '<circle r="24" class="halo"/><g class="cr-esc" transform="translate(0 17) scale(.6)">' + ESC + '</g>'; if (j < (st.pris || 0)) q.style.display = 'none'; gp.__l.push(q); });
      /* la tour aux trois portes */
      var tour = null;
      if (e.Q.portail) {
        tour = A.svg('g', { class: 'cr-tour', transform: 'translate(' + tx(e.porteG) + ' ' + G.Hs.toFixed(1) + ')' }, g);
        var w = Math.round((e.L - 0.05 - e.porteG + 0.3) * U), x0 = Math.round(-0.3 * U), fs = Math.max(12, Math.min(18, (w - 28) / 8.2)).toFixed(1), td = '<rect x="' + x0 + '" y="-306" width="' + w + '" height="306" rx="6" class="mur"/><path d="M' + x0 + ' -306 h' + w + '" class="crete"/>';
        for (var i = 0; i < 3; i++) td += '<g class="cr-porte p' + i + '" transform="translate(' + (x0 + w / 2) + ' ' + (-96 * (2 - i) - 4) + ')"><rect x="' + (-w / 2 + 8) + '" y="-88" width="' + (w - 16) + '" height="88" rx="10" class="cadre"/><rect x="' + (-w / 2 + 14) + '" y="-82" width="' + (w - 28) + '" height="82" rx="8" class="battant"/><foreignObject x="' + (-w / 2 + 14) + '" y="-80" width="' + (w - 28) + '" height="78"><div xmlns="http://www.w3.org/1999/xhtml" class="cr-porte-f" style="font-size:' + fs + 'px">' + A.m(fracTex(e, i)) + '</div></foreignObject></g>';
        tour.innerHTML = td;
        [].forEach.call(tour.querySelectorAll('.cr-porte'), function (p, i2) { p.addEventListener('click', function () { choisirPorte(i2, e.k); }); });
      }
      var gt = A.svg('g', { class: 'cr-trous' }, g), ge = A.svg('g', { class: 'cr-escs' }, gMonde2); g.__k = k;
      /* un clic sur une graduation entière (droite graduée) pose un escabeau à cette abscisse */
      var cib = A.svg('g', { class: 'cr-cibles' }, g);
      for (var n2 = C.DOM[0] + 1; n2 < C.DOM[1]; n2++) (function (v) { var r = A.svg('rect', { x: ((e.L + v - C.DOM[0]) * U - U / 2 + 4).toFixed(1), y: (G.regle - 26).toFixed(1), width: U - 8, height: 70, class: 'cr-cible' }, cib); r.__v = v; r.addEventListener('click', function () { if (M.cible !== e.k) { dire('Ce tronçon n’est pas encore celui que tu prépares.', 'Nia', 'reflexion'); return; } tenter(K.F(v)); }); })(n2);
      rendus[k] = { g: g, gp: gp, gt: gt, ge: ge, tour: tour, trous: {}, escs: {} }; cib.__k = k;
      (e.etat && e.etat.poses || []).forEach(function (p) { dessinerEsc(k, p.b, p.trou, true); });
      (e.etat && e.etat.revele || []).forEach(function (r) { dessinerTrou(k, r, false); });
      if (v3d) v3d.troncon(e, true, donnees3d(e));
    }
    function donnees3d(e) { var G = geo(e); return { pts: e.__pts || piste(e), Hs: G.Hs, S: e.S, L: e.L, E: e.E, U: U, gouffres: e.gouffres.map(function (g) { return { a: g.a, b: g.b, ya: G.Y(g.ya), yb: G.Y(g.yb), type: g.type }; }), ramasser: e.ramasser, pris: e.etat ? e.etat.pris : 0 }; }
    function fracTex(e, i) { var N = C.lirePoly(e.T.options[i]), u = e.Q.une; return '\\frac{' + K.ptex(N) + '}{' + (u.facteurs.length > 1 ? u.facteurs.map(K.facteurTex).join('') : K.ptex(u.facteurs[0])) + '}'; }
    function retirerTroncon(k) { var r = rendus[k]; if (!r) return; r.g.remove(); r.ge.remove(); delete rendus[k]; if (v3d) v3d.troncon(CO.get(k), false); }
    function assurerRendus() { for (var k = Math.max(0, M.k - 1); k <= M.k + 1; k++) if (CO.get(k)) rendreTroncon(k); Object.keys(rendus).forEach(function (k) { if (+k < M.k - 1) retirerTroncon(+k); }); }
    function gDe(e, b) { return e.L + K.fv(b) - C.DOM[0]; }
    function gouffreDe(e, r) { for (var i = 0; i < e.Q.trous.length; i++) if (K.feq(e.Q.trous[i], r)) return e.gouffres[i]; return null; }
    /* une valeur interdite « effaçable » se révèle (point manquant) : petite crevasse et point ouvert */
    function dessinerTrou(k, r, anime) {
      var R = rendus[k], e = CO.get(k), key = K.fstr(r), gg = gouffreDe(e, r); if (!R || R.trous[key] || !gg || gg.type !== 'point') return;
      var G = geo(e), x = gDe(e, r) * U, y = G.Y(gg.ya);
      var g = A.svg('g', { class: 'cr-trou', transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' }, R.gt);
      g.innerHTML = '<rect x="' + (-C.TROU * U).toFixed(1) + '" y="-9" width="' + (2 * C.TROU * U).toFixed(1) + '" height="30" class="vide"/><path d="M' + (-C.TROU * U).toFixed(1) + ' -6 l4 8 l-4 6 l5 9 M' + (C.TROU * U).toFixed(1) + ' -6 l-5 7 l4 8 l-4 8" class="bris"/><circle r="6" class="point-ouvert"/>';
      R.trous[key] = g;
      if (anime && !A.reduit && g.animate) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
      if (v3d) v3d.trou(k, gg);
    }
    /* l'escabeau : juste, il se dresse sur la graduation interdite (Mateo saute par-dessus) ; inutile, il tombe et se perd */
    function dessinerEsc(k, b, trou, sansAnim) {
      var R = rendus[k], e = CO.get(k); if (!R) return;
      var G = geo(e), xr = gDe(e, b) * U, g, gg = trou ? gouffreDe(e, b) : null, lab = b.d !== 1 ? '<text class="cr-esc-val" text-anchor="middle">' + K.fstr(b).replace('-', '−') + '</text>' : '';
      if (trou && gg) {
        var A1 = [gg.a * U, G.Y(gg.ya)], B1 = [gg.b * U, G.Y(gg.yb)], haut = gg.type === 'point' ? Math.max(A1[1], B1[1]) + 20 : Math.min(A1[1], B1[1]) - 8;   /* point manquant : l'escabeau s'arrête sous le point ouvert, qui reste visible */
        g = A.svg('g', { class: 'cr-esc-pose juste' }, R.ge);
        g.innerHTML = '<g class="cr-esc-bois" transform="translate(' + xr.toFixed(1) + ' ' + (G.regle - 9).toFixed(1) + ')">' + escabeauBoisSVG(G.regle - 9 - haut) + '</g>' +
          (gg.type === 'asym' ? '<path d="M' + xr.toFixed(1) + ' ' + (G.haut - 34).toFixed(1) + 'V' + (G.regle - 12).toFixed(1) + '" class="cr-asym"/>' : '') +
          '<text x="' + (xr + 8).toFixed(1) + '" y="' + (G.haut - 18).toFixed(1) + '" class="cr-asym-t">' + 'x = ' + K.fstr(b).replace('-', '−') + ' interdit</text>';
        if (gg.type === 'point') dessinerTrou(k, b, false);
        if (!sansAnim && !A.reduit && g.animate) g.animate([{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      } else {
        var y = G.Y(fsur(e, K.fv(b)));
        g = A.svg('g', { class: 'cr-esc-pose perdu d2', transform: 'translate(' + xr.toFixed(1) + ' ' + y.toFixed(1) + ')' }, R.ge);
        g.innerHTML = '<g class="cr-esc">' + ESC + '</g>' + (lab ? lab.replace('<text ', '<text y="-66" ') : '');
        if (!sansAnim && !A.reduit && g.animate) g.animate([{ transform: 'translate(' + xr.toFixed(1) + 'px,' + (y - 90).toFixed(1) + 'px)', opacity: 0 }, { transform: 'translate(' + xr.toFixed(1) + 'px,' + y.toFixed(1) + 'px)', opacity: 1, offset: 0.3 }, { transform: 'translate(' + xr.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(-14deg)', opacity: 1, offset: 0.55 }, { transform: 'translate(' + (xr + 20).toFixed(1) + 'px,' + (y + 220).toFixed(1) + 'px) rotate(-80deg)', opacity: 0 }], { duration: 1500, easing: 'ease-in', fill: 'forwards' });
        else g.style.opacity = 0;
      }
      R.escs[K.fstr(b)] = g;
      if (v3d) v3d.escabeau(k, trou && gg ? { a: gg.a, b: gg.b, ya: G.Y(gg.ya), yb: G.Y(gg.yb), type: gg.type, x: gDe(e, b) } : { x: gDe(e, b), y: G.Y(fsur(e, K.fv(b))) }, trou, sansAnim);
    }

    /* ---------- messages ---------- */
    var PORTRAITS = { Nia: function (h) { return A.nia(h || 'calme'); } };
    function dire(t, qui, humeur, plus) {
      qui = qui || 'Nia';
      bulle.querySelector('.cr-bulle-av').innerHTML = qui === 'Nia' || !A.perso ? A.nia(humeur || 'calme') : A.perso(qui, humeur || 'calme');
      bulle.querySelector('.cr-bulle-t').innerHTML = (qui !== 'Nia' ? '<b class="v4-qui">' + qui + (qui === 'Brouillon' ? ' <span class="v4-averifier">à vérifier</span>' : '') + '</b>' : '') + A.fmt(t || '') + (plus || '');
      bulle.classList.toggle('brouillon', qui === 'Brouillon');
      if (!A.reduit && bulle.animate) bulle.animate([{ transform: 'translateY(4px)', opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 220 });
    }
    function ecranXY(gx, y) { var m = svg.getScreenCTM(); if (!m) return [0, 0]; return [m.a * (gx * U + offset()) + m.e, m.d * (y + (camY || 0)) + m.f]; }
    function offset() { return XR - sVis * U; }

    /* ---------- la carte de la fonction visée ---------- */
    var carteK = -1;
    function majCarte(force) {
      var e = CO.get(M.cible); if (!e) return;
      if (carteK === e.k && !force) return; carteK = e.k;
      var lib = e.cible ? 'Tronçon ciblé · ' + K.ERREURS[e.cible].nom : e.boss != null ? (e.boss < 3 ? NOMS_BOSS[e.boss] : 'Boss ' + (e.boss + 1)) + ' · ' + (e.part + 1) + '/3' : 'Tronçon ' + (e.slot.i + 1) + ' · ' + C.PALIERS[e.T.palier].nom;
      var cons = e.Q.portail ? '1. Pose les escabeaux sur les valeurs interdites. 2. Choisis la porte qui écrit $A(x)$ avec une seule fraction.' : 'Pose un escabeau sur chaque valeur interdite, et seulement là.';
      carte.innerHTML = '<p class="cr-lib">' + (e.k !== M.k ? '<span class="cr-avenir">À venir</span> ' : '') + A.fmt(lib) + '</p><p class="cr-expr">' + A.m('A(x)=' + e.Q.tex) + '</p><p class="cr-cons">' + A.fmt(cons) + '</p>';
      carte.classList.toggle('boss', e.boss != null); carte.classList.toggle('cible', !!e.cible);
      if (!A.reduit && carte.animate) carte.animate([{ transform: 'translateX(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'ease-out' });
      majPortes(); fermerForge();
      A.annoncer((e.k !== M.k ? 'À venir : ' : '') + 'A de x égale ' + e.Q.tex);
      majBarre();
    }
    function majBarre() { var e = M.troncon(); var t = titre.querySelector('.cr-bar-monde'); if (t) t.textContent = e.boss != null && e.boss < 3 ? NOMS_BOSS[e.boss] : NOMS_MONDES[e.slot.monde] || ''; }
    function majPortes() {
      var e = CO.get(M.cible); porteBox.innerHTML = '';
      if (!e || !e.Q.portail || e.etat.porte !== null) { porteBox.hidden = true; return; }
      porteBox.hidden = false; porteBox.setAttribute('aria-label', 'La porte qui écrit A(x) avec une seule fraction');
      porteBox.appendChild(A.el('p', 'cr-lib', 'Les trois portes (flèches ↑ ↓) :'));
      var noms = ['Porte du haut', 'Porte du milieu', 'Porte du bas'];
      e.T.options.forEach(function (op, i) {
        var b = A.bouton('<small>' + noms[i] + '</small>' + A.m(fracTex(e, i)), 'cr-pb' + (e.etat.choix === i ? ' pris' : ''), function () { choisirPorte(i, e.k); }, { role: 'radio', 'aria-checked': e.etat.choix === i ? 'true' : 'false' });
        porteBox.appendChild(b);
      });
    }
    function choisirPorte(i, k) {
      var e = CO.get(M.cible); if (!e || e.k !== k || !e.Q.portail) { dire('Cette tour n’est pas encore la prochaine.', 'Nia', 'reflexion'); return; }
      var r = M.portail(i); if (r.refus) return;
      A.son.jouer('clic'); majPortes();
      var R = rendus[k]; if (R && R.tour) [].forEach.call(R.tour.querySelectorAll('.cr-porte'), function (p, j) { p.classList.toggle('choisie', j === i); });
      if (v3d) v3d.porte(k, i, 'choisie');
      A.annoncer(['Porte du haut', 'Porte du milieu', 'Porte du bas'][i] + ' choisie.');
    }

    /* ---------- saisie et pose ---------- */
    function touche(k) {
      if (k === '⌫') champ.value = champ.value.slice(0, -1);
      else champ.value = (champ.value + (k === '−' ? '-' : k)).slice(0, 9);
      A.son.jouer('tic'); majSaisie();
    }
    function majSaisie() { M.saisie = champ.value.length > 0; majLent(); }
    function majLent() { var lent = M.sigma() < 1 && M.etat === 'court'; h('.lent').hidden = !lent; bLent.setAttribute('aria-pressed', M.ralenti ? 'true' : 'false'); bLent.classList.toggle('on', M.ralenti); z.classList.toggle('ralenti', lent); }
    function valider() {
      var s = champ.value.trim(); if (!s) { champ.focus(); return; }
      var r = C.lireValeur(s);
      if (!r) { dire('Je ne lis pas « ' + A.esc(s) + ' ». Écris un entier, une fraction comme $7/3$, ou un décimal.', 'Nia', 'reflexion'); A.son.jouer('refus'); A.secouer(champ); return; }
      champ.value = ''; majSaisie();
      tenter(r.v, r.decimal);
    }
    function tenter(b, decimal) {
      if (fini) return;
      var r = M.poser(b);
      var msg = { hors: 'La route va de $-6$ à $6$ : $' + K.ftex(b) + '$ n’est pas sur ce tronçon.', derriere: 'Trop tard : en $x=' + K.ftex(b) + '$, Mateo est déjà passé (ou y est presque).', deja: 'Il y a déjà un escabeau en $x=' + K.ftex(b) + '$.', stock: 'Plus d’escabeau sur le dos de Mateo : ramasse ceux de la route.', course: '' }[r.refus];
      if (r.refus) { if (msg) dire(msg, 'Nia', 'reflexion'); A.son.jouer('refus'); if (r.refus === 'stock') A.eclat.secouer(h('.stock'), 5); return; }
      majHud();
      dessinerEsc(r.k, b, r.trou);
      var e = CO.get(r.k), xy = ecranXY(r.g, alt(Math.max(e.L, Math.min(e.E - 0.01, r.g))) - 60);
      if (r.trou) {
        dessinerTrou(r.k, b, true); A.son.jouer('balise'); A.son.note(4 + Math.min(M.combo, 6), 'triangle', 0.25, 0.06);
        A.eclat.texte(xy[0], xy[1], '+' + 25 * M.combo); A.eclat.gerbe(xy[0], xy[1] + 50, { n: 10, force: 3, couleurs: ['#e8c766', '#fff3c4'], forme: 'etoile', taille: 6 });
        if (e.etat.poses.filter(function (p) { return p.trou; }).length === e.Q.trous.length && !e.Q.portail) dire(hasard(['Tous les trous sont couverts. Fonce !', 'Parfait : chaque valeur interdite a son escabeau.', 'La Brume n’a plus rien à cacher sur ce tronçon.']), 'Mateo', 'joie');
        A.annoncer('Escabeau posé en x égale ' + K.fstr(b) + ' : il y avait bien un trou.');
        if (v3d) v3d.gerbe(r.g, alt(Math.max(e.L, Math.min(e.E - 0.01, r.g))) - 10, 'or');
      } else {
        A.son.jouer('refus'); A.son.jouer('boing', 0.25); A.eclat.secouer(boite, 4);
        var proche = decimal && e.Q.trous.some(function (w) { return Math.abs(K.fv(w) - K.fv(b)) < 0.02; });
        var base = proche ? '$' + A.nb(K.fv(b)) + '$ est une valeur approchée : la Brume efface ce qui n’est pas exact. Écris la valeur exacte, sous forme de fraction.' : 'En $x=' + K.ftex(b) + '$, $A(' + K.ftex(b) + ')=' + K.ftex(r.valeur) + '$ : l’expression existe, il n’y a pas de trou. L’escabeau est perdu.';
        if (r.type === 'signe') base = 'En $x=' + K.ftex(b) + '$, l’expression existe : l’escabeau est perdu. Le dénominateur s’annule en $x=' + K.ftex(K.F(-b.n, b.d)) + '$, de l’autre côté de $0$.';
        if (r.type === 'numerateur') base = 'En $x=' + K.ftex(b) + '$, c’est un numérateur qui vaut $0$ : $A(' + K.ftex(b) + ')=' + K.ftex(r.valeur) + '$, l’expression existe. L’escabeau est perdu.';
        if (r.type) signaler(r.type, base, e); else dire(base, 'Nia', 'reflexion');
        A.annoncer('Escabeau perdu : en x égale ' + K.fstr(b) + ', l’expression existe.');
      }
    }
    function hasard(l) { return l[Math.floor(Math.random() * l.length)]; }

    /* ---------- diagnostic ---------- */
    function signaler(type, precision, e) {
      var st = e.etat; if (st.erreurs[type]) { dire(precision, 'Nia', 'reflexion'); return; }
      st.erreurs[type] = 1;
      var rec = (DIAG && o.mode !== 'cible') ? DIAG.noter(type) : { recurrente: false };
      var plus = '';
      if (rec.recurrente) {
        if (libre && !ciblesFaits[type]) { var n = CO.inserer(type, 2); if (n) { ciblesFaits[type] = 1; plus = '<span class="v4-recurrente">Cette erreur revient : ' + n + ' tronçons ciblés arrivent juste après.</span>'; } }
        else if (defi) { aProposer = type; plus = '<span class="v4-recurrente">Cette erreur revient : à la fin, je te propose des tronçons ciblés.</span>'; }
      }
      dire('', 'Nia', 'reflexion', '<b>' + A.fmt(K.ERREURS[type].nom) + '.</b> ' + (precision ? A.fmt(precision) + ' ' : '') + A.fmt(K.ERREURS[type].explication) + plus);
    }
    var ciblesFaits = {}, aProposer = null;

    /* ---------- la forge (aide sur demande) ---------- */
    function fermerForge() { forgeZ.hidden = true; forgeZ.innerHTML = ''; M.aide = false; majLent(); }
    function ouvrirForge() {
      var e = CO.get(M.cible); if (!e) return;
      if (!forgeZ.hidden) return fermerForge();
      forgeZ.hidden = false; forgeZ.innerHTML = ''; M.aide = true; majLent(); A.son.jouer('prise');
      var tete = A.el('div', 'cr-forge-tete', '<b>La forge</b><span>Quand chaque dénominateur vaut-il $0$ ?</span>'.replace(/\$0\$/, A.m('0')));
      tete.appendChild(A.bouton('Fermer', 'discret', fermerForge)); forgeZ.appendChild(tete);
      var fs2 = []; e.Q.E.forEach(function (t) { t.den.forEach(function (f) { if (!fs2.some(function (g) { return K.peq(g, f); })) fs2.push(f); }); });
      var row = A.el('div', 'cr-puces'), zone = A.el('div', 'cr-forge-z');
      fs2.forEach(function (f) { row.appendChild(A.bouton(A.m(K.ptex(f) + '=0'), 'cr-facteur', function () { zone.innerHTML = ''; f.length === 3 ? forgeCarre(f, zone, e) : forgeLin(f[1], f[0], zone, e); }, { 'aria-label': 'Forge pour ' + K.ptex(f).replace('^2', ' au carré') + ' égale 0' })); });
      forgeZ.appendChild(row); forgeZ.appendChild(zone);
      setTimeout(function () { var b = row.querySelector('button'); if (b) b.focus({ preventScroll: true }); }, 30);
    }
    function eqTex(fe) { return K.ptex([fe.b, fe.a]) + '=' + K.ftex(fe.c); }
    function paren(k) { var t = K.ftex(k); return k.n < 0 ? '(' + t + ')' : t; }
    function forgeLin(a, b, zone, e) {
      var fe = K.forge(a, b), min = K.coupsMin(a, b);
      var eq = A.el('p', 'cr-eq', A.m(eqTex(fe))), ops = A.el('div', 'cr-ops', '', { role: 'group', 'aria-label': 'Opérations sur les deux membres' }), info = A.el('p', 'cr-forge-info');
      zone.appendChild(eq); zone.appendChild(ops); zone.appendChild(info);
      function maj() {
        ops.innerHTML = '';
        if (K.resolu(fe)) {
          eq.innerHTML = A.m('x=' + K.ftex(fe.c)); eq.classList.add('fini');
          info.textContent = fe.coups <= min ? 'Résolu en ' + fe.coups + ' coup' + (fe.coups > 1 ? 's' : '') + ' : le minimum !' : 'Résolu en ' + fe.coups + ' coups (le minimum est ' + min + ').';
          var bp = A.bouton('Poser l’escabeau en ' + A.m('x=' + K.ftex(fe.c)), 'or', function () { tenter(fe.c); bp.disabled = true; });
          ops.appendChild(bp); setTimeout(function () { bp.focus({ preventScroll: true }); }, 30);
          A.son.jouer('ok'); return;
        }
        K.operations(fe).sort(function () { return Math.random() - 0.5; }).forEach(function (op) {
          var lib = op.t === 'add' ? (op.k.n >= 0 ? '+' : '') + K.ftex(op.k) : op.t === 'mul' ? '\\times ' + paren(op.k) : '÷ ' + paren(op.k);
          ops.appendChild(A.bouton(A.m(lib), 'cr-op', function () {
            var dg = K.diagForge(fe, op);
            if (dg && !fe.signeVu) { fe.signeVu = true; signaler(dg, 'Tu as ajouté $' + K.ftex(op.k) + '$ : le terme constant ne disparaît pas. Pour l’annuler, on ajoute son opposé, $' + K.ftex(K.F(-fe.b.n, fe.b.d)) + '$, aux deux membres.', e); }
            fe = K.appliquer(fe, op); A.son.jouer('clic'); eq.innerHTML = A.m(eqTex(fe)); maj();
          }, { 'aria-label': (op.t === 'add' ? 'Ajouter ' : op.t === 'mul' ? 'Multiplier par ' : 'Diviser par ') + K.fstr(op.k) + ' aux deux membres' }));
        });
        info.textContent = 'Chaque opération s’applique aux deux membres. Coups : ' + fe.coups + '.';
      }
      maj();
    }
    function forgeCarre(f, zone, e) {
      var id = K.identiteDe(f), k = K.ptex(f);
      var eq = A.el('p', 'cr-eq', A.m(k + '=0')); zone.appendChild(eq);
      var ch2 = A.el('div', 'cr-ops cr-ids'), info = A.el('p', 'cr-forge-info');
      [{ id: 'diff', t: 'a^2-b^2=(a-b)(a+b)' }, { id: 'carre-', t: 'a^2-2ab+b^2=(a-b)^2' }, { id: 'carre+', t: 'a^2+2ab+b^2=(a+b)^2' }, { id: 'jamais', t: '' }].forEach(function (c) {
        var b2 = A.bouton(c.id === 'jamais' ? 'Ne s’annule jamais' : A.m(c.t), 'cr-op', function () {
          if (c.id !== id.id) { A.son.jouer('refus'); A.secouer(b2); b2.disabled = true; info.innerHTML = A.fmt(c.id === 'jamais' ? 'Essaie une valeur : pour $x=' + (id.b || 0) + '$, $' + k + '$ vaut $' + K.ftex(K.pvalF(f, K.F(id.b || 0))) + '$.' : 'Cette identité ne correspond pas à la forme de $' + k + '$.'); return; }
          A.son.jouer('ok'); ch2.remove();
          if (id.id === 'jamais') { eq.innerHTML = A.m(k + '\\geq ' + id.c + '>0'); eq.classList.add('fini'); info.innerHTML = A.fmt('Un carré est positif ou nul, donc $' + k + '\\geq ' + id.c + '$ : ce dénominateur ne vaut jamais $0$. Aucun trou ici !'); return; }
          var prod = id.facteurs.length === 1 ? K.facteurTex(id.facteurs[0]) + '^2' : id.facteurs.map(K.facteurTex).join('');
          eq.innerHTML = A.m(prod + '=0');
          info.innerHTML = id.facteurs.length > 1 ? 'Un produit est nul si et seulement si l’un de ses facteurs est nul : résous chaque facteur.' : 'Un carré est nul si et seulement si le nombre est nul : résous ' + A.m(K.ptex(id.facteurs[0]) + '=0') + '.';
          var row = A.el('div', 'cr-ops');
          id.facteurs.forEach(function (g) { row.appendChild(A.bouton(A.m(K.ptex(g) + '=0'), 'cr-op', function () { var sub = A.el('div', 'cr-sous'); zone.appendChild(sub); forgeLin(g[1], g[0], sub, e); })); });
          zone.insertBefore(row, info.nextSibling);
        });
        ch2.appendChild(b2);
      });
      zone.appendChild(ch2); zone.appendChild(info);
    }

    /* ---------- HUD ---------- */
    var hudPrec = {};
    function majHud() {
      var v = { d: Math.max(0, Math.round(M.distance())), p: M.points, c: M.combo, s: M.stock, t: (M.troncon().slot.i + 1) };
      if (v.d !== hudPrec.d) hDist.textContent = A.nb(v.d);
      if (v.p !== hudPrec.p) A.eclat.compter(hPts, hudPrec.p || 0, v.p, 400);
      if (v.c !== hudPrec.c) { hCombo.textContent = v.c; h('.combo').hidden = v.c < 2; }
      if (v.s !== hudPrec.s) { hStock.textContent = v.s; gDos.innerHTML = dosSVG(v.s); if (v3d) v3d.stock(v.s); }
      if (v.t !== hudPrec.t) hTr.textContent = v.t;
      hudPrec = v;
    }
    /* ---------- départ, pause ---------- */
    function montrerPret(titreP, texte, bouton) {
      voilePret.innerHTML = ''; voilePret.hidden = false;
      voilePret.appendChild(A.el('p', 'cr-pret-t', titreP));
      if (texte) voilePret.appendChild(A.el('p', 'cr-pret-s', A.fmt(texte)));
      var b = A.bouton(bouton || 'Partir', 'pri grand cr-partir', partir, { 'aria-keyshortcuts': 'Enter' }); voilePret.appendChild(b);
      setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) {} }, 40);
    }
    function partir() { if (!M.partir()) return; voilePret.hidden = true; A.son.jouer('go'); majLent(); try { champ.focus({ preventScroll: true }); } catch (e) {} }
    var voilePause = null;
    function basculerPause() {
      if (fini) return;
      pause = !pause;
      if (pause) {
        voilePause = A.el('div', 'v3-voile cr-voile-pause'); var f = A.el('div', 'v3-fin', '', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Pause' });
        f.innerHTML = '<h2>Pause</h2><p class="v3-ligne">La route t’attend. Distance : ' + Math.round(M.distance()) + ' m.</p>';
        var act = A.el('div', 'v3-fin-actions'); act.appendChild(A.bouton('Reprendre', 'pri', basculerPause)); act.appendChild(A.bouton(libre ? 'Arrêter la course' : 'Abandonner', 'discret', function () { voilePause.remove(); voilePause = null; pause = false; terminer('arret'); }));
        f.appendChild(act); voilePause.appendChild(f); doc.body.appendChild(voilePause); setTimeout(function () { act.querySelector('.pri').focus(); }, 30);
      } else if (voilePause) { voilePause.remove(); voilePause = null; tPrec = 0; try { champ.focus({ preventScroll: true }); } catch (e) {} }
    }

    /* ---------- clavier ---------- */
    function clavier(ev) {
      if (fini || doc.querySelector('.hi-scene') || (ev.target && ev.target.closest && ev.target.closest('.v3-voile') && !pause)) return;
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var k = ev.key, dansChamp = ev.target === champ;
      if (pause) { if (k === 'Escape' || k === 'p' || k === 'P') { ev.preventDefault(); basculerPause(); } return; }
      if (/^[0-9]$/.test(k) || k === '-' || k === '−' || k === '/' || k === ',' || k === '.') { if (!dansChamp) { ev.preventDefault(); touche(k === '.' ? ',' : k); } else setTimeout(majSaisie, 0); return; }
      if (k === 'Backspace') { if (!dansChamp) { ev.preventDefault(); touche('⌫'); } else setTimeout(majSaisie, 0); return; }
      if (k === 'Enter') { if (champ.value) { ev.preventDefault(); valider(); } else if (M.etat === 'pret' && (dansChamp || ev.target === doc.body)) { ev.preventDefault(); partir(); } return; }
      if (k === 'Escape') { ev.preventDefault(); if (champ.value) { champ.value = ''; majSaisie(); } else if (!forgeZ.hidden) fermerForge(); else basculerPause(); return; }
      if (dansChamp || /INPUT|TEXTAREA/.test((ev.target || {}).tagName || '')) { if (k.length === 1) ev.preventDefault(); }
      if (k === 'p' || k === 'P') { ev.preventDefault(); basculerPause(); }
      else if (k === 'r' || k === 'R') { ev.preventDefault(); M.ralenti = !M.ralenti; majLent(); }
      else if (k === 'a' || k === 'A') { ev.preventDefault(); ouvrirForge(); }
      else if (k === 'ArrowUp' || k === 'ArrowDown') { var e = CO.get(M.cible); if (e && e.Q.portail && e.etat.porte === null) { ev.preventDefault(); var c = e.etat.choix == null ? (k === 'ArrowUp' ? 2 : 0) : (e.etat.choix + (k === 'ArrowUp' ? 2 : 1)) % 3; choisirPorte(c, e.k); } }
    }
    doc.addEventListener('keydown', clavier);
    champ.addEventListener('input', function () { champ.value = champ.value.replace(/[^0-9\-−\/,.]/g, ''); majSaisie(); });

    /* ---------- Mateo, la caméra ---------- */
    var sVis = M.s, ph = 0, anim = null, camY = null, myPrec = null;
    function hauteurPorte(s) {
      var e = M.troncon(); if (!e.Q.portail || e.etat.porte === null || e.etat.porte === undefined) return { y: 0, a: 1 };
      var i = e.etat.porte, haut = 96 * (2 - i), x0 = e.porteG - 0.55, x1 = e.L - 0.15;
      if (s < x0 || s > x1 + 0.25) return { y: 0, a: 1 };
      var u = (s - x0) / (x1 - x0), y = u < 0.25 ? -haut * Math.sin(u / 0.25 * Math.PI / 2) : u > 0.85 ? -haut * (1 - Math.min(1, (u - 0.85) / 0.25)) : -haut;
      return { y: y, a: u > 0.3 && u < 0.8 ? 0.35 : 1 };
    }
    function rendre(dt) {
      dt = dt || 0;
      var mx = XR, my, rot = 0, op = 1, amp = 1, pench = 6, bras = 0, gel = false;
      if (anim && anim.type === 'chute') {
        var t = (performance.now() - anim.t0) / 1000; gel = true;
        sVis = anim.s; mx = XR + anim.vx * U * Math.min(t, 0.6);
        my = anim.y0 + (t < 0.25 ? -34 * Math.sin(t / 0.25 * Math.PI / 2) : -34 + 620 * Math.pow(t - 0.25, 2));
        rot = A.reduit ? 0 : t * 400; amp = A.reduit ? 0 : 1.6; bras = 1; pench = 0; op = 1 - Math.max(0, (t - 1.15) * 2.5);
        if (A.reduit) { mx = XR; my = anim.y0 + 24 * Math.min(1, t * 3); op = Math.max(0, 1 - t * 2); }
        ph += dt * 22;
      } else if (anim && anim.type === 'rembobine') {
        var u = Math.min(1, (performance.now() - anim.t0) / anim.d); sVis = anim.de + (anim.a - anim.de) * (1 - Math.pow(1 - u, 3));
        var v2 = Math.min(1, Math.max(0, (performance.now() - anim.t0 - anim.d) / 900));
        my = alt(sVis) - 100 * (1 - v2) + Math.sin(performance.now() / 160) * 6 * (1 - v2); bras = 1 - v2 * 0.9; amp = 0.5; pench = 0;
        var ky = my - 178 - 40 * v2, kx = XR + 34;
        gCerf.setAttribute('visibility', 'visible'); gCerf.querySelector('.voile').setAttribute('transform', 'translate(' + kx + ' ' + (ky + (camY || 0)).toFixed(1) + ') rotate(' + (Math.sin(performance.now() / 300) * 10).toFixed(1) + ')');
        gCerf.querySelector('.queue').setAttribute('transform', 'translate(' + kx + ' ' + (ky + (camY || 0)).toFixed(1) + ')');
        gCerf.querySelector('.fil').setAttribute('d', 'M' + kx + ' ' + (ky + 40 + (camY || 0)).toFixed(1) + ' Q ' + (XR + 14) + ' ' + (my - 130 + (camY || 0)).toFixed(1) + ' ' + (XR + 4) + ' ' + (my - 112 + (camY || 0)).toFixed(1));
        gCerf.style.opacity = (1 - Math.max(0, v2 - 0.6) / 0.4).toFixed(2);
        if (v2 >= 1) { anim = null; gCerf.setAttribute('visibility', 'hidden'); }
      } else {
        sVis = M.s;
        var vit = M.vitesse();
        if (M.etat === 'court') { ph += (vit * dt) / 0.72 * Math.PI * 2; amp = Math.min(1, 0.45 + vit / 1.6); }
        else { ph += dt * 5; amp = 0.25; pench = 2; }
        var hp = hauteurPorte(sVis); my = alt(sVis) + hp.y; op = hp.a;
        /* la pente se voit : Mateo se penche en montée, se redresse et glisse en descente */
        var pente = (alt(sVis + 0.06) - alt(sVis - 0.06)) / (0.12 * U);
        if (!hp.y) pench = Math.max(-22, Math.min(24, Math.atan(pente) * 57.3 * 0.55)) + (pente < -0.15 ? -6 : 5);
      }
      /* caméra verticale lissée : la bande du tronçon, et Mateo toujours visible */
      var cible = cibleCam(sVis);
      if (camY === null) camY = cible; else if (!gel) camY += (cible - camY) * Math.min(1, dt * 3.2);
      if (!gel && my != null) { var ys = my + camY; if (ys < 128) camY += 128 - ys; if (ys > HV - 18) camY -= ys - (HV - 18); }
      gMonde.setAttribute('transform', 'translate(' + offset().toFixed(1) + ' ' + camY.toFixed(1) + ')'); gMonde2.setAttribute('transform', 'translate(' + offset().toFixed(1) + ' ' + camY.toFixed(1) + ')');
      var px = -(sVis * U * 0.25) % 1200; gPara.setAttribute('transform', 'translate(' + px.toFixed(1) + ' ' + (camY * 0.15).toFixed(1) + ')');
      gM.setAttribute('transform', 'translate(' + mx.toFixed(1) + ' ' + (my + camY).toFixed(1) + ')' + (rot ? ' rotate(' + rot.toFixed(0) + ' 0 -50)' : ''));
      gM.style.opacity = op;
      poser(RM, { ph: ph, amp: amp, pench: pench, bras: bras });
      if (v3d) v3d.image({ s: sVis, mx: mx, my: my + camY, camY: camY, rot: rot, op: op, ph: ph, amp: amp, pench: pench, bras: bras, etat: M.etat });
    }

    /* ---------- la boucle ---------- */
    function boucle(t) {
      if (fini) return;
      raf = requestAnimationFrame(boucle);
      var dt = tPrec ? Math.min(0.05, (t - tPrec) / 1000) : 0; tPrec = t;
      if (pause || doc.querySelector('.hi-scene')) { tPrec = t; return; }
      if (!anim || anim.type !== 'chute') {
        var ev = M.pas(dt);
        for (var i = 0; i < ev.length; i++) traiter(ev[i]);
      }
      rendre(dt);
      majHud(); if (M.etat === 'court' && ((M.lecture > 0) !== z.classList.contains('lecture'))) { z.classList.toggle('lecture', M.lecture > 0); majLent(); }
      /* escabeaux à ramasser : petit flottement */
      var R = rendus[M.k]; if (R && !A.reduit) R.gp.setAttribute('transform', 'translate(0 ' + (Math.sin(t / 300) * 4).toFixed(1) + ')');
      /* la Brume des boss suit Mateo */
      var e = M.troncon(); if (e.boss != null) { gBrumeBoss.setAttribute('visibility', 'visible'); gBrumeBoss.style.opacity = (0.55 + 0.25 * Math.sin(t / 700)).toFixed(2); } else gBrumeBoss.setAttribute('visibility', 'hidden');
    }
    function traiter(v) {
      if (v.t === 'ramasse') {
        var R = rendus[M.k]; if (R) { var j = M.troncon().ramasser.indexOf(v.g); if (R.gp.__l[j]) R.gp.__l[j].style.display = 'none'; }
        if (v3d) v3d.ramasse(M.k, v.g);
        var xy = ecranXY(v.g, alt(v.g) - 72); A.son.jouer('piece'); A.eclat.texte(xy[0], xy[1], v.plein ? '+10' : '+1 escabeau', v.plein ? '' : 'doux');
      } else if (v.t === 'revele') {
        dessinerTrou(v.k, v.r, true); A.son.jouer('casse'); A.eclat.secouer(boite, 3);
      } else if (v.t === 'franchit') {
        A.son.jouer('woosh'); var xy2 = ecranXY(v.g, alt(v.g) - 40); A.eclat.gerbe(xy2[0], xy2[1], { n: 8, force: 2.5, couleurs: ['#e8c766', '#c9d2ea'], forme: 'rond', taille: 5 });
      } else if (v.t === 'annonce') {
        majCarte(); A.son.jouer('tambour');
        var e = CO.get(v.k);
        if (e.boss != null && HIS) { var L = C.leurre(e.Q, (o.graine ^ (v.k * 7919)) >>> 0); if (L) timers.push(setTimeout(function () { dire(L.t, 'Brouillon', 'joie'); }, 900)); }
        else if (e.k === M.k + 1 || v.k === 0) { var l = ligneHistoire(e); if (l) dire(l.t, l.qui, l.qui === 'Brouillon' ? 'joie' : 'calme'); else if (!e.Q.trous.length) dire('Avant de poser quoi que ce soit, vérifie : ce dénominateur peut-il valoir $0$ ?', 'Nia', 'reflexion'); }
      } else if (v.t === 'porte') {
        dire('Mateo attend devant la tour : choisis la porte qui écrit $A(x)$ avec une seule fraction.', 'Mateo', 'reflexion'); A.son.jouer('refus');
        try { var pb = porteBox.querySelector('button'); if (pb) pb.focus({ preventScroll: true }); } catch (e2) {}
      } else if (v.t === 'portail') {
        var Rr = rendus[v.k]; if (Rr && Rr.tour) { var pp = Rr.tour.querySelectorAll('.cr-porte')[v.i]; if (pp) pp.classList.add(v.ok ? 'ouverte' : 'trappe'); }
        if (v3d) v3d.porte(v.k, v.i, v.ok ? 'ouverte' : 'trappe');
        if (v.ok) { A.son.jouer('fusion'); var xy3 = ecranXY(M.troncon().porteG, geo(M.troncon()).Hs - 140); A.eclat.gerbe(xy3[0], xy3[1], { n: 30, force: 6, couleurs: ['#e8c766', '#86a2ff', '#fff3c4'], forme: 'etoile' }); A.eclat.texte(xy3[0], xy3[1] - 40, 'La bonne porte !'); dire('C’est la même expression, écrite avec une seule fraction.', 'Nia', 'fierte'); majPortes(); }
      } else if (v.t === 'chute') {
        chute(v);
      } else if (v.t === 'fin-troncon') {
        var c = v.e;
        if (v.propre) { var xy4 = ecranXY(M.s, alt(M.s) - 150); A.eclat.texte(xy4[0], xy4[1], 'Tronçon parfait +' + 100 * Math.max(1, M.combo - 1), 'combo'); A.son.arpege([7, 9, 12], 0.06); }
        if (DIAG && o.mode !== 'cible') ['numerateur', 'signe', 'oubli', 'simplif'].forEach(function (t2) { if (!c.etat.erreurs[t2] && K.occasion(c.Q, t2)) DIAG.reussir(t2); });
        if (DIAG && c.Q.portail && c.etat.fautes === 0) ['memeden', 'moinsfrac'].forEach(function (t2) { if (K.occasion(c.Q, t2)) DIAG.reussir(t2); });
        if (o.mode === 'cible' && c.cible && DIAG && c.etat.fautes === 0) ciblesReussis++;
      } else if (v.t === 'troncon') {
        assurerRendus(); var e2 = M.troncon(); majBarre();
        if (e2.slot.monde !== monde && !e2.cible) { monde = e2.slot.monde; decor(); if (v3d) v3d.monde(monde); }
        if (libre && HIS && e2.boss != null && e2.boss < 3 && e2.part === 0 && !P.vu['b' + e2.boss]) { P.vu['b' + e2.boss] = A.aujourdhui(); sauver(); A.scene(HIS.boss[e2.boss], function () { tPrec = 0; }); }
        else if (libre && HIS && e2.slot.i % 9 === 0 && e2.slot.i < 27 && !e2.cible && !P.vu['o' + e2.slot.monde]) { P.vu['o' + e2.slot.monde] = A.aujourdhui(); sauver(); A.scene(HIS.ouverture[e2.slot.monde], function () { tPrec = 0; }); }
      } else if (v.t === 'passage') {
        A.son.jouer('fanfare'); var bb = boite.getBoundingClientRect(); A.eclat.gerbe(bb.left + bb.width / 2, bb.top + bb.height * 0.4, { n: 50, force: 8, forme: 'etoile', couleurs: ['#e8c766', '#ffd977', '#fff3c4'] });
        toast('Point de passage ' + (v.boss + 1) + ' : ' + (v.boss < 3 ? NOMS_BOSS[v.boss] + ' franchi !' : 'franchi !'));
        if (libre || defi) { var pp2 = v.boss + 1 + (o.depart || 0) * 0; if (libre && pp2 > P.libre.pp) { P.libre.pp = pp2; } if (v.boss < 3) P.niv[['c10', 'c20', 'c30'][v.boss]] = { e: 3 }; sauver(); }
        if (libre && HIS && v.boss < 3 && !P.vu['f' + v.boss]) { P.vu['f' + v.boss] = A.aujourdhui(); sauver(); A.scene(HIS.fin[v.boss], function () { tPrec = 0; }); }
      } else if (v.t === 'fin') {
        terminer('fin');
      }
    }
    var ciblesReussis = 0;
    function ligneHistoire(e) { if (!HIS || !HIS.lignes || defi) return null; var l = HIS.lignes['p' + e.T.palier]; if (!l || P.vu['l' + e.T.palier]) return null; P.vu['l' + e.T.palier] = 1; sauver(); return l; }

    /* ---------- la chute (drôle) ---------- */
    function chute(v) {
      var e = CO.get(v.k), y0 = alt(M.s) + (v.cause === 'portail' ? -96 * (2 - v.i) : 0);
      anim = { type: 'chute', t0: performance.now(), s: M.s, y0: y0, vx: v.cause === 'portail' ? 0.5 : 0.55 };
      A.son.jouer('oups'); A.son.jouer('chute', 0.2); A.eclat.secouer(boite, 7);
      if (v3d) v3d.chute(M.s, v.cause === 'portail' ? v.i : null);
      var xy = ecranXY(M.s, y0 - 120); A.eclat.texte(xy[0], xy[1], hasard(['Oups !', 'Patatras !', 'Ouille !', 'Plouf !']), 'combo');
      if (v.cause === 'portail') {
        var N = C.lirePoly(e.T.options[v.i]), base = 'Cette porte donne sur le vide : $\\frac{' + K.ptex(N) + '}{\\ldots}$ n’est pas égal à $A(x)$.';
        if (v.type) signaler(v.type, base, e); else dire(base + ' Multiplie chaque numérateur par le facteur qui manque à son dénominateur.', 'Nia', 'reflexion');
      } else {
        var base2 = 'Trou en $x=' + K.ftex(v.r) + '$ : là, un dénominateur vaut $0$, l’expression n’existe pas.';
        if (v.type) signaler(v.type, base2, e); else dire(base2, 'Nia', 'surprise');
      }
      A.annoncer('Chute ! ' + (v.cause === 'portail' ? 'Mauvaise porte.' : 'Trou en x égale ' + K.fstr(v.r) + '.'));
      timers.push(setTimeout(function () {
        if (fini) return;
        if (defi || M.etat === 'fini') return terminer('chute');
        var de = M.s; M.reprendre(); anim = { type: 'rembobine', t0: performance.now(), d: A.reduit ? 1 : 650, de: de, a: M.s };
        Object.keys(rendus).forEach(function (k) { retirerTroncon(+k); }); assurerRendus(); majCarte(true); majHud();
        var essai = M.troncon().etat.essais;
        montrerPret('On repart au début du tronçon', (essai >= 3 ? 'Prends ton temps : la forge (bouton « La forge ») résout chaque dénominateur pas à pas. ' : '') + 'Tes escabeaux sont rendus. Tu peux déjà les poser avant de partir.', 'Repartir');
        if (essai >= 3) bAide.classList.add('appel');
      }, A.reduit ? 400 : 1650));
    }

    /* ---------- fin de la course ---------- */
    function terminer(cause) {
      if (fini) return; fini = true; cancelAnimationFrame(raf);
      var dist = Math.max(0, Math.round(M.distance())), res = { mode: o.mode, cause: cause, dist: dist, points: M.points, troncons: M.k, chutes: M.chutes, pertes: M.pertes, record: false, code: null, propose: aProposer };
      if (o.mode === 'libre') { if (dist > P.libre.record) { res.record = P.libre.record > 0; P.libre.record = dist; } P.libre.courses++; P.libre.score = Math.max(P.libre.score || 0, M.points); }
      if (defi) {
        if (o.mode === 'jour') { var dt = A.aujourdhui(); if (dist > (P.jour[dt] || 0)) { res.record = !!P.jour[dt]; P.jour[dt] = dist; } }
        P.records.push({ m: o.mode, d: dist, date: A.aujourdhui() }); P.records.sort(function (a, b) { return b.d - a.d; }); P.records = P.records.slice(0, 10);
        res.code = A.codeDefi.faire(PREFIXE, o.graine >>> 0, 1, dist);
      }
      if (o.mode === 'cible' && cause === 'fin' && DIAG) { DIAG.seance(o.type); res.seanceOk = true; }
      sauver();
      timers.push(setTimeout(function () { finCourse(res, o); }, 250));
    }

    /* ---------- vue en relief ---------- */
    var v3d = null, v3dMort = false;
    function init3d() {
      if (v3d || !A.vue3d || !A.vue3d.actif() || !window.Chariot3D) return;
      v3dMort = false;
      window.Chariot3D.creer({ hote: boite, svg: svg, monde: Math.max(0, monde), tenue: function () { return TENUES[tenue()]; }, geo: { U: U, XR: XR, W: W }, course: CO, annule: function () { return v3dMort || fini; } }).then(function (V) {
        if (!V) return; if (v3dMort || fini) { V.detruire(); return; }
        v3d = V; z.classList.add('cr-3d');
        Object.keys(rendus).forEach(function (k) { var e = CO.get(+k), st = e.etat || {}; V.troncon(e, true, donnees3d(e)); (st.revele || []).forEach(function (r) { var gg = gouffreDe(e, r); if (gg) V.trou(+k, gg); }); });
        Object.keys(rendus).forEach(function (k) { var e = CO.get(+k), st = e.etat || {}; (st.poses || []).forEach(function (p) { var G = geo(e), gg = p.trou ? gouffreDe(e, p.b) : null; V.escabeau(+k, gg ? { a: gg.a, b: gg.b, ya: G.Y(gg.ya), yb: G.Y(gg.yb), type: gg.type, x: gDe(e, p.b) } : { x: gDe(e, p.b), y: G.Y(fsur(e, K.fv(p.b))) }, p.trou, true); }); });
        V.stock(M.stock); rendre(0);
      });
    }
    function quitter3d() { v3dMort = true; if (v3d) { v3d.detruire(); v3d = null; } z.classList.remove('cr-3d'); }
    function sur3d(ev) { if (ev.detail && ev.detail.actif) init3d(); else quitter3d(); }
    function surTheme() { if (v3d) v3d.decor(); }
    doc.addEventListener('atelier-3d', sur3d); doc.addEventListener('atelier-theme', surTheme);

    /* ---------- crochets pour les robots de test : seulement ce qui est affiché (l'énoncé, les portes) ---------- */
    window.SigmaCourse = {
      question: function () { var e = CO.get(M.cible); return e ? { k: e.k, termes: e.T.termes, options: e.T.options || null, palier: e.T.palier } : null; },
      etat: function () { return { etat: M.etat, k: M.k, cible: M.cible, stock: M.stock, dist: Math.round(M.distance()), points: M.points, lent: M.sigma() < 1, anim: anim ? anim.type : null }; }
    };

    /* ---------- c'est parti ---------- */
    monde = M.troncon().slot.monde; decor();
    cadrer(); assurerRendus(); majCarte(true); majHud(); rendre(0); init3d();
    var intro = o.mode === 'cible' ? 'Trois tronçons ciblés : ' + K.ERREURS[o.type].nom + '.' : defi ? 'Une seule vie. Pose tes escabeaux, puis pars.' : o.depart ? 'Point de passage ' + o.depart + '.' : 'Mateo est prêt.';
    dire(o.mode === 'cible' ? K.ERREURS[o.type].explication : defi ? 'Défi : une seule chute et la course s’arrête. Ta distance est ton score.' : 'Tape une valeur (ou touche une graduation) pour poser un escabeau. Pendant la saisie, le temps ralentit.', 'Nia', 'calme');
    var l0 = !defi && o.mode !== 'cible' ? ligneHistoire(M.troncon()) : null; if (l0) dire(l0.t, l0.qui, l0.qui === 'Brouillon' ? 'joie' : 'calme');
    montrerPret(intro, 'Tu peux déjà poser des escabeaux sur le premier tronçon.', 'Partir');
    raf = requestAnimationFrame(boucle);
    return function () {
      fini = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); doc.removeEventListener('keydown', clavier);
      doc.removeEventListener('atelier-3d', sur3d); doc.removeEventListener('atelier-theme', surTheme); if (ro) ro.disconnect(); quitter3d();
      if (voilePause) voilePause.remove(); window.SigmaCourse = null;
    };
  }

  /* ═════ fin de course ═════ */
  function finCourse(res, o) {
    var v = A.el('div', 'v3-voile'), f = A.el('div', 'v3-fin' + (res.cause === 'fin' || res.dist > 0 ? ' reussi' : ''), '', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'cr-fin-t' });
    var t = res.mode === 'cible' ? (res.cause === 'fin' ? 'Tronçons ciblés réussis' : 'Séance interrompue') : res.cause === 'chute' ? 'Chute ! Fin du défi' : res.cause === 'fin' ? 'Arrivée !' : 'Course arrêtée';
    var hh = '<h2 id="cr-fin-t">' + t + '</h2><p class="v3-score"><span class="v3-score-n">0</span><small>mètres</small>' + (res.record ? '<span class="v3-record">Nouveau record</span>' : '') + '</p>';
    hh += '<p class="v3-ligne">' + res.troncons + ' tronçon' + (res.troncons > 1 ? 's' : '') + ' franchi' + (res.troncons > 1 ? 's' : '') + ' · ' + res.points + ' points · ' + res.chutes + ' chute' + (res.chutes > 1 ? 's' : '') + ' · ' + res.pertes + ' escabeau' + (res.pertes > 1 ? 'x' : '') + ' perdu' + (res.pertes > 1 ? 's' : '') + '</p>';
    if (o.code) hh += '<p class="v3-duel">' + (res.dist > o.code.score ? 'Tu bats le code : ' + o.code.score + ' m.' : res.dist === o.code.score ? 'Égalité parfaite avec le code : ' + o.code.score + ' m.' : 'Le code annonçait ' + o.code.score + ' m : retente ta chance !') + '</p>';
    if (res.code) hh += '<div class="v3-code"><span>Code à partager : avec ce code, quelqu’un de ta classe court sur la même route et tente d’aller plus loin.</span><output>' + res.code + '</output></div>';
    if (res.seanceOk) hh += '<p class="v4-seance-ok">Séance terminée : le compteur récent de ce point revient à zéro.</p>';
    var prop = res.propose || (DIAG && res.mode !== 'cible' ? DIAG.prioritaire() : null);
    if (prop) hh += '<div class="v4-propose" role="note"><div class="v4-propose-nia">' + A.nia('reflexion') + '</div><div><b>Nia a repéré une erreur qui revient : ' + A.fmt(K.ERREURS[prop].nom) + '.</b><p>' + A.fmt(K.ERREURS[prop].explication) + '</p><p>Trois tronçons ciblés, à ton rythme.</p></div></div>';
    f.innerHTML = hh;
    var act = A.el('div', 'v3-fin-actions');
    if (prop) act.appendChild(A.bouton('Tronçons ciblés', 'pri v4-go-seance', function () { lancerCourse({ mode: 'cible', type: prop }); }));
    if (res.code) act.appendChild(A.bouton('Copier le code', '', function (e) { var b = e.currentTarget; try { navigator.clipboard.writeText(res.code).then(function () { b.textContent = 'Code copié'; }, function () { b.textContent = res.code; }); } catch (x) { b.textContent = res.code; } }));
    if (res.mode === 'libre') act.appendChild(A.bouton('Repartir', prop ? '' : 'pri', function () { departLibre(); }));
    else if (res.mode === 'cible') act.appendChild(A.bouton('Mes points à travailler', prop ? '' : 'pri', points));
    else act.appendChild(A.bouton('Rejouer ce défi', prop ? '' : 'pri', function () { lancerCourse(o.mode === 'code' ? { mode: 'code', graine: o.graine, code: o.code } : { mode: 'jour' }); }));
    act.appendChild(A.bouton('Accueil', 'discret', accueil));
    f.appendChild(act); v.appendChild(f); doc.body.appendChild(v);
    setTimeout(function () { var n = f.querySelector('.v3-score-n'); if (n) A.eclat.compter(n, 0, res.dist, 900); }, 300);
    if (res.cause === 'fin' || res.record) A.son.jouer('fanfare');
    A.annoncer(t + ', ' + res.dist + ' mètres.');
    setTimeout(function () { try { (act.querySelector('.pri') || act.querySelector('button')).focus(); } catch (e) {} }, 60);
    v.addEventListener('keydown', function (e) { if (e.key === 'Tab') { var b = [].slice.call(f.querySelectorAll('button')); var i = b.indexOf(doc.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); b[b.length - 1].focus(); } else if (!e.shiftKey && i === b.length - 1) { e.preventDefault(); b[0].focus(); } } });
  }

  /* ═════ code de défi ═════ */
  function saisirCode() {
    ecran('v3-code-ecran', '<b>Relever un défi</b>');
    var s = A.el('section', 'v3-panneau-simple');
    s.innerHTML = '<h1 class="v3-h1">Relever un défi</h1><p>Quelqu’un de ta classe t’a donné un code ? Entre-le : tu cours sur exactement la même route, avec une seule vie, et tu tentes d’aller plus loin. Rien n’est envoyé sur internet.</p>';
    var lab = A.el('label', 'v3-champ-code', '<span>Code du défi</span>'), inp = A.el('input', '', null, { type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: PREFIXE + '-7KQ2M9AB4-185', 'aria-describedby': 'cr-code-msg' });
    lab.appendChild(inp); s.appendChild(lab);
    var msg = A.el('p', 'v3-msg', '', { id: 'cr-code-msg', 'aria-live': 'polite' });
    var go = A.bouton('Courir ce défi', 'pri grand', function () { var r = A.codeDefi.lire(PREFIXE, inp.value.trim()); if (r.erreur) { msg.textContent = r.erreur; A.secouer(inp); return; } lancerCourse({ mode: 'code', graine: r.graine, code: r }); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go.click(); });
    s.appendChild(go); s.appendChild(msg); main.appendChild(s); inp.focus();
  }

  /* ═════ mes points à travailler ═════ */
  function points() {
    ecran('v3-collection v4-points-ecran', '<b>Mes points à travailler</b>');
    if (!DIAG) return;
    A.ecranPoints.rafraichir = points;
    A.ecranPoints(main, DIAG, { lancerSeance: function (t) { lancerCourse({ mode: 'cible', type: t }); } });
    [].forEach.call(main.querySelectorAll('.v4-point button'), function (b) { b.textContent = b.classList.contains('pri') ? 'Tronçons ciblés (3)' : 'M’entraîner sur ce point'; });
  }

  /* ═════ l'atelier de Nia : la carte de Tessel ═════ */
  function atelierNia() {
    ecran('v3-collection v4-atelier-ecran', '<b>L’atelier de Nia</b>');
    var H = ANNEE, tout = lireTout();
    function fini(jeu, m) { if (TOUT) return true; var nv = (tout[jeu] || {}).niv || {}; return !!(nv[(jeu === 'mosaique' ? ['m10', 'm22', 'm32'] : ['c10', 'c20', 'c30'])[m]] || {}).e; }
    var lieux = H.lieux.map(function (l) { var o = {}; for (var q in l) o[q] = l[q]; o.ouvert = fini(l.jeu, l.monde); return o; });
    var m3 = fini('mosaique', 2), c3 = fini('chariot', 2);
    A.carteAtelier(main, { lieux: lieux, eclats: H.eclats.map(function (t, i) { return { num: i + 1, titre: t, fait: i === 0 && m3 && c3, partiel: i === 0 && (m3 || c3) && !(m3 && c3) }; }) }, function (l) {
      var J = ANNEE[l.jeu], sc = J ? [J.ouverture[l.monde], J.boss[l.monde], J.fin[l.monde]] : [], i = 0;
      (function un() { if (i < sc.length) A.scene(sc[i++], un); })();
    });
  }

  /* ═════ la garde-robe de Mateo : records et tenues ═════ */
  function collection() {
    ecran('v3-collection', '<b>La garde-robe de Mateo</b>');
    var s = A.el('section', 'v3-coll');
    s.innerHTML = '<div class="v3-carte-tete"><h1 class="v3-h1">La garde-robe de Mateo</h1></div>' +
      '<p>Course libre : meilleure distance <b>' + P.libre.record + ' m</b>, points de passage franchis : <b>' + P.libre.pp + '</b>.</p>';
    var g = A.el('div', 'v3-coll-grille', '', { role: 'radiogroup', 'aria-label': 'Tenue de Mateo' });
    Object.keys(TENUES).forEach(function (id) {
      var S = TENUES[id], dispo = tenueDispo(id), pris = tenue() === id;
      var b = A.el('button', 'v3-cosm' + (pris ? ' pris' : '') + (dispo ? '' : ' ferme'), '<span class="v3-pastille"><svg viewBox="-40 -128 80 134"><g class="cr-mateo" style="' + styleTenue(id) + '">' + mateoSVG(id) + '</g></svg></span><b>' + A.esc(S.nom) + '</b><small>' + (dispo ? (pris ? 'Choisi' : 'Disponible') : S.record ? 'Défi : ' + S.record + ' m' : 'Point de passage ' + S.pp) + '</small>', { type: 'button', role: 'radio', 'aria-checked': pris ? 'true' : 'false' });
      b.addEventListener('click', function () { if (!dispo) { A.secouer(b); return; } P.choix.tenue = id; sauver(); collection(); });
      g.appendChild(b);
    });
    s.appendChild(g);
    if (P.records.length) { var ol = '<h2>Records des défis</h2><ol class="v3-records">'; P.records.forEach(function (r) { ol += '<li><b>' + r.d + ' m</b> · ' + (r.m === 'jour' ? 'défi du jour' : 'défi reçu') + ' · ' + r.date.split('-').reverse().join('/') + '</li>'; }); s.insertAdjacentHTML('beforeend', ol + '</ol>'); }
    main.appendChild(s);
  }

  /* ═════ comment jouer ═════ */
  function aide() {
    ecran('v3-collection', '<b>Comment jouer</b>');
    var s = A.el('section', 'v3-coll cr-aide-txt');
    s.innerHTML = '<h1 class="v3-h1">Comment jouer</h1><ol>' +
      '<li><b>Lis l’expression du tronçon</b> : ' + A.m('A(x)=\\frac{1}{x-2}') + '. Mateo court sur sa courbe. Ses valeurs interdites annulent un dénominateur : ici ' + A.m('x-2=0\\iff x=2') + '.</li>' +
      '<li><b>Pose un escabeau</b> sur chaque valeur interdite : tape la valeur (' + A.m('2') + ', ' + A.m('7/3') + '…) puis Entrée, ou touche la graduation sur la droite graduée. Pendant la saisie, le temps ralentit.</li>' +
      '<li><b>À une valeur interdite, la courbe s’envole</b> : la piste est coupée. Les deux branches restent séparées (trait vertical en pointillé) ; l’escabeau posé debout sur la bonne graduation permet à Mateo de sauter par-dessus. Quand l’expression se simplifie, il ne manque qu’un point : la crevasse ne se voit qu’au dernier moment. Un escabeau posé là où l’expression existe est perdu ; ramasse ceux des stations.</li>' +
      '<li><b>Les portes</b> : choisis celle qui écrit la somme avec une seule fraction (flèches ↑ ↓). Mateo attend devant tant que tu n’as pas choisi.</li>' +
      '<li><b>La forge</b> (touche A) résout ' + A.m('ax+b=0') + ' et les produits nuls pas à pas. <b>Ralentir</b> (touche R) garde le temps ralenti. <b>Pause</b> : touche P ou Échap. En montée, Mateo ralentit ; en descente, il glisse.</li></ol>' +
      '<p>Course libre : après une chute, tu repars au début du tronçon raté, tes escabeaux rendus. Défi : une seule vie, ta distance est ton score.</p>';
    s.appendChild(A.bouton('Partir', 'pri grand', departLibre));
    main.appendChild(s);
  }

  accueil();
})();
