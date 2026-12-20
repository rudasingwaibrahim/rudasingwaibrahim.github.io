/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « La traversée de Leilani » (Seconde, chapitre 5 : les vecteurs, partie 2).
   Une course continue : la barque de Leilani file de bouée en bouée, sans s'arrêter. Pendant qu'elle navigue,
   Mei annonce la bouée suivante ; on règle la route AVANT d'arriver. Le problème change à chaque bouée
   (coordonnées de AB, voile malgré le vent, k de la roue à aubes, milieu, lanternes alignées, chaîne, chenal,
   deux voiles) et la course accélère. Route juste : la barque enchaîne. Route fausse : un fantôme ambre montre où
   elle mènerait (et la Brume prend une coque en défi). Pas de route à l'arrivée : la barque attend, la Brume monte.
   Modes : Course libre (points de passage), Défi du jour (trois coques, même mer pour la classe, code),
   Relever un défi, tronçons ciblés (diagnostic), carte de l'atelier, garde-robe de la barque.
   La logique est dans course.js et vecteurs.js (testés hors navigateur) ; ce fichier dessine et écoute.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier, V = window.SigmaVecteurs, K = window.SigmaCarte, UI = window.SigmaUI, C = window.TraverseeCourse, doc = document;
  var HIS = window.HistoireCh5 || null;
  var ID = 'ch5-traversee', PREFIXE = 'TRA', CLE = 'sigma-jeux-v3';
  var TOUT = /[?&]tout\b/.test(location.search) || window.SIGMA_TOUT === true;
  function lireTout() { try { return JSON.parse(localStorage.getItem(CLE) || '{}') || {}; } catch (e) { return {}; } }
  function ecrireTout(s) { try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} }
  var P = lireTout()[ID] || {};
  P.libre = P.libre || { pp: 0, record: 0 }; P.jour = P.jour || {}; P.records = P.records || []; P.choix = P.choix || {}; P.vu = P.vu || {}; P.reglages = P.reglages || { rythme: 'normal' };
  function sauver() { var S = lireTout(); S[ID] = P; ecrireTout(S); }
  var DIAG = window.SigmaDiagnostic ? window.SigmaDiagnostic.creer({ id: 'seconde-ch5', types: V.ERREURS }) : null;
  var VOILES = {
    classique: { nom: 'Voile de lin', cabine: '#3b6e9a', voile: '#fff7e3', pp: 0 },
    soleil: { nom: 'Voile soleil', cabine: '#c9733a', voile: '#ffd98a', pp: 1 },
    lagon: { nom: 'Voile lagon', cabine: '#1f8a8a', voile: '#c9f2ff', pp: 2 },
    rose: { nom: 'Voile de la Rose', cabine: '#7a3f6a', voile: '#ffe9f6', pp: 3 },
    nuit: { nom: 'Voile de nuit', cabine: '#2b2f6a', voile: '#e8c766', record: 120 }
  };
  function voileDispo(k) { var v = VOILES[k]; if (!v) return false; if (TOUT) return true; if (v.record) return (P.libre.record || 0) >= v.record || ((P.records[0] || {}).d || 0) >= v.record; return P.libre.pp >= v.pp; }
  function appliquerVoile() { var k = voileDispo(P.choix.voile) ? P.choix.voile : 'classique', v = VOILES[k]; doc.documentElement.style.setProperty('--vx-cabine', v.cabine); doc.documentElement.style.setProperty('--vx-voile', v.voile); }
  appliquerVoile();
  var E = UI.cadre({ retour: { href: '/jeux/seconde-ch5/', texte: 'Jeux du chapitre' }, accueil: function () { accueil(); }, cls: 'vx-traversee', sur3d: function () { if (E.sur3d) E.sur3d(); } });
  var main = E.main;

  /* ═════ accueil ═════ */
  function accueil() {
    E.ecran('v3-accueil', '<span>Seconde, chapitre 5 : les vecteurs</span>');
    var w = A.el('section', 'v3-hero'), vit = A.el('div', 'v3-vitrine vx-vitrine', '', { 'aria-hidden': 'true' }), col = A.el('div', 'v3-hero-txt');
    col.innerHTML = '<h1 class="v3-titre">La traversée de Leilani</h1><p class="vx-sous">Une course de bouée en bouée</p><p class="v3-accroche">La barque ne s’arrête jamais. Pendant qu’elle file, Mei annonce la bouée suivante : règle la route avant d’arriver. Le vent tourne, la roue à aubes s’emballe, les lanternes s’alignent… et la course accélère.</p>';
    var menu = A.el('div', 'v3-menu');
    menu.appendChild(A.bouton(P.libre.pp ? 'Course libre : reprendre' : 'Course libre : partir', 'pri grand v3-go', departLibre));
    var grille = A.el('div', 'v3-modes');
    function mode(ico, nom, sous, fn, cls) { var b = A.bouton('<span class="v3-mode-ico" aria-hidden="true">' + ico + '</span><span class="v3-mode-txt"><b>' + nom + '</b><small>' + sous + '</small></span>', 'v3-mode ' + (cls || ''), fn); grille.appendChild(b); return b; }
    var dj = P.jour[A.aujourdhui()];
    mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>', 'Défi du jour', dj != null ? 'Ton record aujourd’hui : ' + dj + ' milles' : 'Trois coques, la même mer pour toute la classe', function () { lancer({ mode: 'jour' }); }, 'jour');
    mode('<svg viewBox="0 0 24 24"><path d="M4 4h16v12H8l-4 4z"/></svg>', 'Relever un défi', 'Entre le code d’un ou d’une camarade', saisirCode);
    if (DIAG) { var prio = DIAG.prioritaire(); mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>', 'Mes points à travailler', prio ? 'À revoir : ' + DIAG.types[prio].nom : 'Tes erreurs repérées, et des tronçons ciblés', points, 'v4-mode-points' + (prio ? ' alerte' : '')); }
    if (HIS) mode('<svg viewBox="0 0 24 24"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>', 'L’atelier de Nia', 'La carte de Tessel et l’histoire', atelierNia, 'v4-mode-carte');
    mode('<svg viewBox="0 0 24 24"><path d="M12 2v16M12 3c5 3 6 8 6 13H12M12 6C8 8 7 12 7 16h5M3 19h18l-2 3H5z"/></svg>', 'Les voiles de Leilani', 'Records et voiles débloquées', garderobe);
    mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5"/></svg>', 'Comment jouer', 'Les commandes, en trente secondes', aide);
    menu.appendChild(grille); col.appendChild(menu);
    w.appendChild(col); w.appendChild(vit); main.appendChild(w);
    E.quandQuitter(vitrine(vit));
    main.appendChild(A.el('p', 'at-source v3-source', 'Jeu original sous licence CC BY-SA 3.0, d’après le cours de Seconde (BO n° 14 du 2 avril 2026). Aucune donnée personnelle : la progression reste sur cet appareil.'));
    try { menu.querySelector('.v3-go').focus({ preventScroll: true }); } catch (e) {}
  }
  /* vitrine : la barque enchaîne trois bouées ; la voile de chaque tronçon est réglée pendant le précédent */
  function vitrine(el) {
    var Cc = K.creer(el, { F: { x0: -1, x1: 7, y0: -1, y1: 6 }, U: 48, marge: 18, titre: 'La barque file de bouée en bouée ; chaque route est un vecteur.' });
    var pts = [[0, 0], [3, 1], [5, 4], [1, 5]], B = Cc.bateau(pts[0], ''), stop = false, nav = null;
    pts.forEach(function (p, i) { if (i) Cc.bouee(p, 'B' + i, i === 3 ? 'lanterne' : ''); });
    for (var i = 0; i < 3; i++) Cc.fleche(pts[i], pts[i + 1], i === 1 ? 'vx-vec-u' : i === 2 ? 'vx-vec-v' : '', null);
    function boucle() { if (stop) return; B.placer(pts[0], 0); nav = Cc.naviguer(B, [[pts[0], pts[1]], [pts[1], pts[2]], [pts[2], pts[3]]], { vitesse: 1.8, fin: function () { if (!stop) setTimeout(boucle, 1200); } }); }
    if (A.reduit) B.placer(pts[3], 2.2); else setTimeout(boucle, 400);
    return function () { stop = true; if (nav) nav.arreter(); };
  }

  /* ═════ départs ═════ */
  function departLibre() {
    var pp = Math.min(P.libre.pp, C.passages());
    if (!pp && !TOUT) return lancer({ mode: 'libre', depart: 0 });
    E.ecran('v3-code-ecran', '<b>Course libre</b>');
    var s = A.el('section', 'v3-panneau-simple');
    s.innerHTML = '<h1 class="v3-h1">Course libre</h1><p>Choisis ton départ. Une route fausse ne coûte rien ici : le fantôme montre l’erreur, tu corriges.</p>';
    var l = A.el('div', 'cr-departs'), max = TOUT ? C.passages() : pp;
    for (var i = max; i >= 0; i--) (function (i) {
      l.appendChild(A.bouton('<b>' + (i === 0 ? 'Depuis le port' : 'Point de passage ' + i + (i <= 3 ? ' : ' + C.SECTIONS[i - 1] : '')) + '</b><small>' + (i === 0 ? 'La passe du phare, bouée 1' : i < 3 ? 'Ensuite : ' + C.SECTIONS[i] : 'La route continue, de plus en plus vite') + '</small>', i === max ? 'pri cr-dep' : 'cr-dep', function () { lancer({ mode: 'libre', depart: i }); }));
    })(i);
    s.appendChild(l);
    var rg = A.el('div', 'cr-rythme', '<span>Rythme</span>');
    [['normal', 'Normal'], ['doux', 'Doux (plus de temps)']].forEach(function (r) { var b = A.bouton(r[1], 'cr-ry' + (P.reglages.rythme === r[0] ? ' pris' : ''), function () { P.reglages.rythme = r[0]; sauver(); [].forEach.call(rg.querySelectorAll('button'), function (x) { x.classList.toggle('pris', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }, { 'aria-pressed': P.reglages.rythme === r[0] ? 'true' : 'false' }); rg.appendChild(b); });
    s.appendChild(rg); main.appendChild(s);
    try { l.querySelector('.pri').focus(); } catch (e) {}
  }
  function lancer(o) {
    if (o.mode === 'jour') { o.graine = A.fnv('traversee|jour|' + A.aujourdhui()); o.defi = true; }
    else if (o.mode === 'code') o.defi = true;
    else if (o.mode === 'libre') o.graine = A.fnv('traversee|libre|' + Date.now());
    else if (o.mode === 'cible') o.graine = A.fnv('traversee|cible|' + o.type + '|' + Date.now());
    var lib = o.mode === 'jour' ? 'Défi du jour' : o.mode === 'code' ? 'Défi reçu' : o.mode === 'cible' ? 'Tronçons ciblés' : 'Course libre';
    E.ecran('v3-jeu vx-ecran', '<span class="at-bar-niv">' + lib + '</span><b class="tr-bar-section"></b>');
    if (o.mode === 'libre' && HIS && !P.vu.o0 && !(o.depart || 0)) { P.vu.o0 = 1; sauver(); return A.scene(HIS.traversee.ouverture[0], function () { course(o); }); }
    course(o);
  }

  /* ═════════════ la course ═════════════ */
  function course(o) {
    var libre = o.mode === 'libre', defi = !!o.defi, cible = o.mode === 'cible';
    var k0 = libre ? (o.depart || 0) * 8 : 0, depart = libre ? C.departSection(o.depart || 0) : [0, 0];
    var rythme = libre ? P.reglages.rythme : 'normal', mort = false, pause = false, lent = false;
    var coques = defi ? 3 : 0, dist = 0, score = 0, serie = 0, nbJustes = 0, erreurs = 0, cibleRec = null, attente = 0, tronconsFaits = 0;
    var tron = {}; /* k → tronçon */
    function T(k) {
      if (!tron[k]) {
        var dep = k === k0 ? depart : T(k - 1).arrivee;
        if (cible) { var sortes = V.CIBLES[o.type] || ['ab'], sk = sortes[(k - k0) % sortes.length]; tron[k] = C.troncon(k, o.graine, dep, { kind: sk === 'treuilcolin' ? 'chaine' : sk === 'parallele' || sk === 'base' || sk === 'milbase' || sk === 'norme' || sk === 'convoi' ? 'ab' : sk, d: 3 + (k - k0), palier: -1 }); }
        else tron[k] = C.troncon(k, o.graine, dep);
        tron[k].brume = !cible && k < C.NB_HISTOIRE && (k % 8 === 6 || k % 8 === 7);
      }
      return tron[k];
    }
    /* ---- écran ---- */
    var jeu = A.el('div', 'vx-jeu tr-jeu'), scene = A.el('div', 'vx-scene'), pan = A.el('div', 'vx-panneau');
    jeu.appendChild(scene); jeu.appendChild(pan); main.appendChild(jeu);
    var hud = A.el('div', 'vx-hud'); scene.appendChild(hud);
    var hD = A.el('span', 'vx-h'), hS = A.el('span', 'vx-h'), hB = A.el('span', 'vx-h tr-h-b'), hC = A.el('span', 'vx-h'), hL = A.el('span', 'vx-h lent', '', { hidden: '' });
    hud.appendChild(hD); hud.appendChild(hS); hud.appendChild(hB); if (defi) hud.appendChild(hC); hud.appendChild(hL);
    var bPause = A.bouton('<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg><span class="at-vh">Pause</span>', 'cr-pause', function () { basculerPause(); }, { 'aria-pressed': 'false', 'aria-keyshortcuts': 'P' });
    hud.appendChild(bPause);
    var boite = A.el('div', 'vx-boite tr-boite'); scene.appendChild(boite);
    var brumeJ = A.el('div', 'tr-brume-jauge', '<i></i>', { 'aria-hidden': 'true' }); boite.appendChild(brumeJ);
    var Cc = K.creer(boite, { F: C.ZONE, U: 40, marge: 60, titre: 'La mer de Tessel : la barque de Leilani et les bouées' });
    var svg = Cc.svg;
    var regleX = A.el('div', 'tr-regle x', '', { 'aria-hidden': 'true' }), regleY = A.el('div', 'tr-regle y', '', { 'aria-hidden': 'true' });
    boite.appendChild(regleX); boite.appendChild(regleY);
    var fiche = A.el('div', 'vx-fiche tr-fiche'); pan.appendChild(fiche);
    var bulle = UI.bulle(pan);
    var zoneSaisie = A.el('div', 'vx-ctrl'); pan.appendChild(zoneSaisie);
    var acts = A.el('div', 'vx-actions'); pan.appendChild(acts);
    var bRegler = A.bouton('Régler la route', 'pri tr-regler', function () { valider(); });
    var bLent = A.bouton('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17c3-6 6-6 9 0s6 6 9 0"/></svg>Ralentir', 'cr-lent', function () { basculerLent(); }, { 'aria-pressed': 'false', 'aria-keyshortcuts': 'R' });
    var bStop = A.bouton(libre ? 'Arrêter' : 'Abandonner', 'discret cr-stop', function () { finir(libre ? 'stop' : 'abandon'); });
    acts.appendChild(bRegler); acts.appendChild(bLent); acts.appendChild(bStop);
    var barque = Cc.bateau(depart, '', null), bateaux = [barque];
    /* ---- 3D ---- */
    var vue3d = null;
    function montrer3d() {
      if (vue3d) { vue3d.detruire(); vue3d = null; } jeu.classList.remove('vx-3d');
      if (!A.vue3d.actif() || !window.Mer3D) return;
      window.Mer3D.creer({ hote: boite, carte: Cc, monde: 1, annule: function () { return mort; } }).then(function (S3) { if (!S3) return; if (mort) { S3.detruire(); return; } vue3d = S3; S3.synchroniser(Cc, bateaux); jeu.classList.add('vx-3d'); S3.S.continu = false; });
    }
    E.sur3d = montrer3d;
    /* ---- caméra : la fenêtre suit la barque (viewBox), les règles graduées suivent les bords ---- */
    var cam = { x: depart[0], y: depart[1] }, vueL = 16, vueH = 10;
    function dimensions() { var r = boite.getBoundingClientRect(); var ratio = r.width / Math.max(1, r.height); vueL = vueH * ratio; regCle = ''; }
    var roBoite = window.ResizeObserver ? new ResizeObserver(function () { dimensions(); cadrer(); }) : null; if (roBoite) roBoite.observe(boite);
    function cadrer() {
      var x0 = cam.x - vueL / 2, y0 = cam.y + vueH / 2;
      svg.setAttribute('viewBox', (x0 * 40).toFixed(1) + ' ' + (-y0 * 40).toFixed(1) + ' ' + (vueL * 40).toFixed(1) + ' ' + (vueH * 40).toFixed(1));
      regles(x0, y0);
      if (vue3d && vue3d.S) { vue3d.S.aligner(); vue3d.S.demander(); }
    }
    var regCle = '';
    function regles(x0, y0) {
      var xa = Math.ceil(x0), xb = Math.floor(x0 + vueL), ya = Math.ceil(y0 - vueH), yb = Math.floor(y0), cle = xa + ',' + xb + ',' + ya + ',' + yb + ',' + (cam.x * 40 | 0) + ',' + (cam.y * 40 | 0);
      if (cle === regCle) return; regCle = cle;
      var hx = '', hy = '';
      for (var x = xa; x <= xb; x++) hx += '<span style="left:' + ((x - x0) / vueL * 100).toFixed(2) + '%">' + A.nb(x) + '</span>';
      for (var y = ya; y <= yb; y++) hy += '<span style="top:' + ((y0 - y) / vueH * 100).toFixed(2) + '%">' + A.nb(y) + '</span>';
      regleX.innerHTML = hx; regleY.innerHTML = hy;
    }
    /* ---- dessin d'un tronçon ---- */
    var gT = {}, marqueA = null;
    function dessinerTroncon(Tk, actuel) {
      var g = K.svgEl('g', { class: 'tr-t' + (actuel ? ' actuel' : '') }, Cc.couches.obj), P0 = Tk.P;
      var lab = function (p, n) { return n; };
      switch (Tk.kind) {
        case 'vent': Cc.fleche(Tk.depart, V.add(Tk.depart, P0.w), 'vx-vent', '\\vec w', g); bouee(P0.B, 'B', g); break;
        case 'milieu': phare(P0.B, 'B', g); phare(Tk.depart, null, g); break;
        case 'chaine': bouee(P0.B, 'B', g, 'lanterne'); var ch = K.svgEl('path', { d: 'M' + Cc.X(P0.xC) + ' ' + Cc.Y(Tk.depart[1] - 6) + 'V' + Cc.Y(Tk.depart[1] + 6), class: 'vx-chaine' }, g); break;
        case 'aligne': bouee(P0.B, 'B', g, 'lanterne'); bouee(P0.C, 'C', g, 'lanterne'); break;
        case 'choixcolin': Cc.fleche(Tk.depart, V.add(Tk.depart, P0.u), 'vx-vec-u', '\\vec u', g); K.svgEl('path', { d: 'M' + Cc.X(Tk.depart[0] - P0.u[0] * 4) + ' ' + Cc.Y(Tk.depart[1] - P0.u[1] * 4) + 'L' + Cc.X(Tk.depart[0] + P0.u[0] * 4) + ' ' + Cc.Y(Tk.depart[1] + P0.u[1] * 4), class: 'vx-droite faisceau' }, g); break;
        case 'ku': Cc.fleche(Tk.depart, V.add(Tk.depart, P0.u), 'vx-vec-u', '\\vec u', g); bouee(P0.B, 'B', g); break;
        case 'kvect': Cc.fleche(Tk.depart, V.add(Tk.depart, P0.u), 'vx-vec-u', '\\vec u', g); break;
        case 'somme': var cts = Cc.cotes(P0.u, P0.v); Cc.fleche(Tk.depart, V.add(Tk.depart, P0.u), 'vx-vec-u', '\\vec u', g, { cote: cts[0] }); Cc.fleche(Tk.depart, V.add(Tk.depart, P0.v), 'vx-vec-v', '\\vec v', g, { cote: cts[1] }); bouee(P0.B, 'B', g); break;
        default: bouee(P0.B, 'B', g);
      }
      if (Tk.brume) g.classList.add('tr-cache');
      return g;
    }
    function bouee(p, n, g, cls) { var b = Cc.bouee(p, n, cls); g.appendChild(b); return b; }
    function phare(p, n, g) { var b = Cc.bouee(p, n, 'lanterne phare'); g.appendChild(b); return b; }
    /* ---- état ---- */
    var bonus = 1, k = k0, enRoute = false, segs = null, iSeg = 0, tSeg = 0, dureeSeg = [], regle = {}, nav = null, voie = null, fantomes = [];
    var saisie = null, opts = null, choisi = null;
    function majHud() {
      hD.innerHTML = '<b>' + Math.round(dist) + '</b> milles';
      hS.innerHTML = '<b>' + score + '</b> pts';
      hB.innerHTML = 'Bouée <b>' + (k - k0 + 1) + '</b>' + (serie >= 3 ? ' · série ×' + serie : '');
      hB.classList.toggle('or', serie >= 3);
      if (defi) { var c = ''; for (var i = 0; i < 3; i++) c += '<i class="coque' + (i < coques ? '' : ' perdue') + '"></i>'; hC.innerHTML = '<span class="at-vh">' + coques + ' coques</span>' + c; }
      var sec = Math.floor(k / 8); E.titre.querySelector('.tr-bar-section') && (E.titre.querySelector('.tr-bar-section').textContent = k < C.NB_HISTOIRE ? C.SECTIONS[sec] : 'Le large');
    }
    /* la question du tronçon q (la route de la bouée q à la bouée q + 1) */
    var qActuelle = -1;
    function poser(q) {
      qActuelle = q; choisi = null;
      var Tq = T(q), Pq = Tq.P;
      if (!gT[q]) gT[q] = dessinerTroncon(Tq, true);
      /* seules les bouées de la question en cours portent un nom (A : le départ de cette route ; B, C : ses bouées) */
      Object.keys(gT).forEach(function (j) { gT[j].classList.toggle('sans-nom', +j !== q); });
      if (marqueA) marqueA.remove(); marqueA = Cc.point(Tq.depart, 'A', 'tr-a', null, [-14, 20], true);
      Cc.brume(!!Tq.brume); /* boss : la Brume efface le quadrillage et cache la bouée ; il reste les coordonnées */
      fiche.innerHTML = '<p class="vx-fiche-tete"><span>Bouée ' + (q - k0 + 1) + ' → ' + (q - k0 + 2) + '</span><span>' + A.esc(C.PALIERS[Tq.palier] ? C.PALIERS[Tq.palier][3] : '') + '</span>' + (Tq.brume ? '<span class="boss">Brume</span>' : '') + '</p><p class="vx-enonce">' + V.fmt(enonceCourse(Tq)) + '</p>';
      zoneSaisie.innerHTML = ''; saisie = null; opts = null;
      if (Pq.attendu.t === 'choix') {
        opts = A.el('div', 'vx-options tr-opts'); zoneSaisie.appendChild(opts);
        Pq.attendu.options.forEach(function (op, i) { var b = A.bouton(Tq.kind === 'choixcolin' ? 'Voile ' + V.m('\\vec v' + op.tex) : A.esc(op.tex === 'Oui, alignés' ? 'Oui : tout droit jusqu’à C' : op.tex === 'Non, pas alignés' ? 'Non : par B, puis C' : op.tex), 'vx-opt', function () { if (b.classList.contains('ecarte')) return; choisi = i; valider(); }); opts.appendChild(b); });
      } else if (Pq.attendu.t === 'nb') saisie = UI.saisieNombre(zoneSaisie, { nom: Tq.kind === 'chaine' ? 'y' : 'k', valider: valider });
      else if (Pq.attendu.t === 'nb2') { saisie = UI.saisieVecteur(zoneSaisie, { nom: '(x;y)', point: true, labX: 'pas de u', labY: 'pas de v', valider: valider }); }
      else saisie = UI.saisieVecteur(zoneSaisie, { nom: Tq.kind === 'milieu' ? 'I' : Tq.kind === 'vent' ? '\\vec s' : Tq.kind === 'kvect' ? (V.eq(Pq.k, -1) ? '-' : V.tx(Pq.k)) + '\\vec u' : '\\vv{AB}', point: Tq.kind === 'milieu', valider: valider });
      bRegler.hidden = !saisie; bRegler.disabled = false;
      if (saisie && !matchMedia('(pointer: coarse)').matches) setTimeout(function () { if (saisie) saisie.focus(); }, 40);
      majHud();
    }
    function enonceCourse(Tq) {
      var Pq = Tq.P, a = Tq.depart;
      switch (Tq.kind) {
        case 'ab': return 'Tu es en $' + V.txPt('A', a) + '$. Bouée suivante : $' + V.txPt('B', Pq.B) + '$. Route $\\vv{AB}$ ?';
        case 'vent': return 'De $' + V.txPt('A', a) + '$ à $' + V.txPt('B', Pq.B) + '$, le vent souffle $' + V.txVec('\\vec w', Pq.w) + '$. Voile $\\vec s$ ?';
        case 'ku': return 'De $' + V.txPt('A', a) + '$ à $' + V.txPt('B', Pq.B) + '$ avec la roue $' + V.txVec('\\vec u', Pq.u) + '$ : $\\vv{AB}=k\\vec u$. $k$ ?';
        case 'kvect': return 'Mei règle la roue : $' + (V.eq(Pq.k, -1) ? '-' : V.tx(Pq.k)) + '\\vec u$ avec $' + V.txVec('\\vec u', Pq.u) + '$. Ses coordonnées ?';
        case 'milieu': return 'Rendez-vous au milieu $I$ des phares $' + V.txPt('A', a) + '$ et $' + V.txPt('B', Pq.B) + '$. $I$ ?';
        case 'chaine': return 'La bouée $C$ glisse sur $x=' + V.tx(Pq.xC) + '$. Quelle ordonnée l’aligne avec $' + V.txPt('A', a) + '$ et $' + V.txPt('B', Pq.B) + '$ ?';
        case 'aligne': return 'Lanternes $' + V.txPt('B', Pq.B) + '$ et $' + V.txPt('C', Pq.C) + '$, depuis $' + V.txPt('A', a) + '$. $A$, $B$, $C$ alignés ?';
        case 'choixcolin': return 'Le chenal suit $' + V.txVec('\\vec u', Pq.u) + '$. Quelle voile reste dans le chenal ?';
        case 'somme': return 'Voiles $' + V.txVec('\\vec u', Pq.u) + '$ et $' + V.txVec('\\vec v', Pq.v) + '$. De $' + V.txPt('A', a) + '$ à $' + V.txPt('B', Pq.B) + '$ : $x\\vec u+y\\vec v$ ?';
      }
      return Pq.enonce;
    }
    function lireRep() {
      var Pq = T(qActuelle).P;
      if (Pq.attendu.t === 'choix') return choisi;
      return saisie ? saisie.valeur() : null;
    }
    function valider() {
      if (mort || pause || qActuelle < 0 || regle[qActuelle]) return;
      var Tq = T(qActuelle), Pq = Tq.P, r = lireRep();
      if (Pq.attendu.t === 'choix' && r == null) return;
      var J = V.juger(Pq, r);
      if (J.vide) { if (saisie) saisie.marquer(r && r.map ? r.map(function (v) { return isFinite(v); }) : false); A.son.jouer('refus'); bulle.dire('Mei', 'Un nombre dans chaque case : entier, décimal avec une virgule ou fraction comme $3/2$.', 'calme'); return; }
      if (J.juste) {
        regle[qActuelle] = true; nbJustes++; serie++;
        (V.POSSIBLES[Tq.kind] || []).forEach(function (t) { if (DIAG) DIAG.reussir(t); });
        var bonus = 100 + Math.min(serie, 10) * 10; score += bonus; A.son.jouer('ok'); A.son.note(Math.min(serie, 12), 'triangle', 0.25, 0.05);
        if (opts) opts.children[r].classList.add('bonne');
        if (saisie) saisie.bloquer(true); bRegler.disabled = true;
        bulle.dire('Leilani', ['Route réglée ! Je file.', 'Parfait : cap tenu.', 'Juste. La Brume recule.', 'Exact, on enchaîne !'][nbJustes % 4], 'joie');
        var cor = A.el('div', 'vx-corrige'); cor.innerHTML = Pq.corrige.map(function (l) { return '<p>' + V.fmt(l) + '</p>'; }).join(''); zoneSaisie.appendChild(cor);
        tracerRoute(Tq);
        if (Tq.brume && gT[qActuelle]) { gT[qActuelle].classList.remove('tr-cache'); Cc.brume(false); }
        majHud();
        if (!enRoute && qActuelle === k) partirTroncon();
        return;
      }
      /* faux */
      erreurs++; serie = 0; A.son.jouer('ko');
      if (J.erreur && DIAG) { var rr = DIAG.noter(J.erreur); if (rr.recurrente && !cibleRec) cibleRec = J.erreur; }
      if (opts && r != null) opts.children[r].classList.add('ecarte');
      fantome(Tq, r);
      var expl = J.erreur ? V.ERREURS[J.erreur].explication : 'Recalcule : la route écrite ne mène pas à la bouée.';
      bulle.dire('Leilani', 'Le fantôme ambre montre où mènerait cette route. ' + expl, 'reflexion');
      if (saisie) { saisie.vider(); (saisie.reprendre || saisie.focus)(); }
      if (defi) { coques--; A.son.jouer('casse'); if (coques <= 0) { majHud(); setTimeout(function () { finir('coques'); }, A.reduit ? 100 : 900); return; } }
      majHud();
    }
    function tracerRoute(Tq) { Tq.segs.forEach(function (s) { Cc.fleche(s[0], s[1], 'vx-fin tr-route', null, gT[Tq.k] || Cc.couches.vec); }); }
    function fantome(Tq, r) {
      fantomes.forEach(function (f) { f.remove(); }); fantomes = [];
      C.cheminFaux(Tq.P, r).forEach(function (s) { fantomes.push(Cc.fleche(s[0], s[1], 'vx-faux', null)); });
      var fin = C.cheminFaux(Tq.P, r).slice(-1)[0][1]; fantomes.push(Cc.point(fin, '', 'vx-pt-faux'));
      setTimeout(function () { fantomes.forEach(function (f) { f.remove(); }); fantomes = []; }, A.reduit ? 2500 : 3200);
    }
    /* ---- navigation continue ---- */
    function partirTroncon() {
      var Tk = T(k), suivant = T(k + 1), D = C.duree(Tk, suivant, rythme);
      segs = Tk.segs; iSeg = 0; tSeg = 0; enRoute = true; attente = 0; brumeJ.classList.remove('monte');
      var Ltot = D.L; dureeSeg = segs.map(function (s) { return D.duree * Math.sqrt(V.n2(V.sub(s[1], s[0]))) / Ltot; }); bonus = C.bonusVitesse(D);
      poser(k + 1);
      if (A.reduit) { /* mouvement réduit : la barque saute à la fin du tronçon après la même durée */ }
    }
    function arrivee() {
      var Tk = T(k); dist += C.duree(Tk, null, rythme).L; tronconsFaits++;
      if (gT[k]) { gT[k].classList.remove('actuel'); gT[k].classList.add('passe'); }
      if (gT[k - 2]) { gT[k - 2].remove(); delete gT[k - 2]; }
      A.son.jouer('balise'); if (vue3d) vue3d.gerbe(Tk.arrivee);
      k++;
      /* points de passage */
      if (!cible && k < C.NB_HISTOIRE + 1 && k % 8 === 0 && k > k0) {
        var pp = k / 8;
        if (libre && pp > P.libre.pp) { P.libre.pp = pp; sauver(); appliquerVoile(); UI.toast('Point de passage ' + pp + ' atteint : une nouvelle voile t’attend.'); }
        if (libre && HIS && !P.vu['p' + pp]) { P.vu['p' + pp] = 1; sauver(); pause = true; A.scene(HIS.traversee.passages[pp - 1], function () { pause = false; tPrec = 0; }); }
      }
      if (cible && k - k0 >= 3) { finir('cible'); return; }
      if (regle[k]) { partirTroncon(); return; }
      enRoute = false; serie = 0;
      bulle.dire('Leilani', 'La barque attend à la bouée : règle la route pour repartir.' + (defi ? ' Vite, la Brume monte !' : ''), 'surprise');
      brumeJ.classList.add('monte');
      majHud();
    }
    var raf = 0, tPrec = 0;
    function boucle(t) {
      if (mort) return;
      raf = requestAnimationFrame(boucle);
      var dt = tPrec ? Math.min(0.05, (t - tPrec) / 1000) : 0; tPrec = t;
      if (pause) return;
      var f = lent ? 1 / 3 : 1; /* « Ralentir divise la vitesse par trois » */
      if (enRoute) {
        var vite = regle[k + 1] ? bonus : 1; /* route suivante réglée : vent arrière */
        jeu.classList.toggle('vent-arriere', vite > 1.05);
        tSeg += dt * f * vite;
        var s = segs[iSeg], u = Math.min(1, tSeg / dureeSeg[iSeg]);
        var p = V.add(s[0], V.mul(u, V.sub(s[1], s[0]))), d = V.sub(s[1], s[0]), a = Math.atan2(d[1], d[0]);
        var da = ((a - barque.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; barque.a += da * Math.min(1, dt * 6);
        if (A.reduit) { if (u >= 1) barque.placer(s[1], a); } else barque.placer(p);
        if (u >= 1) { tSeg = 0; iSeg++; if (iSeg >= segs.length) arrivee(); }
      } else if (qActuelle === k && defi && !mort) {
        var seuil = k === k0 ? (C.BESOIN[T(k0).kind] || 13) : 8; /* au quai, la première route a le temps garanti des autres (C.BESOIN) ; ensuite, 8 s d'attente par coque */
        attente += dt; brumeJ.firstChild.style.transform = 'scaleY(' + Math.min(1, attente / seuil).toFixed(3) + ')';
        if (attente >= seuil) { attente = 0; coques--; A.son.jouer('casse'); majHud(); bulle.dire('Mei', 'La Brume a pris une coque pendant l’attente !', 'surprise'); if (coques <= 0) finir('coques'); }
      }
      /* caméra : cadre la barque, la bouée visée et celles de la question en cours (zoom doux) */
      var pts = [barque.p]; if (enRoute) pts.push(segs[segs.length - 1][1]);
      if (qActuelle >= 0 && tron[qActuelle]) { var Tq = tron[qActuelle]; pts.push(Tq.depart); if (regle[qActuelle]) pts.push(Tq.arrivee); if (Tq.P.B) pts.push(Tq.P.B); if (Tq.P.C) pts.push(Tq.P.C); } /* l'arrivée n'entre dans le cadre qu'une fois la route réglée : le cadrage ne trahit pas la réponse */
      var bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
      pts.forEach(function (p) { bx0 = Math.min(bx0, p[0]); bx1 = Math.max(bx1, p[0]); by0 = Math.min(by0, p[1]); by1 = Math.max(by1, p[1]); });
      var ratio = vueL / vueH, h = Math.min(18, Math.max(9.5, by1 - by0 + 3.2, (bx1 - bx0 + 3.2) / ratio));
      var k2 = A.reduit ? 1 : Math.min(1, dt * 1.8);
      cam.x += ((bx0 + bx1) / 2 - cam.x) * k2; cam.y += ((by0 + by1) / 2 - cam.y) * k2;
      var nh = vueH + (h - vueH) * k2; vueL = vueL / vueH * nh; vueH = nh;
      cadrer();
    }
    function basculerPause() { pause = !pause; bPause.setAttribute('aria-pressed', pause ? 'true' : 'false'); jeu.classList.toggle('en-pause', pause); bulle.dire('Mei', pause ? 'Pause. La barque attend (P ou le bouton pour reprendre).' : 'C’est reparti.', 'calme'); if (!pause) tPrec = 0; }
    function basculerLent() { lent = !lent; bLent.setAttribute('aria-pressed', lent ? 'true' : 'false'); bLent.classList.toggle('on', lent); hL.hidden = !lent; hL.textContent = 'Ralenti'; }
    function clavier(e) {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && e.key.length === 1 && !/[rRpP]/.test(e.key)) return;
      if (e.key === 'r' || e.key === 'R') { if (e.target && e.target.tagName === 'INPUT') return; e.preventDefault(); basculerLent(); }
      if (e.key === 'p' || e.key === 'P') { if (e.target && e.target.tagName === 'INPUT') return; e.preventDefault(); basculerPause(); }
    }
    doc.addEventListener('keydown', clavier);
    function finir(raison) {
      if (mort) return; mort = true; cancelAnimationFrame(raf); doc.removeEventListener('keydown', clavier);
      var milles = Math.round(dist);
      if (libre && milles > (P.libre.record || 0)) P.libre.record = milles;
      if (o.mode === 'jour') { var av = P.jour[A.aujourdhui()]; if (av == null || milles > av) P.jour[A.aujourdhui()] = milles; }
      if (defi) { P.records.push({ d: milles, s: score, j: A.aujourdhui() }); P.records.sort(function (a, b) { return b.d - a.d; }); P.records = P.records.slice(0, 10); }
      sauver();
      var l = [milles + ' milles, ' + tronconsFaits + ' bouée' + (tronconsFaits > 1 ? 's' : '') + ', ' + nbJustes + ' route' + (nbJustes > 1 ? 's' : '') + ' juste' + (nbJustes > 1 ? 's' : '') + (erreurs ? ', ' + erreurs + ' à revoir' : '') + '.'];
      if (raison === 'coques') l.push('Trois coques prises par la Brume : fin du défi.');
      var actions = [];
      if (defi) {
        var code = A.codeDefi.faire(PREFIXE, o.graine, 3, milles);
        l.push('Ton code : <b class="vx-code">' + code + '</b> — la même mer pour qui l’entre.');
        if (o.score != null) l.push(milles > o.score ? 'Défi relevé : tu dépasses ' + o.score + ' milles !' : milles === o.score ? 'Égalité parfaite.' : 'La distance à battre était ' + o.score + ' milles.');
        actions.push(['Copier le code', 'pri', function () { try { navigator.clipboard.writeText(code); UI.toast('Code copié.'); } catch (e) { UI.toast(code); } }]);
      }
      if (cible) { if (!erreurs && DIAG) DIAG.seance(o.type); l.push(erreurs ? 'Il reste des erreurs : une autre séance aidera.' : 'Séance réussie : le compteur de cette erreur est remis à zéro.'); }
      actions.push([libre ? 'Repartir' : 'Rejouer', defi ? '' : 'pri', function () { lancer(o); }]);
      actions.push(['Accueil', 'discret', accueil]);
      ecranFin({ titre: raison === 'coques' ? 'La Brume a gagné cette fois' : cible ? 'Séance terminée' : 'Fin de la traversée', score: score, lignes: l, actions: actions, cible: cibleRec });
    }
    E.quandQuitter(function () { mort = true; if (roBoite) roBoite.disconnect(); cancelAnimationFrame(raf); doc.removeEventListener('keydown', clavier); if (vue3d) vue3d.detruire(); E.sur3d = null; });
    /* départ : la première route se règle à quai */
    dimensions(); cadrer();
    gT[k] = dessinerTroncon(T(k), true);
    poser(k);
    bulle.dire('Leilani', o.mode === 'cible' ? DIAG.types[o.type].explication : 'Règle la première route : la barque partira dès qu’elle sera juste. Ensuite, on ne s’arrête plus.', 'calme');
    if (A.vue3d.actif()) montrer3d();
    raf = requestAnimationFrame(boucle);
    majHud();
    /* accès pour les robots de test (lecture de l'état en mémoire, jamais du DOM) */
    window.SigmaTraversee = window.SigmaTraversee || {};
    window.SigmaTraversee.course = { question: function () { var t = T(qActuelle); return { k: qActuelle, kind: t.kind, P: V.affiche(t.P), depart: t.depart, brume: t.brume }; } /* ce que l'écran montre, jamais la réponse */, etat: function () { return { k: k, q: qActuelle, enRoute: enRoute, regle: !!regle[qActuelle], dist: dist, score: score, coques: coques, erreurs: erreurs, pause: pause, mort: mort }; }, finir: finir };
  }

  /* ═════ écrans annexes ═════ */
  function ecranFin(o) {
    E.ecran('v3-fin-ecran', '<span>' + A.esc(o.titre) + '</span>');
    var s = A.el('section', 'v3-fin');
    s.innerHTML = '<h1 class="v3-h1">' + A.esc(o.titre) + '</h1>' + (o.score != null ? '<p class="v3-score"><span class="v3-score-n">' + o.score + '</span> points</p>' : '') + (o.lignes || []).map(function (l) { return '<p class="v3-ligne">' + l + '</p>'; }).join('');
    if (o.cible && DIAG) {
      var p = A.el('div', 'v4-propose'); p.innerHTML = '<p><b>' + V.fmt(DIAG.types[o.cible].nom) + '</b> : cette erreur revient. ' + V.fmt(DIAG.types[o.cible].explication) + '</p>';
      p.appendChild(A.bouton('Trois tronçons ciblés', 'pri', function () { lancer({ mode: 'cible', type: o.cible }); })); s.appendChild(p);
    }
    var act = A.el('div', 'v3-fin-actions'); o.actions.forEach(function (a) { act.appendChild(A.bouton(a[0], a[1], a[2])); }); s.appendChild(act);
    main.appendChild(s); try { act.querySelector('button').focus({ preventScroll: true }); } catch (e) {}
  }
  function saisirCode() {
    E.ecran('v3-code-ecran', '<b>Relever un défi</b>');
    var s = A.el('section', 'v3-panneau-simple');
    s.innerHTML = '<h1 class="v3-h1">Relever un défi</h1><p>Entre le code reçu (par exemple ' + PREFIXE + '-7KQ2M9AB4-85) : la même mer, les mêmes bouées.</p>';
    var f = A.el('form', 'v3-code'), inp = A.el('input', 'v3-champ-code', null, { type: 'text', 'aria-label': 'Code du défi', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: PREFIXE + '-…' }), msg = A.el('p', 'v3-msg', '', { 'aria-live': 'polite' });
    f.appendChild(inp); f.appendChild(A.bouton('Relever ce défi', 'pri', null, { type: 'submit' }));
    f.addEventListener('submit', function (e) { e.preventDefault(); var c = A.codeDefi.lire(PREFIXE, inp.value); if (c.erreur) { msg.textContent = c.erreur; return; } lancer({ mode: 'code', graine: c.graine, score: c.score }); });
    s.appendChild(f); s.appendChild(msg); main.appendChild(s); inp.focus();
  }
  function points() { E.ecran('v4-points-ecran', '<span>Mes points à travailler</span>'); A.ecranPoints.rafraichir = points; A.ecranPoints(main, DIAG, { titreJeu: 'La traversée de Leilani', lancerSeance: function (t) { lancer({ mode: 'cible', type: t }); }, retour: accueil }); }
  function atelierNia() { E.ecran('hi-carte-ecran', '<span>L’atelier de Nia</span>'); A.carteAtelier(main, HIS.etatCarte(), function (l) { var sc = l.scenes.filter(Boolean), i = 0; (function suite() { if (i < sc.length) A.scene(sc[i++], suite); })(); }); }
  function garderobe() {
    E.ecran('v3-coll-ecran', '<span>Les voiles de Leilani</span>');
    var s = A.el('section', 'v3-carte');
    s.innerHTML = '<div class="v3-carte-tete"><h1 class="v3-h1">Les voiles de Leilani</h1></div><p class="v3-note">Les voiles se gagnent aux points de passage de la course libre, la dernière avec un record de 120 milles.</p>';
    var g = A.el('div', 'v3-coll-grille');
    Object.keys(VOILES).forEach(function (kk) {
      var v = VOILES[kk], ok = voileDispo(kk), pris = (P.choix.voile || 'classique') === kk;
      var b = A.bouton('<span class="v3-pastille vx-pastille"><svg viewBox="-28 -16 56 32" aria-hidden="true" style="--vx-cabine:' + v.cabine + ';--vx-voile:' + v.voile + '">' + K.bateauSVG() + '</svg></span><b>' + A.esc(v.nom) + '</b><small>' + (ok ? (pris ? 'Hissée' : 'Débloquée') : v.record ? 'Record de ' + v.record + ' milles' : 'Point de passage ' + v.pp) + '</small>', 'v3-cosm' + (ok ? '' : ' ferme') + (pris ? ' pris' : ''), function () { if (!ok) { A.secouer(b); return; } P.choix.voile = kk; sauver(); appliquerVoile(); garderobe(); }, { 'aria-pressed': pris ? 'true' : 'false' });
      g.appendChild(b);
    });
    s.appendChild(g);
    var rec = A.el('div', 'v3-records'); rec.innerHTML = '<h2 class="v3-h2">Records</h2><p>Course libre : <b>' + (P.libre.record || 0) + '</b> milles. Défis : ' + (P.records.length ? P.records.slice(0, 5).map(function (r) { return r.d + ' milles (' + r.j.split('-').reverse().join('/') + ')'; }).join(', ') : 'aucun pour l’instant') + '.</p>';
    s.appendChild(rec); main.appendChild(s);
  }
  function aide() {
    E.ecran('v3-code-ecran', '<b>Comment jouer</b>');
    var s = A.el('section', 'v3-panneau-simple');
    var items = ['**La barque ne s’arrête pas.** Pendant qu’elle file vers une bouée, la fiche annonce la suivante : écris la route (coordonnées, $k$, voile, milieu…) puis Entrée ou « Régler la route ».',
      'Route juste : elle se dessine en or et la barque enchaîne. Route fausse : un fantôme ambre montre où elle mène, et tu corriges.',
      'Pas de route à l’arrivée : la barque attend. En défi, la Brume monte et prend une coque toutes les huit secondes d’attente ; une route fausse coûte aussi une coque.',
      '**Ralentir** (touche R) divise la vitesse par trois ; **Pause** (touche P). Rythme « doux » en course libre.',
      'Les règles graduées au bord de la carte donnent les coordonnées. Le son est coupé au départ (icône en haut).'];
    s.innerHTML = '<h1 class="v3-h1">Comment jouer</h1><div class="cr-aide-txt"><ol>' + items.map(function (t) { return '<li>' + V.fmt(t) + '</li>'; }).join('') + '</ol></div>';
    s.appendChild(A.bouton('Retour', 'pri', accueil)); main.appendChild(s);
  }
  window.SigmaTraversee = { accueil: accueil, lancer: lancer };
  accueil();
})();
