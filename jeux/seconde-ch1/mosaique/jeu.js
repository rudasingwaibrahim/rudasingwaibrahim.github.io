/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « Mosaïque » (Seconde, chapitre 1 : identités remarquables)
   Des clients commandent des surfaces ; tu les paves avec un stock limité de carreaux
   (a², ab, b², x², bandes, nombres, carreaux fantômes). Plusieurs pavages conviennent ;
   la recette la plus courte — l'identité remarquable — rapporte le plus.
   Règle : la mosaïque doit tenir pour TOUTES les valeurs des lettres (contrôle en lettres).
   Fantômes : deux conventions acceptées, « par-dessus » (épaisseur nette) et « côtés signés » (juxtaposés).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier, M = window.Mosaique;
  var U = 60;
  /* « Arrêter les animations » (Affichage adapté du site, clé m de « sigma-affichage ») vaut comme prefers-reduced-motion */
  try { var aff = JSON.parse(localStorage.getItem('sigma-affichage') || 'null'); if (aff && aff.m) { A.reduit = true; document.documentElement.setAttribute('data-a-m', ''); } } catch (e) {}
  var NIA = {
    debut: ['Les clients arrivent ! Glisse les carreaux dans le cadre.', 'Un carreau n’entre que si ses côtés suivent les lettres du cadre.', 'Plusieurs recettes marchent. La plus courte rapporte le plus.'],
    maitre: ['Recette du maître ! Rien de trop, rien qui manque.', 'Parfait, et en un minimum de carreaux.', 'Superbe : c’est exactement l’identité.'],
    livre: ['Livré ! Une recette plus courte existait : de plus grands carreaux ?', 'Commande honorée. Tu peux faire plus court la prochaine fois.'],
    trop: ['Ça déborde du cadre : un fantôme posé par-dessus efface ce qui dépasse… ou, posé à côté, une bande fantôme se lit en négatif.', 'Hachures ambre : ce qui dépasse du cadre. Efface-le avec un fantôme par-dessus, ou continue en côtés signés avec des fantômes à côté.'],
    vide: ['Plus de carreaux de ce genre. Une autre recette, peut-être ?', 'Stock épuisé pour ce carreau : combine des petits !'],
    presse: ['Les clients s’impatientent… on accélère !'],
    rate: ['Le chrono a sonné et les carreaux se sont fait la malle. On recommence ?'],
    /* diagnostics (logique.js, verifierMosaique) : chacun n'est dit que s'il est vrai */
    valeurs: ['Ta mosaïque tient pour ces valeurs-là seulement : regarde ce qui se décale quand la lettre change.'],
    epaisseur: ['Hachures ambre : à cet endroit, deux carreaux de même sorte s’empilent. Un fantôme posé sur un carreau émaillé l’efface ; deux émaillés (ou deux fantômes) s’additionnent.'],
    morceaux: ['Ta mosaïque est en plusieurs morceaux : rapproche-les pour n’en faire qu’un seul rectangle.'],
    morceauxP: ['Tu as plus de morceaux que de cadres : chaque cadre se pave d’un seul tenant.'],
    morceauxM: ['Tu as moins de morceaux que de cadres : chaque cadre se pave à part, d’un seul tenant.'],
    envers: ['Hachures ambre : dans le cadre, l’épaisseur nette n’a pas encore le bon signe. Un fantôme seul compte en négatif, un carreau émaillé seul en positif.'],
    trous: ['Tous les carreaux sont posés, mais ils ne forment pas encore un rectangle plein : déplace-les pour supprimer le creux ou le coin qui dépasse.'],
    signes: ['Le rectangle est complet : il reste à régler les signes. Avec des côtés signés, chaque carreau prend le signe de sa colonne fois celui de sa rangée : les fantômes forment des rangées ou des colonnes entières, et au croisement de deux bandes fantômes le carreau est émaillé, car $(-1)\\times(-1)=+1$.']
  };
  /* écriture d'une étiquette de carreau en SVG : lettres en italique, exposants */
  function svgM(s) {
    var o = '', i = 0;
    while (i < s.length) {
      var c = s[i];
      if (c === '^') { o += '<tspan class="exp" dy="-0.42em" font-size="62%">' + s[i + 1] + '</tspan><tspan dy="0.42em">\u200a</tspan>'; i += 2; continue; }
      if (/[a-z]/.test(c)) o += '<tspan class="var">' + c + '</tspan>';
      else if (c === '-') o += '\u2212';
      else o += A.esc(c);
      i++;
    }
    return o;
  }
  function hasard(l) { return l[Math.floor(Math.random() * l.length)]; }
  function fixeTxt(v) { return A.nb(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); }

  /* ---------- étiquettes (lettres, ou nombres en calcul malin) ---------- */
  function etiq(t, L) {
    if (!L.fixe) return M.etiquette(t, L.noms);
    var v = M.val(t.w, { a: L.fixe.a, b: 0 }) * M.val(t.h, { a: L.fixe.a, b: 0 }) * t.s;
    return (v < 0 ? '-' : '') + fixeTxt(Math.abs(v));
  }
  function txtLongueur(l, L) {
    if (!L.fixe) return M.txtLin(l, L.noms);
    var p = []; if (l[0]) p.push((l[0] === 1 ? '' : l[0] + '\\times ') + L.fixe.a); if (l[2]) p.push(String(l[2]));
    return p.join(l[2] > 0 ? '+' : '').replace('+-', '-');
  }
  function expressionCommande(C, L) {
    if (C.type === 'assembler') {
      var a = {}; for (var k in C.sac) a = M.padd(a, M.pmul(M.aireTuile(C.sac[k].t), { '0,0': C.sac[k].n }));
      return M.txtPoly(a, L.noms);
    }
    if (L.fixe) {
      var f = C.cadres[0], w = M.val(f.w, { a: L.fixe.a, b: 0 }), h = M.val(f.h, { a: L.fixe.a, b: 0 });
      return w === h ? fixeTxt(w) + '^2' : fixeTxt(Math.min(w, h)) + '\\times ' + fixeTxt(Math.max(w, h));
    }
    return C.cadres.map(function (f, i) { return (f.s < 0 ? '-' : i ? '+' : '') + M.txtCadre(f, L.noms); }).join('');
  }
  function aireCommande(C) {
    if (C.type === 'assembler') { var a = {}; for (var k in C.sac) a = M.padd(a, M.pmul(M.aireTuile(C.sac[k].t), { '0,0': C.sac[k].n })); return a; }
    var t = {}; C.cadres.forEach(function (f) { t = M.padd(t, M.aireCadre(f), f.s); }); return t;
  }

  /* ═════════════ une partie ═════════════ */
  function partie(ctx) {
    var N = ctx.niveau, L = M.lireNiveau(N), an = M.analyser(L), ES = M.essais(L), PL = M.plageLettres(L);
    var libre = ctx.mode === 'libre';
    var P = { a: PL.a[2], b: PL.b ? PL.b[2] : 0 }, PMAX = { a: PL.a[1], b: PL.b ? PL.b[1] : 0 };
    var stock = {}, k;
    for (k in L.stock) stock[k] = { t: L.stock[k].t, n: L.stock[k].n };
    var ci = 0, C = null, poses = [], histo = [], coups = 0, score = 0, combo = 0, utilises = [], fini = false, enFacture = false;
    var chrono = (!libre && L.chrono) ? L.chrono : 0, restant = chrono, tChrono = null, timers = [];
    var choisi = null, orient = {}, ghost = null, glisse = null, focusCand = null;

    /* ----- squelette ----- */
    var z = ctx.zone; z.classList.add('mo-jeu');
    z.innerHTML = '';
    var etabli = A.el('div', 'mo-etabli'), comptoir = A.el('aside', 'mo-comptoir', '', { 'aria-label': 'Comptoir : commande, carreaux, facture' });
    var hud = A.el('div', 'v3-hud mo-hud');
    hud.innerHTML = '<span class="v3-hud-item"><b class="h-score">0</b> points</span><span class="v3-hud-item combo"><b class="h-combo">×1</b> combo</span>' +
      '<span class="v3-hud-item"><b class="h-coups">0</b> coups</span>' + (chrono ? '<span class="v3-hud-item chrono"><b class="h-chrono">' + fmtT(chrono) + '</b></span>' : '') +
      '<span class="v3-hud-item mo-file" aria-label="Commandes"></span>';
    var plan = A.el('div', 'mo-plan-boite');
    var svg = A.svg('svg', { class: 'mo-plan', role: 'application', 'aria-label': 'Établi : cadre de la commande et carreaux posés', 'aria-describedby': 'mo-aide' });
    var defs = A.svg('defs', {}, svg);
    defs.innerHTML = '<pattern id="mo-hach" patternUnits="userSpaceOnUse" width="12" height="12" patternTransform="rotate(45)"><rect width="12" height="12" class="mo-hach-fond"/><line x1="0" y1="0" x2="0" y2="12" class="mo-hach-trait"/></pattern>' +
      '<pattern id="mo-fant" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="9" class="mo-fant-trait"/></pattern>' +
      '<filter id="mo-lueur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>' +
      /* zone à couvrir : teinte légère et trame de points (or ; bleu pour une commande à rendre) */
      '<pattern id="mo-cible" patternUnits="userSpaceOnUse" width="18" height="18"><rect width="18" height="18" class="mo-cible-fond"/><circle cx="9" cy="9" r="2" class="mo-cible-pt"/></pattern>' +
      '<pattern id="mo-cible-r" patternUnits="userSpaceOnUse" width="18" height="18"><rect width="18" height="18" class="mo-cible-fond r"/><circle cx="9" cy="9" r="2" class="mo-cible-pt r"/></pattern>';
    var gGrille = A.svg('g', { class: 'mo-joints' }, svg), gCadres = A.svg('g', {}, svg), gTuiles = A.svg('g', {}, svg), gNet = A.svg('g', { class: 'mo-net' }, svg), gFant = A.svg('g', {}, svg), gCotes = A.svg('g', { class: 'mo-cotes' }, svg), gReg = A.svg('g', { class: 'mo-reperes', 'aria-hidden': 'true' }, svg), gExpl = A.svg('g', { class: 'mo-expl' }, svg), gGhost = A.svg('g', { class: 'mo-ghost' }, svg);
    plan.appendChild(svg);
    var brume = L.boss && L.chrono ? A.el('div', 'v4-brume', '', { 'aria-hidden': 'true' }) : null; if (brume) plan.appendChild(brume);
    var lettres = A.el('div', 'mo-lettres');
    /* légende des repères : n'apparaît que si la commande a un côté avec un segment retranché (ou des fantômes à assembler) */
    var legende = A.el('p', 'mo-legende'); legende.hidden = true;
    etabli.appendChild(hud); etabli.appendChild(plan); etabli.appendChild(legende); etabli.appendChild(lettres);
    var ticket = A.el('div', 'mo-ticket', '', { 'aria-live': 'polite' });
    var nia = A.el('div', 'v3-nia'); nia.innerHTML = A.nia('calme') + '<div class="at-bulle" aria-live="polite"></div>';
    var stockEl = A.el('div', 'mo-stock', '', { role: 'group', 'aria-label': 'Carreaux disponibles' });
    var devisEl = A.el('div', 'mo-devis', '', { role: 'group', 'aria-label': 'Le devis' }); devisEl.hidden = true;
    var aide = A.el('p', 'mo-aide', 'Glisse un carreau sur l’établi, ou touche-le puis touche l’établi. Clavier : Entrée pour prendre, flèches pour déplacer, R pour pivoter, Entrée pour poser.', { id: 'mo-aide' });
    /* les deux façons de poser un fantôme (affiché seulement quand il y a des fantômes) */
    var regle = A.el('details', 'mo-regle');
    regle.innerHTML = '<summary>Carreaux fantômes : deux façons de les poser</summary>' +
      '<p>' + A.fmt('**Par-dessus.** Un fantôme posé sur un carreau émaillé l’efface : seul compte ce qui reste découvert.') + '</p>' +
      '<p>' + A.fmt('**À côté (côtés signés).** Une bande de fantômes compte en négatif, et le côté se lit avec ses signes : $a+(-b)=a-b$. Chaque carreau prend le signe de sa colonne fois celui de sa rangée : là où deux bandes fantômes se croisent, le carreau est émaillé, car $(-b)\\times(-b)=b^2$.') + '</p>' +
      '<p>' + A.fmt('Les deux façons sont justes : l’aire nette est la même.') + '</p>';
    function fantomes() {
      var S = stockCourant(); for (var q in S) if (S[q].t.s < 0) return true;
      return !!(C && C.type === 'assembler' && C.paires && C.paires.length);
    }
    function majRegle() { regle.hidden = !C || !fantomes() || !devisEl.hidden; }
    var facture = A.el('div', 'mo-facture', '', { 'aria-live': 'polite' });
    var actions = A.el('div', 'mo-actions');
    var bAnnuler = A.bouton('Annuler le coup', '', annuler, { 'aria-keyshortcuts': 'Control+Z' });
    var bVider = A.bouton('Vider le cadre', 'discret', vider);
    var bPivot = A.bouton('Pivoter', '', function () { pivoter(); }, { 'aria-keyshortcuts': 'R' });
    actions.appendChild(bAnnuler); actions.appendChild(bPivot); actions.appendChild(bVider);
    comptoir.appendChild(ticket); comptoir.appendChild(nia); comptoir.appendChild(devisEl); comptoir.appendChild(stockEl); comptoir.appendChild(aide); comptoir.appendChild(regle); comptoir.appendChild(facture); comptoir.appendChild(actions);
    z.appendChild(etabli); z.appendChild(comptoir);
    var hScore = hud.querySelector('.h-score'), hCombo = hud.querySelector('.h-combo'), hCoups = hud.querySelector('.h-coups'), hChrono = hud.querySelector('.h-chrono'), hFile = hud.querySelector('.mo-file');

    function dire(t, h, qui, plus) { nia.querySelector('.at-bulle').innerHTML = (qui && qui !== 'Nia' ? '<b class="v4-qui">' + qui + (qui === 'Brouillon' ? ' <span class="v4-averifier">à vérifier</span>' : '') + '</b>' : '') + A.fmt(t) + (plus || ''); var s = nia.querySelector('.at-nia'); s.outerHTML = qui && A.perso ? A.perso(qui, h || 'calme') : A.nia(h || 'calme'); nia.classList.toggle('brouillon', qui === 'Brouillon'); nia.classList.remove('saute'); void nia.offsetWidth; if (h === 'joie' || h === 'fierte') nia.classList.add('saute'); }
    function fmtT(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

    /* ----- curseurs des lettres ----- */
    var curs = {};
    function majLettres() {
      lettres.innerHTML = '';
      if (L.fixe) { lettres.appendChild(A.el('p', 'mo-fixe', A.fmt('Ici, $x = ' + L.fixe.a + '$ : le dessin n’est pas à l’échelle.'))); return; }
      ['a', 'b'].forEach(function (v) {
        if (!PL[v]) return;
        curs[v] = A.curseur({ nom: L.noms[v], couleur: v === 'a' ? 'a' : 'b', min: PL[v][0], max: PL[v][1], pas: 0.1, valeur: P[v], format: function (x) { return A.nb(x, 1); },
          aria: 'Valeur de ' + L.noms[v], change: function (x) { P[v] = x; dessiner(); } });
        lettres.appendChild(curs[v].el);
      });
      var bR = A.bouton('Faire varier ' + (L.noms.b ? 'a et b' : L.noms.a), 'discret mo-respire', function () { respirer(1800); });
      lettres.appendChild(bR);
    }

    /* ----- géométrie de l'établi ----- */
    var vue = { x0: 0, y0: 0, w: 10, h: 10 }, cadres = [], kPx = 1;
    var livre = null;   /* la commande livrée (résultat du contrôle) : plus rien « à couvrir », plus de hachures */
    function bornesCommande() {
      var b = [0, 0, 0, 0], sol = an.choix && an.choix[ci] ? an.choix[ci].pose : [];
      function vu(x, y, w, h) { b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x + w); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y + h); }
      /* place pour la convention des côtés signés : la grille juxtaposée mesure |a| + |b| là où le cadre mesure a − b */
      function abs(l) { return [Math.abs(l[0]), Math.abs(l[1]), Math.abs(l[2])]; }
      cadres.forEach(function (f) { vu(M.val(f.x, PMAX), M.val(f.y, PMAX), M.val(f.w, PMAX), M.val(f.h, PMAX)); vu(M.val(f.x, PMAX), M.val(f.y, PMAX), M.val(abs(f.w), PMAX), M.val(abs(f.h), PMAX)); });
      sol.forEach(function (t) { vu(M.val(t.x, PMAX), M.val(t.y, PMAX), M.val(t.w, PMAX), M.val(t.h, PMAX)); });
      if (C.type === 'assembler' && an.choix && an.choix[ci] && an.choix[ci].w) vu(0, 0, M.val(abs(an.choix[ci].w), PMAX), M.val(abs(an.choix[ci].h), PMAX));
      if (C.type === 'assembler') { var c = Math.max(b[1] - b[0], b[3] - b[2]) * 1.12 + 1; b[1] = b[0] + c; b[3] = b[2] + c; }
      /* marges : place des repères des côtés (une rangée de plus au-dessus / à gauche s'il y a un segment retranché) */
      var m = 0.35, mh = 0.95;
      var moinsHaut = cadres.some(function (f) { return aMoins(f.w); }), rendre = cadres.some(function (f) { return f.s < 0; });
      var mHaut = moinsHaut ? 1.25 : mh, mBas = m;
      var moinsG = cadres.length && aMoins(cadres[0].h), moinsD = cadres.length > 1 && cadres.slice(1).some(function (f) { return aMoins(f.h); });
      var mGauche = moinsG ? 1.7 : mh;
      var mDroite = cadres.length > 1 ? (moinsD ? 1.7 : mh) : m;
      /* la 2e rangée de repères (segment retranché) et la mention « à rendre » ne doivent jamais être rognées :
         leur place dépend de la taille des noms à l'écran (plus grands, en unités du dessin, sur un petit écran) */
      for (var it = 0; it < 2 && (moinsHaut || rendre || moinsG || moinsD); it++) {
        var fs = fsReperes(b[1] - b[0] + mGauche + mDroite, b[3] - b[2] + mHaut + mBas);
        if (moinsHaut) mHaut = Math.max(1.25, (56 + 0.62 * fs + 6) / U);
        if (moinsG) mGauche = Math.max(1.7, (72 + 0.75 * fs + 6) / U);
        if (moinsD) mDroite = Math.max(1.7, (72 + 0.75 * fs + 6) / U);
        if (rendre) mBas = Math.max(m, (10 + 0.7 * fs * 1.25 + 6) / U);
      }
      vue = { x0: b[0] - mGauche, y0: b[2] - mHaut, w: b[1] - b[0] + mGauche + mDroite, h: b[3] - b[2] + mHaut + mBas };
      A.attr(svg, { viewBox: (vue.x0 * U) + ' ' + (vue.y0 * U) + ' ' + (vue.w * U) + ' ' + (vue.h * U) });
      plan.style.setProperty('--ratio', (vue.w / vue.h).toFixed(4));
      gGrille.innerHTML = '';
      A.svg('rect', { x: vue.x0 * U, y: vue.y0 * U, width: vue.w * U, height: vue.h * U, class: 'mo-fond' }, gGrille);
      majTailleReperes();
    }
    /* taille (en unités du dessin) que prendront les noms des repères pour une vue w × h (en carreaux unité) : voir majTailleReperes */
    function fsReperes(w, h) {
      var cw = plan.clientWidth || svg.clientWidth; if (!cw) return 64;
      var ch = window.innerWidth < 900 ? Math.min(cw * h / w, window.innerHeight * 0.62) : (plan.clientHeight || cw * h / w);
      var k = Math.min(cw / (w * U), ch / (h * U));
      return Math.max(28, Math.min(64, 19 / k));
    }
    var roPlan = window.ResizeObserver ? new ResizeObserver(function () { majTailleReperes(); }) : null;
    if (roPlan) roPlan.observe(svg);
    function R(x, y, w, h) { return { x: x * U, y: y * U, w: w * U, h: h * U }; }

    /* ----- dessin ----- */
    /* le cadre : zone à couvrir teintée et tramée (sous les carreaux), contour net avec un liseré (par-dessus les carreaux) */
    function dessinerCadres() {
      gCadres.innerHTML = ''; gCotes.innerHTML = '';
      cadres.forEach(function (f, i) {
        var x = M.val(f.x, P), y = M.val(f.y, P), w = M.val(f.w, P), h = M.val(f.h, P), r = R(x, y, w, h);
        var at = { x: r.x, y: r.y, width: Math.max(0, r.w), height: Math.max(0, r.h) };
        A.svg('rect', Object.assign({ class: 'mo-cadre-fond' + (f.s < 0 ? ' rendre' : '') + (livre ? ' fait' : '') }, at), gCadres);
        A.svg('rect', Object.assign({ class: 'mo-cadre-halo' }, at), gCotes);
        f.el = A.svg('rect', Object.assign({ class: 'mo-cadre' + (f.s < 0 ? ' rendre' : '') + (livre ? ' or' : '') }, at), gCotes);
        if (f.s < 0) {
          /* sous le cadre, mais aussi sous les carreaux qui peuvent en dépasser (fantômes par-dessus, côtés signés) : jamais sur un carreau */
          var yb = y + Math.max(h, M.val(f.h.map(Math.abs), P)), x1 = x + Math.max(w, M.val(f.w.map(Math.abs), P));
          var sol = an.choix && an.choix[ci] ? an.choix[ci].pose : [];
          sol.forEach(function (t) { var tx = M.val(t.x, P), tw = M.val(t.w, P); if (tx < x1 - 1e-6 && tx + tw > x + 1e-6) yb = Math.max(yb, M.val(t.y, P) + M.val(t.h, P)); });
          if (yb * U > r.y + r.h + 12) A.svg('path', { d: 'M' + (r.x + r.w / 2).toFixed(1) + ' ' + (r.y + r.h).toFixed(1) + 'V' + (yb * U + 6).toFixed(1), class: 'mo-reg-guide' }, gCotes);   /* fil qui relie la mention à son cadre */
          var b = A.svg('text', { x: r.x + r.w / 2, y: yb * U + 10, 'text-anchor': 'middle', 'dominant-baseline': 'hanging', class: 'mo-rendre' }, gCotes); b.textContent = 'à rendre : en négatif';
        }
      });
    }

    /* ----- repères des côtés : une graduation à chaque limite de segment, le nom de chaque segment ;
       un segment retranché (a − b) est tracé en pointillés bleus, avec une flèche qui revient en arrière
       (fantômes posés par-dessus) ou à la suite, compté en négatif (côtés signés) ----- */
    function nomLettre(i) { return i === 0 ? (L.noms && L.noms.a || 'x') : (L.noms && L.noms.b || 'b'); }
    function segments(l) {
      var pos = [], neg = [];
      [0, 1, 2].forEach(function (i) {
        var c = l[i]; if (!c) return;
        var n = Math.abs(c), v = i === 2 ? n : n * (i === 0 ? P.a : P.b), tx;
        if (i === 2) tx = String(n);
        else if (L.fixe) tx = (n === 1 ? '' : n + '×') + L.fixe.a;
        else tx = (n === 1 ? '' : String(n)) + nomLettre(i);
        (c > 0 ? pos : neg).push({ v: v, tx: tx, sub: i < 2 && n > 1 && n <= 6 ? n : 1 });
      });
      return { pos: pos, neg: neg };
    }
    function aMoins(l) { return l[0] < 0 || l[1] < 0 || l[2] < 0; }
    /* o : { d: 'h'|'v', u0 (début, le long du côté), base (bord du cadre), sens (−1 : au-dessus / à gauche ; +1 : à droite),
            segs, mode ('dessus' | 'signes'), finCadre (u de l'autre bord du cadre, ou null) } */
    function graduer(o) {
      var H = o.d === 'h', A1 = H ? 22 : 30, B1 = H ? 56 : 72;
      function pt(u, t) { return H ? u.toFixed(1) + ' ' + t.toFixed(1) : t.toFixed(1) + ' ' + u.toFixed(1); }
      function rang(off) { return o.base + o.sens * off; }
      function trait(u1, u2, t, cls) { A.svg('path', { d: 'M' + pt(u1, t) + 'L' + pt(u2, t), class: cls }, gReg); }
      function tic(u, t, k, cls) { A.svg('path', { d: 'M' + pt(u, t - k) + 'L' + pt(u, t + k), class: cls || 'mo-reg-tic' }, gReg); }
      function eti(u, t, tx, cls) {
        var p = H ? { x: u, y: t } : { x: t, y: u };
        var e = A.svg('text', { x: p.x.toFixed(1), y: p.y.toFixed(1), 'dominant-baseline': 'central', 'text-anchor': 'middle', class: 'mo-reg-eti' + (cls ? ' ' + cls : '') }, gReg);
        e.innerHTML = svgM(tx);
      }
      function fleche(u, t, sens) {   /* pointe vers le sens du tracé, le long du côté */
        var a = 13, b = 7;
        A.svg('path', { d: 'M' + pt(u, t) + 'L' + pt(u - sens * a, t - b) + 'L' + pt(u - sens * a, t + b) + 'Z', class: 'mo-reg-fl' }, gReg);
      }
      var tA = rang(A1), tB = rang(B1), u = o.u0, s = o.segs;
      /* la limite (bord du cadre) en vue par-dessus : un nom de segment ne s'y pose jamais */
      var uLim = null; if (s.neg.length && o.mode !== 'signes') { uLim = o.u0; s.pos.forEach(function (g) { uLim += g.v * U; }); s.neg.forEach(function (g) { uLim -= g.v * U; }); }
      tic(u, tA, 10);
      s.pos.forEach(function (g) {
        var L2 = g.v * U, um = u + L2 / 2;
        trait(u, u + L2, tA, 'mo-reg-l');
        for (var q = 1; q < g.sub; q++) tic(u + L2 * q / g.sub, tA, 5, 'mo-reg-tic fin');
        if (uLim !== null && Math.abs(um - uLim) < 26 && uLim > u && uLim < u + L2) um = uLim - u > 40 ? (u + uLim) / 2 : (uLim + u + L2) / 2;
        eti(um, tA, g.tx);
        u += L2; tic(u, tA, 10);
      });
      if (!s.neg.length) return;
      if (o.mode === 'signes') {
        /* côtés signés : la bande fantôme continue le côté, comptée en négatif */
        s.neg.forEach(function (g) { var L2 = g.v * U; trait(u, u + L2, tA, 'mo-reg-l moins'); eti(u + L2 / 2, tA, '-' + g.tx, 'moins'); u += L2; tic(u, tA, 10, 'mo-reg-tic moins'); });
        return;
      }
      /* par-dessus : on recule depuis le bout du segment positif ; le bout de la flèche est le bord du cadre */
      A.svg('path', { d: 'M' + pt(u, tA) + 'L' + pt(u, tB), class: 'mo-reg-guide' }, gReg);
      s.neg.forEach(function (g) {
        var L2 = g.v * U;
        trait(u, u - L2 + 12, tB, 'mo-reg-l moins'); tic(u, tB, 8, 'mo-reg-tic moins');
        eti(u - L2 / 2, tB, '-' + g.tx, 'moins');
        u -= L2; fleche(u, tB, -1);
      });
      /* la limite : du bout de la flèche jusqu'au bord du cadre */
      A.svg('path', { d: 'M' + pt(u, tB) + 'L' + pt(u, o.base), class: 'mo-reg-limite' }, gReg);
    }
    function legendeMoins(mode, assembler) {
      var ico = mode === 'signes' || assembler
        ? '<svg viewBox="0 0 44 14" aria-hidden="true"><path d="M2 7H42" class="mo-reg-l moins"/><path d="M2 1V13M42 1V13" class="mo-reg-tic moins"/></svg>'
        : '<svg viewBox="0 0 44 14" aria-hidden="true"><path d="M42 7H12" class="mo-reg-l moins"/><path d="M2 7L15 1V13Z" class="mo-reg-fl"/><path d="M42 1V13" class="mo-reg-tic moins"/></svg>';
      var txt;
      if (assembler) txt = 'Côtés lus du rectangle : un segment en pointillés bleus compte en négatif.';
      else {
        /* l'exemple est pris sur la commande : premier côté qui contient un segment retranché */
        var l = null; cadres.forEach(function (f) { if (!l && aMoins(f.w)) l = f.w; if (!l && aMoins(f.h)) l = f.h; });
        var pos = l.map(function (c) { return Math.max(c, 0); }), neg = l.map(function (c) { return Math.max(-c, 0); });
        var tp = txtLongueur(pos, L), tn = txtLongueur(neg, L);
        txt = mode === 'signes'
          ? 'Côtés signés : la bande fantôme continue le côté et compte en négatif, $' + tp + '+(-' + tn + ')=' + txtLongueur(l, L) + '$.'
          : 'Segment retranché : du bout de $' + tp + '$, on recule de $' + tn + '$ ; la pointe de la flèche marque le bord du cadre.';
      }
      legende.innerHTML = ico + '<span>' + A.fmt(txt) + '</span>';
    }
    function dessinerReperes(mode) {
      gReg.innerHTML = '';
      if (!C) return;
      if (C.type === 'assembler') {
        /* assembler : pas de cadre ; on lit les côtés du rectangle obtenu, segment par segment */
        if (!poses.length) return;
        var Lm = M.lireMosaique(poses.map(pTuile), P), K = Lm.comps.length === 1 ? Lm.comps[0] : null;
        if (!K || !K.sep) return;
        function lus(tr) { var o = { pos: [], neg: [] }; tr.forEach(function (t) { var s1 = segments(t.l), g = s1.pos.concat(s1.neg); o.pos.push({ v: Math.abs(M.val(t.l, P)), tx: (t.s < 0 ? '-' : '') + (g.length === 1 ? g[0].tx : txtLongueur(t.l, L)), sub: 1, moins: t.s < 0 }); }); return o; }
        var x0 = M.val(K.x0, P) * U, y0 = M.val(K.y0, P) * U;
        regleLue({ d: 'h', u0: x0, base: y0, sens: -1, tr: lus(K.colonnes) });
        regleLue({ d: 'v', u0: y0, base: x0, sens: -1, tr: lus(K.rangees) });
        return;
      }
      cadres.forEach(function (f, i) {
        var x = M.val(f.x, P) * U, y = M.val(f.y, P) * U, w = M.val(f.w, P) * U;
        graduer({ d: 'h', u0: x, base: y, sens: -1, segs: segments(f.w), mode: mode });
        if (i === 0) { graduer({ d: 'v', u0: y, base: x, sens: -1, segs: segments(f.h), mode: mode }); return; }
        /* le 2e cadre (et les suivants) : repères à droite, juste après ce que les carreaux peuvent occuper
           (le côté positif par-dessus, le côté complet en côtés signés), reliés au cadre par un fil */
        var sg = segments(f.w), ext = 0;
        sg.pos.forEach(function (g) { ext += g.v; }); if (mode === 'signes') sg.neg.forEach(function (g) { ext += g.v; });
        var xb = x + Math.max(w, ext * U);
        if (xb > x + w + 1) A.svg('path', { d: 'M' + (x + w).toFixed(1) + ' ' + y.toFixed(1) + 'H' + (xb + 30).toFixed(1), class: 'mo-reg-fil' }, gReg);
        graduer({ d: 'v', u0: y, base: xb, sens: 1, segs: segments(f.h), mode: mode });
      });
    }
    /* taille des noms de segments : au moins 15 px à l'écran, quelle que soit l'échelle du dessin */
    function majTailleReperes() {
      var cw = svg.clientWidth, ch = svg.clientHeight; if (!cw || !ch) return;
      var k = Math.min(cw / (vue.w * U), ch / (vue.h * U)), fs = Math.max(28, Math.min(64, 19 / k));
      if (Math.abs(k - kPx) > 1e-4) { kPx = k; if (C) { dessinerTuiles(); dessinerNet(); redresser(); } }
      svg.style.setProperty('--mo-reg-fs', fs.toFixed(1) + 'px');
    }
    /* côté lu (assembler) : chaque tranche avec son signe, à la suite */
    function regleLue(o) {
      var H = o.d === 'h', tA = o.base + o.sens * (H ? 22 : 30), u = o.u0;
      function pt(u1, t) { return H ? u1.toFixed(1) + ' ' + t.toFixed(1) : t.toFixed(1) + ' ' + u1.toFixed(1); }
      function tic(u1, cls) { A.svg('path', { d: 'M' + pt(u1, tA - 10) + 'L' + pt(u1, tA + 10), class: cls || 'mo-reg-tic' }, gReg); }
      tic(u);
      o.tr.pos.forEach(function (g) {
        var L2 = g.v * U;
        A.svg('path', { d: 'M' + pt(u, tA) + 'L' + pt(u + L2, tA), class: 'mo-reg-l' + (g.moins ? ' moins' : '') }, gReg);
        var p = H ? { x: u + L2 / 2, y: tA } : { x: tA, y: u + L2 / 2 };
        var e = A.svg('text', { x: p.x.toFixed(1), y: p.y.toFixed(1), 'dominant-baseline': 'central', 'text-anchor': 'middle', class: 'mo-reg-eti' + (g.moins ? ' moins' : '') }, gReg); e.innerHTML = svgM(g.tx);
        u += L2; tic(u, g.moins ? 'mo-reg-tic moins' : null);
      });
    }
    function poserRect(g, x, y, w, h) {
      var r = R(x, y, w, h), q = g.__parts;
      A.attr(q.corps, { x: r.x + 1.2, y: r.y + 1.2, width: Math.max(0, r.w - 2.4), height: Math.max(0, r.h - 2.4) });
      if (q.reflet) A.attr(q.reflet, { x: r.x + 4, y: r.y + 4, width: Math.max(0, r.w - 8), height: Math.max(0, Math.min(r.h * 0.2, 10, r.h - 8)) });
      var lg = Math.max(2, q.lg), fs = Math.max(13, Math.min(40, Math.min(r.w, r.h) * 0.36, r.w * 1.5 / lg));
      /* au moins 14 px à l'écran quand le carreau a la place (petit écran, grande commande) */
      fs = Math.max(fs, Math.min(14 / kPx, Math.min(r.w, r.h) * 0.66, r.w * 1.6 / lg));
      A.attr(q.eti, { x: r.x + r.w / 2, y: r.y + r.h / 2 + fs * 0.34, 'font-size': fs.toFixed(1) });
      q.eti.style.display = Math.min(r.w, r.h) < 18 ? 'none' : '';
    }
    function creerTuileSVG(parent, t, cls) {
      var g = A.svg('g', { class: 'mo-tuile f-' + M.famille(t) + (t.s < 0 ? ' fantome' : '') + (cls ? ' ' + cls : '') }, parent);
      var corps = A.svg('rect', { class: 'corps', rx: 5 }, g), reflet = t.s > 0 ? A.svg('rect', { class: 'reflet', rx: 3 }, g) : null;
      var eti = A.svg('text', { class: 'eti', 'text-anchor': 'middle' }, g);
      var txt = etiq(t, L); eti.innerHTML = svgMath(txt);
      g.__parts = { corps: corps, reflet: reflet, eti: eti, lg: txt.replace(/\^2|\\times /g, '').length };
      return g;
    }
    function svgMath(s) { return svgM(s); }
    function dessinerTuiles() { poses.forEach(function (p) { poserRect(p.el, M.val(p.x, P), M.val(p.y, P), M.val(p.t.w, P), M.val(p.t.h, P)); }); }
    /* un carreau émaillé dont le centre est sous un fantôme : son nom va dans la plus grande partie restée découverte */
    function placerEtiquettes() {
      function rect(p) { var x = M.val(p.x, P) * U, y = M.val(p.y, P) * U; return { x0: x, y0: y, x1: x + M.val(p.t.w, P) * U, y1: y + M.val(p.t.h, P) * U }; }
      var Gh = poses.filter(function (p) { return p.t.s < 0; }).map(rect);
      function sous(x, y) { return Gh.some(function (g) { return x > g.x0 + 0.5 && x < g.x1 - 0.5 && y > g.y0 + 0.5 && y < g.y1 - 0.5; }); }
      poses.forEach(function (p) {
        if (p.t.s < 0) return;
        if (p.el.__deplace) { p.el.__deplace = false; poserRect(p.el, M.val(p.x, P), M.val(p.y, P), M.val(p.t.w, P), M.val(p.t.h, P)); }
        if (!Gh.length) return;
        var r = rect(p);
        var mx = (r.x0 + r.x1) / 2, my = (r.y0 + r.y1) / 2;   /* centre sous un fantôme, ou sur son bord */
        if (!Gh.some(function (g) { return mx > g.x0 - 0.5 && mx < g.x1 + 0.5 && my > g.y0 - 0.5 && my < g.y1 + 0.5; })) return;
        var xs = [r.x0, r.x1], ys = [r.y0, r.y1], best = null;
        Gh.forEach(function (g) { [g.x0, g.x1].forEach(function (v) { if (v > r.x0 + 1 && v < r.x1 - 1) xs.push(v); }); [g.y0, g.y1].forEach(function (v) { if (v > r.y0 + 1 && v < r.y1 - 1) ys.push(v); }); });
        xs.sort(function (a, b) { return a - b; }); ys.sort(function (a, b) { return a - b; });
        for (var i = 0; i + 1 < xs.length; i++) for (var j = 0; j + 1 < ys.length; j++) {
          var w = xs[i + 1] - xs[i], h = ys[j + 1] - ys[j];
          if (w < 2 || h < 2 || sous(xs[i] + w / 2, ys[j] + h / 2)) continue;
          if (!best || Math.min(w, h) > Math.min(best.w, best.h)) best = { x: xs[i], y: ys[j], w: w, h: h };
        }
        if (!best) return;
        var q = p.el.__parts, lg = Math.max(2, q.lg), fs = Math.max(13, Math.min(40, Math.min(best.w, best.h) * 0.36, best.w * 1.5 / lg));
        fs = Math.max(fs, Math.min(14 / kPx, Math.min(best.w, best.h) * 0.66, best.w * 1.6 / lg));
        A.attr(q.eti, { x: best.x + best.w / 2, y: best.y + best.h / 2 + fs * 0.34, 'font-size': fs.toFixed(1) });
        q.eti.style.display = Math.min(best.w, best.h) < 18 ? 'none' : '';
        p.el.__deplace = true;
      });
    }
    function dessinerNet() {
      gNet.innerHTML = '';
      placerEtiquettes();
      /* côtés signés : des fantômes juxtaposés, sans aucun chevauchement. Rien n'y est « en trop » : on ne hachure pas. */
      var cs0 = M.cellules(poses.map(pTuile), C.type === 'assembler' ? null : cadres, P), jux = poses.some(function (p) { return p.t.s < 0; }) && cs0.every(function (c) { return c.couv <= 1; });
      var mode = jux ? 'signes' : 'dessus';
      dessinerReperes(mode);
      if (!legende.hidden && C.type !== 'assembler' && legende.__mode !== mode) { legende.__mode = mode; legendeMoins(mode, false); }
      if (jux) return;
      /* commande livrée : la mosaïque est juste, même posée hors du cadre (le contrôle lit le rectangle obtenu).
         On ne hachure plus rien ; les paires annulées restent effacées et le rectangle lu est entouré d'or. */
      if (livre) {
        cs0.forEach(function (c) { if (c.net === 0 && c.couv > 0) A.svg('rect', { x: c.x0 * U, y: c.y0 * U, width: (c.x1 - c.x0) * U, height: (c.y1 - c.y0) * U, class: 'mo-efface' }, gNet); });
        (livre.morceaux || []).forEach(function (K) {
          var x0 = M.val(K.x0, P), x1 = M.val(K.x1, P), y0 = M.val(K.y0, P), y1 = M.val(K.y1, P);
          A.svg('rect', { x: x0 * U, y: y0 * U, width: (x1 - x0) * U, height: (y1 - y0) * U, class: 'mo-lu' }, gNet);
        });
        return;
      }
      if (C.type === 'assembler') {
        cs0.forEach(function (c) {
          if (c.net < 0 || c.net > 1) A.svg('rect', { x: c.x0 * U, y: c.y0 * U, width: (c.x1 - c.x0) * U, height: (c.y1 - c.y0) * U, class: 'mo-faux' }, gNet);
          else if (c.net === 0 && c.couv > 0) A.svg('rect', { x: c.x0 * U, y: c.y0 * U, width: (c.x1 - c.x0) * U, height: (c.y1 - c.y0) * U, class: 'mo-efface' }, gNet);   /* paire annulée */
        });
        return;
      }
      cs0.forEach(function (c) {
        var manque = (c.cible === 1 && c.net === 0) || (c.cible === -1 && c.net === 0);
        if (c.net !== c.cible && !manque) A.svg('rect', { x: c.x0 * U, y: c.y0 * U, width: (c.x1 - c.x0) * U, height: (c.y1 - c.y0) * U, class: 'mo-faux' }, gNet);
        else if (c.net === 0 && c.cible === 0 && c.couv > 0) A.svg('rect', { x: c.x0 * U, y: c.y0 * U, width: (c.x1 - c.x0) * U, height: (c.y1 - c.y0) * U, class: 'mo-efface' }, gNet);
        /* reste à couvrir, alors que des carreaux s'y croisent (un fantôme a effacé ce qu'il fallait garder) : la trame réapparaît par-dessus */
        else if (manque && c.couv > 0) A.svg('rect', { x: c.x0 * U, y: c.y0 * U, width: (c.x1 - c.x0) * U, height: (c.y1 - c.y0) * U, class: 'mo-acouvrir' + (c.cible < 0 ? ' r' : '') }, gNet);
      });
    }
    function dessiner() { dessinerCadres(); dessinerTuiles(); dessinerNet(); if (choisi && ghost) majGhostClavier(); if (explication) explication(); sync3d(); redresser(); }
    function pTuile(p) { return { x: p.x, y: p.y, w: p.t.w, h: p.t.h, s: p.t.s }; }

    /* ----- stock (puces) ----- */
    function stockCourant() { return C.type === 'assembler' ? C.sacStock : stock; }
    function dessinerStock() {
      stockEl.innerHTML = '';
      var S = stockCourant(), cles = Object.keys(S).sort(function (a, b) { return ordre(S[a].t) - ordre(S[b].t); });
      cles.forEach(function (k) {
        var e = S[k], t = e.t, vide = e.n <= 0;
        var b = A.el('button', 'mo-puce f-' + M.famille(t) + (t.s < 0 ? ' fantome' : '') + (vide ? ' vide' : '') + (choisi === k ? ' choisie' : ''), '', { type: 'button', 'aria-pressed': choisi === k ? 'true' : 'false' });
        var w = M.val(t.w, PMAX), h = M.val(t.h, PMAX), s = 34 / Math.max(w, h), o = orient[k];
        var ww = (o ? h : w) * s, hh = (o ? w : h) * s;
        b.innerHTML = '<svg viewBox="-2 -2 40 40" aria-hidden="true"><rect x="' + (18 - ww / 2) + '" y="' + (18 - hh / 2) + '" width="' + Math.max(3, ww) + '" height="' + Math.max(3, hh) + '" rx="2.5" class="pic"/></svg><span class="eti">' + A.m(etiq(t, L)) + '</span><span class="nb">' + (e.n === Infinity ? '∞' : '×' + e.n) + '</span>';
        b.setAttribute('aria-label', (t.s < 0 ? 'Carreau fantôme ' : 'Carreau ') + etiq(t, L).replace(/\^2/g, ' au carré').replace(/-/g, 'moins ') + ', côtés ' + M.txtLin(t.w, L.noms) + ' et ' + M.txtLin(t.h, L.noms) + ', ' + (e.n === Infinity ? 'illimité' : e.n + ' en stock'));
        b.addEventListener('pointerdown', function (ev) { if (ev.button > 0) return; if (e.n <= 0) { refusStock(b); return; } debutGlisse(ev, k, null, b); });
        b.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (e.n <= 0) { refusStock(b); return; } choisir(choisi === k ? null : k); } });
        b.__k = k;
        stockEl.appendChild(b);
      });
      if (C.type === 'assembler' && C.paires.length) C.paires.forEach(function (pr) {
        var t = { w: pr.w, h: pr.h, s: 1 };
        var b = A.bouton('<span class="mo-paire-ico" aria-hidden="true">±</span><span>Paire nulle ' + A.m(etiq(t, L)) + '</span>', 'mo-puce mo-paire', function () {
          var kp = M.cleTuile(pr.w, pr.h, 1), km = M.cleTuile(pr.w, pr.h, -1), S2 = C.sacStock;
          S2[kp] = S2[kp] || { t: { w: pr.w, h: pr.h, s: 1 }, n: 0 }; S2[km] = S2[km] || { t: { w: pr.w, h: pr.h, s: -1 }, n: 0 };
          S2[kp].n++; S2[km].n++; C.pairesPrises++; histo.push({ type: 'paire', kp: kp, km: km }); coup();
          A.son.jouer('fusion'); A.eclat.depuis(b, { n: 12, couleurs: ['#a7b2d4', '#e8c766'] }); dessinerStock();
          dire('Une paire nulle : $+' + etiq(t, L) + '$ et $-' + etiq(t, L) + '$. Ensemble, elles valent $0$.', 'surprise');
        });
        stockEl.appendChild(b);
      });
    }
    function ordre(t) { return -(M.val(t.w, PMAX) * M.val(t.h, PMAX)) + (t.s < 0 ? 1000 : 0); }
    function refusStock(b) { A.secouer(b); A.son.jouer('refus'); dire(hasard(NIA.vide), 'reflexion'); }
    function choisir(k2) {
      choisi = k2; dessinerStock();
      bPivot.disabled = !k2;   /* toujours affiché : la barre d’actions ne change pas de taille quand on choisit un carreau (au doigt, le clic suivant tombait sur « Annuler le coup ») */
      if (k2) { focusCand = null; majGhostClavier(); A.son.jouer('prise'); svg.setAttribute('tabindex', '0'); svg.focus({ preventScroll: true }); }
      else { effGhost(); }
    }

    /* ----- aimantation : un carreau s'aligne sur les bords existants (en lettres) ----- */
    function lignesX() { var l = []; cadres.forEach(function (f) { l.push(f.x, M.add(f.x, f.w)); }); poses.forEach(function (p) { l.push(p.x, M.add(p.x, p.t.w)); }); if (!cadres.length) l.push([0, 0, 0]); return l; }
    function lignesY() { var l = []; cadres.forEach(function (f) { l.push(f.y, M.add(f.y, f.h)); }); poses.forEach(function (p) { l.push(p.y, M.add(p.y, p.t.h)); }); if (!cadres.length) l.push([0, 0, 0]); return l; }
    function candidats(w, h) {
      var X = [], Y = [], vus = {};
      lignesX().forEach(function (l) { [l, M.sub(l, w)].forEach(function (c) { var k2 = 'x' + c; if (!vus[k2]) { vus[k2] = 1; X.push(c); } }); });
      lignesY().forEach(function (l) { [l, M.sub(l, h)].forEach(function (c) { var k2 = 'y' + c; if (!vus[k2]) { vus[k2] = 1; Y.push(c); } }); });
      var out = [];
      X.forEach(function (x) { var xv = M.val(x, P), wv = M.val(w, P); if (xv < vue.x0 - 1e-6 || xv + wv > vue.x0 + vue.w + 1e-6) return;
        Y.forEach(function (y) { var yv = M.val(y, P), hv = M.val(h, P); if (yv < vue.y0 - 1e-6 || yv + hv > vue.y0 + vue.h + 1e-6) return; out.push({ x: x, y: y, cx: xv + wv / 2, cy: yv + hv / 2 }); }); });
      return out;
    }
    function meilleur(k2, pt) {
      var t = stockCourant()[k2].t, opts = [{ w: t.w, h: t.h, o: false }], best = null;
      if (!M.eq(t.w, t.h)) opts.push({ w: t.h, h: t.w, o: true });
      opts.forEach(function (o) {
        var biais = (!!orient[k2] === o.o) ? 0 : 0.2;
        candidats(o.w, o.h).forEach(function (c) { var d = Math.hypot(c.cx - pt.x, c.cy - pt.y) + biais; if (!best || d < best.d) best = { x: c.x, y: c.y, w: o.w, h: o.h, o: o.o, d: d }; });
      });
      return best;
    }
    function montrerGhost(k2, pl) {
      if (!pl) { effGhost(); return; }
      var t = stockCourant()[k2].t;
      if (!ghost || ghost.__k !== k2 || ghost.__o !== pl.o || !!ghost.__imp !== !!pl.impossible) { effGhost(); ghost = creerTuileSVG(gGhost, { w: pl.w, h: pl.h, s: t.s }, 'ghost'); ghost.__k = k2; ghost.__o = pl.o; ghost.__imp = !!pl.impossible; if (pl.impossible) ghost.classList.add('impossible'); }
      poserRect(ghost, M.val(pl.x, P), M.val(pl.y, P), M.val(pl.w, P), M.val(pl.h, P));
      ghost.__pl = pl;
      if (v3d) redresser();
    }
    function effGhost() { gGhost.innerHTML = ''; ghost = null; }

    /* ----- glisser (souris, doigt, stylet) ----- */
    var vol = null;
    function debutGlisse(ev, k2, pose, src) {
      ev.preventDefault();
      glisse = { k: k2, pose: pose, x0: ev.clientX, y0: ev.clientY, bouge: false, id: ev.pointerId, src: src };
      document.addEventListener('pointermove', bouge, { passive: false });
      document.addEventListener('pointerup', lache);
      document.addEventListener('pointercancel', annuleGlisse);
    }
    function bouge(ev) {
      if (!glisse || ev.pointerId !== glisse.id) return;
      if (!glisse.bouge && Math.hypot(ev.clientX - glisse.x0, ev.clientY - glisse.y0) < 7) return;
      /* téléphone : tant que le doigt reste dans la réserve et va de côté, il la fait défiler ; dès qu'il en sort, il emporte le carreau */
      if (!glisse.bouge && !glisse.pose && ev.pointerType === 'touch' && stockEl.scrollWidth > stockEl.clientWidth + 4) {
        var rs = stockEl.getBoundingClientRect(), dx = ev.clientX - glisse.x0, dy = ev.clientY - glisse.y0;
        if (glisse.defile == null) glisse.defile = Math.abs(dx) > Math.abs(dy) * 1.2;
        if (glisse.defile && ev.clientY > rs.top - 6) { if (glisse.sl0 == null) glisse.sl0 = stockEl.scrollLeft; stockEl.scrollLeft = glisse.sl0 - dx; ev.preventDefault(); return; }
      }
      ev.preventDefault();
      if (!glisse.bouge) {
        glisse.bouge = true; A.son.jouer('prise');
        if (glisse.pose) { retirerPose(glisse.pose, true); }
        vol = A.el('div', 'mo-vol f-' + M.famille(stockCourant()[glisse.k].t) + (stockCourant()[glisse.k].t.s < 0 ? ' fantome' : ''), A.m(etiq(stockCourant()[glisse.k].t, L)), { 'aria-hidden': 'true' });
        document.body.appendChild(vol);
      }
      vol.style.left = ev.clientX + 'px'; vol.style.top = ev.clientY + 'px';
      var r = svg.getBoundingClientRect(), dedans = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
      vol.classList.toggle('sur', dedans);
      if (dedans) { var pt = ptPlan(ev.clientX, ev.clientY); montrerGhost(glisse.k, meilleur(glisse.k, { x: pt.x / U, y: pt.y / U })); } else effGhost();
    }
    function lache(ev) {
      if (!glisse || ev.pointerId !== glisse.id) return;
      var g = glisse; finGlisse();
      if (!g.bouge) {
        if (g.defile) return;
        if (g.pose) { retirerPose(g.pose); return; }   /* toucher un carreau posé : il retourne au stock */
        choisir(choisi === g.k ? null : g.k); return;
      }
      if (ghost && ghost.__pl) { var pl = ghost.__pl; effGhost(); poser(g.k, pl, g.pose); }
      else { effGhost(); if (g.pose) { A.son.jouer('souffle'); coup(); verifier(); } }
    }
    function annuleGlisse() { var g = glisse; finGlisse(); effGhost(); if (g && g.pose && g.bouge) { verifier(); } }
    function finGlisse() {
      glisse = null; if (vol) { vol.remove(); vol = null; }
      document.removeEventListener('pointermove', bouge); document.removeEventListener('pointerup', lache); document.removeEventListener('pointercancel', annuleGlisse);
    }
    /* toucher l'établi en mode « carreau choisi » */
    svg.addEventListener('pointerdown', function (ev) {
      if (!choisi) return;
      var pt = ptPlan(ev.clientX, ev.clientY), pl = meilleur(choisi, { x: pt.x / U, y: pt.y / U });
      if (pl) { var k2 = choisi; poser(k2, pl, null); if (stockCourant()[k2] && stockCourant()[k2].n > 0) { choisi = k2; dessinerStock(); } else choisir(null); }
    });
    svg.addEventListener('pointermove', function (ev) {
      if (!choisi || glisse || ev.pointerType === 'touch') return;
      var pt = ptPlan(ev.clientX, ev.clientY); montrerGhost(choisi, meilleur(choisi, { x: pt.x / U, y: pt.y / U }));
    });
    /* clavier : flèches = candidat voisin, R = pivoter, Entrée = poser, Échap = lâcher */
    function majGhostClavier() {
      if (!choisi || !stockCourant()[choisi]) return;
      var t = stockCourant()[choisi].t, o = !!orient[choisi], w = o ? t.h : t.w, h = o ? t.w : t.h;
      var cs = candidats(w, h);
      if (!cs.length) { if (focusCand) { montrerGhost(choisi, { x: focusCand.x, y: focusCand.y, w: w, h: h, o: o, impossible: true }); if (ghost) ghost.classList.add('impossible'); } return; }
      var c = focusCand ? cs.reduce(function (m, q) { return Math.hypot(q.cx - focusCand.cx, q.cy - focusCand.cy) < Math.hypot(m.cx - focusCand.cx, m.cy - focusCand.cy) ? q : m; }) : cs.reduce(function (m, q) { return (q.cy - q.cx * 0.01) < (m.cy - m.cx * 0.01) ? q : m; });
      focusCand = c; montrerGhost(choisi, { x: c.x, y: c.y, w: w, h: h, o: o });
    }
    svg.addEventListener('keydown', function (ev) {
      if (!choisi) return;
      var dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (dirs[ev.key]) {
        ev.preventDefault();
        var t = stockCourant()[choisi].t, o = !!orient[choisi], w = o ? t.h : t.w, h = o ? t.w : t.h, d = dirs[ev.key], best = null;
        candidats(w, h).forEach(function (c) { var dx = c.cx - focusCand.cx, dy = c.cy - focusCand.cy, av = dx * d[0] + dy * d[1]; if (av < 0.05) return; var sc = av + 3 * Math.abs(dx * d[1] - dy * d[0]); if (!best || sc < best.s) best = { c: c, s: sc }; });
        if (best) { focusCand = best.c; montrerGhost(choisi, { x: best.c.x, y: best.c.y, w: w, h: h, o: o }); A.son.jouer('tic'); }
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault(); if (ghost && ghost.__pl && ghost.__pl.impossible) { A.son.jouer('refus'); A.secouer(svg); dire('Dans ce sens, le carreau ne trouve pas de place : appuie sur R pour le pivoter.', 'reflexion'); return; }
        if (ghost && ghost.__pl) { var k2 = choisi; poser(k2, ghost.__pl, null); if (stockCourant()[k2] && stockCourant()[k2].n > 0) { choisi = k2; dessinerStock(); majGhostClavier(); } else { choisir(null); var b = stockEl.querySelector('button:not(.vide)'); if (b) b.focus(); } }
      } else if (ev.key === 'r' || ev.key === 'R') { ev.preventDefault(); pivoter(); }
      else if (ev.key === 'Escape') { choisir(null); var bb = [].slice.call(stockEl.children).filter(function (x) { return x.__k === k2; })[0]; }
    });
    function pivoter() { if (!choisi) return; orient[choisi] = !orient[choisi]; dessinerStock(); majGhostClavier(); A.son.jouer('clic'); }
    function clavierGlobal(ev) {
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'z' || ev.key === 'Z')) { ev.preventDefault(); annuler(); }
      if ((ev.key === 'r' || ev.key === 'R') && choisi && document.activeElement !== svg && !/INPUT/.test(document.activeElement.tagName)) pivoter();
    }
    document.addEventListener('keydown', clavierGlobal);

    /* ----- poser, retirer, annuler ----- */
    function coup() { coups++; hCoups.textContent = coups; }
    function poser(k2, pl, depuis) {
      var S = stockCourant(), e = S[k2]; if (!e || (!depuis && e.n <= 0)) { refusStock(stockEl); return; }
      if (!depuis) e.n--;
      var t = { w: pl.w, h: pl.h, s: e.t.s };
      var g = creerTuileSVG(t.s < 0 ? gFant : gTuiles, t, 'posee');
      g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
      g.setAttribute('aria-label', 'Carreau ' + etiq(t, L).replace(/-/g, 'moins ') + ' posé. Entrée pour le reprendre, Suppr pour le rendre au stock.');
      var p = { k: k2, t: t, x: pl.x, y: pl.y, el: g, id: ++idT };
      g.addEventListener('pointerdown', function (ev) { if (ev.button > 0 || enFacture) return; if (choisi) return; /* un carreau est choisi : toucher ici le pose (par-dessus, comme un fantôme) */ ev.stopPropagation(); debutGlisse(ev, k2, p, g); });
      g.addEventListener('keydown', function (ev) {
        if (enFacture) return;
        if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); retirerPose(p); var n = gTuiles.lastChild; if (n) n.focus(); else svg.focus(); }
        else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); retirerPose(p); choisir(k2); }
      });
      poses.push(p);
      poserRect(g, M.val(p.x, P), M.val(p.y, P), M.val(t.w, P), M.val(t.h, P));
      if (!A.reduit && !v3d) { g.classList.add('pop'); setTimeout(function () { g.classList.remove('pop'); }, 300); }
      sync3d(); if (v3d) v3d.poser(p.id);
      histo.push({ type: depuis ? 'deplace' : 'pose', p: p, de: depuis ? { x: depuis.x, y: depuis.y, t: depuis.t } : null });
      coup();
      A.son.note(degreDe(t) + Math.min(poses.length, 6), t.s < 0 ? 'sine' : 'triangle', 0.2, 0.06);
      var bb = g.getBoundingClientRect();
      A.eclat.gerbe(bb.left + bb.width / 2, bb.top + bb.height / 2, { n: 8, force: 3, couleurs: couleurs(t), taille: 5, monte: 0.5, duree: 600 });
      dessinerStock(); verifier();
    }
    function degreDe(t) { var f = M.famille(t); return f === 'a2' ? 5 : f === 'ab' ? 7 : 9; }
    function couleurs(t) { var cs = getComputedStyle(z); var f = M.famille(t); return [cs.getPropertyValue(f === 'a2' ? '--at-a2' : f === 'ab' ? '--at-ab' : '--at-b2').trim() || '#e8c766', '#ffffff']; }
    function retirerPose(p, pourDeplacer) {
      var i = poses.indexOf(p); if (i < 0) return;
      poses.splice(i, 1);
      if (pourDeplacer) { p.el.remove(); sync3d(); return; }
      if (v3d) v3d.retirer(p.id);
      var S = stockCourant(); if (S[p.k]) S[p.k].n++;
      var g = p.el; g.classList.add('part'); setTimeout(function () { g.remove(); }, 220);
      histo.push({ type: 'retire', p: p }); coup(); A.son.jouer('souffle');
      dessinerStock(); verifier();
    }
    function annuler() {
      if (enFacture || fini) return;
      var h = histo.pop(); if (!h) return;
      var S = stockCourant();
      if (h.type === 'pose') { var i = poses.indexOf(h.p); if (i >= 0) { poses.splice(i, 1); h.p.el.remove(); S[h.p.k].n++; } }
      else if (h.type === 'retire') { poses.push(h.p); (h.p.t.s < 0 ? gFant : gTuiles).appendChild(h.p.el); h.p.el.classList.remove('part'); S[h.p.k].n--; }
      else if (h.type === 'deplace') { h.p.x = h.de.x; h.p.y = h.de.y; h.p.t.w = h.de.t.w; h.p.t.h = h.de.t.h; if (poses.indexOf(h.p) < 0) { poses.push(h.p); (h.p.t.s < 0 ? gFant : gTuiles).appendChild(h.p.el); } }
      else if (h.type === 'paire') { if (S[h.kp].n > 0 && S[h.km].n > 0) { S[h.kp].n--; S[h.km].n--; C.pairesPrises--; } else { histo.push(h); return; } }
      coup(); A.son.jouer('souffle'); dessinerStock(); dessiner(); verifier();
    }
    function vider() {
      if (enFacture || fini || !poses.length) return;
      var S = stockCourant();
      poses.slice().forEach(function (p) { S[p.k].n++; p.el.classList.add('part'); if (v3d) v3d.retirer(p.id); (function (g) { setTimeout(function () { g.remove(); }, 220); })(p.el); });
      poses = []; histo = []; coup(); A.son.jouer('souffle'); dessinerStock(); verifier();
    }

    /* ----- contrôle (en lettres, sur plusieurs valeurs) ----- */
    var verifT = null;
    function verifier() {
      dessinerNet(); redresser();
      clearTimeout(verifT);
      verifT = setTimeout(function () {
        if (enFacture || fini) return;
        var tu = poses.map(pTuile);
        if (!tu.length) return;
        /* deux conventions acceptées : fantômes « par-dessus » (épaisseur nette) ou « côtés signés » (juxtaposés) */
        var v = M.verifierMosaique(tu, C.type === 'assembler' ? null : cadres, aireCommande(C), [P].concat(ES));
        if (v.ok) { commandeLivree(v); return; }
        if (C.type === 'assembler') {
          var S = C.sacStock, tout = true; for (var k2 in S) if (S[k2].n !== 0) tout = false;
          if (tout) diagnostic(v);   /* pendant la construction, un chevauchement peut être voulu (coin retiré deux fois) : on attend */
          return;
        }
        /* commande à paver : on ne parle que d'une mosaïque terminée (ou qui en a l'air), jamais pendant la construction */
        var fini2 = tu.length >= an.mins[ci];
        if (v.diag === 'valeurs' || v.diag === 'signes' || v.diag === 'cotes' || v.diag === 'morceaux' || (v.diag === 'aire' && v.jux && fini2)) { diagnostic(v); return; }
        var cs = M.cellules(tu, cadres, P);
        var faux = cs.filter(function (c) { return c.net !== c.cible && !(c.net === 0 && c.cible !== 0); });
        /* chaque conseil n'est dit que s'il est vrai : hors du cadre (ça déborde), dans le cadre (épaisseur en trop, ou mauvais signe) */
        if (!v.jux && faux.length) {
          if (faux.some(function (c) { return c.cible === 0; })) signaler('trop', NIA.trop);
          else if (faux.some(function (c) { return Math.abs(c.net) > 1; })) signaler('epaisseur', NIA.epaisseur);
          else signaler('envers', NIA.envers);
        }
      }, 60);
    }
    /* un conseil donné une fois par commande et par sorte (pas de répétition à chaque carreau) */
    function signaler(cle, l, h) {
      verifier.dits = verifier.dits || {};
      if (verifier.dits[cle]) return; verifier.dits[cle] = 1;
      dire(hasard(l), h || 'reflexion');
    }
    function diagnostic(v) {
      var noms = L.noms, d = v.diag;
      if (d === 'valeurs') { indiceLettres(v); return; }
      if (d === 'epaisseur') { signaler('epaisseur', NIA.epaisseur); return; }
      if (d === 'morceaux') { signaler('morceaux', C.type === 'assembler' ? NIA.morceaux : (v.morceaux || []).length < cadres.length ? NIA.morceauxM : NIA.morceauxP); return; }
      if (d === 'trous') { signaler('trous', NIA.trous); return; }
      if (d === 'signes') { signaler('signes', NIA.signes); return; }
      var Ks = v.morceaux || [], lu = Ks.length === 1 ? 'Ton rectangle a pour côtés $' + M.txtLin(Ks[0].w, noms) + '$ et $' + M.txtLin(Ks[0].h, noms) + '$' : Ks.length > 1 ? 'Tes rectangles ont pour côtés ' + Ks.map(function (q) { return '$' + M.txtLin(q.w, noms) + '$ et $' + M.txtLin(q.h, noms) + '$'; }).join(', puis ') : 'Ta mosaïque';
      if (d === 'aire') { var cle = 'aire:' + M.txtPoly(v.aire, noms); if (verifier.dits && verifier.dits[cle]) return; signaler(cle, [lu + (Ks.length > 1 ? ' : leur aire totale vaut $' : ' : son aire vaut $') + M.txtPoly(v.aire, noms) + '$, et la commande demande $' + M.txtPoly(aireCommande(C), noms) + '$.']); return; }
      if (d === 'cotes') {
        var c2 = 'cotes:' + (v.morceaux || []).map(function (q) { return q.w + '/' + q.h; }).join(';'), dem = cadres.map(function (f) { return '$' + M.txtLin(f.w, noms) + '$ sur $' + M.txtLin(f.h, noms) + '$'; }).join(', puis ');
        signaler(c2, [lu + ' : l’aire est juste, mais la commande demande ' + dem + '. Une même aire peut venir de plusieurs rectangles : garde ceux du cadre.']);
      }
    }
    function indiceLettres(r) {
      verifier.dits = verifier.dits || {};
      if (!verifier.dits.valeurs) { verifier.dits.valeurs = 1; dire(hasard(NIA.valeurs), 'surprise'); }
      if (!r.P) return;
      var de = P.a, a = r.P.a;
      A.tween(900, function (t) { P.a = de + (a - de) * Math.sin(Math.PI * t * 0.5); if (curs.a) curs.a.fixer(P.a, true); dessiner(); }, function () {
        setTimeout(function () { A.tween(700, function (t) { P.a = a + (de - a) * t; if (curs.a) curs.a.fixer(P.a, true); dessiner(); }); }, 700);
      });
    }

    /* ----- respiration : la mosaïque tient pour toutes les valeurs ----- */
    var stopResp = null;
    function respirer(ms, fin) {
      if (stopResp) stopResp();
      var a0 = P.a, b0 = P.b, ra = PL.a, rb = PL.b;
      if (L.fixe) { if (fin) fin(); return; }
      stopResp = A.tween(ms, function (t) {
        var s = Math.sin(t * Math.PI * 2);
        P.a = Math.max(ra[0], Math.min(ra[1], a0 + s * (ra[1] - ra[0]) * 0.45));
        if (rb) P.b = Math.max(rb[0], Math.min(rb[1], b0 + Math.sin(t * Math.PI * 2 + 1.3) * (rb[1] - rb[0]) * 0.4 * (t < 0.9 ? 1 : (1 - t) * 10)));
        if (t >= 1) { P.a = a0; P.b = b0; }
        if (curs.a) curs.a.fixer(P.a, true); if (curs.b) curs.b.fixer(P.b, true);
        dessinerCadres(); dessinerTuiles(); if (explication) explication(); sync3d();
      }, function () { stopResp = null; dessiner(); if (fin) fin(); }, function (t) { return t; });
    }

    /* ----- commande livrée : facture, identité, score, combo ----- */
    function commandeLivree(rect) {
      enFacture = true; choisir(null); bPivot.disabled = true; actions.hidden = true; regle.hidden = true;
      livre = rect; dessinerCadres(); dessinerNet(); sync3d(); redresser();
      if (tChrono) tChrono.pause = true;
      var n = poses.length, min = an.mins[ci], maitre = n <= min;
      utilises[ci] = n;
      combo = maitre ? combo + 1 : 0;
      var mult = 1 + Math.max(0, combo - 1) * 0.5, gain = Math.round((100 + (maitre ? 60 : 0)) * mult);
      score += gain;
      cadres.forEach(function (f) { if (f.el) f.el.classList.add('or'); });
      if (v3d) v3d.celebrer(); else poses.forEach(function (p, i) { setTimeout(function () { p.el.classList.add('vague'); }, i * 45); });
      A.son.arpege([5, 7, 9, 10, 12, 14].slice(0, Math.min(6, 2 + n)), 0.07);
      var rb = plan.getBoundingClientRect();
      A.eclat.gerbe(rb.left + rb.width / 2, rb.top + rb.height / 2, { n: maitre ? 46 : 24, force: maitre ? 8 : 5, couleurs: ['#e8c766', '#f08bd3', '#5fd3a0', '#a7b2d4'] });
      A.eclat.texte(rb.left + rb.width / 2, rb.top + rb.height * 0.42, '+' + gain);
      if (combo >= 2) setTimeout(function () { A.eclat.texte(rb.left + rb.width / 2, rb.top + rb.height * 0.5, 'Combo ×' + mult.toString().replace('.', ','), 'combo'); A.son.note(15 + combo, 'square', 0.18, 0.04); }, 300);
      A.eclat.compter(hScore, score - gain, score, 600);
      hud.querySelector('.combo').classList.toggle('on', combo >= 2); hCombo.textContent = '×' + mult.toString().replace('.', ',');
      dire(hasard(maitre ? NIA.maitre : NIA.livre), maitre ? 'fierte' : 'joie');
      tampons(rect);
      respirer(L.fixe ? 0 : 1600, function () {});
      montrerFacture(rect, maitre, n, min);
    }
    function tampons(rect) {
      if (L.noms.b && C.type !== 'assembler') {
        var f = C.cadres[0];
        if (M.eq(f.w, f.h) && f.w[1] > 0) ctx.tampon('somme'); else if (M.eq(f.w, f.h) && f.w[1] < 0) ctx.tampon('difference'); else if (f.w[1] * f.h[1] < 0) ctx.tampon('conjugues');
      }
      if (C.type === 'assembler') ctx.tampon(C.paires.length ? 'paire' : 'factoriser');
      if (C.malin) ctx.tampon('malin');
      if (C.cadres && C.cadres.some(function (f) { return f.s < 0; })) ctx.tampon('rendre');
      if (C.type === 'assembler' && rect && rect.w && !M.eq(rect.w, rect.h) && (monome(rect.w) || monome(rect.h))) ctx.tampon('commun');   /* un côté d'un seul terme : 3x(x+2), pas (a+b)(a−b) */
    }
    function monome(l) { return (l[0] !== 0) + (l[1] !== 0) + (l[2] !== 0) === 1; }
    function montrerFacture(rect, maitre, n, min) {
      facture.innerHTML = '';
      facture.classList.add('on');
      var termes = poses.slice().sort(function (p, q) { return ordre(p.t) - ordre(q.t); }).map(function (p) { return etiq(p.t, L); });
      var brut = termes.map(function (t, i) { return (i && t[0] !== '-' ? '+' : '') + t; }).join('');
      var aire = aireCommande(C), h = '<h3>Facture de ' + A.esc(C.client || 'la commande') + '</h3>';
      if (L.fixe) {
        var vals = poses.map(function (p) { return M.val(p.t.w, { a: L.fixe.a, b: 0 }) * M.val(p.t.h, { a: L.fixe.a, b: 0 }) * p.t.s; }), tot = vals.reduce(function (a, b) { return a + b; }, 0);
        h += '<p class="mo-brut">' + A.m(brut) + '</p>';
        facture.innerHTML = h;
        var q = A.el('div', 'mo-malin');
        q.innerHTML = '<label>' + A.m(expressionCommande(C, L) + '=') + '</label>';
        var inp = A.el('input', '', null, { type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'Résultat de ' + expressionCommande(C, L).replace('^2', ' au carré').replace('\\times', 'fois') });
        var ok = A.bouton('Vérifier', 'pri', function () {
          var v = parseInt(inp.value.replace(/[\s\u202f.]/g, ''), 10);
          if (v === tot) {
            q.innerHTML = '<p class="mo-identite">' + A.m(expressionCommande(C, L) + '=' + fixeTxt(tot)) + '</p>';
            if (!q.__rate) { score += 80; A.eclat.compter(hScore, score - 80, score, 500); A.eclat.depuis(q, { n: 20, forme: 'etoile', couleurs: ['#e8c766', '#fff3c4'] }); A.eclat.texte(A.eclat.centre(q).x, A.eclat.centre(q).y, '+80 calcul malin'); }
            A.son.jouer('ok'); dire('De tête, grâce à l’identité ! Plus besoin de poser la multiplication.', 'fierte'); suivantBouton();
          } else {
            q.__rate = true; A.son.jouer('ko'); A.secouer(inp);
            var aide = q.querySelector('.mo-indice') || q.appendChild(A.el('p', 'mo-indice'));
            aide.innerHTML = A.fmt('Additionne la facture : $' + vals.map(function (x, i) { return (i && x >= 0 ? '+' : '') + fixeTxt(x).replace('-', '-'); }).join('') + '$.');
          }
        });
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok.click(); });
        q.appendChild(inp); q.appendChild(ok); facture.appendChild(q);
        setTimeout(function () { inp.focus(); }, 80);
        return;
      }
      var red = M.txtPoly(aire, L.noms);
      h += '<p class="mo-brut">' + A.m(brut) + '</p>' + (brut !== red ? '<p class="mo-reduit">' + A.m('=' + red) + '</p>' : '');
      var id = C.type === 'assembler' ? M.txtPoly(aire, L.noms) + '=' + M.txtCadre({ w: rect.w, h: rect.h }, L.noms) : expressionCommande(C, L) + '=' + red;
      if (expressionCommande(C, L) !== red || C.type === 'assembler') h += '<p class="mo-identite">' + A.m(id) + '</p>';
      /* côtés signés : on montre la lecture des côtés, somme des longueurs avec leurs signes */
      ((rect && rect.morceaux) || []).forEach(function (K) {
        if (!K.signe) return;
        h += '<p class="mo-signes">' + A.fmt('Côtés lus avec leurs signes : $' + M.txtCoteSigne(K.colonnes, L.noms) + '$ et $' + M.txtCoteSigne(K.rangees, L.noms) + '$.') + '</p>';
      });
      h += '<p class="mo-bilan">' + (maitre ? '<b>Recette du maître</b> : ' + n + ' carreau' + (n > 1 ? 'x' : '') + '.' : n + ' carreaux ; la recette la plus courte en utilise ' + min + '.') + '</p>';
      facture.innerHTML = h;
      var idEl = facture.querySelector('.mo-identite'); if (!A.reduit && idEl) { idEl.classList.add('tampon'); setTimeout(function () { A.son.jouer('tampon'); }, 650); }
      suivantBouton();
    }
    function voirFacture() { try { facture.scrollIntoView(window.innerWidth < 900 ? { block: 'center' } : { block: 'nearest' }); } catch (e) {} }
    function suivantBouton() {
      setTimeout(voirFacture, 120);
      var dernier = ci + 1 >= L.commandes.length;
      var b = A.bouton(dernier ? (libre ? 'Commande suivante' : 'Terminer le niveau') : 'Client suivant', 'pri grand mo-suivant', function () { b.remove(); suivant(); });
      facture.appendChild(b); setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) {} }, 50);
    }
    function suivant() {
      facture.classList.remove('on'); facture.innerHTML = '';
      enFacture = false; actions.hidden = false; if (tChrono) tChrono.pause = false;
      ci++;
      if (ci >= L.commandes.length) return finir(true);
      commande(true);
    }
    function finir(ok) {
      if (fini) return; fini = true; if (tChrono) { cancelAnimationFrame(tChrono.raf); }
      var tot = utilises.reduce(function (a, b) { return a + (b || 0); }, 0), trop = tot - an.total;
      var et = !ok ? 0 : trop <= 0 ? 3 : trop <= 3 ? 2 : 1;
      var bonusT = ok && chrono ? Math.round(restant) * 4 : 0, bonusC = ok ? Math.max(0, an.total + 4 - coups) * 5 : 0;
      score += bonusT + bonusC;
      var lignes = [];
      if (ok) {
        lignes.push(tot + (tot > 1 ? ' carreaux posés' : ' carreau posé') + ' ; la recette du maître en utilise ' + an.total + '.');
        if (bonusT) lignes.push('Bonus de temps : ' + bonusT + ' points.');
        if (bonusC) lignes.push('Bonus d’économie de coups : ' + bonusC + ' points.');
      } else lignes.push('Commandes livrées : ' + ci + ' sur ' + L.commandes.length + '.');
      ctx.fin({ reussi: ok, score: score, etoiles: et, titre: ok ? (et === 3 ? 'Commandes livrées, recette du maître !' : 'Commandes livrées !') : 'Le temps est écoulé', lignes: lignes, rejouer: function () { libreRejouer(); } });
    }
    function libreRejouer() { if (ctx.rejouer) ctx.rejouer(); }

    /* ----- chrono (en pause pendant la facture) ----- */
    function demarrerChrono() {
      if (!chrono) return;
      var t0 = performance.now(), dernier = t0;
      tChrono = { pause: false, raf: 0 };
      (function pas(t) {
        if (fini) return;
        var dt = (t - dernier) / 1000; dernier = t;
        if (!tChrono.pause && devisEl.hidden) restant -= dt;
        hChrono.textContent = fmtT(restant);
        var presse = restant < 20; hChrono.parentNode.classList.toggle('presse', presse);
        if (brume) brume.style.opacity = Math.max(0, Math.min(0.85, 1 - restant / chrono)).toFixed(3);
        if (presse && !demarrerChrono.dit) { demarrerChrono.dit = 1; dire(hasard(NIA.presse), 'surprise'); }
        if (restant <= 0) return echec();
        tChrono.raf = requestAnimationFrame(pas);
      })(t0);
    }
    function echec() {
      enFacture = true; choisir(null);
      A.son.jouer('oups'); dire(hasard(NIA.rate), 'surprise'); A.eclat.secouer(plan, 9);
      if (v3d) v3d.envol(); else poses.forEach(function (p, i) {
        var g = p.el, dx = (Math.random() - 0.5) * 120, rot = (Math.random() - 0.5) * 140;
        if (g.animate && !A.reduit) g.animate([{ transform: 'none' }, { transform: 'translate(' + dx * 0.3 + 'px,-30px) rotate(' + rot * 0.2 + 'deg)', offset: 0.2 }, { transform: 'translate(' + dx + 'px,900px) rotate(' + rot + 'deg)' }], { duration: 1300 + i * 60, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' });
      });
      timers.push(setTimeout(function () { finir(false); }, A.reduit ? 200 : 1500));
    }

    /* ----- une commande ----- */
    function commande(anime) {
      C = L.commandes[ci]; poses = []; histo = []; gTuiles.innerHTML = ''; gFant.innerHTML = ''; effGhost(); verifier.dits = {}; livre = null;
      cadres = C.type === 'assembler' ? [] : C.cadres;
      if (C.type === 'assembler') { C.sacStock = {}; for (var k2 in C.sac) C.sacStock[k2] = { t: C.sac[k2].t, n: C.sac[k2].n }; C.pairesPrises = 0; }
      bornesCommande();
      /* légende des segments retranchés : seulement si la commande en a */
      legende.__mode = null;
      if (C.type === 'assembler') { var fa = C.paires.length > 0; for (var k3 in C.sac) if (C.sac[k3].t.s < 0) fa = true; legende.hidden = !fa; if (fa) legendeMoins(null, true); }
      else legende.hidden = !cadres.some(function (f) { return aMoins(f.w) || aMoins(f.h); });
      var ex = expressionCommande(C, L);
      ticket.innerHTML = '<div class="mo-client"><span class="mo-avatar f-' + ['a2', 'ab', 'b2'][ci % 3] + '" aria-hidden="true">' + A.esc((C.client || 'N')[0]) + '</span><span><b>' + A.esc(C.client || 'Client') + '</b><small>' + (C.type === 'assembler' ? 'apporte ses carreaux' : C.malin ? 'calcul malin' : 'commande') + '</small></span></div>' +
        '<p class="mo-dit">' + A.fmt(C.dit || (C.type === 'assembler' ? 'Forme un rectangle avec tous mes carreaux.' : C.malin ? 'Pave, puis calcule de tête :' : C.cadres.length > 1 ? 'Les deux mosaïques, et la facture totale :' : 'Il me faut cette surface :')) + '</p>' +
        '<p class="mo-expr">' + A.m(ex) + '</p>';
      if (anime && !A.reduit) { ticket.classList.remove('arrive'); void ticket.offsetWidth; ticket.classList.add('arrive'); A.son.jouer('piece'); }
      hFile.innerHTML = L.commandes.map(function (c, i) { return '<i class="' + (i < ci ? 'f' : i === ci ? 'c' : '') + '"></i>'; }).join('');
      hFile.setAttribute('aria-label', 'Commande ' + (ci + 1) + ' sur ' + L.commandes.length);
      dessinerStock(); dessiner(); majRegle();
      A.annoncer((C.client || 'Client') + ' : ' + ex.replace(/\^2/g, ' au carré').replace(/\\times/g, ' fois'));
      ouvrirDevis();
    }

    /* ----- v4 : la vue en relief ----- */
    var v3d = null, v3dMort = false, idT = 0;
    function sync3d() {
      if (!v3d || !C) return;
      v3d.sync({ bornes: { x0: vue.x0 * U, y0: vue.y0 * U, w: vue.w * U, h: vue.h * U },
        cadres: cadres.map(function (f) { return { x: M.val(f.x, P) * U, y: M.val(f.y, P) * U, w: M.val(f.w, P) * U, h: M.val(f.h, P) * U, s: f.s, fait: !!livre }; }),
        tuiles: poses.map(function (p) { return { id: p.id, x: M.val(p.x, P) * U + 1.2, y: M.val(p.y, P) * U + 1.2, w: Math.max(1, M.val(p.t.w, P) * U - 2.4), h: Math.max(1, M.val(p.t.h, P) * U - 2.4), fam: M.famille(p.t), fantome: p.t.s < 0, el: p.el }; }) });
    }
    /* vue inclinée : chaque étiquette (carreaux, repères, mentions) est redressée face à l'écran, à la taille qu'elle a
       en vue de face : on lui applique l'inverse de la dérivée locale de la projection, autour de son centre */
    function redresser() {
      var incl = v3d && v3d.incline();
      [].forEach.call(svg.querySelectorAll('text.eti, text.mo-reg-eti, text.mo-rendre, text.mo-expl-eti'), function (e) {
        if (!incl) { if (e.__red) { e.removeAttribute('transform'); e.__red = false; } return; }
        var x = +e.getAttribute('x'), y = +e.getAttribute('y'), fs = +(e.getAttribute('font-size') || 0);
        if (e.classList.contains('eti') || e.classList.contains('mo-expl-eti')) y -= fs * 0.34; 
        var g = e.closest('.mo-tuile'), j;
        j = v3d.jac(x, y); if (!j) return;
        var det = j[0] * j[3] - j[1] * j[2]; if (Math.abs(det) < 1e-9) return;
        var kl = Math.sqrt(Math.abs(det)) / j[4], f = Math.max(0.85, Math.min(1.6, kl)) * j[4] / det;
        var m = [j[3] * f, -j[2] * f, -j[1] * f, j[0] * f];
        e.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') matrix(' + m.map(function (q) { return q.toFixed(5); }).join(' ') + ' 0 0) translate(' + (-x).toFixed(2) + ' ' + (-y).toFixed(2) + ')');
        e.__red = true;
      });
    }
    /* point de l'établi visé par le pointeur : en vue inclinée, par l'homographie exacte de la vue 3D */
    function ptPlan(cx, cy) { var p = v3d && v3d.incline() ? v3d.pt(cx, cy) : null; return p || A.ptSVG(svg, cx, cy); }
    /* commandes de la vue (dans la barre du haut de l'établi, seulement en 3D) */
    var ICV = {
      face: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="4.5" width="15" height="15" rx="1.5"/><path d="M4.5 12h15M12 4.5v15" opacity=".5"/></svg>',
      persp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 6h9l4 13h-17z"/><path d="M5.6 12.5h12.8M12 6v13" opacity=".5"/></svg>',
      plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7h8l3.5 11h-15z"/><path d="M12 1.5v4M10 3.5l2-2 2 2"/></svg>',
      moins: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="8" width="14" height="11" rx="1"/><path d="M12 6V1.5M10 4l2 2 2-2"/></svg>',
      gauche: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M7.5 2.5v4.6H3"/></svg>',
      droite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M16.5 2.5v4.6H21"/></svg>'
    };
    var vueBarre = A.el('div', 'mo-vue3d', '', { role: 'group', 'aria-label': 'Angle de vue de l’établi' }); vueBarre.hidden = true;
    var bFace = A.bouton(ICV.face + '<span class="mo-vue-txt">De face</span>', 'mo-vue-b mo-vue-face', function () { if (!v3d) return; var f = !v3d.vue().face; v3d.face(f, true); A.annoncer(f ? 'Vue de face, à plat.' : 'Vue en perspective.'); }, { 'aria-pressed': 'false' });
    var bIncl = A.bouton(ICV.plus + '<span class="at-vh">Incliner davantage</span>', 'mo-vue-b', function () { regVue(function (v) { return { incl: v.incl + 8 }; }); }, { title: 'Incliner davantage' });
    var bRed = A.bouton(ICV.moins + '<span class="at-vh">Redresser</span>', 'mo-vue-b', function () { regVue(function (v) { return { incl: v.incl - 8 }; }); }, { title: 'Redresser' });
    var bTg = A.bouton(ICV.gauche + '<span class="at-vh">Tourner vers la gauche</span>', 'mo-vue-b mo-vue-rot', function () { regVue(function (v) { return { rot: v.rot + 10, incl: v.face ? 24 : v.incl }; }); }, { title: 'Tourner vers la gauche' });
    var bTd = A.bouton(ICV.droite + '<span class="at-vh">Tourner vers la droite</span>', 'mo-vue-b mo-vue-rot', function () { regVue(function (v) { return { rot: v.rot - 10, incl: v.face ? 24 : v.incl }; }); }, { title: 'Tourner vers la droite' });
    [bFace, bRed, bIncl, bTg, bTd].forEach(function (b) { vueBarre.appendChild(b); });
    hud.insertBefore(vueBarre, hFile);
    function regVue(f) { if (!v3d) return; var v = v3d.vue(), nv = f(v); v3d.regler(nv, true); var r = Object.assign({}, v, nv); A.annoncer(r.incl < 0.5 && Math.abs(r.rot) < 0.5 ? 'Vue de face.' : 'Vue inclinée de ' + Math.round(Math.max(0, Math.min(56, r.incl))) + ' degrés.'); }
    function majVueBarre(v) {
      if (!v) return;
      bFace.setAttribute('aria-pressed', v.face ? 'true' : 'false');
      bFace.innerHTML = (v.face ? ICV.persp + '<span class="mo-vue-txt">De face</span>' : ICV.face + '<span class="mo-vue-txt">De face</span>');
      bFace.title = v.face ? 'Vue de face (à plat) : revenir à la perspective' : 'Passer en vue de face, à plat';
      bRed.disabled = v.incl < 0.5; bIncl.disabled = v.incl > 55.5;
    }
    function init3d() {
      if (v3d || !A.vue3d || !A.vue3d.actif() || !window.Mosaique3D) return;
      v3dMort = false;
      window.Mosaique3D.creer({ hote: plan, svg: svg, monde: ctx.monde || 0, etabli: function () { return (ctx.choix || {}).etabli; }, annule: function () { return v3dMort || fini; },
        surVue: function (v, k) {
          majVueBarre(Object.assign({ face: v.incl < 0.05 && Math.abs(v.rot) < 0.05 && Math.abs(v.zoom - 1) < 0.002 }, v));
          redresser();
        },
        surGeste: function (v) { A.annoncer('Vue inclinée de ' + Math.round(v.incl) + ' degrés.'); },
        /* le contexte WebGL est perdu (pilote, mémoire) : on repasse en 2D sans rien perdre de la partie */
        perdu: function () {
          quitter3d(); A.annoncer('La vue en relief s’est interrompue : vue à plat.');
          var sg = document.querySelector('.mo-seg'); if (sg) { sg.firstChild.classList.add('on'); sg.lastChild.classList.remove('on'); }   /* la bascule montre ce qui est affiché */
        } }).then(function (V) {
        if (!V) return; if (v3dMort || fini) { V.detruire(); return; }
        v3d = V; z.classList.add('mo-3d'); vueBarre.hidden = false; sync3d(); majVueBarre(V.vue());
        V.gestes(function (ev) { return !choisi && !glisse && !enFacture && !fini && !(ev.target.closest && ev.target.closest('.mo-tuile.posee')); });
      });
    }
    function quitter3d() { v3dMort = true; if (v3d) { v3d.detruire(); v3d = null; } redresser(); z.classList.remove('mo-3d'); vueBarre.hidden = true; poses.forEach(function (p) { p.el.removeAttribute('transform'); p.el.style.opacity = ''; }); }
    function sur3d(e) { if (e.detail && e.detail.actif) { v3dMort = false; init3d(); } else quitter3d(); }
    function surTheme() { if (v3d) { v3d.couleurs(); v3d.etabli(); } }
    document.addEventListener('atelier-3d', sur3d); document.addEventListener('atelier-theme', surTheme);

    /* ----- v4 : le devis (pronostic) et le diagnostic de l'erreur ----- */
    var devisCourant = null, explication = null;
    function devisPour() {
      if (libre || L.fixe || !C) return null;
      var tous = ctx.mode === 'cible', premier = ci === 0 && (ctx.mode !== 'campagne' || (N.rang || 0) >= 2);
      if (!tous && !premier) return null;
      return M.devis(C, L, ctx.cible);
    }
    function ouvrirDevis() {
      var d = devisPour(); devisCourant = d;
      if (!d) { z.classList.remove('devis-ouvert'); devisEl.hidden = true; stockEl.hidden = false; aide.hidden = false; actions.hidden = false; majRegle(); return; }
      stockEl.hidden = true; aide.hidden = true; regle.hidden = true; actions.hidden = true; devisEl.hidden = false; z.classList.add('devis-ouvert');
      if (tChrono) tChrono.pause = true;
      var erreurs = 0, vus = {}, boutonJuste = null;
      devisEl.innerHTML = '<p class="mo-devis-q"><b>' + A.esc(d.question) + '</b>' + (d.expression ? '<span>' + A.m(d.expression) + '</span>' : '') + '</p>';
      var g = A.el('div', 'mo-devis-ops');
      d.options.forEach(function (o) {
        var b = A.bouton(A.m(o.tex), 'mo-devis-op', function () {
          if (b.disabled) return;
          if (!o.t) {
            A.son.jouer('ok'); b.classList.add('juste'); [].forEach.call(g.children, function (x) { x.disabled = true; });
            if (!erreurs) { score += 50; A.eclat.compter(hScore, score - 50, score, 400); var r0 = b.getBoundingClientRect(); A.eclat.texte(r0.left + r0.width / 2, r0.top, '+50 devis juste'); }
            d.options.forEach(function (q) { if (q.t && !vus[q.t]) { vus[q.t] = 1; ctx.reussite && ctx.reussite(q.t); } });
            dire(erreurs ? 'C’est ça. Maintenant, pave : la mosaïque va le confirmer.' : 'Devis juste ! Pave la commande : la mosaïque va le confirmer.', 'joie');
            timers.push(setTimeout(fermerDevis, A.reduit ? 50 : 650));
            return;
          }
          erreurs++; vus[o.t] = 1; b.disabled = true; b.classList.add('revoir'); A.son.jouer('ko'); A.secouer(b);
          var r = ctx.erreur ? ctx.erreur(o.t) : { recurrente: false }, E = M.ERREURS[o.t];
          expliquer(o, d);
          dire('', 'reflexion', null, '<b>' + A.fmt(E.nom) + '.</b> ' + A.fmt(E.explication) + ' ' + ecarts(o, d) + (r.recurrente ? '<span class="v4-recurrente">Cette erreur revient : à la fin du niveau, je te propose une séance ciblée.</span>' : ''));
          if (erreurs >= 2 && boutonJuste) boutonJuste.classList.add('indice');
        }, { 'aria-label': 'Option : ' + o.tex.replace(/\^2/g, ' au carré').replace(/-/g, ' moins ').replace(/\+/g, ' plus ') });
        b.__tex = o.tex; if (!o.t) boutonJuste = b; g.appendChild(b);
      });
      devisEl.appendChild(g);
      devisEl.appendChild(A.el('p', 'mo-devis-aide', 'Choisis avant de paver : chaque mauvaise réponse correspond à une erreur précise, et Nia te montre laquelle sur la figure.'));
      setTimeout(function () { try { g.firstChild.focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
    function fermerDevis() { z.classList.remove('devis-ouvert'); devisEl.hidden = true; devisEl.innerHTML = ''; stockEl.hidden = false; aide.hidden = false; actions.hidden = false; majRegle(); devisCourant = null; explication = null; gExpl.innerHTML = ''; if (tChrono && !enFacture) tChrono.pause = false; var b = stockEl.querySelector('button:not(.vide)'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }
    /* monômes où l'option diffère de la bonne réponse, en mots */
    function ecarts(o, d) {
      var keys = {}, k, out = [];
      for (k in d.poly) keys[k] = 1; for (k in o.poly || {}) keys[k] = 1;
      Object.keys(keys).forEach(function (k2) {
        var a = (o.poly || {})[k2] || 0, b = d.poly[k2] || 0; if (a === b) return;
                var tx = function (c) { var p = {}; p[k2] = c; return c ? M.txtPoly(p, L.noms) : '0'; };
        out.push('ta réponse donne $' + tx(a) + '$, la figure donne $' + tx(b) + '$');
      });
      return out.length ? A.fmt('Sur la figure : ' + out.join(' ; ') + '.') : '';
    }
    /* l'erreur montrée sur la figure : les cases dont le monôme diffère clignotent en ambre */
    function expliquer(o, d) {
      var diff = {}; for (var k in d.poly) diff[k] = 1; for (k in o.poly || {}) diff[k] = 1;
      Object.keys(diff).forEach(function (k2) { if (((o.poly || {})[k2] || 0) === (d.poly[k2] || 0)) delete diff[k2]; });
      var cel;
      if (C.type === 'assembler') {
        if (!o.w) { explication = null; gExpl.innerHTML = ''; return; }
        var cad = { w: o.w, h: o.h, s: 1, x: [0, 0, 0], y: [0, 0, 0] };
        cel = M.cellulesExplication({ type: 'paver', cadres: [cad] }, L);
        explication = function () { dessinerExpl(cel, diff, [cad]); };
      } else { cel = M.cellulesExplication(C, L); explication = function () { dessinerExpl(cel, diff, null); }; }
      explication(); redresser();
    }
    function dessinerExpl(cel, diff, cadresV) {
      gExpl.innerHTML = '';
      (cadresV || []).forEach(function (f) { var w = M.val(f.w, P) * U, h = M.val(f.h, P) * U; A.svg('rect', { x: M.val(f.x, P) * U, y: M.val(f.y, P) * U, width: Math.max(0, w), height: Math.max(0, h), class: 'mo-expl-cadre' }, gExpl); });
      cel.forEach(function (c, i) {
        var x = M.val(c.x, P) * U, y = M.val(c.y, P) * U, w = M.val(c.w, P) * U, h = M.val(c.h, P) * U, faux = !!diff[c.cle];
        var g = A.svg('g', { class: 'mo-expl-cel' + (faux ? ' faux' : '') }, gExpl); g.style.setProperty('--i', i);
        A.svg('rect', { x: x + 3, y: y + 3, width: Math.max(0, w - 6), height: Math.max(0, h - 6), rx: 4 }, g);
        /* (px)² : le carreau contient p × p carreaux x² */
        if (faux && c.cle === '2,0' && Math.abs(c.w[0]) > 1) { var n = Math.abs(c.w[0]); for (var q = 1; q < n; q++) { A.svg('line', { x1: x + w * q / n, x2: x + w * q / n, y1: y + 3, y2: y + h - 3, class: 'mo-expl-sub' }, g); A.svg('line', { y1: y + h * q / n, y2: y + h * q / n, x1: x + 3, x2: x + w - 3, class: 'mo-expl-sub' }, g); } }
        var mono = {}; mono[c.cle] = c.coef;
        var fs = Math.max(13, Math.min(30, Math.min(w, h) * 0.3));
        var t = A.svg('text', { x: x + w / 2, y: y + h / 2 + fs * 0.34, 'text-anchor': 'middle', 'font-size': fs.toFixed(1), class: 'mo-expl-eti' }, g); t.innerHTML = svgM(M.txtPoly(mono, L.noms));
      });
    }

    /* ----- démonstration (entraînement libre) : la recette du maître, carreau par carreau ----- */
    function demonstration() {
      if (!an.choix || enFacture) return;
      vider(); histo = [];
      var sol = an.choix[ci].pose, i = 0;
      (function un() {
        if (i >= sol.length || enFacture || fini) return;
        var t = sol[i++], k3 = M.cleTuile(t.w, t.h, t.s), S = stockCourant();
        if (!S[k3]) { var kr = M.cleTuile(t.h, t.w, t.s); k3 = kr; }
        if (C.type === 'assembler' && (!S[k3] || S[k3].n <= 0) && C.paires.length) { var pb = stockEl.querySelector('.mo-paire'); if (pb) pb.click(); }
        if (S[k3] && S[k3].n > 0) poser(k3, { x: t.x, y: t.y, w: t.w, h: t.h, o: false }, null);
        timers.push(setTimeout(un, A.reduit ? 30 : 420));
      })();
    }
    ctx.demonstration = demonstration;

    /* ----- départ ----- */
    majLettres();
    bPivot.disabled = true;
    if (ctx.ligne && !libre) dire(ctx.ligne.t, ctx.ligne.qui === 'Brouillon' ? 'joie' : 'calme', ctx.ligne.qui, '<span class="v4-intro">' + A.fmt(L.intro || hasard(NIA.debut)) + '</span>');
    else dire(L.intro || hasard(NIA.debut), 'calme');
    commande(true);
    demarrerChrono();
    init3d();
    return function () {
      fini = true; finGlisse(); if (tChrono) cancelAnimationFrame(tChrono.raf); if (stopResp) stopResp();
      timers.forEach(clearTimeout); clearTimeout(verifT);
      document.removeEventListener('keydown', clavierGlobal);
      document.removeEventListener('atelier-3d', sur3d); document.removeEventListener('atelier-theme', surTheme); quitter3d();
      if (roPlan) roPlan.disconnect();
    };
  }

  /* ═════════════ entraînement libre : toutes les notions, sans rien débloquer ═════════════ */
  var FAMILLES = [
    { id: 'ab', nom: '$(a+b)^2$ en lettres', f: function () { return { noms: { a: 'a', b: 'b' }, commandes: [{ client: 'Nia', cadres: ['a+b|a+b'] }], stock: ['a|a:*', 'a|b:*', 'b|b:*'] }; } },
    { id: 'amb', nom: '$(a-b)^2$ en lettres', f: function () { return { noms: { a: 'a', b: 'b' }, commandes: [{ client: 'Nia', cadres: ['a-b|a-b'] }], stock: ['a|a:*', '-a|b:*', 'b|b:*', '-b|b:*', 'a|b:*'] }; } },
    { id: 'conj', nom: '$(a+b)(a-b)$ en lettres', f: function () { return { noms: { a: 'a', b: 'b' }, commandes: [{ client: 'Nia', cadres: ['a+b|a-b'] }], stock: ['a|a:*', 'a|b:*', '-a|b:*', 'b|b:*', '-b|b:*'] }; } },
    { id: 'sq', nom: 'Carré d’une somme', p: true, f: function (p, q) { var X = (p > 1 ? p : '') + 'x'; return { commandes: [{ client: 'Nia', cadres: [X + '+' + q + '|' + X + '+' + q] }], stock: [X + '|' + X + ':*', X + '|' + q + ':*', q + '|' + q + ':*', 'x|x:*', 'x|1:*', '1|1:*'] }; } },
    { id: 'sqm', nom: 'Carré d’une différence', p: true, f: function (p, q) { var X = (p > 1 ? p : '') + 'x'; return { commandes: [{ client: 'Nia', cadres: [X + '-' + q + '|' + X + '-' + q] }], stock: [X + '|' + X + ':*', '-' + X + '|' + q + ':*', q + '|' + q + ':*', '-' + q + '|' + q + ':*', '-x|1:*', '1|1:*'] }; } },
    { id: 'cj', nom: 'Somme fois différence', p: true, f: function (p, q) { var X = (p > 1 ? p : '') + 'x'; return { commandes: [{ client: 'Nia', cadres: [X + '+' + q + '|' + X + '-' + q] }], stock: [X + '|' + X + ':*', X + '|' + q + ':*', '-' + X + '|' + q + ':*', '-' + q + '|' + q + ':*', q + '|' + q + ':*'] }; } },
    { id: 'fa', nom: 'Factoriser (rectangle)', p: true, f: function (p, q) { var X = (p > 1 ? p : '') + 'x'; return { commandes: [{ type: 'assembler', client: 'Nia', sac: [X + '|' + X + ':1', X + '|' + q + ':2', q + '|' + q + ':1'] }] }; } },
    { id: 'fd', nom: 'Factoriser une différence de carrés', p: true, f: function (p, q) { var X = (p > 1 ? p : '') + 'x'; return { commandes: [{ type: 'assembler', client: 'Nia', sac: [X + '|' + X + ':1', '-' + q + '|' + q + ':1'], paires: [X + '|' + q] }] }; } },
    { id: 'mal', nom: 'Calcul malin', p: false, f: function (p, q) { return { fixe: { a: 100 }, commandes: [{ client: 'Nia', malin: { kind: '+', e: q, base: 100 }, cadres: ['x+' + q + '|x+' + q] }, { client: 'Nia', malin: { kind: 'c', e: q, base: 100 }, cadres: ['x-' + q + '|x+' + q] }], stock: ['x|x:*', 'x|' + q + ':*', '-x|' + q + ':*', q + '|' + q + ':*', '-' + q + '|' + q + ':*'] }; } }
  ];
  function libre(ctx) {
    var z = ctx.zone; z.classList.add('mo-libre');
    var barre = A.el('div', 'mo-libre-barre'), sous = A.el('section', 'v3-partie mo-sous');
    var etat = { f: FAMILLES[3], p: 1, q: 3 }, net = null;
    var sel = A.el('div', 'mo-fams', '', { role: 'radiogroup', 'aria-label': 'Notion à travailler' });
    FAMILLES.forEach(function (F) {
      var b = A.bouton(A.fmt(F.nom), 'mo-fam', function () { etat.f = F; maj(); lancer(); }, { role: 'radio' });
      b.__f = F; sel.appendChild(b);
    });
    var reg = A.el('div', 'mo-reglages');
    var cp = A.curseur({ nom: 'k', couleur: 'a', min: 1, max: 3, pas: 1, valeur: 1, change: function (v) { etat.p = v; }, fin: lancer, aria: 'Coefficient de x' });
    var cq = A.curseur({ nom: 'n', couleur: 'b', min: 1, max: 9, pas: 1, valeur: 3, change: function (v) { etat.q = v; }, fin: lancer, aria: 'Nombre' });
    reg.appendChild(A.el('p', 'mo-reg-leg', A.fmt('Commande : $k$ fois $x$, et le nombre $n$.')));
    reg.appendChild(cp.el); reg.appendChild(cq.el);
    var bDemo = A.bouton('Montrer la recette du maître', 'or', function () { if (sous.__ctx && sous.__ctx.demonstration) sous.__ctx.demonstration(); });
    var bNew = A.bouton('Nouvelle commande', '', lancer);
    var act = A.el('div', 'mo-libre-act'); act.appendChild(bNew); act.appendChild(bDemo); reg.appendChild(act);
    barre.appendChild(sel); barre.appendChild(reg);
    z.appendChild(barre); z.appendChild(sous);
    function maj() { [].forEach.call(sel.children, function (b) { b.setAttribute('aria-checked', b.__f === etat.f ? 'true' : 'false'); b.classList.toggle('pris', b.__f === etat.f); }); reg.classList.toggle('sans-p', !etat.f.p); reg.classList.toggle('sans-q', etat.f.p == null && etat.f.id !== 'mal'); }
    function lancer() {
      if (net) net();
      sous.innerHTML = ''; sous.className = 'v3-partie mo-sous';
      /* les commandes reprises des DS, rattrapages ou DM sont sautées : on prend le nombre suivant */
      var N, q0 = etat.q;
      for (var essai = 0; essai < 9; essai++) {
        N = etat.f.f(etat.p, etat.q); N.id = 'libre'; N.titre = 'Entraînement'; N.noms = N.noms || { a: 'x' };
        if (!M.niveauExclu(M.lireNiveau(N))) break;
        etat.q = etat.q % 9 + 1;
      }
      if (etat.q !== q0) cq.fixer(etat.q, true);
      var c2 = { niveau: N, mode: 'libre', zone: sous, choix: ctx.choix, tampon: ctx.tampon, fin: function (res) { A.toast('Commande réussie ! Tu peux en demander une autre.'); setTimeout(lancer, 1200); }, rejouer: lancer };
      sous.__ctx = c2;
      net = partie(c2);
    }
    maj(); lancer();
    return function () { if (net) net(); };
  }

  /* ═════════════ vitrine de l'accueil : la mosaïque qui respire ═════════════ */
  function vitrine(el) {
    var s = A.svg('svg', { viewBox: '0 0 400 440', role: 'img', 'aria-label': 'Un carré de côté a + b pavé par a², deux fois ab et b², qui change de taille sans jamais se déchirer' }, el);
    var g = A.svg('g', {}, s), parts = [];
    [['a2', 'a^2'], ['ab', 'ab'], ['ab', 'ab'], ['b2', 'b^2']].forEach(function (d) {
      var t = A.svg('g', { class: 'mo-tuile f-' + d[0] }, g), c = A.svg('rect', { class: 'corps', rx: 6 }, t), r = A.svg('rect', { class: 'reflet', rx: 4 }, t), e = A.svg('text', { class: 'eti', 'text-anchor': 'middle' }, t);
      e.innerHTML = svgM(d[1]);
      parts.push({ c: c, r: r, e: e });
    });
    var cad = A.svg('rect', { class: 'mo-vit-cadre', rx: 8 }, g);
    var fo = A.svg('foreignObject', { x: 0, y: 392, width: 400, height: 48 }, s);
    fo.innerHTML = '<div xmlns="http://www.w3.org/1999/xhtml" class="mo-vit-id">' + A.m('(a+b)^2=a^2+2ab+b^2') + '</div>';
    var stop = false, t0 = performance.now(), raf = 0;
    function place(a, b) {
      var S = 360 / (a + b), ox = 20 + (360 - (a + b) * S) / 2, oy = 16, A_ = a * S, B_ = b * S;
      var R = [[ox, oy, A_, A_], [ox + A_, oy, B_, A_], [ox, oy + A_, A_, B_], [ox + A_, oy + A_, B_, B_]];
      R.forEach(function (q, i) { var p = parts[i]; A.attr(p.c, { x: q[0] + 2, y: q[1] + 2, width: q[2] - 4, height: q[3] - 4 }); A.attr(p.r, { x: q[0] + 6, y: q[1] + 6, width: Math.max(0, q[2] - 12), height: Math.min(12, q[3] * 0.18) });
        var fs = Math.max(14, Math.min(44, Math.min(q[2], q[3]) * 0.34)); A.attr(p.e, { x: q[0] + q[2] / 2, y: q[1] + q[3] / 2 + fs * 0.34, 'font-size': fs }); });
      A.attr(cad, { x: ox, y: oy, width: (a + b) * S, height: (a + b) * S });
    }
    (function pas(t) {
      if (stop) return;
      var u = (t - t0) / 1000;
      place(5 + 2.2 * Math.sin(u * 0.9), 2.6 + 1.4 * Math.sin(u * 0.63 + 1));
      if (!A.reduit && !document.hidden) raf = requestAnimationFrame(pas); else if (!A.reduit) setTimeout(function () { raf = requestAnimationFrame(pas); }, 500);
    })(t0);
    return function () { stop = true; cancelAnimationFrame(raf); };
  }

  /* ═════════════ cosmétiques ═════════════ */
  function pastille(c1, c2, c3) { return '<svg viewBox="0 0 30 30"><rect width="18" height="18" fill="' + c1 + '"/><rect x="18" width="12" height="18" fill="' + c2 + '"/><rect y="18" width="18" height="12" fill="' + c2 + '"/><rect x="18" y="18" width="12" height="12" fill="' + c3 + '"/></svg>'; }
  var EMAUX = [
    { id: 'atelier', type: 'email', nom: 'Émaux de l’atelier', etoiles: 0, pastille: pastille('#f08bd3', '#a7b2d4', '#5fd3a0') },
    { id: 'celadon', type: 'email', nom: 'Céladon', etoiles: 6, pastille: pastille('#8fd3c3', '#c9d6cf', '#e5d38a') },
    { id: 'cobalt', type: 'email', nom: 'Cobalt', etoiles: 15, pastille: pastille('#6f8cff', '#c3cdf2', '#f3c96b') },
    { id: 'aurore', type: 'email', nom: 'Aurore', etoiles: 28, pastille: pastille('#ffb38a', '#d7b9f0', '#9fe0e8') },
    { id: 'or', type: 'email', nom: 'Feuille d’or', etoiles: 60, pastille: pastille('#e8c766', '#b9a56a', '#fff0b8') },
    { id: 'joints', type: 'etabli', nom: 'Joints clairs', etoiles: 0, pastille: '<svg viewBox="0 0 30 30"><rect width="30" height="30" fill="#dfe5f2"/><path d="M0 10h30M0 20h30M10 0v30M20 0v30" stroke="#b6c1da"/></svg>' },
    { id: 'ardoise', type: 'etabli', nom: 'Ardoise', etoiles: 10, pastille: '<svg viewBox="0 0 30 30"><rect width="30" height="30" fill="#2b3446"/><path d="M0 15h30M15 0v30" stroke="#465269"/></svg>' },
    { id: 'terrazzo', type: 'etabli', nom: 'Terrazzo', etoiles: 22, pastille: '<svg viewBox="0 0 30 30"><rect width="30" height="30" fill="#e9e6ee"/><circle cx="7" cy="8" r="2.4" fill="#f08bd3"/><circle cx="20" cy="12" r="1.8" fill="#5fd3a0"/><circle cx="12" cy="22" r="2" fill="#a7b2d4"/><circle cx="24" cy="24" r="1.4" fill="#e8c766"/></svg>' },
    { id: 'millimetre', type: 'etabli', nom: 'Papier millimétré', etoiles: 40, pastille: '<svg viewBox="0 0 30 30"><rect width="30" height="30" fill="#f6fbff"/><path d="M0 5h30M0 10h30M0 15h30M0 20h30M0 25h30M5 0v30M10 0v30M15 0v30M20 0v30M25 0v30" stroke="#a6d0f0" stroke-width=".6"/></svg>' }
  ];
  function appliquer(ch) { var d = document.documentElement; d.setAttribute('data-mo-email', ch.email || 'atelier'); d.setAttribute('data-mo-etabli', ch.etabli || 'joints'); }

  A.campagne({
    id: 'mosaique', prefixe: 'MOS', dJour: 9,
    titre: 'Mosaïque', sousTitre: 'Seconde, chapitre 1 : identités remarquables',
    accroche: 'Des clients commandent des surfaces. Pave-les avec un stock limité de carreaux : la recette la plus courte, c’est l’identité remarquable.',
    retour: { href: '/jeux/seconde-ch1/', texte: 'Jeux du chapitre' },
    mondes: window.MosaiqueMondes, jouer: partie, generer: M.generer, libre: libre, vitrine: vitrine,
    histoire: window.HistoireCh1 ? window.HistoireCh1.mosaique : null, annee: window.HistoireCh1 || null,
    diag: window.SigmaDiagnostic ? window.SigmaDiagnostic.creer({ id: 'mosaique', types: M.ERREURS }) : null, cibler: M.cibler,
    cosmetiques: EMAUX, nomsTypes: { email: 'Émaux des carreaux', etabli: 'Établi' }, appliquer: appliquer,
    tampons: [
      { id: 'somme', nom: 'Carré d’une somme', html: A.m('(a+b)^2') }, { id: 'difference', nom: 'Carré d’une différence', html: A.m('(a-b)^2') },
      { id: 'conjugues', nom: 'Somme fois différence', html: A.m('(a+b)(a-b)') }, { id: 'factoriser', nom: 'Factoriser', html: A.m('a^2+2ab+b^2') },
      { id: 'paire', nom: 'Paire nulle', html: A.m('a^2-b^2') }, { id: 'commun', nom: 'Facteur commun', html: A.m('ka+kb') },
      { id: 'rendre', nom: 'Signe moins devant', html: A.m('-(a-b)^2') }, { id: 'malin', nom: 'Calcul malin', html: A.m('101^2') }
    ],
    source: 'Jeu original sous licence CC BY-SA 3.0, d’après le cours de Seconde (BO n° 14 du 2 avril 2026). Aucune donnée personnelle : la progression reste sur cet appareil.'
  });
  /* bascule 2D / 3D de la barre du haut : les deux modes sont écrits, celui qui est affiché est surligné */
  (function () {
    var b = document.querySelector('.v4-bascule3d'); if (!b || !A.vue3d) return;
    var seg = A.el('span', 'mo-seg', '<span class="mo-seg-2d">2D</span><span class="mo-seg-3d">3D</span>', { 'aria-hidden': 'true' });
    b.appendChild(seg); b.classList.add('mo-bascule');
    function maj() { var on = A.vue3d.actif(); seg.firstChild.classList.toggle('on', !on); seg.lastChild.classList.toggle('on', on); }
    maj(); document.addEventListener('atelier-3d', function () { setTimeout(maj, 0); });
  })();
})();
