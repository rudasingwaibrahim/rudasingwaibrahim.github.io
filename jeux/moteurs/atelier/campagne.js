/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — L'atelier · module « campagne » (v3) : la boucle qui donne envie de revenir.
   Accueil, carte des mondes (niveaux, boss), défi du jour (même graine pour toute la classe,
   déterministe par la date), mode sans fin (niveaux générés), code de défi partageable
   (graine + score, sans serveur), records et collection sur l'appareil, entraînement libre
   (tout le contenu mathématique, sans rien exiger), déblocages cosmétiques par étoiles.
   A.campagne({ id, prefixe, titre, accroche, retour, mondes:[{ nom, resume, niveaux:[{ id, titre, boss }] }],
     jouer(ctx) → nettoyage, generer(graine, d) → niveau, libre(ctx) → nettoyage, vitrine(el) → nettoyage,
     cosmetiques:[{ id, type, nom, etoiles, pastille }], appliquer(choix), tampons:[{ id, nom, html }], dJour })
   ctx = { niveau, mode:'campagne'|'jour'|'sansfin'|'defi'|'libre', zone, fin(res), dire(t, humeur), tampon(id), choix }
   res = { reussi, score, etoiles, titre, lignes:[html], rejouer } — progression : localStorage « sigma-jeux-v3 » (try/catch).
   v4 : J.histoire (scènes d'ouverture, de boss et de fin de monde, répliques), J.diag + J.cibler (erreurs récurrentes →
   séance ciblée de niveaux générés), écrans « L'atelier de Nia » et « Mes points à travailler », bascule 3D / 2D.
   ctx (v4) += { ligne, erreur(type) → { recurrente }, reussite(type), vue3d }
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier, doc = document;
  var CLE = 'sigma-jeux-v3';
  function lireTout() { try { return JSON.parse(localStorage.getItem(CLE) || '{}') || {}; } catch (e) { return {}; } }
  function ecrireTout(s) { try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} }

  /* ---------- codes de défi : PREFIXE-GGGGGGGDK-SCORE (graine 32 bits en base 32, difficulté, clé de contrôle) ---------- */
  var B32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  function b32(n, l) { var s = ''; for (var i = 0; i < l; i++) { s = B32[n % 32] + s; n = Math.floor(n / 32); } return s; }
  function deB32(s) { var n = 0; for (var i = 0; i < s.length; i++) { var k = B32.indexOf(s[i]); if (k < 0) return NaN; n = n * 32 + k; } return n; }
  A.codeDefi = {
    faire: function (prefixe, graine, d, score) {
      var corps = b32(graine >>> 0, 7) + B32[Math.max(1, Math.min(31, d))];
      return prefixe + '-' + corps + B32[A.fnv(prefixe + corps + score) % 32] + '-' + score;
    },
    lire: function (prefixe, code) {
      var m = /^([A-Z]{3})-([2-9A-Z]{9})-(\d{1,7})$/.exec(String(code).toUpperCase().replace(/\s+/g, ''));
      if (!m) return { erreur: 'Un code ressemble à ' + prefixe + '-7KQ2M9AB4-1850 : trois lettres, neuf signes, puis le score.' };
      if (m[1] !== prefixe) return { erreur: 'Ce code est celui d’un autre jeu (' + m[1] + ').' };
      var corps = m[2].slice(0, 8);
      if (B32[A.fnv(prefixe + corps + m[3]) % 32] !== m[2][8]) return { erreur: 'Un signe du code a dû glisser : vérifie-le avec la personne qui te l’a donné.' };
      return { graine: deB32(corps.slice(0, 7)), d: deB32(corps[7]), score: +m[3] };
    }
  };

  var ICO = A.ICO;
  ICO.cadenas = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
  ICO.couronne = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>';
  ICO.maison = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/></svg>';

  A.campagne = function (J) {
    var racine = doc.getElementById('jeu');
    var TOUT = /[?&]tout\b/.test(location.search) || window.SIGMA_TOUT === true;
    var S = lireTout(); var P = S[J.id] = S[J.id] || {};
    P.niv = P.niv || {}; P.jour = P.jour || {}; P.sf = P.sf || { record: 0, score: 0 }; P.records = P.records || []; P.tampons = P.tampons || {}; P.choix = P.choix || {}; P.vu = P.vu || {};
    function sauver() { S = lireTout(); S[J.id] = P; ecrireTout(S); }
    var NIV = []; J.mondes.forEach(function (m, im) { m.niveaux.forEach(function (n) { n.monde = im; n.rang = NIV.length; NIV.push(n); }); });
    function etoilesTot() { var t = 0; NIV.forEach(function (n) { t += (P.niv[n.id] || {}).e || 0; }); return t; }
    function ouvert(k) { return TOUT || k === 0 || !!(P.niv[NIV[k - 1].id] || {}).e; }
    function appliquer() { if (J.appliquer) J.appliquer(P.choix); }
    appliquer();

    /* barre */
    var bar = A.el('header', 'at-bar');
    var ret = A.el('a', 'at-retour', ICO.retour + '<span>' + A.esc(J.retour.texte) + '</span>', { href: J.retour.href });
    var titre = A.el('div', 'at-bar-titre');
    var outils = A.el('div', 'at-bar-outils');
    var bAccueil = A.bouton(ICO.maison + '<span class="at-vh">Accueil du jeu</span>', 'at-icone', function () { accueil(); }, { title: 'Accueil du jeu' });
    var bSon = A.bouton(ICO.son + '<span class="at-vh">Son</span>', 'at-icone', function () { A.son.basculer(); majSon(); });
    function majSon() { bSon.setAttribute('aria-pressed', A.son.actif() ? 'true' : 'false'); bSon.title = A.son.actif() ? 'Couper le son' : 'Activer le son'; bSon.classList.toggle('coupe', !A.son.actif()); }
    var bTh = A.bouton(ICO.theme + '<span class="at-vh">Thème clair ou sombre</span>', 'at-icone', function () { A.theme.basculer(); }, { title: 'Thème clair ou sombre' });
    majSon();
    var b3d = A.bouton('<span class="v4-3d-txt"></span>', 'at-icone v4-bascule3d', function () { A.vue3d.basculer(); maj3d(); });
    function maj3d() { var on = A.vue3d.actif(); b3d.querySelector('.v4-3d-txt').textContent = on ? '3D' : '2D'; b3d.setAttribute('aria-pressed', on ? 'true' : 'false'); b3d.title = on ? 'Vue en relief (3D) : passer à la vue à plat (2D)' : 'Vue à plat (2D) : passer en relief (3D)'; b3d.setAttribute('aria-label', on ? 'Vue en relief activée : passer en 2D' : 'Vue à plat : passer en 3D'); b3d.hidden = !A.vue3d.possible(); }
    maj3d();
    outils.appendChild(bAccueil); outils.appendChild(b3d); outils.appendChild(bSon); outils.appendChild(bTh);
    bar.appendChild(ret); bar.appendChild(titre); bar.appendChild(outils);
    var main = A.el('main', 'at-main v3-main');
    racine.innerHTML = ''; racine.className = 'v3 v3-' + J.id; racine.appendChild(bar); racine.appendChild(main);
    var annonce = A.el('div', 'at-vh', '', { 'aria-live': 'polite' }); racine.appendChild(annonce);
    A.annoncer = function (t) { annonce.textContent = ''; setTimeout(function () { annonce.textContent = String(t).replace(/\$/g, '').replace(/<[^>]+>/g, ''); }, 30); };
    var nettoyage = null, attente = null, seance = null;
    function nettoyer() { if (nettoyage) try { nettoyage(); } catch (e) {} nettoyage = null; var o = doc.querySelector('.v3-voile'); if (o) o.remove(); }
    function ecran(cls, t) { nettoyer(); main.innerHTML = ''; main.className = 'at-main v3-main ' + cls; titre.innerHTML = t || ''; window.scrollTo(0, 0); bAccueil.style.visibility = cls === 'v3-accueil' ? 'hidden' : ''; }
    function prochain() { for (var k = 0; k < NIV.length; k++) if (!(P.niv[NIV[k].id] || {}).e) return k; return -1; }

    /* ═════ accueil ═════ */
    function accueil() {
      ecran('v3-accueil', '<span>' + A.esc(J.sousTitre || '') + '</span>');
      var w = A.el('section', 'v3-hero');
      var vit = A.el('div', 'v3-vitrine', '', { 'aria-hidden': 'true' });
      var col = A.el('div', 'v3-hero-txt');
      col.innerHTML = '<h1 class="v3-titre">' + J.titre + '</h1><p class="v3-accroche">' + J.accroche + '</p>';
      var menu = A.el('div', 'v3-menu');
      var k = prochain(), tot = etoilesTot();
      var bGo = A.bouton(k < 0 ? 'Rejouer la campagne' : (k === 0 ? 'Commencer la campagne' : 'Continuer : niveau ' + (k + 1)), 'pri grand v3-go', function () { k < 0 ? carte() : lancer(k); });
      menu.appendChild(bGo);
      var date = A.aujourdhui(), rj = P.jour[date];
      var grille = A.el('div', 'v3-modes');
      function mode(ico, nom, sous, fn, cls) {
        var b = A.bouton('<span class="v3-mode-ico" aria-hidden="true">' + ico + '</span><span class="v3-mode-txt"><b>' + nom + '</b><small>' + sous + '</small></span>', 'v3-mode ' + (cls || ''), fn);
        grille.appendChild(b); return b;
      }
      mode('<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg>', 'Carte des niveaux', NIV.length + ' niveaux, ' + tot + (tot > 1 ? ' étoiles' : ' étoile') + ' sur ' + 3 * NIV.length, carte);
      mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>', 'Défi du jour', rj ? 'Ton meilleur score aujourd’hui : ' + rj : 'Le même niveau pour toute la classe', function () { jouerSpecial('jour'); }, 'jour');
      mode('<svg viewBox="0 0 24 24"><path d="M6 8c-3 0-4 2-4 4s1 4 4 4c4 0 8-8 12-8 3 0 4 2 4 4s-1 4-4 4c-4 0-8-8-12-8z"/></svg>', 'Sans fin', P.sf.record ? 'Record : niveau ' + P.sf.record : 'Des niveaux inventés à l’infini', function () { jouerSpecial('sansfin'); });
      mode('<svg viewBox="0 0 24 24"><path d="M4 4h16v12H8l-4 4z"/></svg>', 'Relever un défi', 'Entre un code reçu', saisirCode);
      mode('<svg viewBox="0 0 24 24"><path d="M4 20l6-6M14 4l6 6-8 8-6-6z"/></svg>', 'Entraînement libre', 'Toutes les notions, sans rien débloquer', libre);
      mode(ICO.etoile, 'Collection', 'Décors, tampons et records', collection);
      if (J.histoire && J.annee) mode('<svg viewBox="0 0 24 24"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>', 'L’atelier de Nia', 'La carte de Tessel et l’histoire', atelierNia, 'v4-mode-carte');
      if (J.diag) { var prio = J.diag.prioritaire(); mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>', 'Mes points à travailler', prio ? 'À revoir : ' + J.diag.types[prio].nom.replace(/\$/g, '') : 'Tes erreurs repérées, et des séances ciblées', points, 'v4-mode-points' + (prio ? ' alerte' : '')); }
      menu.appendChild(grille);
      col.appendChild(menu);
      w.appendChild(col); w.appendChild(vit);
      main.appendChild(w);
      if (J.vitrine) nettoyage = J.vitrine(vit, P.choix);
      if (J.source) main.appendChild(A.el('p', 'at-source v3-source', J.source));
      try { bGo.focus({ preventScroll: true }); } catch (e) {}
    }

    /* ═════ carte ═════ */
    function carte() {
      ecran('v3-carte', '<b>Carte des niveaux</b>');
      var c = A.el('section', 'v3-mondes');
      var tot = etoilesTot();
      c.innerHTML = '<div class="v3-carte-tete"><h1 class="v3-h1">Campagne</h1><span class="at-total">' + ICO.etoile + '<b>' + tot + '</b>&thinsp;/&thinsp;' + 3 * NIV.length + '</span></div>';
      J.mondes.forEach(function (m, im) {
        var sec = A.el('section', 'v3-monde v3-monde-' + im);
        sec.innerHTML = '<h2><span class="v3-monde-num">' + (im + 1) + '</span>' + A.esc(m.nom) + '</h2><p>' + A.fmt(m.resume) + '</p>';
        var ol = A.el('ol', 'v3-niveaux');
        m.niveaux.forEach(function (n) {
          var k = n.rang, st = P.niv[n.id] || {}, ok = ouvert(k);
          var li = A.el('li', n.boss ? 'boss' : '');
          var b = A.el('button', 'v3-niv' + (st.e ? ' fait' : '') + (ok ? '' : ' ferme') + (n.boss ? ' boss' : ''), '', { type: 'button' });
          b.innerHTML = '<span class="v3-niv-num">' + (n.boss ? ICO.couronne : (k + 1)) + '</span><span class="v3-niv-nom">' + A.fmt(n.titre) + '</span>' + (ok ? A.etoiles(st.e || 0) : '<span class="v3-cad">' + ICO.cadenas + '</span>');
          b.setAttribute('aria-label', 'Niveau ' + (k + 1) + (n.boss ? ', boss' : '') + ' : ' + n.titre.replace(/\$/g, '') + (st.e ? ', ' + st.e + ' étoiles sur 3' : '') + (ok ? '' : ', à débloquer : termine le niveau précédent'));
          if (!ok) b.setAttribute('aria-disabled', 'true');
          b.addEventListener('click', function () {
            if (!ok) { A.secouer(b); A.son.jouer('refus'); A.annoncer('Termine le niveau ' + k + ' pour ouvrir celui-ci. Toutes les notions sont dans l’entraînement libre.'); bulleCad(b); return; }
            lancer(k);
          });
          li.appendChild(b); ol.appendChild(li);
        });
        sec.appendChild(ol); c.appendChild(sec);
      });
      c.appendChild(A.el('p', 'v3-note', 'Un niveau s’ouvre quand le précédent est réussi. Toutes les notions restent accessibles dans l’entraînement libre.'));
      main.appendChild(c);
      var f = c.querySelector('.v3-niv:not(.ferme):not(.fait)') || c.querySelector('.v3-niv'); if (f) try { f.focus({ preventScroll: false }); } catch (e) {}
    }
    function bulleCad(b) {
      var t = A.el('span', 'v3-bulle-cad', 'Réussis le niveau précédent pour l’ouvrir.');
      b.appendChild(t); setTimeout(function () { t.remove(); }, 1800);
    }

    /* ═════ partie ═════ */
    function contexte(N, mode, extra) {
      var zone = A.el('section', 'v3-partie');
      main.appendChild(zone);
      window.SigmaPartie = { niveau: N, mode: mode };   /* données du niveau (comme l'énoncé affiché), pour les robots de test */
      var ctx = {
        niveau: N, mode: mode, zone: zone, choix: P.choix, tout: TOUT,
        tampon: function (id) { if (!P.tampons[id]) { P.tampons[id] = A.aujourdhui(); sauver(); var T = (J.tampons || []).filter(function (t) { return t.id === id; })[0]; if (T) toast('Nouveau tampon dans ta collection : ' + T.nom); } },
        fin: function (res) { finir(N, mode, res, extra); },
        quitter: function () { accueil(); },
        ligne: J.histoire && J.histoire.lignes ? J.histoire.lignes[N.id] || null : null,
        monde: N.monde != null ? N.monde : (N.cible ? 1 : Math.min(2, Math.floor(((N.d || 1) - 1) / 8))),
        erreur: function (t) { if (!J.diag || mode === 'libre') return { recurrente: false }; var r = J.diag.noter(t); if (r.recurrente && mode !== 'cible') attente = t; return r; },
        reussite: function (t) { if (J.diag && mode !== 'libre') J.diag.reussir(t); },
        cible: N.cible || null
      };
      return ctx;
    }
    function lancer(k, sansScene) {
      var N = NIV[k], H = J.histoire;
      if (H && !sansScene) {
        var m = J.mondes[N.monde], premier = m.niveaux[0] === N, cle = (N.boss ? 'b' : 'o') + N.monde, sc = N.boss ? H.boss[N.monde] : premier ? H.ouverture[N.monde] : null;
        if (sc && !P.vu[cle]) { P.vu[cle] = A.aujourdhui(); sauver(); return A.scene(sc, function () { lancer(k, true); }); }
      }
      ecran('v3-jeu', '<span class="at-bar-niv">' + (N.boss ? 'Boss' : 'Niveau ' + (k + 1)) + '</span><b>' + A.fmt(N.titre) + '</b>');
      nettoyage = J.jouer(contexte(N, 'campagne', { k: k }));
    }
    function jouerSpecial(mode, code) {
      var graine, d, N, lib;
      if (mode === 'jour') { graine = A.fnv(J.id + '|' + A.aujourdhui()); d = J.dJour || 9; lib = 'Défi du jour'; }
      else if (mode === 'sansfin') { d = (P.sf.d || 1); graine = A.fnv(J.id + '|sf|' + d + '|' + Date.now()); lib = 'Sans fin, niveau ' + d; }
      else { graine = code.graine; d = code.d; lib = 'Défi reçu'; }
      N = J.generer(graine, d);
      N.graine = graine; N.d = d;
      ecran('v3-jeu', '<span class="at-bar-niv">' + lib + '</span><b>' + A.fmt(N.titre) + '</b>');
      nettoyage = J.jouer(contexte(N, mode, { graine: graine, d: d, code: code }));
    }
    function libre() {
      ecran('v3-jeu v3-libre', '<span class="at-bar-niv">Entraînement libre</span><b>Toutes les notions</b>');
      nettoyage = J.libre(contexte({ id: 'libre', titre: 'Entraînement libre' }, 'libre', {}));
    }

    /* ═════ fin de partie ═════ */
    function finir(N, mode, res, extra) {
      if (mode === 'campagne' && res.reussi && N.boss && J.histoire && !P.vu['f' + N.monde] && !extra.sceneVue) {
        P.vu['f' + N.monde] = A.aujourdhui(); sauver(); extra.sceneVue = true;
        return A.scene(J.histoire.fin[N.monde], function () { finir(N, mode, res, extra); });
      }
      var avant = etoilesTot(), record = false, code = null, debloque = [];
      if (res.reussi) {
        if (mode === 'campagne') {
          var st = P.niv[N.id] || {};
          if ((res.score || 0) > (st.s || 0)) { record = !!st.s; st.s = res.score; }
          st.e = Math.max(st.e || 0, res.etoiles || 1); P.niv[N.id] = st;
        } else if (mode === 'jour') {
          var dt = A.aujourdhui(); if ((res.score || 0) > (P.jour[dt] || 0)) { record = !!P.jour[dt]; P.jour[dt] = res.score; }
          code = A.codeDefi.faire(J.prefixe, extra.graine, extra.d, res.score);
        } else if (mode === 'sansfin') {
          P.sf.d = (P.sf.d || 1) + 1; P.sf.score = (P.sf.score || 0) + res.score;
          if (extra.d > (P.sf.record || 0)) { P.sf.record = extra.d; record = extra.d > 1; }
          code = A.codeDefi.faire(J.prefixe, extra.graine, extra.d, res.score);
        } else if (mode === 'defi') code = A.codeDefi.faire(J.prefixe, extra.graine, extra.d, res.score);
        if (mode !== 'campagne' && mode !== 'libre' && mode !== 'cible') {
          P.records.push({ m: mode, s: res.score, d: A.aujourdhui(), n: extra.d });
          P.records.sort(function (a, b) { return b.s - a.s; }); P.records = P.records.slice(0, 12);
        }
        (J.cosmetiques || []).forEach(function (c) { if (c.etoiles > avant && c.etoiles <= etoilesTot()) debloque.push(c); });
        sauver();
      } else if (mode === 'sansfin') { P.sf.d = Math.max(1, (P.sf.d || 1) - 1); sauver(); }
      var v = A.el('div', 'v3-voile');
      var f = A.el('div', 'v3-fin' + (res.reussi ? ' reussi' : ''), '', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'v3-fin-t' });
      var h = '<h2 id="v3-fin-t">' + A.esc(res.titre || (res.reussi ? 'Bravo !' : 'Encore un essai')) + '</h2>';
      if (res.reussi && mode !== 'libre') h += A.etoiles(res.etoiles || 1, 'grand anime');
      if (res.score != null) h += '<p class="v3-score"><span class="v3-score-n">0</span><small>points</small>' + (record ? '<span class="v3-record">Nouveau record</span>' : '') + '</p>';
      if (extra && extra.code && res.reussi) h += '<p class="v3-duel">' + (res.score > extra.code.score ? 'Tu bats le score du code : ' + extra.code.score + '.' : res.score === extra.code.score ? 'Égalité parfaite avec le code : ' + extra.code.score + '.' : 'Le code annonçait ' + extra.code.score + ' : retente ta chance !') + '</p>';
      (res.lignes || []).forEach(function (l) { h += '<p class="v3-ligne">' + l + '</p>'; });
      debloque.forEach(function (c) { h += '<p class="v3-debloque"><span class="v3-pastille">' + (c.pastille || '') + '</span>Débloqué : <b>' + A.esc(c.nom) + '</b></p>'; });
      if (code) h += '<div class="v3-code"><span>Code à partager : avec ce code, quelqu’un de ta classe joue le même niveau et tente de battre ton score.</span><output>' + code + '</output></div>';
      if (mode === 'cible' && seance) {
        h += '<p class="v4-seance-etat">Séance ciblée : ' + A.fmt(J.diag.types[seance.type].nom) + ' — niveau ' + (seance.i + 1) + ' sur ' + seance.niveaux.length + '</p>';
        if (res.reussi && seance.i + 1 >= seance.niveaux.length) { J.diag.seance(seance.type); h += '<p class="v4-seance-ok">Séance terminée : le compteur récent de ce point revient à zéro.</p>'; }
      }
      var propose = attente && mode !== 'cible' && mode !== 'libre' ? attente : null;
      if (propose) {
        var T = J.diag.types[propose];
        h += '<div class="v4-propose" role="note"><div class="v4-propose-nia">' + A.nia('reflexion') + '</div><div><b>Nia a repéré une erreur qui revient : ' + A.fmt(T.nom) + '.</b><p>' + A.fmt(T.explication) + '</p><p>Des niveaux ciblés, puis tu reprends là où tu en étais.</p></div></div>';
      }
      f.innerHTML = h;
      var act = A.el('div', 'v3-fin-actions');
      if (propose) {
        var reprise = mode === 'campagne' ? (res.reussi && extra.k + 1 < NIV.length ? extra.k + 1 : extra.k) : null;
        act.appendChild(A.bouton('Commencer la séance ciblée', 'pri v4-go-seance', function () { attente = null; demarrerSeance(propose, reprise); }));
      }
      if (code) act.appendChild(A.bouton('Copier le code', '', function (e) { var b = e.currentTarget; try { navigator.clipboard.writeText(code).then(function () { b.textContent = 'Code copié'; }, function () { b.textContent = code; }); } catch (x) { b.textContent = code; } }));
      if (mode === 'campagne') {
        act.appendChild(A.bouton(res.reussi ? 'Rejouer' : 'Réessayer', res.reussi ? '' : 'pri', function () { lancer(extra.k); }));
        if (res.reussi) act.appendChild(A.bouton(extra.k + 1 < NIV.length ? 'Niveau suivant' : 'Carte des niveaux', 'pri', function () { extra.k + 1 < NIV.length ? lancer(extra.k + 1) : carte(); }));
        if (!res.reussi || extra.k + 1 < NIV.length) act.appendChild(A.bouton('Carte', 'discret', carte));   /* pas de doublon avec « Carte des niveaux » au dernier niveau */
      } else if (mode === 'sansfin') {
        act.appendChild(A.bouton(res.reussi ? 'Niveau suivant' : 'Réessayer', 'pri', function () { jouerSpecial('sansfin'); }));
        act.appendChild(A.bouton('Accueil', 'discret', accueil));
      } else if (mode === 'libre') {
        act.appendChild(A.bouton('Continuer', 'pri', function () { v.remove(); if (res.rejouer) res.rejouer(); }));
      } else if (mode === 'cible') {
        var dernier = seance && seance.i + 1 >= seance.niveaux.length;
        if (!res.reussi) act.appendChild(A.bouton('Réessayer', 'pri', function () { jouerSeance(); }));
        else if (!dernier) act.appendChild(A.bouton('Niveau ciblé suivant', 'pri', function () { seance.i++; jouerSeance(); }));
        else act.appendChild(A.bouton(seance && seance.reprise != null ? 'Reprendre la campagne' : 'Accueil', 'pri', function () { var s2 = seance; seance = null; if (s2 && s2.reprise != null) lancer(s2.reprise); else accueil(); }));
        act.appendChild(A.bouton('Mes points à travailler', 'discret', function () { seance = null; points(); }));
      } else {
        act.appendChild(A.bouton(res.reussi ? 'Rejouer pour battre mon score' : 'Réessayer', res.reussi ? '' : 'pri', function () { jouerSpecial(mode, extra.code); }));
        act.appendChild(A.bouton('Accueil', res.reussi ? 'pri' : 'discret', accueil));
      }
      if (propose) [].forEach.call(act.querySelectorAll('.pri:not(.v4-go-seance)'), function (b) { b.classList.remove('pri'); });
      f.appendChild(act); v.appendChild(f); doc.body.appendChild(v);
      var n = f.querySelector('.v3-score-n'); if (n) setTimeout(function () { A.eclat.compter(n, 0, res.score, 900); }, 350);
      if (res.reussi) { A.son.jouer('fanfare'); setTimeout(function () { A.eclat.depuis(f.querySelector('.at-etoiles') || f, { n: 40, forme: 'etoile', force: 7, couleurs: ['#e8c766', '#ffd977', '#fff3c4'] }); }, 600); }
      A.annoncer((res.titre || '') + (res.score != null ? ', ' + res.score + ' points' : '') + (res.reussi && mode !== 'libre' ? ', ' + (res.etoiles || 1) + ' étoiles sur 3' : ''));
      var cible = act.querySelector('.v4-go-seance') || act.querySelector('.pri') || act.querySelector('button'); setTimeout(function () { try { cible.focus(); } catch (e) {} }, 60);
      v.addEventListener('keydown', function (e) { if (e.key === 'Tab') { var b = [].slice.call(f.querySelectorAll('button')); var i = b.indexOf(doc.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); b[b.length - 1].focus(); } else if (!e.shiftKey && i === b.length - 1) { e.preventDefault(); b[0].focus(); } } });
    }
    function toast(t) {
      var e = A.el('div', 'v3-toast', A.esc(t), { role: 'status' }); doc.body.appendChild(e);
      setTimeout(function () { e.classList.add('part'); }, 2600); setTimeout(function () { e.remove(); }, 3200);
    }
    A.toast = toast;

    /* ═════ séance ciblée (v4) ═════ */
    function demarrerSeance(type, reprise) {
      var g = A.fnv(J.id + '|cible|' + type + '|' + Date.now());
      seance = { type: type, niveaux: J.cibler(type, g, 3), i: 0, reprise: reprise };
      if (!seance.niveaux.length) { seance = null; accueil(); return; }
      jouerSeance();
    }
    function jouerSeance() {
      var N = seance.niveaux[seance.i];
      ecran('v3-jeu', '<span class="at-bar-niv">Séance ciblée ' + (seance.i + 1) + '/' + seance.niveaux.length + '</span><b>' + A.fmt(J.diag.types[seance.type].nom) + '</b>');
      nettoyage = J.jouer(contexte(N, 'cible', { seance: true }));
    }
    function points() {
      ecran('v3-collection v4-points-ecran', '<b>Mes points à travailler</b>');
      A.ecranPoints.rafraichir = points;
      A.ecranPoints(main, J.diag, { lancerSeance: function (t) { demarrerSeance(t, null); } });
    }
    /* ═════ l'atelier de Nia : carte de Tessel (progression des deux jeux du chapitre) ═════ */
    function etatAtelier() {
      var H = J.annee || {}, tout = lireTout(), fini = function (jeu, m) { var g = tout[jeu] || {}, nv = g.niv || {}, mondes = jeu === J.id ? J.mondes : (window[jeu === 'mosaique' ? 'MosaiqueMondes' : 'ChariotMondes'] || null);
        var ids = mondes ? mondes[m].niveaux.filter(function (n) { return n.boss; }).map(function (n) { return n.id; }) : [(jeu === 'mosaique' ? ['m10', 'm22', 'm32'] : ['c10', 'c20', 'c30'])[m]];
        return TOUT || ids.every(function (id) { return !!(nv[id] || {}).e; }); };
      var lieux = H.lieux.map(function (l) { var o = {}; for (var q in l) o[q] = l[q]; o.ouvert = fini(l.jeu, l.monde); return o; });
      var m3 = fini('mosaique', 2), c3 = fini('chariot', 2);
      return { lieux: lieux, eclats: H.eclats.map(function (t, i) { return { num: i + 1, titre: t, fait: i === 0 && m3 && c3, partiel: i === 0 && (m3 || c3) && !(m3 && c3) }; }) };
    }
    function atelierNia() {
      ecran('v3-collection v4-atelier-ecran', '<b>L’atelier de Nia</b>');
      A.carteAtelier(main, etatAtelier(), function (l) {
        var H = J.annee && J.annee[l.jeu], sc = H ? [H.ouverture[l.monde], H.boss[l.monde], H.fin[l.monde]] : [];
        var i = 0; (function un() { if (i < sc.length) A.scene(sc[i++], un); })();
      });
    }

    /* ═════ code de défi ═════ */
    function saisirCode() {
      ecran('v3-code-ecran', '<b>Relever un défi</b>');
      var s = A.el('section', 'v3-panneau-simple');
      s.innerHTML = '<h1 class="v3-h1">Relever un défi</h1><p>Quelqu’un de ta classe t’a donné un code ? Entre-le : tu joues exactement le même niveau et tu tentes de battre son score. Rien n’est envoyé sur internet.</p>';
      var lab = A.el('label', 'v3-champ-code', '<span>Code du défi</span>');
      var inp = A.el('input', '', null, { type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: J.prefixe + '-7KQ2M9AB4-1850', 'aria-describedby': 'v3-code-msg' });
      lab.appendChild(inp); s.appendChild(lab);
      var msg = A.el('p', 'v3-msg', '', { id: 'v3-code-msg', 'aria-live': 'polite' });
      var go = A.bouton('Jouer ce défi', 'pri grand', function () {
        var r = A.codeDefi.lire(J.prefixe, inp.value.trim());
        if (r.erreur) { msg.textContent = r.erreur; A.secouer(inp); return; }
        jouerSpecial('defi', r);
      });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go.click(); });
      s.appendChild(go); s.appendChild(msg);
      main.appendChild(s); inp.focus();
    }

    /* ═════ collection ═════ */
    function collection() {
      ecran('v3-collection', '<b>Collection</b>');
      var s = A.el('section', 'v3-coll');
      var tot = etoilesTot();
      s.innerHTML = '<div class="v3-carte-tete"><h1 class="v3-h1">Collection</h1><span class="at-total">' + ICO.etoile + '<b>' + tot + '</b>&thinsp;étoiles</span></div>';
      var types = {};
      (J.cosmetiques || []).forEach(function (c) { (types[c.type] = types[c.type] || []).push(c); });
      Object.keys(types).forEach(function (ty) {
        var sec = A.el('div', 'v3-coll-groupe'); sec.appendChild(A.el('h2', '', A.esc(J.nomsTypes && J.nomsTypes[ty] || ty)));
        var g = A.el('div', 'v3-coll-grille', '', { role: 'radiogroup', 'aria-label': J.nomsTypes && J.nomsTypes[ty] || ty });
        types[ty].forEach(function (c) {
          var dispo = TOUT || c.etoiles <= tot, pris = (P.choix[ty] || types[ty][0].id) === c.id;
          var b = A.el('button', 'v3-cosm' + (pris ? ' pris' : '') + (dispo ? '' : ' ferme'), '<span class="v3-pastille">' + (c.pastille || '') + '</span><b>' + A.esc(c.nom) + '</b><small>' + (dispo ? (pris ? 'Choisi' : 'Choisir') : c.etoiles + ' étoiles') + '</small>', { type: 'button', role: 'radio', 'aria-checked': pris ? 'true' : 'false' });
          b.addEventListener('click', function () { if (!dispo) { A.secouer(b); A.son.jouer('refus'); return; } P.choix[ty] = c.id; sauver(); appliquer(); A.son.jouer('piece'); collection(); });
          g.appendChild(b);
        });
        sec.appendChild(g); s.appendChild(sec);
      });
      if (J.tampons && J.tampons.length) {
        var tp = A.el('div', 'v3-coll-groupe'); tp.appendChild(A.el('h2', '', 'Tampons'));
        var gt = A.el('div', 'v3-tampons');
        J.tampons.forEach(function (t) { var a = !!P.tampons[t.id]; gt.appendChild(A.el('div', 'v3-tampon' + (a ? ' obtenu' : ''), '<span class="v3-tampon-m">' + (a ? t.html : '?') + '</span><small>' + A.esc(t.nom) + '</small>')); });
        tp.appendChild(gt); s.appendChild(tp);
      }
      var rc = A.el('div', 'v3-coll-groupe'); rc.appendChild(A.el('h2', '', 'Records sur cet appareil'));
      var lignes = '<tr><th scope="row">Sans fin</th><td>niveau ' + (P.sf.record || 0) + '</td><td>' + (P.sf.score || 0) + ' points cumulés</td></tr>';
      Object.keys(P.jour).sort().reverse().slice(0, 7).forEach(function (d) { lignes += '<tr><th scope="row">Défi du ' + d.split('-').reverse().join('/') + '</th><td>' + P.jour[d] + ' points</td><td></td></tr>'; });
      P.records.slice(0, 8).forEach(function (r) { lignes += '<tr><th scope="row">' + ({ jour: 'Défi du jour', sansfin: 'Sans fin', defi: 'Défi relevé' }[r.m] || r.m) + '</th><td>' + r.s + ' points</td><td>' + r.d.split('-').reverse().join('/') + '</td></tr>'; });
      rc.appendChild(A.el('table', 'v3-records', '<tbody>' + lignes + '</tbody>'));
      s.appendChild(rc);
      main.appendChild(s);
    }

    accueil();
    return { accueil: accueil, carte: carte, lancer: lancer, seance: demarrerSeance, points: points, atelier: atelierNia };
  };
})();
