/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — décor de l'accueil « Voûte céleste » (lot D2)
   Ciel étoilé en canvas 2D. Des constellations se tracent en or, étoile
   après étoile, et dessinent six figures du programme : parabole, cercle
   trigonométrique, sinusoïde, triangle rectangle, spirale d'or, courbe
   en cloche, légendées comme sur une carte du ciel.

   Purement décoratif (canvas masqué aux lecteurs d'écran) : la page est
   complète sans ce fichier. Aucune bibliothèque, aucune requête, rien
   n'est lu ni écrit dans le navigateur.
   Sobriété : première image fixe après le chargement, animation lancée
   quand le navigateur est disponible ; 30 images par seconde ; pause
   hors écran et onglet masqué ; densité d'écran plafonnée ; image fixe
   si l'élève préfère réduire les animations.
   Appareils modestes : sur téléphone et petite tablette (mode léger),
   les étoiles sont fixes et dessinées une seule fois ; seules les
   constellations s'animent, sur un second canvas réduit au bandeau
   (.ac-hero__figures, douze fois moins de points à redessiner). Si
   l'appareil ne tient pas 30 images par seconde, l'animation s'arrête
   d'elle-même sur une image fixe complète.
   Lisibilité : aucune étoile ni aucun trait derrière les textes posés
   sur le ciel (éléments marqués data-abri) ; couleurs lues dans les
   jetons du thème, et relues quand le thème change.
   Disposition (lue dans accueil.css, propriété --ac-bandeau) : figures
   de part et d'autre de la colonne centrale sur grand écran et tablette
   large ; en bandeau au-dessus de l'accroche en dessous de 940 px.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var cv = document.getElementById('ac-ciel'); if (!cv || !cv.getContext) return;
  var cvF = document.getElementById('ac-figures'), ctxF = cvF && cvF.getContext ? cvF.getContext('2d') : null;
  var ciel = cv.getContext('2d'), ctx = ciel, hero = cv.parentNode, racine = document.documentElement, page = document.getElementById('accueil') || hero;
  var W = 0, H = 0, dpr = 1, etoiles = [], cases = [], abris = [], C = {}, graine = 20261205, T = 0, dernier = 0, raf = 0, visible = true, filante = null, attente = 5;
  var leger = false, bandeauH = 0, fondPret = false, lentes = 0, premiere = true, fige = false, parti = false, pose = false;
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var TAU = Math.PI * 2, DUREE = 12;
  function alea() { graine = (graine * 1664525 + 1013904223) >>> 0; return graine / 4294967296; }
  function jeton(n) { return getComputedStyle(page).getPropertyValue(n).trim(); }
  function couleurs() { C.e = jeton('--s-etoile'); C.o = jeton('--s-etoile-or'); C.l = jeton('--s-constellation'); C.or = jeton('--s-or-profond'); C.t = jeton('--s-texte-3'); C.p = jeton('--s-police') || 'sans-serif'; }
  function ech(f, a, b, n) { var p = []; for (var i = 0; i <= n; i++) p.push(f(a + (b - a) * i / n)); return p; }
  function spirale(u) { var r = .98 * Math.exp(.3063 * (u - 4 * Math.PI)); return [r * Math.cos(u) - .12, r * Math.sin(u) + .1]; }
  function cloche(u) { return [u / 3 * .98, Math.exp(-u * u / 2) * 1.4 - .7]; }
  /* Figures en coordonnées unitaires (x, y dans [-1 ; 1], y vers le haut) : t = tracé d'or, f = axes fins, a = astres. */
  var FIG = [
    { nom: 'y = x²', t: [ech(function (u) { return [u * .85, u * u * 1.7 - .85]; }, -1, 1, 40)], f: [[[-1, -.85], [1, -.85]], [[0, -1], [0, 1]]], a: [[-.85, .85], [-.425, -.425], [0, -.85], [.425, -.425], [.85, .85]] },
    { nom: 'cos² θ + sin² θ = 1', t: [ech(function (u) { return [Math.cos(u) * .9, Math.sin(u) * .9]; }, 0, TAU, 64), [[0, 0], [.45, .7794], [.45, 0]]], f: [[[-1, 0], [1, 0]], [[0, -1], [0, 1]]], a: [[.9, 0], [.45, .7794], [0, .9], [-.9, 0], [0, -.9], [0, 0], [.45, 0]] },
    { nom: 'y = sin x', t: [ech(function (u) { return [u / Math.PI - 1, Math.sin(u) * .62]; }, 0, TAU, 48)], f: [[[-1, 0], [1, 0]]], a: [[-1, 0], [-.5, .62], [0, 0], [.5, -.62], [1, 0]] },
    { nom: 'a² + b² = c²', t: [[[-.8, -.6], [.8, -.6], [-.8, .6], [-.8, -.6]]], f: [[[-.8, -.42], [-.62, -.42], [-.62, -.6]]], a: [[-.8, -.6], [.8, -.6], [-.8, .6]] },
    { nom: 'φ = (1 + √5) / 2', t: [ech(spirale, 0, 4 * Math.PI, 90)], f: [], a: [4, 3, 2, 1, 0].map(function (k) { return spirale(4 * Math.PI - k * Math.PI / 2); }) },
    { nom: 'courbe en cloche', t: [ech(cloche, -3, 3, 48)], f: [[[-1, -.7], [1, -.7]], [[0, -.7], [0, .7]]], a: [-2, -1, 0, 1, 2].map(cloche) }
  ];
  FIG.forEach(function (g) { g.Lt = 0; g.t.forEach(function (p) { for (var i = 1; i < p.length; i++) g.Lt += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); }); });

  function taille() {
    var r = hero.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    var bandeau = parseFloat(jeton('--ac-bandeau')) || 0;
    /* Densité plafonnée : 2 sur grand écran ; en mode léger, 1 pour le ciel (points d'étoiles) et 1,5 pour les tracés. */
    var dp = window.devicePixelRatio || 1; dpr = Math.min(dp, bandeau && ctxF ? 1 : 2);
    var lw = Math.round(W * dpr), lh = Math.round(H * dpr);
    if (cv.width !== lw || cv.height !== lh) { cv.width = lw; cv.height = lh; }
    ciel.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (ctxF && bandeau) {
      var df = Math.min(dp, 1.5), fw = Math.round(W * df), fh = Math.round(bandeau * df);
      if (cvF.width !== fw || cvF.height !== fh) { cvF.width = fw; cvF.height = fh; }
      ctxF.setTransform(df, 0, 0, df, 0, 0);
    }
    /* Abris : aucune étoile, aucun trait derrière les textes posés sur le ciel (contraste garanti au pixel près).
       Les étoiles qui les traversent s'éteignent le temps du passage ; les figures sont placées hors de la colonne
       de texte ; seule l'étoile filante, qui peut passer n'importe où, est découpée. */
    abris = [].map.call(hero.querySelectorAll('[data-abri]'), function (e) { var b = e.getBoundingClientRect(); return [b.left - r.left - 12, b.top - r.top - 8, b.width + 24, b.height + 16]; })
      .filter(function (b) { return b[2] > 24 && b[3] > 16; });
    cases = []; leger = bandeau > 0 && !!ctxF; fondPret = false; bandeauH = bandeau;
    if (bandeau) {
      /* Bandeau au-dessus de l'accroche : deux figures sur téléphone, trois (légendées) sur tablette. */
      var legende = W >= 600, R = (bandeau - (legende ? 44 : 14)) / 2, xs = legende ? [.2, .5, .8] : [.25, .75];
      xs.forEach(function (x, k) { cases.push({ x: W * x, y: 10 + R, R: R, k: k, nom: legende }); });
    } else {
      /* De part et d'autre de la colonne centrale, dont la largeur réelle est mesurée. */
      var col = hero.querySelector('.ac-classes'), b = col ? col.getBoundingClientRect() : null;
      var m = b && b.width ? b.left - r.left : (W - 760) / 2, R2 = Math.max(0, Math.min(120, m * .42, H * .15));
      if (R2 >= 40) cases = [{ x: m * .5, y: H * .29, R: R2, k: 0, nom: true }, { x: W - m * .5, y: H * .26, R: R2, k: 1, nom: true }, { x: m * .56, y: H * .71, R: R2, k: 2, nom: true }, { x: W - m * .56, y: H * .69, R: R2, k: 3, nom: true }];
    }
    graine = 20261205; etoiles = [];
    var n = Math.round(Math.max(50, Math.min(170, W * H / 8000)));
    for (var i = 0; i < n; i++) etoiles.push({ x: alea() * W, y: alea() * H, r: .5 + alea() * 1.1, ph: alea() * TAU, v: .4 + alea() * 1.1, or: alea() < .13 });
  }
  /* Une seule figure par emplacement et jamais deux fois la même à l'écran.
     Mode léger : toutes les cases changent ensemble, la case k montre k, puis k + n, k + 2n… (n cases, n ≤ 3).
     Mode complet : les cases sont décalées d'un quart de cycle et la case k commence son cycle c au départ
     numéro 4c − k ; chaque départ prend la figure suivante de la liste. Les quatre figures visibles à un instant
     viennent de quatre départs consécutifs : elles sont toutes différentes (six figures). */
  function figureDe(c, cycle) {
    var L = FIG.length, i = leger ? c.k + cases.length * cycle : cases.length * cycle - c.k;
    return FIG[((i % L) + L) % L];
  }
  function tracer(c, g, p, alpha) {
    var X = function (q) { return c.x + q[0] * c.R; }, Y = function (q) { return c.y - q[1] * c.R; }, i, j;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = alpha * Math.min(1, p * 3); ctx.strokeStyle = C.l; ctx.lineWidth = 1;
    for (i = 0; i < g.f.length; i++) { ctx.beginPath(); ctx.moveTo(X(g.f[i][0]), Y(g.f[i][0])); for (j = 1; j < g.f[i].length; j++) ctx.lineTo(X(g.f[i][j]), Y(g.f[i][j])); ctx.stroke(); }
    ctx.globalAlpha = alpha; ctx.strokeStyle = C.or; ctx.lineWidth = 1.4;
    var reste = p * g.Lt;
    for (i = 0; i < g.t.length && reste > 0; i++) {
      var pts = g.t[i]; ctx.beginPath(); ctx.moveTo(X(pts[0]), Y(pts[0]));
      for (j = 1; j < pts.length && reste > 0; j++) {
        var l = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
        if (l <= reste) ctx.lineTo(X(pts[j]), Y(pts[j]));
        else { var u = reste / l, q = [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * u, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * u]; ctx.lineTo(X(q), Y(q)); }
        reste -= l;
      }
      ctx.stroke();
    }
    ctx.fillStyle = C.or; var ra = Math.max(.55, Math.min(1, c.R / 90));
    for (i = 0; i < g.a.length; i++) {
      var s = Math.max(0, Math.min(1, (p - i / g.a.length * .85) * 6)); if (!s) continue;
      ctx.globalAlpha = alpha * s * .22; ctx.beginPath(); ctx.arc(X(g.a[i]), Y(g.a[i]), 5.5 * ra, 0, TAU); ctx.fill();
      ctx.globalAlpha = alpha * s; ctx.beginPath(); ctx.arc(X(g.a[i]), Y(g.a[i]), 2.1 * ra, 0, TAU); ctx.fill();
    }
    if (c.nom) {
      ctx.globalAlpha = alpha * Math.max(0, Math.min(1, (p - .75) * 4)); ctx.fillStyle = C.t; ctx.font = '500 13px ' + C.p; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(g.nom, c.x, c.y + c.R + 24);
    }
    ctx.globalAlpha = 1;
  }
  function abrite(x, y) {
    for (var i = 0; i < abris.length; i++) { var a = abris[i]; if (x > a[0] - 2 && x < a[0] + a[2] + 2 && y > a[1] - 2 && y < a[1] + a[3] + 2) return true; }
    return false;
  }
  function figures(fixe) {
    for (var i = 0; i < cases.length; i++) {
      var c = cases[i];
      /* Image fixe : les figures du moment (mêmes que celles que l'animation reprendra), entièrement tracées. */
      if (fixe) { tracer(c, figureDe(c, Math.floor((T + phase(c)) / DUREE)), 1, 1); continue; }
      var t = T + phase(c), cycle = Math.floor(t / DUREE), u = t - cycle * DUREE;
      var p = Math.min(1, u / 3), alpha = u > 9.4 ? Math.max(0, 1 - (u - 9.4) / 1.6) : 1;
      if (u < DUREE - 1) tracer(c, figureDe(c, cycle), p, alpha);
    }
  }
  /* Cycle d'une figure (12 s) : tracé 3 s, pose 6,4 s, fondu 1,6 s, ciel nu 1 s. En mode complet les figures sont
     décalées d'un quart de cycle ; en mode léger elles vont ensemble, pour que les temps de pose soient sans dessin. */
  function phase(c) { return leger ? 5.2 : c.k * DUREE / 4 + 9; }
  function enPose() { var u = (T + 5.2) % DUREE; return (u > 3.1 && u < 9.4) || u > 11.1; }
  function dessiner(fixe) {
    var i, e, x, y;
    if (leger) {
      /* Mode léger : les constellations vivent sur leur propre canvas, réduit au bandeau. */
      ctx = ctxF; ctx.clearRect(0, 0, W, bandeauH); figures(fixe); ctx = ciel;
      if (fondPret) return;
    }
    ctx.clearRect(0, 0, W, H);
    if (fixe || leger) {
      /* Étoiles fixes : tracées en huit passes (deux couleurs, quatre éclats) plutôt qu'une par étoile. */
      for (var passe = 0; passe < 8; passe++) {
        ctx.beginPath();
        for (i = 0; i < etoiles.length; i++) {
          e = etoiles[i];
          if ((e.or ? 4 : 0) + (fixe ? 3 : Math.min(3, Math.floor((.5 + .5 * Math.sin(e.ph)) * 4))) !== passe || abrite(e.x, e.y)) continue;
          ctx.moveTo(e.x + e.r, e.y); ctx.arc(e.x, e.y, e.r, 0, TAU);
        }
        ctx.globalAlpha = fixe ? .85 : .4 + .2 * (passe % 4); ctx.fillStyle = passe > 3 ? C.o : C.e; ctx.fill();
      }
    } else {
      for (i = 0; i < etoiles.length; i++) {
        e = etoiles[i]; x = (e.x + T * 1.2) % W;
        if (abrite(x, e.y)) continue;
        ctx.globalAlpha = .4 + .6 * (.5 + .5 * Math.sin(T * e.v + e.ph));
        ctx.fillStyle = e.or ? C.o : C.e;
        ctx.beginPath(); ctx.arc(x, e.y, e.r, 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (leger) { fondPret = true; return; }
    figures(fixe);
    if (filante && !fixe && !leger) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); for (i = 0; i < abris.length; i++) ctx.rect(abris[i][0], abris[i][1], abris[i][2], abris[i][3]); ctx.clip('evenodd');
      var k = filante.t / .9, gr; x = filante.x + filante.dx * k; y = filante.y + filante.dy * k; gr = ctx.createLinearGradient(x, y, x - filante.dx * .28, y - filante.dy * .28);
      gr.addColorStop(0, C.e); gr.addColorStop(1, 'transparent');
      ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k)); ctx.strokeStyle = gr; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - filante.dx * .28, y - filante.dy * .28); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.restore();
    }
  }
  function boucle(now) {
    raf = requestAnimationFrame(boucle);
    var ecart = now - dernier;
    if (ecart < 32) return;
    /* Garde-fou : si l'appareil ne tient durablement pas le rythme (image attendue toutes les 33 ms, reçue après
       plus de 48 ms plus d'une fois sur trois), l'animation s'arrête d'elle-même sur une image fixe complète.
       Un à-coup isolé ne suffit pas : chaque image à l'heure efface la moitié d'un retard. */
    if (!premiere && ecart > 48) { if (++lentes >= 6) { fige = true; regler(); return; } } else if (lentes > 0) lentes -= .5;
    premiere = false;
    var dt = Math.min(.1, ecart / 1000); dernier = now; T += dt;
    if (filante) { filante.t += dt; if (filante.t > .9) filante = null; }
    else if (!leger && (attente -= dt) < 0) { attente = 9 + alea() * 8; filante = { x: W * (.15 + alea() * .5), y: H * (.04 + alea() * .2), dx: W * .22, dy: H * .12, t: 0 }; }
    /* Mode léger : pendant la pose, rien ne change à l'écran, donc rien n'est redessiné. */
    if (leger && fondPret && enPose()) { if (!pose) { pose = true; dessiner(false); } return; }
    pose = false; dessiner(false);
  }
  function regler() {
    cancelAnimationFrame(raf); raf = 0;
    if (mq.matches || fige) { dessiner(true); return; }
    if (parti && visible && !document.hidden) { dernier = performance.now(); premiere = true; lentes = 0; pose = false; raf = requestAnimationFrame(boucle); }
  }
  function tout() { couleurs(); taille(); regler(); if (!raf && !mq.matches && !fige) dessiner(false); }
  /* Après un événement de mise en page : ne redessine que si la taille du ciel ou les abris ont changé. */
  function empreinte() {
    var r = hero.getBoundingClientRect();
    return [Math.round(r.width), Math.round(r.height), jeton('--ac-bandeau')].concat([].map.call(hero.querySelectorAll('[data-abri]'), function (e) { var b = e.getBoundingClientRect(); return Math.round(b.left - r.left) + ',' + Math.round(b.top - r.top) + ',' + Math.round(b.width) + ',' + Math.round(b.height); })).join('|');
  }
  var trace = '';
  function siBesoin() { var e = empreinte(); if (e !== trace) { tout(); trace = empreinte(); } }
  function lancer() {
    tout(); trace = empreinte();   /* première image, fixe ; l'animation part quand le navigateur est disponible */
    var partir = function () { parti = true; regler(); };
    if ('requestIdleCallback' in window) requestIdleCallback(partir, { timeout: 2500 }); else setTimeout(partir, 400);
    var rt, differe = function () { clearTimeout(rt); rt = setTimeout(siBesoin, 150); };
    window.addEventListener('resize', differe);
    new MutationObserver(tout).observe(racine, { attributes: true, attributeFilter: ['data-theme'] });
    /* La hauteur de l'écran d'ouverture change avec la carte « Reprendre » et le niveau choisi. */
    if ('ResizeObserver' in window) new ResizeObserver(differe).observe(hero);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; regler(); }).observe(hero);
    document.addEventListener('visibilitychange', regler);
    if (mq.addEventListener) mq.addEventListener('change', tout);
  }
  /* Départ : page chargée et polices prêtes, pour ne dessiner le ciel qu'une fois (les abris suivent le texte). */
  function pret() { if (document.fonts && document.fonts.ready) document.fonts.ready.then(lancer, lancer); else lancer(); }
  if (document.readyState === 'complete') pret(); else window.addEventListener('load', pret);
})();
