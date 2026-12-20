/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « Les bateaux-moulins » (Seconde, chapitre 5 : les vecteurs, partie 2).
   La mathématique est la règle du jeu : un bateau-moulin ne se déplace QUE d'un vecteur. Il arrive au quai si,
   et seulement si, la somme des vecteurs de sa route est égale à AB ; le vent s'ajoute à la voile ; la roue à
   aubes multiplie un vecteur par k (à l'envers si k < 0) ; deux bateaux se retrouvent au milieu ; une voile tient
   le chenal si et seulement si elle est colinéaire à sa direction (déterminant nul).
   Modes : campagne (3 mondes, 30 niveaux, boss), Défi du jour (même graine pour la classe, code partageable),
   Haute mer (sans fin, trois coques), séances ciblées sur les erreurs récurrentes, carte de l'atelier, flottille.
   Aperçu (on manipule et on voit la route) puis Brume (grille effacée : on calcule). Aucune réponse dans le DOM
   avant d'avoir été donnée ou demandée.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier, V = window.SigmaVecteurs, K = window.SigmaCarte, UI = window.SigmaUI, N = window.MoulinsNiveaux, doc = document;
  var HIS = window.HistoireCh5 || null;
  var ID = 'ch5-moulins', PREFIXE = 'MOU', CLE = 'sigma-jeux-v3';
  var TOUT = /[?&]tout\b/.test(location.search) || window.SIGMA_TOUT === true;
  function lireTout() { try { return JSON.parse(localStorage.getItem(CLE) || '{}') || {}; } catch (e) { return {}; } }
  function ecrireTout(s) { try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} }
  var P = lireTout()[ID] || {};
  P.niv = P.niv || {}; P.jour = P.jour || {}; P.hm = P.hm || { record: 0 }; P.records = P.records || []; P.choix = P.choix || {}; P.vu = P.vu || {};
  function sauver() { var S = lireTout(); S[ID] = P; ecrireTout(S); }
  var DIAG = window.SigmaDiagnostic ? window.SigmaDiagnostic.creer({ id: 'seconde-ch5', types: V.ERREURS }) : null;
  var FLOTTE = {
    classique: { nom: 'Le moulin bleu', cabine: '#3b6e9a', voile: '#fff7e3', etoiles: 0 },
    corail: { nom: 'Le moulin abricot', cabine: '#c9733a', voile: '#fff1d6', etoiles: 12 },
    lagon: { nom: 'Le moulin lagon', cabine: '#1f8a8a', voile: '#e9fbff', etoiles: 30 },
    nuit: { nom: 'Le moulin de nuit', cabine: '#2b2f6a', voile: '#e8c766', etoiles: 55 },
    rose: { nom: 'Le moulin de la Rose', cabine: '#7a3f6a', voile: '#ffe9f6', etoiles: 80 }
  };
  function etoilesTot() { var t = 0; N.NIVEAUX.forEach(function (n) { t += (P.niv[n.id] || {}).e || 0; }); return t; }
  function coque() { var c = FLOTTE[P.choix.coque] && (TOUT || etoilesTot() >= FLOTTE[P.choix.coque].etoiles) ? P.choix.coque : 'classique'; return FLOTTE[c]; }
  function appliquerCoque() { var c = coque(); doc.documentElement.style.setProperty('--vx-cabine', c.cabine); doc.documentElement.style.setProperty('--vx-voile', c.voile); }

  var E = UI.cadre({ retour: { href: '/jeux/seconde-ch5/', texte: 'Jeux du chapitre' }, accueil: function () { accueil(); }, cls: 'vx-moulins', sur3d: function () { if (E.sur3d) E.sur3d(); } });
  var main = E.main;
  appliquerCoque();

  /* ═════ accueil ═════ */
  function accueil() {
    E.ecran('v3-accueil', '<span>Seconde, chapitre 5 : les vecteurs</span>');
    var w = A.el('section', 'v3-hero'), vit = A.el('div', 'v3-vitrine vx-vitrine', '', { 'aria-hidden': 'true' }), col = A.el('div', 'v3-hero-txt');
    col.innerHTML = '<h1 class="v3-titre">Les bateaux-moulins</h1><p class="vx-sous">Coordonnées, colinéarité, milieu, distance</p><p class="v3-accroche">Au port de Tessel, un bateau ne bouge que d’un vecteur. Règle la voile, la roue à aubes et le vent : le bateau n’accoste que si ta route vaut exactement ' + V.m('\\vv{AB}') + '.</p>';
    var menu = A.el('div', 'v3-menu'), prochain = prochainNiveau();
    menu.appendChild(A.bouton(prochain ? (prochain.rang ? 'Campagne : niveau ' + (prochain.rang + 1) : 'Campagne : larguer') : 'Campagne : tout est livré', 'pri grand v3-go', function () { carte(); }));
    var grille = A.el('div', 'v3-modes');
    function mode(ico, nom, sous, fn, cls) { var b = A.bouton('<span class="v3-mode-ico" aria-hidden="true">' + ico + '</span><span class="v3-mode-txt"><b>' + nom + '</b><small>' + sous + '</small></span>', 'v3-mode ' + (cls || ''), fn); grille.appendChild(b); return b; }
    var dj = P.jour[A.aujourdhui()];
    mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>', 'Défi du jour', dj != null ? 'Ton score aujourd’hui : ' + dj : 'Six passes, les mêmes pour toute la classe', function () { lancerDefi({ mode: 'jour' }); }, 'jour');
    mode('<svg viewBox="0 0 24 24"><path d="M4 4h16v12H8l-4 4z"/></svg>', 'Relever un défi', 'Entre le code d’un ou d’une camarade', saisirCode);
    mode('<svg viewBox="0 0 24 24"><path d="M2 16c3 0 3-2 6-2s3 2 6 2 3-2 6-2M2 20c3 0 3-2 6-2s3 2 6 2 3-2 6-2M12 3v9M12 3l5 6h-5"/></svg>', 'Haute mer', P.hm.record ? 'Record : ' + P.hm.record + ' passes' : 'Des passes sans fin, trois coques', function () { lancerHauteMer(); });
    if (DIAG) { var prio = DIAG.prioritaire(); mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>', 'Mes points à travailler', prio ? 'À revoir : ' + DIAG.types[prio].nom : 'Tes erreurs repérées, et des passes ciblées', points, 'v4-mode-points' + (prio ? ' alerte' : '')); }
    if (HIS) mode('<svg viewBox="0 0 24 24"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>', 'L’atelier de Nia', 'La carte de Tessel et l’histoire', atelierNia, 'v4-mode-carte');
    mode('<svg viewBox="0 0 24 24"><path d="M3 15h18l-3 5H6zM8 15V6h7v9M11 6V2M11 2l5 3h-5"/></svg>', 'La flottille', 'Records et bateaux débloqués', flottille);
    mode('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5"/></svg>', 'Comment jouer', 'Souris, doigt ou clavier, en trente secondes', aide);
    menu.appendChild(grille); col.appendChild(menu);
    w.appendChild(col); w.appendChild(vit); main.appendChild(w);
    E.quandQuitter(vitrine(vit));
    main.appendChild(A.el('p', 'at-source v3-source', 'Jeu original sous licence CC BY-SA 3.0, d’après le cours de Seconde (BO n° 14 du 2 avril 2026). Aucune donnée personnelle : la progression reste sur cet appareil.'));
    try { menu.querySelector('.v3-go').focus({ preventScroll: true }); } catch (e) {}
  }
  function prochainNiveau() { for (var i = 0; i < N.NIVEAUX.length; i++) if (!(P.niv[N.NIVEAUX[i].id] || {}).e) return N.NIVEAUX[i]; return null; }
  /* vitrine : x·u + y·v dans les deux ordres (le parallélogramme) */
  function vitrine(el) {
    var C = K.creer(el, { F: { x0: -1, x1: 6, y0: -1, y1: 5 }, U: 52, marge: 20, titre: 'Le bateau-moulin va de A à B en suivant deux fois u puis une fois v ; un second bateau suit v puis 2u et arrive au même quai.' });
    C.svg.classList.add('vx-vit');
    var a = [0, 0], u = [2, 1], v = [-1, 2], b = V.add(V.mul(2, u), v);
    C.quai(b, 'B'); C.point(a, 'A', '', null, [-12, 16]);
    var f1 = C.fleche(a, V.mul(2, u), 'vx-vec-u', '2\\vec u'), f2 = C.fleche(V.mul(2, u), b, 'vx-vec-v', '\\vec v');
    var f3 = C.fleche(a, v, 'vx-vec-v vx-pas', null), f4 = C.fleche(v, b, 'vx-vec-u vx-pas', null);
    f3.style.opacity = f4.style.opacity = '.45';
    var B1 = C.bateau(a, ''), B2 = C.bateau(a, 'second'), stop = false, nav = null;
    function boucle() {
      if (stop) return;
      B1.placer(a, 0); B2.placer(a, 0);
      nav = C.naviguer(B1, [[a, V.mul(2, u)], [V.mul(2, u), b]], { vitesse: 1.6, fin: function () {
        if (stop) return;
        nav = C.naviguer(B2, [[a, v], [v, b]], { vitesse: 1.6, fin: function () { if (!stop) setTimeout(boucle, 1400); } });
      } });
    }
    if (A.reduit) { B1.placer(b, 0.5); B2.placer(b, 1.2); } else setTimeout(boucle, 500);
    return function () { stop = true; if (nav) nav.arreter(); };
  }

  /* ═════ carte des niveaux ═════ */
  function carte() {
    E.ecran('v3-carte-ecran', '<span>Campagne</span>');
    var s = A.el('section', 'v3-mondes');
    s.innerHTML = '<div class="v3-carte-tete"><h1 class="v3-h1">Campagne</h1><span class="at-total">' + A.etoiles(1, 'petit') + '<b>' + etoilesTot() + '</b>&thinsp;/&thinsp;' + (N.NIVEAUX.length * 3) + '</span></div>';
    var premier = null;
    N.MONDES.forEach(function (m, im) {
      var mw = A.el('section', 'v3-monde v3-monde-' + im);
      mw.innerHTML = '<h2><span class="v3-monde-num" aria-hidden="true">' + (im + 1) + '</span>' + A.esc(m.nom) + '</h2><p>' + A.esc(m.resume) + '</p>';
      var g = A.el('ol', 'v3-niveaux');
      N.NIVEAUX.filter(function (n) { return n.monde === im; }).forEach(function (n) {
        var ouvert = TOUT || n.rang === 0 || !!(P.niv[N.NIVEAUX[n.rang - 1].id] || {}).e, e = (P.niv[n.id] || {}).e || 0;
        var li = A.el('li', n.boss ? 'boss' : '');
        var b = A.bouton('<span class="v3-niv-num">' + (n.boss ? A.ICO.couronne : (n.rang + 1)) + '</span><span class="v3-niv-nom">' + A.esc(n.titre) + '</span>' + (ouvert ? A.etoiles(e) : '<span class="v3-cad">' + A.ICO.cadenas + '</span>'),
          'v3-niv' + (n.boss ? ' boss' : '') + (ouvert ? '' : ' ferme') + (e ? ' fait' : ''), function () { if (!ouvert) { A.secouer(b); UI.toast('Termine d’abord le niveau précédent.'); return; } jouerNiveau(n); },
          { 'aria-label': (n.boss ? 'Boss' : 'Niveau ' + (n.rang + 1)) + ' : ' + n.titre + (ouvert ? (e ? ', ' + e + ' étoile' + (e > 1 ? 's' : '') : ', à jouer') : ', fermé') });
        if (ouvert && !e && !premier) premier = b;
        li.appendChild(b); g.appendChild(li);
      });
      mw.appendChild(g); s.appendChild(mw);
    });
    main.appendChild(s);
    try { (premier || s.querySelector('.v3-niv')).focus({ preventScroll: true }); } catch (e) {}
  }

  /* ═════ un niveau de campagne ═════ */
  function jouerNiveau(n) {
    var etapes = n.etapes.map(function (e) { return { P: V.generer(e[0], e[2], e[1], null, e[4]), mode: e[3], o: e[4] || {} }; });
    var lancer = function () {
      partie({ titre: n.titre, num: n.rang + 1, boss: !!n.boss, monde: n.monde, etapes: etapes, dit: n.dit, brouillon: n.brouillon, retenir: n.retenir, cle: n.id }, function (res) {
        var avant = (P.niv[n.id] || {}).e || 0;
        P.niv[n.id] = { e: Math.max(avant, res.etoiles), s: Math.max((P.niv[n.id] || {}).s || 0, res.score) }; sauver();
        finNiveau(n, res, avant);
      });
    };
    E.ecran('v3-jeu vx-ecran', '<span class="at-bar-niv">Niveau ' + (n.rang + 1) + '</span><b>' + A.esc(n.titre) + '</b>');
    var debutMonde = n.rang % 10 === 0;
    if (HIS && debutMonde && !P.vu['o' + n.monde]) { P.vu['o' + n.monde] = 1; sauver(); return A.scene(HIS.moulins.ouverture[n.monde], lancer); }
    if (HIS && n.boss && !P.vu['b' + n.monde]) { P.vu['b' + n.monde] = 1; sauver(); return A.scene(HIS.moulins.boss[n.monde], lancer); }
    lancer();
  }
  function finNiveau(n, res, avant) {
    var suite = N.NIVEAUX[n.rang + 1];
    var actions = [];
    if (suite) actions.push(['Niveau suivant', 'pri', function () { jouerNiveau(suite); }]);
    actions.push(['Rejouer', '', function () { jouerNiveau(n); }]);
    actions.push(['Carte', 'discret', carte]);
    var montrer = function () { ecranFin({ titre: n.boss ? 'Boss vaincu : ' + n.titre : 'Livré : ' + n.titre, etoiles: res.etoiles, score: res.score, lignes: res.lignes, retenir: n.retenir, actions: actions, cible: res.cible }); };
    if (HIS && n.boss && !P.vu['f' + n.monde]) { P.vu['f' + n.monde] = 1; sauver(); A.scene(HIS.moulins.fin[n.monde], montrer); }
    else montrer();
  }

  /* ═════ écran de fin ═════ */
  function ecranFin(o) {
    E.ecran('v3-fin-ecran', '<span>' + A.esc(o.titre) + '</span>');
    var s = A.el('section', 'v3-fin');
    s.innerHTML = (o.etoiles != null ? '<div class="at-etoiles-fin">' + A.etoiles(o.etoiles, 'grand') + '</div>' : '') + '<h1 class="v3-h1">' + A.esc(o.titre) + '</h1>' +
      (o.score != null ? '<p class="v3-score"><span class="v3-score-n">' + o.score + '</span> points</p>' : '') +
      (o.lignes || []).map(function (l) { return '<p class="v3-ligne">' + l + '</p>'; }).join('') +
      (o.retenir ? '<div class="vx-retenir"><b>À retenir</b>' + V.fmt(o.retenir) + '</div>' : '');
    if (o.cible && DIAG) {
      var p = A.el('div', 'v4-propose');
      p.innerHTML = '<p><b>' + V.fmt(DIAG.types[o.cible].nom) + '</b> : cette erreur revient. ' + V.fmt(DIAG.types[o.cible].explication) + '</p>';
      p.appendChild(A.bouton('Trois passes ciblées', 'pri', function () { lancerCible(o.cible); }));
      s.appendChild(p);
    }
    var act = A.el('div', 'v3-fin-actions');
    o.actions.forEach(function (a) { act.appendChild(A.bouton(a[0], a[1], a[2])); });
    s.appendChild(act); main.appendChild(s);
    if (o.etoiles === 3) { A.son.jouer('fanfare'); A.confettis(innerWidth / 2, innerHeight / 3, 60); }
    try { act.querySelector('button').focus({ preventScroll: true }); } catch (e) {}
  }

  /* ═════════════ une partie : une suite d'étapes (problèmes) sur le même écran ═════════════ */
  /* o = { titre, num, boss, monde, etapes:[{P, mode, o}], dit, brouillon, cle, defi?, coques?, sansFin?(i) → étape, score0 } ; fin(res) */
  function partie(o, fin) {
    var mort = false, ie = 0, erreurs = 0, erreursEtape = 0, score = o.score0 || 0, vues = 0, solutions = 0, coques = o.coques || 0, cible = null, t0 = Date.now(), tEtape = Date.now();
    E.ecran('v3-jeu vx-ecran', '<span class="at-bar-niv">' + (o.num ? (o.boss ? 'Boss' : 'Niveau ' + o.num) : A.esc(o.lib || '')) + '</span><b>' + A.esc(o.titre) + '</b>');
    var jeu = A.el('div', 'vx-jeu'), scene = A.el('div', 'vx-scene'), pan = A.el('div', 'vx-panneau');
    jeu.appendChild(scene); jeu.appendChild(pan); main.appendChild(jeu);
    var hud = A.el('div', 'vx-hud'); scene.appendChild(hud);
    var boite = A.el('div', 'vx-boite'); scene.appendChild(boite);
    var hEt = A.el('span', 'vx-h'), hSc = A.el('span', 'vx-h'), hCo = A.el('span', 'vx-h');
    hud.appendChild(hEt); hud.appendChild(hSc); if (coques) hud.appendChild(hCo);
    function majHud() {
      var n = o.etapes ? o.etapes.length : 0;
      hEt.innerHTML = o.sansFin ? 'Passe <b>' + (ie + 1) + '</b>' : (n > 1 ? 'Passe <b>' + (ie + 1) + '</b>/' + n + '<span class="vx-etapes" aria-hidden="true">' + o.etapes.map(function (x, i) { return '<i class="' + (i < ie ? 'fait' : i === ie ? 'en' : '') + '"></i>'; }).join('') + '</span>' : (erreurs ? '<b>' + erreurs + '</b> essai' + (erreurs > 1 ? 's' : '') + ' à revoir' : 'Premier essai'));
      hSc.innerHTML = '<b>' + score + '</b> pts';
      if (coques) { var c = ''; for (var i = 0; i < (o.coques || 0); i++) c += '<i class="coque' + (i < coques ? '' : ' perdue') + '"></i>'; hCo.innerHTML = '<span class="at-vh">' + coques + ' coques</span>' + c; }
    }
    var fiche = A.el('div', 'vx-fiche'); pan.appendChild(fiche);
    var bLei = UI.bulle(pan), bBro = UI.bulle(pan);
    var ctrl = A.el('div', 'vx-ctrl'); pan.appendChild(ctrl);
    var acts = A.el('div', 'vx-actions'); pan.appendChild(acts);
    var vue3d = null, mer = null;
    E.sur3d = function () { montrer3d(); };
    function montrer3d() {
      if (vue3d) { vue3d.detruire(); vue3d = null; }
      jeu.classList.remove('vx-3d');
      if (!mer || !A.vue3d.actif() || !window.Mer3D) return;
      var cle = {};
      window.Mer3D.creer({ hote: boite, carte: mer.C, monde: o.monde || 0, annule: function () { return mort || cle.annule; } }).then(function (S3) {
        if (!S3) return; if (mort) { S3.detruire(); return; } vue3d = S3; mer.relier3d(S3); jeu.classList.add('vx-3d');
      });
      mer.annule3d = function () { cle.annule = true; };
    }
    E.quandQuitter(function () { mort = true; if (vue3d) vue3d.detruire(); if (mer) mer.fermer(); E.sur3d = null; });
    function bulleDebut() {
      bLei.dire('Leilani', o.dit || 'Calcule, puis largue.', 'calme');
      if (o.brouillon && ie === 0) { bBro.cacher(false); bBro.dire('Brouillon', o.brouillon, 'joie', true); } else bBro.cacher(true);
    }
    function etape() {
      if (mort) return;
      var et = o.sansFin ? o.sansFin(ie) : o.etapes[ie];
      if (!et || !et.P) { terminer(); return; }
      erreursEtape = 0; tEtape = Date.now(); majHud();
      if (mer) { if (mer.annule3d) mer.annule3d(); if (vue3d) { vue3d.detruire(); vue3d = null; } jeu.classList.remove('vx-3d'); mer.fermer(); }
      boite.innerHTML = ''; ctrl.innerHTML = ''; acts.innerHTML = '';
      mer = monter(et, { boite: boite, ctrl: ctrl, acts: acts, fiche: fiche, num: o.num, titre: o.titre, boss: o.boss, indexe: ie, total: o.etapes ? o.etapes.length : 0,
        dire: function (qui, t, h, f) { bLei.dire(qui, t, h, f); },
        erreur: function (type) {
          erreurs++; erreursEtape++;
          if (type && DIAG) { var r = DIAG.noter(type); if (r.recurrente && !cible) cible = type; }
          if (coques) { coques--; majHud(); if (coques <= 0) { setTimeout(terminer, A.reduit ? 200 : 1400); return true; } }
          majHud(); return false;
        },
        juste: function (P) {
          (V.POSSIBLES[P.kind] || []).forEach(function (t) { if (DIAG) DIAG.reussir(t); });
          var gain = erreursEtape === 0 ? 150 : erreursEtape === 1 ? 90 : 40;
          if (o.defi) gain += Math.max(0, 60 - Math.round((Date.now() - tEtape) / 1000)) * 2;
          if (o.boss) gain = Math.round(gain * 1.5);
          score += gain; majHud();
          A.eclat && A.eclat.texte && (function () { var r = boite.getBoundingClientRect(); A.eclat.texte(r.left + r.width / 2, r.top + 40, '+' + gain, 'at-flotte'); })();
        },
        solution: function () { solutions++; },
        suivant: function () { ie++; if (!o.sansFin && ie >= o.etapes.length) terminer(); else etape(); }
      });
      if (A.vue3d.actif()) montrer3d();
      if (ie === 0) bulleDebut(); else { bBro.cacher(true); bLei.dire('Leilani', o.boss ? 'Passe suivante : on garde le cap.' : 'Encore une passe.', 'calme'); }
    }
    function terminer() {
      if (mort) return; mort = true;
      var e = solutions ? 1 : erreurs === 0 ? 3 : erreurs <= 2 ? 2 : 1;
      var duree = Math.round((Date.now() - t0) / 1000);
      fin({ etoiles: e, score: score, erreurs: erreurs, passes: ie, cible: cible, duree: duree, coques: coques,
        lignes: [erreurs ? erreurs + ' essai' + (erreurs > 1 ? 's' : '') + ' à revoir' + (solutions ? ', solution affichée' : '') : 'Aucune erreur : route parfaite.', 'Durée : ' + Math.floor(duree / 60) + ' min ' + ('0' + duree % 60).slice(-2) + ' s'] });
    }
    etape();
    window.SigmaMoulins = window.SigmaMoulins || {};
    window.SigmaMoulins.partie = { etape: function () { return ie; }, mer: function () { return mer && { C: mer.C, P: V.affiche(mer.P), kind: mer.kind, mode: mer.mode, treuils: mer.treuils, ordreInverse: mer.ordreInverse, recif: mer.recif, occupe: mer.occupe }; }, /* crochets de test : ce que l'écran montre, jamais la réponse */ score: function () { return score; }, coques: function () { return coques; } };
  }

  /* ═════════════ monter une étape : la carte, la fiche, les commandes selon la sorte ═════════════ */
  function monter(et, x) {
    var Pb = et.P, mode = et.mode, brume = mode === 'brume', apercu = mode === 'apercu', kind = Pb.kind;
    var base = (kind === 'base') ? { u: Pb.u, v: Pb.v, O: Pb.A } : (kind === 'milbase') ? { u: Pb.u, v: Pb.v, O: Pb.O } : null;
    var C = K.creer(x.boite, { base: base, titre: 'Carte du port' });
    C.brume(brume);
    if (brume) { var bv = K.svgEl('rect', { x: C.vb.x, y: C.vb.y, width: C.vb.w, height: C.vb.h, class: 'vx-brume-voile' }, C.couches.brume); bv.setAttribute('aria-hidden', 'true'); }
    var bloque = false, nav = null, objets3d = [], R = { C: C, P: Pb };
    var bateaux = [];
    function bateau(p, cls, nom) { var B = C.bateau(p, cls, nom); bateaux.push(B); return B; }
    R.relier3d = function (S3) { R.s3 = S3; S3.synchroniser(C, bateaux); };
    R.fermer = function () { if (nav) nav.arreter(); };
    /* fiche */
    x.fiche.innerHTML = '<p class="vx-fiche-tete">' + (x.boss ? '<span class="boss">Boss</span>' : '') + (x.total > 1 ? '<span>Passe ' + (x.indexe + 1) + ' sur ' + x.total + '</span>' : '') + '<span>' + (brume ? 'Dans la Brume : calcule' : mode === 'lecture' ? 'Lis la carte, puis règle' : 'Manipule, regarde, puis largue') + '</span></p><p class="vx-enonce">' + V.fmt(Pb.enonce) + '</p>';
    var lire = A.el('p', 'vx-lire', '', { 'aria-live': 'polite' });
    var saisie = null, treuils = [], options = null, choisi = null, poignee = null, ordreInv = false, refs = {};
    var bLarguer = A.bouton(kind === 'norme' ? 'Lancer l’amarre' : (kind === 'aligne' || kind === 'parallele' || kind === 'choixcolin') ? 'Valider' : 'Larguer', 'pri vx-larguer', function () { valider(); });
    var bIndice = A.bouton('Indice', 'vx-indice', function () { indice(); });
    var bSol = A.bouton('Voir la solution', 'discret vx-solution', function () { solution(); });
    bSol.hidden = true;

    /* ------- la scène selon la sorte ------- */
    var A0 = Pb.A, B0 = Pb.B, fl = {}, rep = null;
    if (kind === 'ab' || kind === 'vent' || kind === 'ku' || kind === 'kvect' || kind === 'somme' || kind === 'norme') {
      refs.quai = kind === 'kvect' ? null : C.quai(B0 || V.add(A0, V.mul(Pb.k, Pb.u)), 'B');
      if (kind === 'kvect') refs.quai = null;
      C.point(A0, 'A', 'vx-pt-depart', null, [-12, 18], true);
      refs.bat = bateau(A0, '');
    }
    if (kind === 'base') { refs.quai = C.quai(B0, 'M'); refs.bat = bateau(A0, ''); }
    if (kind === 'convoi') {
      C.point(A0, 'A', '', null, [-12, 18]); C.point(B0, 'B', '', null, [12, -12]);
      fl.ab = C.fleche(A0, B0, 'vx-fin', '\\vv{AB}');
      C.point(Pb.C, 'C', '', null, [-12, 18], true);
      refs.bat = bateau(Pb.C, 'second');
    }
    if (kind === 'milieu') { C.point(A0, 'A', '', null, [-12, 18], true); C.point(B0, 'B', '', null, [12, 18], true); refs.bat = bateau(A0, ''); refs.bat2 = bateau(B0, 'second'); }
    if (kind === 'milbase') {
      var pa = V.add(Pb.O, V.add(V.mul(Pb.a[0], Pb.u), V.mul(Pb.a[1], Pb.v))), pb = V.add(Pb.O, V.add(V.mul(Pb.b[0], Pb.u), V.mul(Pb.b[1], Pb.v)));
      refs.pa = pa; refs.pb = pb;
      C.point(pa, 'A', '', null, [-12, 18], true); C.point(pb, 'B', '', null, [12, 18], true); refs.bat = bateau(pa, ''); refs.bat2 = bateau(pb, 'second');
    }
    if (kind === 'chaine') {
      C.bouee(A0, 'A', 'lanterne'); C.bouee(B0, 'B', 'lanterne');
      refs.chaine = C.chaine(Pb.xC);
      if (apercu) refs.faisceau = C.droite(A0, B0, 'faisceau');
      if (brume) C.couches.obj.querySelector('.vx-chaine').style.opacity = '.35';
    }
    if (kind === 'treuilcolin' || kind === 'choixcolin') {
      refs.O = [0, 0];
      if (apercu || mode === 'lecture') { fl.u = C.fleche([0, 0], Pb.u, 'vx-vec-u', '\\vec u'); C.droite([0, 0], Pb.u, 'faisceau'); }
    }
    if (kind === 'aligne' || kind === 'parallele') {
      C.svg.classList.add('vx-masque');
      [['A', A0], ['B', B0], ['C', Pb.C]].concat(kind === 'parallele' ? [['D', Pb.D]] : []).forEach(function (q) { C.bouee(q[1], q[0], 'lanterne'); });
    }

    /* ------- commandes ------- */
    var aperçuMaj = function () {};
    if (kind === 'ab' || kind === 'vent' || kind === 'convoi') {
      var orig = kind === 'convoi' ? Pb.C : A0, nomS = kind === 'convoi' ? null : kind === 'vent' ? '\\vec s' : '\\vec s';
      if (apercu) {
        var dep = null; [[1, 1], [-1, 1], [1, -1], [-1, -1]].some(function (d) { var q = V.add(orig, d); if (V.dans(q, C.F) && !V.veq(reponseCible(), q)) { dep = q; return true; } return false; });
        fl.s = C.fleche(orig, dep, '', null);
        if (kind === 'vent') fl.w = C.fleche(dep, V.add(dep, Pb.w), 'vx-vent', '\\vec w');
        poignee = C.poignee(dep, { label: kind === 'convoi' ? 'Point D : glisser, ou flèches du clavier' : 'Pointe de la voile : glisser, ou flèches du clavier', toucherCarte: true, inactif: function () { return bloque; },
          bouger: function (q) { aperçuMaj(q); } });
        refs.poignee = poignee;
        aperçuMaj = function (q) {
          var s = V.sub(q, orig);
          C.majFleche(fl.s, orig, q, nomS ? nomS + V.txCol(s) : '\\vv{CD}' + V.txCol(s), { cote: -1 });
          if (kind === 'vent') { C.majFleche(fl.w, q, V.add(q, Pb.w), '\\vec w'); }
          var arrivee = kind === 'vent' ? V.add(q, Pb.w) : q;
          lire.innerHTML = V.fmt(kind === 'convoi' ? 'Point $' + V.txPt('D', q) + '$ et $\\vv{CD}' + V.txCol(s) + '$' : 'Voile $\\vec s' + V.txCol(s) + '$' + (kind === 'vent' ? ' ; arrivée en $(' + V.tx(arrivee[0]) + ';' + V.tx(arrivee[1]) + ')$' : ''));
        };
        aperçuMaj(dep);
      } else {
        if (kind === 'vent') { fl.w = C.fleche(A0, V.add(A0, Pb.w), 'vx-vent', '\\vec w'); }
        saisie = (kind === 'convoi' ? UI.saisieVecteur(x.ctrl, { nom: 'D', point: true, labX: 'abscisse de D', labY: 'ordonnée de D', valider: valider })
          : UI.saisieVecteur(x.ctrl, { nom: kind === 'vent' ? '\\vec s' : '\\vv{AB}', labX: 'première coordonnée', labY: 'seconde coordonnée', valider: valider }));
      }
    }
    if (kind === 'kvect') {
      fl.u = C.fleche(A0, V.add(A0, Pb.u), 'vx-vec-u', '\\vec u');
      saisie = UI.saisieVecteur(x.ctrl, { nom: (V.eq(Pb.k, -1) ? '-' : V.tx(Pb.k)) + '\\vec u', valider: valider });
    }
    if (kind === 'milieu' || kind === 'milbase') {
      var pA = kind === 'milieu' ? A0 : refs.pa, pB = kind === 'milieu' ? B0 : refs.pb;
      if (apercu) {
        var dep2 = V.add(pA, [1, 0]); if (kind === 'milbase') dep2 = V.add(pA, Pb.u);
        fl.ai = C.fleche(pA, dep2, '', null); fl.bi = C.fleche(pB, dep2, 'vx-vec-v', null);
        poignee = C.poignee(dep2, { label: 'Bouée du rendez-vous : glisser, ou flèches du clavier', toucherCarte: true, pas: kind === 'milbase' ? 0.5 : 0.5, base: base, inactif: function () { return bloque; }, bouger: function (q) { aperçuMaj(q); } });
        refs.poignee = poignee;
        aperçuMaj = function (q) {
          C.majFleche(fl.ai, pA, q, null); C.majFleche(fl.bi, pB, q, null);
          var c = kind === 'milbase' ? coordBase(q) : q;
          lire.innerHTML = V.fmt('Bouée en $' + V.txPt('I', c) + '$' + (kind === 'milbase' ? ' dans le repère $(O;\\vec u,\\vec v)$' : ''));
        };
        aperçuMaj(dep2);
      } else saisie = UI.saisieVecteur(x.ctrl, { nom: 'I', point: true, labX: 'abscisse de I', labY: 'ordonnée de I', valider: valider });
    }
    function reponseCible() { var a = Pb.attendu.v; return kind === 'ab' || kind === 'vent' ? V.add(A0, a) : a; } /* (mémoire JS seulement) */
    function coordBase(q) { var w = V.sub(q, base.O), D = V.det(base.u, base.v); return [V.det(w, base.v) / D, V.det(base.u, w) / D]; }
    if (kind === 'ku') {
      fl.u0 = C.fleche(A0, V.add(A0, Pb.u), 'vx-vec-u', '\\vec u');
      if (apercu) {
        var tr = UI.treuil(x.ctrl, { nom: 'k', lab: 'k', min: -4, max: 4, pas: V.entier(Pb.attendu.v) ? 1 : 0.5, valeur: 1, cls: 'u', bloque: function () { return bloque; }, change: function () { aperçuMaj(); } });
        treuils.push(tr);
        refs.pas = [];
        aperçuMaj = function () {
          refs.pas.forEach(function (g) { g.remove(); }); refs.pas = [];
          var k = tr.valeur(), n = Math.ceil(Math.abs(k) - 1e-9), sgn = k < 0 ? -1 : 1, p = A0;
          for (var i = 0; i < n; i++) { var f = Math.min(1, Math.abs(k) - i), q = V.add(p, V.mul(sgn * f, Pb.u)); refs.pas.push(C.fleche(p, q, 'vx-vec-u vx-pas', null)); p = q; refs.pas.push(C.point(q, '', 'vx-pt-tour')); }
          if (fl.ku) fl.ku.remove(); fl.ku = C.fleche(A0, V.add(A0, V.mul(k, Pb.u)), '', (V.eq(k, -1) ? '-' : V.eq(k, 1) ? '' : V.tx(k)) + '\\vec u', null, { cote: -1 });
          fl.u0.style.opacity = '.0';
          lire.innerHTML = V.fmt('$' + (V.eq(k, -1) ? '-' : V.eq(k, 1) ? '' : V.tx(k)) + '\\vec u' + V.txCol(V.mul(k, Pb.u)) + '$');
        };
        aperçuMaj();
      } else saisie = UI.saisieNombre(x.ctrl, { nom: 'k', lab: 'valeur de k', valider: valider });
    }
    if (kind === 'somme' || kind === 'base') {
      var nu = Pb.noms ? Pb.noms[0] : 'u', nv = Pb.noms ? Pb.noms[1] : 'v';
      var bx = A.el('div', 'vx-treuils'); x.ctrl.appendChild(bx);
      var tu = UI.treuil(bx, { nom: 'x\\;(\\vec ' + nu + ')', lab: 'le nombre de pas de ' + nu, min: -4, max: 4, pas: 1, valeur: 0, cls: 'u', bloque: function () { return bloque; }, change: function () { aperçuMaj(); } });
      var tv = UI.treuil(bx, { nom: 'y\\;(\\vec ' + nv + ')', lab: 'le nombre de pas de ' + nv, min: -4, max: 4, pas: 1, valeur: 0, cls: 'v', bloque: function () { return bloque; }, change: function () { aperçuMaj(); } });
      treuils.push(tu, tv);
      if (kind === 'somme') { var O2 = coinLibre([Pb.u, Pb.v]); var cts = C.cotes(Pb.u, Pb.v); C.fleche(O2, V.add(O2, Pb.u), 'vx-vec-u vx-ref', '\\vec ' + nu, null, { cote: cts[0] }); C.fleche(O2, V.add(O2, Pb.v), 'vx-vec-v vx-ref', '\\vec ' + nv, null, { cote: cts[1] }); C.point(O2, '', 'vx-pt-ref'); }
      if (et.o && et.o.recif) {
        var xs = Pb.attendu.v; refs.recifP = V.add(A0, V.mul(xs[0], Pb.u)); refs.recif = C.recif(refs.recifP);
        var bo = A.bouton('Inverser l’ordre : ' + V.m('\\vec ' + nv) + ' d’abord', 'vx-ordre', function () { if (bloque) return; ordreInv = !ordreInv; bo.innerHTML = 'Inverser l’ordre : ' + V.m('\\vec ' + (ordreInv ? nu : nv)) + ' d’abord'; bo.setAttribute('aria-pressed', ordreInv ? 'true' : 'false'); aperçuMaj(); A.son.jouer('clic'); }, { 'aria-pressed': 'false' });
        bx.appendChild(bo);
      }
      refs.pas = [];
      aperçuMaj = function () {
        refs.pas.forEach(function (g) { g.remove(); }); refs.pas = [];
        var segs = routeSomme(tu.valeur(), tv.valeur());
        if (apercu) segs.forEach(function (s) { refs.pas.push(C.fleche(s[0], s[1], (s[2] === 'u' ? 'vx-vec-u' : 'vx-vec-v') + ' vx-pas', null)); refs.pas.push(C.point(s[1], '', 'vx-pt-tour')); });
        if (refs.recif) refs.recif.classList.toggle('danger', apercu && heurte(segs));
        lire.innerHTML = V.fmt('$' + V.combi(tu.valeur(), tv.valeur(), nu, nv).replace(/^0\\vec \w\+?/, '').replace(/[+-]0\\vec \w$/, '') + '$');
        if (V.eq(tu.valeur(), 0) && V.eq(tv.valeur(), 0)) lire.innerHTML = 'Règle les deux treuils.';
      };
      aperçuMaj();
    }
    /* un point de la carte d'où les vecteurs de référence tiennent dans la fenêtre, loin du chemin (A, B, coins de la route) */
    function coinLibre(vecs) {
      var cands = [], F = C.F; for (var x = F.x0 + 1; x <= F.x1 - 1; x++) for (var y = F.y0 + 1; y <= F.y1 - 1; y++) cands.push([x, y]);
      var evite = [A0, B0].concat(kind === 'somme' ? [V.add(A0, V.mul(Pb.attendu.v[0], Pb.u)), V.add(A0, V.mul(Pb.attendu.v[1], Pb.v))] : []);
      function dseg(p, a, b) { var ab = V.sub(b, a), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / Math.max(1e-9, V.n2(ab)))); return Math.sqrt(V.n2(V.sub(p, V.add(a, V.mul(t, ab))))); }
      var best = null, bs = -1;
      cands.forEach(function (c) {
        if (!vecs.every(function (w) { return V.dans(V.add(c, w), F); })) return;
        var sc = Math.min.apply(null, evite.map(function (e) { return Math.sqrt(V.n2(V.sub(e, c))); }).concat(evite.length > 2 ? [dseg(c, evite[0], evite[2]), dseg(c, evite[2], evite[1]), dseg(c, evite[0], evite[3]), dseg(c, evite[3], evite[1])] : []));
        if (sc > bs) { bs = sc; best = c; }
      });
      return best || [F.x0 + 1, F.y0 + 1];
    }
    function routeSomme(xx, yy) {
      var p = A0, segs = [], ord = ordreInv ? [['v', yy], ['u', xx]] : [['u', xx], ['v', yy]];
      ord.forEach(function (c) { var w = c[0] === 'u' ? Pb.u : Pb.v, n = Math.abs(c[1]), sg = c[1] < 0 ? -1 : 1; for (var i = 0; i < n; i++) { var q = V.add(p, V.mul(sg, w)); segs.push([p, q, c[0]]); p = q; } });
      return segs;
    }
    function heurte(segs) { if (!refs.recifP) return false; return segs.some(function (s, i) { return i < segs.length && V.veq(s[1], refs.recifP) && !V.veq(s[1], Pb.B); }); }
    if (kind === 'norme') {
      options = A.el('div', 'vx-options'); x.ctrl.appendChild(options);
      Pb.attendu.options.forEach(function (op, i) {
        var b = A.bouton('<svg class="vx-opt-ico" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="13" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="17" cy="17" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 4 q10 13 0 26" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>Amarre de ' + V.m(op.tex) + '</span>', 'vx-opt', function () { choisir(i, b); }, { 'aria-pressed': 'false' });
        options.appendChild(b);
      });
    }
    if (kind === 'choixcolin' || kind === 'aligne' || kind === 'parallele') {
      options = A.el('div', 'vx-options'); x.ctrl.appendChild(options);
      Pb.attendu.options.forEach(function (op, i) {
        var html = kind === 'choixcolin' ? '<span>Voile ' + V.m('\\vec v' + op.tex) + '</span>' : '<span>' + A.esc(op.tex) + '</span>';
        if (kind === 'choixcolin' && apercu) html = ico(op.vec) + html;
        var b = A.bouton(html, 'vx-opt', function () { choisir(i, b); }, { 'aria-pressed': 'false' });
        options.appendChild(b);
      });
    }
    function ico(v) { /* petite flèche exacte (même échelle pour toutes les options) */
      var L = Math.max(Math.abs(v[0]), Math.abs(v[1])) || 1, s = 13 / L, x2 = 17 + v[0] * s, y2 = 17 - v[1] * s, x1 = 17 - v[0] * s, y1 = 17 + v[1] * s, dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy), ux = dx / l, uy = dy / l, bx2 = x2 - ux * 6, by2 = y2 - uy * 6;
      return '<svg class="vx-opt-ico" viewBox="0 0 34 34" aria-hidden="true"><path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + bx2.toFixed(1) + ' ' + by2.toFixed(1) + '" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M' + x2.toFixed(1) + ' ' + y2.toFixed(1) + 'L' + (bx2 - uy * 3).toFixed(1) + ' ' + (by2 + ux * 3).toFixed(1) + 'L' + (bx2 + uy * 3).toFixed(1) + ' ' + (by2 - ux * 3).toFixed(1) + 'Z" fill="currentColor"/></svg>';
    }
    function choisir(i, b) { if (bloque || b.classList.contains('ecarte')) return; choisi = i; [].forEach.call(options.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); }); A.son.jouer('clic'); valider(); }
    if (kind === 'treuilcolin') {
      fl.v = C.fleche([0, 0], [Pb.c, 0], 'vx-vec-v', null);
      if (apercu) {
        var tc = UI.treuil(x.ctrl, { nom: 'y', lab: 'y', min: -8, max: 8, pas: V.entier(Pb.attendu.v) ? 1 : 0.5, valeur: 0, cls: 'v', bloque: function () { return bloque; }, change: function () { aperçuMaj(); } });
        treuils.push(tc);
        aperçuMaj = function () { var y = tc.valeur(), w = [Pb.c, y]; C.majFleche(fl.v, [0, 0], w, '\\vec v' + V.txCol(w), { cote: -1 }); var d = V.det(Pb.u, w); lire.innerHTML = V.fmt('$\\det(\\vec u,\\vec v)=' + V.txp(Pb.u[0]) + '\\times' + V.txp(y) + '-' + V.txp(Pb.c) + '\\times' + V.txp(Pb.u[1]) + '=' + V.tx(d) + '$'); lire.classList.toggle('juste', V.eq(d, 0)); };
        aperçuMaj();
      } else { fl.v.style.display = 'none'; saisie = UI.saisieNombre(x.ctrl, { nom: 'y', lab: 'valeur de y', valider: valider }); }
    }
    if (kind === 'chaine') {
      if (apercu) {
        var y0 = V.eq(Pb.attendu.v, 0) ? 1 : 0, depC = [Pb.xC, y0];
        refs.bc = C.bouee(depC, 'C', '');
        poignee = C.poignee(depC, { label: 'Bouée C sur sa chaîne : glisser, ou flèches haut et bas', pas: V.entier(Pb.attendu.v) ? 1 : 0.5, toucherCarte: true, contrainte: function (q) { return [Pb.xC, q[1]]; }, inactif: function () { return bloque; }, bouger: function (q) { aperçuMaj(q); } });
        refs.poignee = poignee;
        aperçuMaj = function (q) {
          refs.bc.setAttribute('transform', 'translate(' + C.X(q[0]) + ' ' + C.Y(q[1]) + ')');
          var ab = V.sub(B0, A0), ac = V.sub(q, A0), d = V.det(ab, ac);
          lire.innerHTML = V.fmt('$' + V.txPt('C', q) + '$ : $\\det(\\vv{AB},\\vv{AC})=' + V.tx(d) + '$'); lire.classList.toggle('juste', V.eq(d, 0));
        };
        aperçuMaj(depC);
      } else saisie = UI.saisieNombre(x.ctrl, { nom: 'y', lab: 'ordonnée de C', valider: valider });
    }
    x.ctrl.appendChild(lire);
    x.acts.appendChild(bLarguer); x.acts.appendChild(bIndice); x.acts.appendChild(bSol);
    if (saisie) setTimeout(function () { if (!matchMedia('(pointer: coarse)').matches) saisie.focus(); }, 60);

    /* ------- lire la réponse ------- */
    function reponse() {
      if (saisie) return saisie.valeur();
      if (treuils.length === 2) return [treuils[0].valeur(), treuils[1].valeur()];
      if (kind === 'ku') return treuils[0].valeur();
      if (kind === 'treuilcolin') return treuils[0].valeur();
      if (options) return choisi;
      if (poignee) {
        var q = poignee.valeur();
        if (kind === 'ab') return V.sub(q, A0);
        if (kind === 'vent') return V.sub(q, A0);
        if (kind === 'convoi') return q;
        if (kind === 'milieu') return q;
        if (kind === 'milbase') return coordBase(q);
        if (kind === 'chaine') return q[1];
      }
      return null;
    }

    /* ------- valider ------- */
    function valider() {
      if (bloque) return;
      var r = reponse();
      if (options && choisi == null) { x.dire('Leilani', 'Choisis d’abord une réponse.', 'calme'); return; }
      if (kind === 'somme' || kind === 'base') { if (V.eq(r[0], 0) && V.eq(r[1], 0)) { x.dire('Leilani', 'Règle les treuils avant de larguer.', 'calme'); return; } }
      var J = V.juger(Pb, r);
      if (J.vide) { if (saisie) saisie.marquer(r && r.map ? r.map(function (v) { return isFinite(v); }) : false); x.dire('Leilani', 'Écris un nombre dans chaque case : un entier, un décimal avec une virgule ou une fraction comme $3/2$.', 'calme'); A.son.jouer('refus'); return; }
      if (J.juste && refs.recif && heurte(routeSomme(r[0], r[1]))) { J = { juste: false, erreur: null, recif: true }; }
      bloque = true; [saisie].concat(treuils).forEach(function (s) { if (s && s.bloquer) s.bloquer(true); });
      if (innerWidth < 900) { var rb = x.boite.getBoundingClientRect(); if (rb.top < 0 || rb.bottom > innerHeight) try { x.boite.scrollIntoView({ block: 'start', behavior: A.reduit ? 'auto' : 'smooth' }); } catch (e) {} } /* téléphone : on regarde le bateau partir */
      bLarguer.disabled = true;
      if (J.juste) { juste(r); return; }
      faux(r, J);
    }
    function deverrouiller() { bloque = false; [saisie].concat(treuils).forEach(function (s) { if (s && s.bloquer) s.bloquer(false); }); bLarguer.disabled = false; }

    /* ------- route animée ------- */
    function routeDe(r) {
      switch (kind) {
        case 'ab': return [[[A0, V.add(A0, r)]]];
        case 'vent': var m = V.add(A0, r); return [[[A0, m], [m, V.add(m, Pb.w)]]];
        case 'ku': return [[[A0, V.add(A0, V.mul(r, Pb.u))]]];
        case 'kvect': return [[[A0, V.add(A0, r)]]];
        case 'somme': case 'base': return [routeSomme(r[0], r[1]).map(function (s) { return [s[0], s[1]]; })];
        case 'convoi': return [[[Pb.C, r]]];
        case 'milieu': return [[[A0, r]], [[B0, r]]];
        case 'milbase': var q = V.add(base.O, V.add(V.mul(r[0], base.u), V.mul(r[1], base.v))); return [[[refs.pa, q]], [[refs.pb, q]]];
        default: return null;
      }
    }
    function naviguer(routes, fini, cls) {
      var bs = [refs.bat, refs.bat2], n = routes.length, k = 0;
      if (!n) { fini(); return; }
      routes.forEach(function (segs, i) {
        var B = bs[i]; if (!B) { if (++k === n) fini(); return; }
        if (cls) B.g.classList.add(cls);
        A.son.jouer('woosh');
        nav = C.naviguer(B, segs, { vitesse: cls ? 5 : brume ? 3.6 : 3, fin: function () { if (++k === n) fini(); } });
      });
    }
    function juste(r) {
      A.son.jouer('ok');
      var routes = routeDe(r);
      var fini = function () {
        if (refs.quai) refs.quai.classList.add('atteint');
        A.son.jouer('pose');
        var cible = kind === 'milieu' ? r : kind === 'milbase' ? V.add(base.O, V.add(V.mul(r[0], base.u), V.mul(r[1], base.v))) : kind === 'convoi' ? r : kind === 'kvect' ? V.add(A0, r) : (B0 || null);
        if (kind === 'kvect') C.fleche(A0, V.add(A0, r), 'vx-fin', (V.eq(Pb.k, -1) ? '-' : V.tx(Pb.k)) + '\\vec u', null, { cote: -1 });
        if (kind === 'convoi') { C.fleche(Pb.C, r, 'vx-fin', '\\vv{CD}', null, { cote: -1 }); K.svgEl('path', { d: 'M' + C.X(A0[0]) + ' ' + C.Y(A0[1]) + 'L' + C.X(Pb.C[0]) + ' ' + C.Y(Pb.C[1]) + 'M' + C.X(B0[0]) + ' ' + C.Y(B0[1]) + 'L' + C.X(r[0]) + ' ' + C.Y(r[1]), class: 'vx-droite' }, C.couches.obj); C.point(r, 'D', '', null, [12, -12]); }
        if (kind === 'milieu' || kind === 'milbase') { C.bouee(cible, 'I', ''); }
        if (kind === 'ab' || kind === 'vent' || kind === 'ku' || kind === 'somme') C.fleche(A0, B0, 'vx-cible-f', null);
        if (cible && x.gerbe !== false) gerbe(cible);
        if (R.s3 && R.s3.gerbe && cible) R.s3.gerbe(cible);
        conclure(true);
      };
      if (kind === 'norme') { amarre(Pb.attendu.options[r].v, true, fini); return; }
      if (kind === 'chaine') { refs.bcFin = C.bouee([Pb.xC, r], 'C', ''); if (refs.poignee) refs.poignee.detruire(); C.droite(A0, B0, ''); fini(); return; }
      if (kind === 'treuilcolin') { var w = [Pb.c, r]; C.majFleche(fl.v, [0, 0], w, '\\vec v' + V.txCol(w), { cote: -1 }); fl.v.style.display = ''; C.droite([0, 0], Pb.u, 'faisceau'); fini(); return; }
      if (kind === 'choixcolin') { var op = Pb.attendu.options[r]; C.fleche([0, 0], op.vec, 'vx-fin', '\\vec v'); if (!fl.u) fl.u = C.fleche([0, 0], Pb.u, 'vx-vec-u', '\\vec u'); C.droite([0, 0], Pb.u, 'faisceau'); options.children[r].classList.add('bonne'); fini(); return; }
      if (kind === 'aligne' || kind === 'parallele') { reveler(); options.children[r].classList.add('bonne'); fini(); return; }
      if (refs.poignee) { refs.poignee.g.style.display = 'none'; }
      naviguer(routes, fini);
    }
    function gerbe(p) { if (A.eclat && A.eclat.gerbe) { var m = C.svg.getScreenCTM(); if (!m) return; var pt = C.svg.createSVGPoint(); pt.x = C.X(p[0]); pt.y = C.Y(p[1]); pt = pt.matrixTransform(m); A.eclat.gerbe(pt.x, pt.y, { n: 26, couleurs: ['#e8c766', '#fff7e3', '#5fd3a0'], forme: 'rond' }); } }
    function reveler() {
      C.svg.classList.remove('vx-masque'); C.brume(false);
      var bv = C.couches.brume.querySelector('.vx-brume-voile'); if (bv) bv.remove();
      if (kind === 'aligne') { C.fleche(A0, B0, 'vx-vec-u', '\\vv{AB}'); C.fleche(A0, Pb.C, 'vx-vec-v', '\\vv{AC}', null, { cote: -1 }); if (Pb.attendu.bonne === 0) C.droite(A0, B0, ''); }
      if (kind === 'parallele') { C.droite(A0, B0, ''); C.droite(Pb.C, Pb.D, 'cd'); C.fleche(A0, B0, 'vx-vec-u', '\\vv{AB}'); C.fleche(Pb.C, Pb.D, 'vx-vec-v', '\\vv{CD}'); }
    }
    /* l'amarre : on la lance de la longueur choisie, en direction de la bitte */
    function amarre(L, ok, fini) {
      var d = V.sub(B0, A0), n = Math.sqrt(V.n2(d)), u = [d[0] / n, d[1] / n], q = V.add(A0, V.mul(Math.min(L, n), u));
      var path = K.svgEl('path', { class: 'vx-amarre' + (ok ? '' : ' faux'), d: 'M' + C.X(A0[0]) + ' ' + C.Y(A0[1]) + 'L' + C.X(A0[0]) + ' ' + C.Y(A0[1]) }, C.couches.vec);
      path.style.stroke = ok ? 'var(--vx-route)' : 'var(--s-revoir)'; path.style.strokeWidth = '3'; path.style.fill = 'none'; path.style.strokeDasharray = ok ? '' : '6 4';
      var mou = L > n ? Math.min(60, (L - n) * C.U * 0.6) : 0;
      A.tween(A.reduit ? 1 : 700, function (t) {
        var e = Math.min(1, t), p = V.add(A0, V.mul(e, V.sub(q, A0))), mx = (C.X(A0[0]) + C.X(p[0])) / 2 + u[1] * mou * e, my = (C.Y(A0[1]) + C.Y(p[1])) / 2 + u[0] * mou * e;
        path.setAttribute('d', 'M' + C.X(A0[0]) + ' ' + C.Y(A0[1]) + 'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + C.X(p[0]).toFixed(1) + ' ' + C.Y(p[1]).toFixed(1));
      }, function () { if (ok) path.classList.add('tendue'); else setTimeout(function () { path.remove(); }, 1600); fini(); });
    }

    function faux(r, J) {
      A.son.jouer('ko');
      var finFaux = function () {
        var stop = x.erreur(J.erreur);
        var expl = J.erreur ? V.ERREURS[J.erreur].explication : '';
        x.dire('Leilani', constat(r, J) + (expl ? ' ' + expl : ''), 'reflexion');
        if (stop) return;
        if (erreursLocales() >= 2) bSol.hidden = false;
        setTimeout(function () { revenir(); deverrouiller(); if (saisie) (saisie.reprendre || saisie.focus)(); }, A.reduit ? 100 : 900);
      };
      nErr++;
      if (kind === 'norme') { options.children[r].classList.add('ecarte'); amarre(Pb.attendu.options[r].v, false, finFaux); return; }
      if (options) { options.children[r].classList.add('ecarte'); options.children[r].setAttribute('aria-pressed', 'false'); if (kind === 'aligne' || kind === 'parallele') { finFaux(); return; } finFaux(); return; }
      if (kind === 'chaine' || kind === 'treuilcolin') { finFaux(); return; }
      var routes = routeDe(r);
      if (!routes) { finFaux(); return; }
      /* le bateau part pour de vrai… et n'arrive pas : un fantôme ambre montre où mène la route écrite */
      fantomes = [];
      routes.forEach(function (segs, i) {
        var B = i === 0 ? refs.bat : refs.bat2; if (!B) return;
        var arr = segs[segs.length - 1][1];
        segs.forEach(function (s) { fantomes.push(C.fleche(s[0], s[1], 'vx-faux', null)); });
        fantomes.push(C.point(arr, '', 'vx-pt-faux'));
      });
      naviguer(routes, finFaux, 'fantome');
    }
    var nErr = 0, fantomes = [];
    function erreursLocales() { return nErr; }
    function revenir() {
      fantomes.forEach(function (f) { f.remove(); }); fantomes = [];
      if (refs.bat) { refs.bat.g.classList.remove('fantome'); refs.bat.placer(kind === 'convoi' ? Pb.C : kind === 'milbase' ? refs.pa : A0, 0); }
      if (refs.bat2) { refs.bat2.g.classList.remove('fantome'); refs.bat2.placer(kind === 'milbase' ? refs.pb : B0, Math.PI); }
    }
    function constat(r, J) {
      if (J.recif) return 'Le compte est juste, mais la route passe sur le récif ! Les mêmes pas dans l’autre ordre mènent au même quai.';
      switch (kind) {
        case 'ab': return 'Avec la voile $' + V.txCol(r) + '$, le bateau arrive en $(' + V.tx(A0[0] + r[0]) + ';' + V.tx(A0[1] + r[1]) + ')$, pas en $B$.';
        case 'vent': var q = V.add(V.add(A0, r), Pb.w); return 'Voile $' + V.txCol(r) + '$ puis vent : le bateau arrive en $(' + V.tx(q[0]) + ';' + V.tx(q[1]) + ')$, pas en $B$.';
        case 'ku': var q2 = V.add(A0, V.mul(r, Pb.u)); return 'Avec $k=' + V.tx(r) + '$, le bateau arrive en $(' + V.tx(q2[0]) + ';' + V.tx(q2[1]) + ')$, pas en $B$.';
        case 'kvect': return 'Ce n’est pas $' + (V.eq(Pb.k, -1) ? '-' : V.tx(Pb.k)) + '\\vec u$.';
        case 'somme': case 'base': var q3 = V.add(A0, V.add(V.mul(r[0], Pb.u), V.mul(r[1], Pb.v))); return 'Avec ces pas, le bateau arrive en $(' + V.tx(q3[0]) + ';' + V.tx(q3[1]) + ')$' + (kind === 'base' ? '' : ', pas en $B$') + '.';
        case 'convoi': return 'Le second bateau arrive en $' + V.txPt('D', r) + '$ : $\\vv{CD}' + V.txCol(V.sub(r, Pb.C)) + '$ n’est pas égal à $\\vv{AB}$.';
        case 'milieu': return 'Les deux bateaux n’ont pas fait le même chemin : $\\vv{AI}' + V.txCol(V.sub(r, A0)) + '$ et $\\vv{IB}' + V.txCol(V.sub(B0, r)) + '$ ne sont pas égaux.';
        case 'milbase': return 'Les deux bateaux n’ont pas fait le même chemin jusqu’à cette bouée.';
        case 'norme': var o2 = Pb.attendu.options[r]; return 'Une amarre de $' + o2.tex + '$ est ' + (o2.v < Math.sqrt(V.n2(V.sub(B0, A0))) ? 'trop courte' : 'trop longue') + '.';
        case 'chaine': var ac = V.sub([Pb.xC, r], A0), d = V.det(V.sub(B0, A0), ac); return 'Avec $y=' + V.tx(r) + '$, $\\det(\\vv{AB},\\vv{AC})=' + V.tx(d) + '$ : ce n’est pas 0, les trois bouées ne sont pas alignées.';
        case 'treuilcolin': var d2 = V.det(Pb.u, [Pb.c, r]); return 'Avec $y=' + V.tx(r) + '$, $\\det(\\vec u,\\vec v)=' + V.tx(d2) + '$, pas 0.';
        case 'choixcolin': var op = Pb.attendu.options[r]; return 'Cette voile a un déterminant non nul avec $\\vec u$ : $\\det\\left(\\vec u,' + op.tex + '\\right)=' + V.tx(V.det(Pb.u, op.vec)) + '$.';
        case 'aligne': case 'parallele': return 'Ce n’est pas la bonne réponse : calcule le déterminant.';
      }
      return 'Ce n’est pas encore ça.';
    }
    function indice() {
      var t = {
        ab: 'Extrémité moins origine : $x_B-x_A$, puis $y_B-y_A$.', convoi: '$\\vv{CD}=\\vv{AB}$ : ajoute les coordonnées de $\\vv{AB}$ à celles de $C$.', vent: 'Il faut $\\vec s+\\vec w=\\vv{AB}$ : calcule $\\vv{AB}$, puis retire $\\vec w$.',
        ku: 'Calcule $\\vv{AB}$, puis divise sa première coordonnée par celle de $\\vec u$ ; vérifie avec la seconde.', kvect: 'Multiplie chaque coordonnée de $\\vec u$ par $k$, en gardant les signes.',
        somme: 'Le bateau avance de $x\\vec u+y\\vec v$ : essaie d’abord le long d’une voile, puis complète avec l’autre.', base: 'Compte les pas de $\\vec u$ puis de $\\vec v$ le long du quadrillage oblique, depuis $O$.',
        milieu: 'Fais la moyenne des abscisses, puis celle des ordonnées.', milbase: 'Repère les coordonnées de $A$ et de $B$ dans la base $(\\vec u,\\vec v)$, puis fais les moyennes.',
        norme: 'Calcule $\\vv{AB}$, puis $\\sqrt{x^2+y^2}$.', chaine: '$\\vv{AC}$ a pour coordonnées $\\binom{x_C-x_A}{y-y_A}$. Écris $\\det(\\vv{AB},\\vv{AC})=0$.',
        treuilcolin: 'Écris $\\det(\\vec u,\\vec v)=xy\'-x\'y=0$ avec $y$ inconnu.', choixcolin: 'Pour chaque voile, calcule le déterminant avec $\\vec u$ : un seul vaut 0.',
        aligne: 'Calcule $\\vv{AB}$ et $\\vv{AC}$, puis $\\det(\\vv{AB},\\vv{AC})$.', parallele: 'Calcule $\\vv{AB}$ et $\\vv{CD}$, puis leur déterminant.'
      }[kind];
      x.dire('Mei', t, 'calme');
    }
    function solution() {
      if (bloque) return;
      x.solution();
      var cor = A.el('div', 'vx-corrige'); cor.innerHTML = Pb.corrige.map(function (l) { return '<p>' + V.fmt(l) + '</p>'; }).join('');
      x.ctrl.appendChild(cor);
      var a = Pb.attendu;
      if (saisie) saisie.ecrire(a.v);
      else if (treuils.length === 2) { treuils[0].regler(a.v[0]); treuils[1].regler(a.v[1]); aperçuMaj(); }
      else if (treuils.length === 1) { treuils[0].regler(a.v); aperçuMaj(); }
      else if (options) { choisi = a.bonne; }
      else if (poignee) {
        var q = kind === 'ab' || kind === 'vent' ? V.add(A0, a.v) : kind === 'milbase' ? V.add(base.O, V.add(V.mul(a.v[0], base.u), V.mul(a.v[1], base.v))) : kind === 'chaine' ? [Pb.xC, a.v] : a.v;
        poignee.placer(q); aperçuMaj(q);
      }
      if (refs.recif && heurte(routeSomme(a.v[0], a.v[1])) && !ordreInv) { var b = x.ctrl.querySelector('.vx-ordre'); if (b) b.click(); }
      bSol.hidden = true;
      if (!bloque) setTimeout(valider, 400);
    }
    function conclure() {
      x.juste(Pb);
      var cor = x.ctrl.querySelector('.vx-corrige');
      if (!cor) { cor = A.el('div', 'vx-corrige'); cor.innerHTML = Pb.corrige.map(function (l) { return '<p>' + V.fmt(l) + '</p>'; }).join(''); x.ctrl.appendChild(cor); }
      var bravo = { norme: 'Amarre tendue, pile jusqu’à la bitte !', milieu: 'Rendez-vous parfait : les deux bateaux ont fait le même chemin.', milbase: 'Rendez-vous parfait, même sur la Rose.', convoi: 'Le convoi suit exactement le même vecteur.', chaine: 'Les trois bouées sont alignées : le faisceau passe.', treuilcolin: 'Déterminant nul : la voile tient le chenal.', choixcolin: 'La voile tient le chenal.', aligne: 'Bien vu : le déterminant a parlé.', parallele: 'Bien vu : le déterminant a parlé.', kvect: 'La roue est réglée.' }[kind];
      x.dire('Leilani', bravo || ['Accosté ! Route exacte.', 'Parfait : la Brume n’a rien pu effacer.', 'Juste ! La farine arrive à l’heure.'][Math.floor(Math.random() * 3)], 'joie');
      bLarguer.hidden = true; bIndice.hidden = true; bSol.hidden = true;
      var bS = A.bouton('Continuer', 'pri vx-continuer', function () { bS.disabled = true; x.suivant(); });
      x.acts.insertBefore(bS, x.acts.firstChild);
      setTimeout(function () { try { bS.focus({ preventScroll: true }); } catch (e) {} }, 50);
    }
    R.kind = kind; R.mode = mode; R.treuils = treuils; R.ordreInverse = function () { return ordreInv; }; R.recif = function () { return refs.recifP || null; }; R.occupe = function () { return bloque; };
    return R;
  }

  /* ═════ défis ═════ */
  var SORTES_DEFI = N.SORTES_DEFI, etapesDefi = N.etapesDefi;
  function lancerDefi(o) {
    var graine = o.mode === 'jour' ? A.fnv('moulins|jour|' + A.aujourdhui()) : o.graine;
    E.ecran('v3-jeu vx-ecran', '');
    partie({ titre: o.mode === 'jour' ? 'Défi du jour' : 'Défi reçu', lib: o.mode === 'jour' ? A.aujourdhui().split('-').reverse().join('/') : 'Code', etapes: etapesDefi(graine), defi: true, dit: 'Six passes, les mêmes pour toute la classe. Plus tu es juste et rapide, plus tu marques.', monde: 1 }, function (res) {
      var code = A.codeDefi.faire(PREFIXE, graine, 6, res.score);
      if (o.mode === 'jour') { var avant = P.jour[A.aujourdhui()]; if (avant == null || res.score > avant) P.jour[A.aujourdhui()] = res.score; }
      P.records.push({ s: res.score, d: A.aujourdhui(), m: o.mode }); P.records.sort(function (a, b) { return b.s - a.s; }); P.records = P.records.slice(0, 10); sauver();
      var l = res.lignes.slice();
      l.push('Ton code : <b class="vx-code">' + code + '</b> — un ou une camarade qui l’entre joue les mêmes passes et voit ton score.');
      if (o.score != null) l.push(res.score > o.score ? 'Défi relevé : tu dépasses ' + o.score + ' points !' : res.score === o.score ? 'Égalité parfaite avec ' + o.score + ' points.' : 'Le score à battre était ' + o.score + ' points.');
      ecranFin({ titre: o.mode === 'jour' ? 'Défi du jour terminé' : 'Défi terminé', etoiles: res.etoiles, score: res.score, lignes: l, cible: res.cible, actions: [['Copier le code', 'pri', function () { try { navigator.clipboard.writeText(code); UI.toast('Code copié.'); } catch (e) { UI.toast(code); } }], ['Rejouer', '', function () { lancerDefi(o); }], ['Accueil', 'discret', accueil]] });
    });
  }
  function saisirCode() {
    E.ecran('v3-code-ecran', '<b>Relever un défi</b>');
    var s = A.el('section', 'v3-panneau-simple');
    s.innerHTML = '<h1 class="v3-h1">Relever un défi</h1><p>Entre le code reçu (par exemple ' + PREFIXE + '-7KQ2M9AB4-850) : tu joueras exactement les mêmes passes.</p>';
    var f = A.el('form', 'v3-code'), inp = A.el('input', 'v3-champ-code', null, { type: 'text', 'aria-label': 'Code du défi', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: PREFIXE + '-…' });
    var msg = A.el('p', 'v3-msg', '', { 'aria-live': 'polite' });
    f.appendChild(inp); f.appendChild(A.bouton('Jouer ce défi', 'pri', null, { type: 'submit' }));
    f.addEventListener('submit', function (e) { e.preventDefault(); var c = A.codeDefi.lire(PREFIXE, inp.value); if (c.erreur) { msg.textContent = c.erreur; return; } lancerDefi({ mode: 'code', graine: c.graine, score: c.score }); });
    s.appendChild(f); s.appendChild(msg); main.appendChild(s); inp.focus();
  }
  /* Haute mer : sans fin, difficulté qui monte, trois coques */
  function lancerHauteMer() {
    var graine = A.fnv('moulins|hm|' + Date.now());
    partie({ titre: 'Haute mer', lib: 'Sans fin', coques: 3, sansFin: function (i) { return N.passeHauteMer(graine, i); }, dit: 'Des passes sans fin, de plus en plus au large. Chaque erreur coûte une coque : il y en a trois.', monde: 1 }, function (res) {
      var rec = res.passes > P.hm.record; if (rec) P.hm.record = res.passes; sauver();
      ecranFin({ titre: 'Fin de la haute mer', score: res.score, lignes: [res.passes + ' passe' + (res.passes > 1 ? 's' : '') + ' réussie' + (res.passes > 1 ? 's' : '') + (rec ? ' : nouveau record !' : ' (record : ' + P.hm.record + ')')], cible: res.cible, actions: [['Repartir', 'pri', lancerHauteMer], ['Accueil', 'discret', accueil]] });
    });
  }
  /* séance ciblée sur une erreur */
  function lancerCible(type) {
    var etapes = N.etapesCible(type, A.fnv('moulins|cible|' + type + '|' + Date.now()));
    partie({ titre: 'Passes ciblées : ' + DIAG.types[type].nom, lib: 'Séance', etapes: etapes, dit: DIAG.types[type].explication, monde: 0 }, function (res) {
      if (!res.erreurs && DIAG) DIAG.seance(type);
      ecranFin({ titre: res.erreurs ? 'Séance terminée' : 'Séance réussie', etoiles: res.etoiles, score: res.score, lignes: res.lignes.concat([res.erreurs ? 'Il reste des erreurs : une autre séance aidera.' : 'Le compteur de cette erreur est remis à zéro.']), actions: [['Une autre séance', 'pri', function () { lancerCible(type); }], ['Mes points', '', points], ['Accueil', 'discret', accueil]] });
    });
  }
  function points() {
    E.ecran('v4-points-ecran', '<span>Mes points à travailler</span>');
    A.ecranPoints.rafraichir = points;
    A.ecranPoints(main, DIAG, { titreJeu: 'Les bateaux-moulins', lancerSeance: lancerCible, retour: accueil });
  }
  function atelierNia() {
    E.ecran('hi-carte-ecran', '<span>L’atelier de Nia</span>');
    A.carteAtelier(main, HIS.etatCarte(), function (l) { var sc = l.scenes.filter(Boolean), i = 0; (function suite() { if (i < sc.length) A.scene(sc[i++], suite); })(); });
  }
  function flottille() {
    E.ecran('v3-coll-ecran', '<span>La flottille</span>');
    var s = A.el('section', 'v3-carte'), tot = etoilesTot();
    s.innerHTML = '<div class="v3-carte-tete"><h1 class="v3-h1">La flottille</h1><span class="at-total">' + A.etoiles(1, 'petit') + '<b>' + tot + '</b> étoiles</span></div><p class="v3-note">Chaque bateau se débloque avec les étoiles de la campagne. Touche un bateau débloqué pour naviguer avec.</p>';
    var g = A.el('div', 'v3-coll-grille');
    Object.keys(FLOTTE).forEach(function (k) {
      var f = FLOTTE[k], ok = TOUT || tot >= f.etoiles, pris = (P.choix.coque || 'classique') === k;
      var b = A.bouton('<span class="v3-pastille vx-pastille"><svg viewBox="-28 -16 56 32" aria-hidden="true" style="--vx-cabine:' + f.cabine + ';--vx-voile:' + f.voile + '">' + K.bateauSVG() + '</svg></span><b>' + A.esc(f.nom) + '</b><small>' + (ok ? (pris ? 'À la manœuvre' : 'Débloqué') : f.etoiles + ' étoiles') + '</small>', 'v3-cosm' + (ok ? '' : ' ferme') + (pris ? ' pris' : ''), function () { if (!ok) { A.secouer(b); return; } P.choix.coque = k; sauver(); appliquerCoque(); flottille(); }, { 'aria-pressed': pris ? 'true' : 'false' });
      g.appendChild(b);
    });
    s.appendChild(g);
    var rec = A.el('div', 'v3-records'); rec.innerHTML = '<h2 class="v3-h2">Records</h2><p>Haute mer : <b>' + P.hm.record + '</b> passes. Meilleurs défis : ' + (P.records.length ? P.records.slice(0, 5).map(function (r) { return r.s + ' pts (' + r.d.split('-').reverse().join('/') + ')'; }).join(', ') : 'aucun pour l’instant') + '.</p>';
    s.appendChild(rec); main.appendChild(s);
  }
  function aide() {
    E.ecran('v3-code-ecran', '<b>Comment jouer</b>');
    var s = A.el('section', 'v3-panneau-simple');
    s.innerHTML = '<h1 class="v3-h1">Comment jouer</h1><div class="cr-aide-txt"><ol>' +
      '<li><b>Un bateau ne bouge que d’un vecteur.</b> Il accoste si sa route vaut exactement ' + V.m('\\vv{AB}') + ' ; sinon un fantôme ambre montre où mène ta route.</li>' +
      '<li><b>Aperçu</b> : glisse la pointe de la voile (souris ou doigt), ou touche la carte ; au clavier, Tab jusqu’à la poignée puis les flèches. Les treuils se règlent avec − et +.</li>' +
      '<li><b>Brume</b> : le quadrillage disparaît. Tape les coordonnées avec le pavé (le signe − et la barre de fraction y sont) ou le clavier, puis Entrée.</li>' +
      '<li><b>Indice</b> donne la méthode, jamais la réponse ; après deux essais, <b>Voir la solution</b> montre le calcul.</li>' +
      '<li>Étoiles : 3 sans erreur, 2 avec une ou deux, 1 sinon. Le son est coupé au départ (icône en haut).</li></ol></div>';
    s.appendChild(A.bouton('Retour', 'pri', accueil));
    main.appendChild(s);
  }
  window.SigmaMoulins = { accueil: accueil, carte: carte, jouerNiveau: jouerNiveau, defi: lancerDefi, hauteMer: lancerHauteMer, cible: lancerCible, etapesDefi: etapesDefi, P: function () { return P; } };
  accueil();
})();
