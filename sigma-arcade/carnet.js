/* =====================================================================
   Σ Sigma — CARNET DE VOYAGE de Sigma Arcade (19/12/2026)
   ---------------------------------------------------------------------
   Remplace le passeport de /sigma-arcade/. Un carnet par classe : une page
   par chapitre réel du site (front matter « chapitres » ou « themes » de
   classes/<classe>/index.md, transmis par le bloc JSON #cv-donnees), avec
   son TAMPON DE MAÎTRISE (jamais le temps passé) :
     Bronze  une activité du chapitre réussie à 50 % (flash, QCM, trous) ou un jeu du chapitre en Bronze ;
     Argent  QCM intermédiaire réussi à 70 % ou un jeu du chapitre en Argent ;
     Or      QCM final réussi (75 % sans aide, soit 9/12 : seuil de quiz.js) ET un jeu du chapitre en Or ;
     Platine Or + épreuve Platine d'un jeu du chapitre + QCM final sans faute ou approfondissement à 80 %.
   Un chapitre sans jeu (ou sans quiz) n'exige que la partie qui existe. Les jeux des erreurs fréquentes
   (_data/jeux_erreurs.yml) sont proposés dans tous les chapitres : ils servent à la remédiation et ne
   comptent pour aucun tampon. Carnet « Bases du collège » : une page par jeu de remise à niveau, tampon =
   médailles du jeu.

   Données lues (aucune n'est dupliquée) : SigmaMemoire (chapitres vus, scores des quiz « sigma-quiz-v1 »,
   passeport des jeux « sigma-passeport-v1 »), SigmaRevision (boîtes des questions flash). Seule donnée
   ajoutée : « sigma-memoire-voyage » { v, j: [jours actifs], obj: objectif hebdomadaire, vus: {classe: tampons déjà
   montrés} } — préfixe « sigma-memoire-v » : donnée d'élève pour sigma-memoire.js (rangée selon l'appareil,
   effacée par « Changer d'élève »). Jours comptés depuis le 1er janvier 2026 (comme les révisions).
   Les jeux y notent leurs jours de jeu (sigma-progression.js) ; le carnet y ajoute les jours qu'il observe
   (visites de chapitres, quiz datés, médailles datées, révisions). Rien n'est envoyé.

   Classe ouverte : ancre (#<classe> ou ancien #<niveau>), sinon « Ma classe » (localStorage « sigma-ma-classe »,
   identifiant de _data/classes.yml), sinon choix enregistré (« sigma-arcade-carnet », ancien « sigma-arcade-niveau »),
   sinon classe du dernier chapitre ouvert, sinon Seconde.

   API : window.SigmaCarnet.init(o) (appelé par le script du catalogue) → { niveau(), ancre(), depuisAncre(), rendre() } ;
   SigmaCarnet.etat() (tests) : classe, titre, tampons, prochaine étape, semaines.
   ===================================================================== */
(function () {
  'use strict';
  if (window.SigmaCarnet) return;

  var doc = document, win = window;
  var TIERS = ['bronze', 'argent', 'or', 'platine'], NOMS_T = ['Bronze', 'Argent', 'Or', 'Platine'];
  var NB = '\u00a0';
  var K_J = 'sigma-memoire-voyage', K_CL = 'sigma-arcade-carnet', K_NIV = 'sigma-arcade-niveau', K_MA = 'sigma-ma-classe';
  var EPOQUE = Date.UTC(2026, 0, 1) / 864e5, INTERV = [1, 3, 7, 14, 30];
  var reduit = false; try { reduit = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function $(i) { return doc.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pl(n, s, p) { return n + NB + (n > 1 ? (p || s + 's') : s); }
  function jourDe(t) { return Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5) - EPOQUE; }
  function aujourdhui() { var R = win.SigmaRevision; return R && R.aujourdhui ? R.aujourdhui() : jourDe(Date.now()); }
  function jourIso(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 - EPOQUE : null; }
  function semaine(j) { return Math.floor((j + 3) / 7); }          // semaines du lundi au dimanche (1er janvier 2026 : jeudi)
  function dateSemaine(w) { return new Date(2026, 0, 1 + w * 7 - 3); }
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

  /* ---------------- données du site ---------------- */
  var D = { classes: [], quiz: [], erreurs: [], jeux: [] };
  try { D = JSON.parse(($('cv-donnees') || {}).textContent || '{}'); } catch (e) {}
  var QZ = {}; (D.quiz || []).forEach(function (p) { var m = /\/assets\/quiz\/([^/]+)\/(ch\d+)\.json$/.exec(p); if (m) QZ[m[1] + '/' + m[2]] = 1; });
  var ERR = {}, ERRCL = {}; (D.erreurs || []).forEach(function (e) { ERR[e.slug] = 1; ERRCL[e.url] = e; });
  var JX = {}; (D.jeux || []).forEach(function (j) { JX[j.s] = j; });
  var CL = {}, ORDRE = [];
  (D.classes || []).forEach(function (c) { if (c.ch && c.ch.length) { CL[c.id] = c; ORDRE.push(c.id); } });
  var ANC = {}; ORDRE.forEach(function (id) { (CL[id].anciens || []).forEach(function (a) { ANC[a] = id; }); });

  /* classe → niveau de Sigma Arcade (même règle que le catalogue) */
  var GEN = { 'premiere-spe-maths': 'premiere', 'premiere-enseignement-scientifique': 'premiere', 'terminale-spe-maths': 'terminale', 'terminale-maths-expertes': 'terminale', 'terminale-maths-complementaires': 'terminale' };
  var O = null, LI = {};
  function niveauDe(id) {
    var v;
    if (id === 'bases') v = 'bases';
    else if (GEN[id]) v = GEN[id] + '-generale';
    else if (/^premiere-techno/.test(id)) v = 'premiere-techno';
    else if (/^(tale|terminale)-techno/.test(id)) v = 'terminale-techno';
    else v = /^seconde/.test(id) ? 'seconde' : /^bts/.test(id) ? 'bts' : /^ses/.test(id) ? 'ses' : /^snt/.test(id) ? 'snt' : '';
    if (LI[v]) return v;
    var b = v.split('-')[0]; if (O && O.alias) { var a = O.alias(b); if (LI[a]) return a; }
    return LI[b] ? b : null;
  }
  function deClasse(c) {
    if (c.id === 'bases') return 'des bases du collège';
    if (c.gid === 'seconde') return 'de ' + (c.court || c.nom);
    var p = String(c.nom).split(/\s+—\s+/);
    if (p.length > 2) p = [p[0], p[p.length - 1]];
    return 'de ' + p[0] + (p[1] ? ', ' + p[1].charAt(0).toLowerCase() + p[1].slice(1) : '');
  }

  /* ---------------- mémoire : lecture seule de l'existant ---------------- */
  function SM() { return win.SigmaMemoire || null; }
  function SP() { return win.SigmaProg || null; }
  function mode() { var M = SM(); if (M) return M.appareil.mode(); try { var m = localStorage.getItem('sigma-appareil'); return m === 'perso' || m === 'lycee' ? m : null; } catch (e) { return null; } }
  function brut(k) { var o = null; [localStorage, sessionStorage].forEach(function (st) { try { var v = JSON.parse(st.getItem(k)); if (v && typeof v === 'object' && !o) o = v; } catch (e) {} }); return o; }
  function lireCh() { var M = SM(); return M ? M.chapitres.lire() : (brut('sigma-progression-v1') || { ch: {} }); }
  function lireQz() { var M = SM(); return M ? M.quiz.lire() : (brut('sigma-quiz-v1') || { s: {} }); }
  function lirePp() { var P = SP(); if (P) return P.load(); var M = SM(); return M ? M.medailles.lire() : (brut('sigma-passeport-v1') || { games: {} }); }
  function cartes() { var R = win.SigmaRevision; try { return R ? R.cartes() : []; } catch (e) { return []; } }
  function medailles(r) { var F = (r && (r.finals || (r.final ? { argent: r.final } : null))) || {}; return TIERS.map(function (t) { return !!(F[t] && F[t].acquis); }); }
  function ratio(r) { return r && r.t ? r.b / r.t : null; }

  /* ---------------- journal du carnet (seule donnée ajoutée) ---------------- */
  function magasin() { try { return mode() === 'perso' ? localStorage : sessionStorage; } catch (e) { return null; } }
  function lireJ() {
    var o = { v: 1, j: [], obj: 0, vus: {} }, cible = magasin();
    [cible, cible === localStorage ? sessionStorage : localStorage].forEach(function (st, k) {
      var v = null; try { v = JSON.parse(st.getItem(K_J)); } catch (e) {}
      if (!v || typeof v !== 'object') return;
      (Array.isArray(v.j) ? v.j : []).forEach(function (d) { if (typeof d === 'number' && o.j.indexOf(d) < 0) o.j.push(d); });
      if (k === 0 || !o.obj) { if (v.obj) o.obj = v.obj; }
      if (v.vus && typeof v.vus === 'object') Object.keys(v.vus).forEach(function (c) { if (k === 0 || !o.vus[c]) o.vus[c] = v.vus[c]; });
    });
    o.j.sort(function (a, b) { return a - b; });
    return o;
  }
  function ecrireJ(o) {
    if (o.j.length > 400) o.j = o.j.slice(-400);
    try { var st = magasin(); if (st) st.setItem(K_J, JSON.stringify(o)); } catch (e) {}
  }
  /* jours d'activité observables dans les données existantes */
  function recolter(o) {
    var auj = aujourdhui(), ajout = 0;
    function noter(d) { if (d == null || isNaN(d)) return; d = Math.floor(d); if (d > auj || d < auj - 400) return; if (o.j.indexOf(d) < 0) { o.j.push(d); ajout++; } }
    var C = lireCh().ch || {}; Object.keys(C).forEach(function (u) { if (C[u] && C[u].t) noter(jourDe(C[u].t)); });
    var Q = lireQz().s || {}; Object.keys(Q).forEach(function (sid) { var a = Q[sid] || {}; Object.keys(a).forEach(function (k) { if (a[k] && a[k].d) noter(jourIso(a[k].d)); }); });
    var G = lirePp().games || {}; Object.keys(G).forEach(function (g) { var F = (G[g] && G[g].finals) || {}; Object.keys(F).forEach(function (t) { if (F[t] && F[t].date) noter(jourIso(F[t].date)); }); });
    cartes().forEach(function (c) { if (c.boite >= 1 && c.boite <= 5) noter(c.due - INTERV[c.boite - 1]); });
    if (ajout) o.j.sort(function (a, b) { return a - b; });
    return ajout;
  }

  /* ---------------- état d'un chapitre ---------------- */
  function jeuxDu(c, n) {
    var r = [];
    (D.jeux || []).forEach(function (j) {
      if (ERR[j.s]) return;
      var dans = (c.id === 'seconde' && (j.ch || []).indexOf(n) >= 0) || (j.cc && (j.cc[c.id] || []).indexOf(n) >= 0);
      if (dans) r.push(j.s);
    });
    return r;
  }
  function meilleur(Q, sids, act) {
    var b = null; sids.forEach(function (s) { var r = Q[s] && Q[s][act]; if (r && (!b || ratio(r) > ratio(b))) b = r; }); return b;
  }
  function etatChapitre(c, h, ctx) {
    var e = { n: h.n, t: h.t, u: h.u, avenir: h.st === 'a-venir', tier: 0, touche: false, crit: [], jeux: [], q: {}, rev: null };
    if (c.id === 'bases') return etatJeu(h, ctx);
    var sids = [], hasQ = false;
    if (c.dossier) { sids.push(c.dossier + '/ch' + h.n); hasQ = !!QZ[c.dossier + '/ch' + h.n]; }
    (c.anciens || []).forEach(function (a) { sids.push(a + '/ch' + h.n); });
    ['flash', 'qcm_inter', 'trous', 'qcm_final', 'approfondissement'].forEach(function (k) { e.q[k] = meilleur(ctx.Q, sids, k); });
    var vis = ctx.C[h.u]; e.vu = vis || null;
    e.jeux = jeuxDu(c, h.n).map(function (s) { var r = ctx.G[s], m = medailles(r), st = 0; if (r && r.levels) for (var k in r.levels) st += r.levels[k] || 0; return { s: s, m: m, st: st, r: r, nb: m.filter(Boolean).length }; });
    var hasG = e.jeux.length > 0;
    var rq = function (k) { return ratio(e.q[k]); };
    var bQ = ['flash', 'qcm_inter', 'trous', 'qcm_final'].some(function (k) { return rq(k) != null && rq(k) >= 0.5 - 1e-9; });
    var aQ = rq('qcm_inter') != null && rq('qcm_inter') >= 0.7 - 1e-9;
    var oQ = rq('qcm_final') != null && rq('qcm_final') >= 0.75 - 1e-9;
    var pQ = (rq('qcm_final') != null && rq('qcm_final') >= 1 - 1e-9) || (rq('approfondissement') != null && rq('approfondissement') >= 0.8 - 1e-9);
    var g = [0, 1, 2, 3].map(function (k) { return e.jeux.some(function (x) { return x.m[k]; }); });
    var ok = [
      (hasQ && bQ) || (hasG && g[0]),
      (hasQ && aQ) || (hasG && g[1]),
      (hasQ || hasG) && (!hasQ || oQ) && (!hasG || g[2]),
      false
    ];
    ok[3] = ok[2] && (!hasG || g[3]) && (!hasQ || pQ);
    e.tier = ok[3] ? 4 : ok[2] ? 3 : ok[1] ? 2 : ok[0] ? 1 : 0;
    e.hasQ = hasQ; e.hasG = hasG;
    /* critères affichés */
    var nomJ = function (x) { return (JX[x.s] && JX[x.s].t) || x.s; };
    function a_(t) { return /^Le /.test(t) ? 'au ' + t.slice(3) : /^Les /.test(t) ? 'aux ' + t.slice(4) : 'à ' + t; }
    function de_(t) { return /^Le /.test(t) ? 'du ' + t.slice(3) : /^Les /.test(t) ? 'des ' + t.slice(4) : 'de ' + t; }
    var jeuTxt = hasG ? (e.jeux.length > 1 ? 'un jeu du chapitre' : nomJ(e.jeux[0])) : '';
    function sc(k) { var r = e.q[k]; return r ? r.b + '/' + r.t : 'pas encore fait'; }
    function etatJeux(k) { var b = e.jeux.filter(function (x) { return x.m[k]; })[0]; return b ? nomJ(b) + ' en ' + NOMS_T[k] : (e.jeux.length > 1 ? 'aucun jeu en ' + NOMS_T[k] : nomJ(e.jeux[0]) + NB + ': pas encore en ' + NOMS_T[k]); }
    var parts = [];
    parts[0] = [hasQ ? 'une activité réussie à 50' + NB + '%' : '', hasG ? 'le Bronze ' + a_(jeuTxt) : ''].filter(Boolean).join(' ou ');
    parts[1] = [hasQ ? 'le QCM intermédiaire réussi à 70' + NB + '%' : '', hasG ? 'l’Argent ' + a_(jeuTxt) : ''].filter(Boolean).join(' ou ');
    parts[2] = [hasQ ? 'le QCM final réussi (9 sur 12 sans aide)' : '', hasG ? 'l’Or ' + a_(jeuTxt) : ''].filter(Boolean).join(' et ');
    parts[3] = ['l’Or', hasG ? 'l’épreuve Platine ' + de_(jeuTxt) : '', hasQ ? 'un QCM final sans faute ou l’approfondissement à 80' + NB + '%' : ''].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' et $1');
    var best4 = null; ['flash', 'qcm_inter', 'trous', 'qcm_final'].forEach(function (k) { var r = rq(k); if (r != null && (best4 == null || r > best4)) best4 = r; });
    var preuves = [
      [hasQ ? 'meilleur score' + NB + ': ' + (best4 != null ? Math.round(100 * best4) + NB + '%' : 'pas encore fait') : '', hasG ? etatJeux(0) : ''],
      [hasQ ? 'QCM intermédiaire' + NB + ': ' + sc('qcm_inter') : '', hasG ? etatJeux(1) : ''],
      [hasQ ? 'QCM final' + NB + ': ' + sc('qcm_final') : '', hasG ? etatJeux(2) : ''],
      [hasG ? etatJeux(3) : '', hasQ ? 'approfondissement' + NB + ': ' + sc('approfondissement') : '']
    ];
    e.crit = [0, 1, 2, 3].map(function (k) { return { tier: k, ok: e.tier > k, texte: parts[k], preuve: preuves[k].filter(Boolean).join(' ; ') }; });
    /* révisions du jour : questions flash suivies de ce chapitre */
    if (c.dossier) {
      var L = ctx.R.filter(function (x) { return (x.dossier === c.dossier || (c.anciens || []).indexOf(x.dossier) >= 0) && x.ch === h.n; });
      if (L.length) e.rev = { total: L.length, solides: L.filter(function (x) { return x.boite >= 3; }).length, dues: L.filter(function (x) { return x.due <= ctx.auj; }).length, fragiles: L.filter(function (x) { return x.boite === 1; }).length };
    }
    e.touche = !!(vis || ['flash', 'qcm_inter', 'trous', 'qcm_final', 'approfondissement'].some(function (k) { return e.q[k]; }) || e.jeux.some(function (x) { return x.st || x.nb; }) || e.rev);
    return e;
  }
  /* carnet « Bases du collège » : une page par jeu */
  function etatJeu(h, ctx) {
    var r = ctx.G[h.s], m = medailles(r), t = 0; while (t < 4 && m[t]) t++;
    var st = 0, lv = h.lv || 7; if (r && r.levels) for (var k in r.levels) st += r.levels[k] || 0;
    var e = { n: h.n, t: h.t, u: '/sigma-arcade/' + h.s + '/', s: h.s, bases: true, tier: t, jeux: [{ s: h.s, m: m, st: st, r: r, nb: m.filter(Boolean).length }], q: {}, rev: null, touche: !!(st || t) };
    var txt = ['tous les niveaux à 70' + NB + '%, puis l’épreuve Bronze', 'l’épreuve Argent', 'l’épreuve Or (8 sur 10)', 'l’épreuve Platine (raisonner, démontrer)'];
    e.crit = [0, 1, 2, 3].map(function (k) { return { tier: k, ok: m[k], texte: txt[k], preuve: k === 0 ? '★' + NB + st + ' / ' + 3 * lv + ' étoiles' : '' }; });
    e.hasG = true; e.hasQ = false;
    return e;
  }

  /* ---------------- calcul d'un carnet ---------------- */
  function pagesDe(c) {
    if (c.id !== 'bases') return c.ch;
    var l = LI.bases; if (!l) return [];
    return l.g.map(function (s, i) { var x = O && O.info ? O.info(s) : { t: s, d: '' }; return { n: i + 1, t: x.t, s: s, d: x.d, lv: x.lv }; });
  }
  function calculer(c) {
    var ctx = { C: lireCh().ch || {}, Q: lireQz().s || {}, G: lirePp().games || {}, R: cartes(), auj: aujourdhui() };
    var P = pagesDe(c).map(function (h) { return etatChapitre(c, h, ctx); });
    var dispo = P.filter(function (e) { return !e.avenir; });
    var n = dispo.length, nT = dispo.filter(function (e) { return e.tier >= 1; }).length, nA = dispo.filter(function (e) { return e.tier >= 2; }).length,
      nO = dispo.filter(function (e) { return e.tier >= 3; }).length, nP = dispo.filter(function (e) { return e.tier >= 4; }).length;
    var titre = n && nO === n ? 3 : n && nA >= 1 && nA * 2 >= n ? 2 : nT ? 1 : 0;
    /* position : dernier chapitre ouvert de ce carnet, sinon premier chapitre sans Or */
    var ici = -1, tMax = 0;
    P.forEach(function (e, i) { var t = (e.vu && e.vu.t) || 0; e.jeux.forEach(function (x) { if (x.r && x.r.finals) Object.keys(x.r.finals).forEach(function (k) { var d = jourIso(x.r.finals[k].date); if (d != null) t = Math.max(t, (d + EPOQUE) * 864e5); }); });
      if (t > tMax) { tMax = t; ici = i; } });
    var prochain = -1;
    for (var i = Math.max(ici, 0); i < P.length; i++) if (!P[i].avenir && P[i].tier < 3 && i !== ici) { prochain = i; break; }
    if (prochain < 0) for (i = 0; i < P.length; i++) if (!P[i].avenir && P[i].tier < 3 && i !== ici) { prochain = i; break; }
    return { c: c, P: P, n: n, nT: nT, nA: nA, nO: nO, nP: nP, titre: titre, ici: ici, prochain: prochain, ctx: ctx };
  }
  var TITRES = ['Carnet neuf', 'Novice', 'Adepte', 'Virtuose'];  // titres épicènes
  function titreTexte(k, c) { return k ? TITRES[k] + ' ' + deClasse(c) : 'Carnet neuf'; }
  function versTitre(K) {
    var c = K.c;
    if (K.titre === 0) return 'Ton premier tampon te donnera le titre de Novice ' + deClasse(c) + '.';
    if (K.titre === 1) { var a = Math.max(1, Math.ceil(K.n / 2)) - K.nA; return 'Adepte' + NB + ': encore ' + pl(a, 'chapitre') + ' en Argent ou mieux.'; }
    if (K.titre === 2) return 'Virtuose' + NB + ': encore ' + pl(K.n - K.nO, 'chapitre') + ' en Or.';
    return K.nP === K.n ? 'Tous les chapitres sont en Platine' + NB + ': carnet d’exception.' : 'Défi Platine' + NB + ': ' + pl(K.n - K.nP, 'chapitre') + ' à passer en Platine.';
  }

  /* ---------------- prochaine étape (à partir des erreurs réelles) ---------------- */
  function aJ(t) { return /^Le /.test(t) ? 'au ' + t.slice(3) : /^Les /.test(t) ? 'aux ' + t.slice(4) : 'à ' + t; }
  function libJeu(s) { return (JX[s] && JX[s].t) || (O && O.info ? O.info(s).t : s); }
  function etapes(K) {
    var c = K.c, L = [], auj = K.ctx.auj, P = K.P;
    function rec(e) { return (e.vu && e.vu.t) || 0; }
    var plusRecent = P.map(function (e, i) { return i; }).filter(function (i) { return P[i].touche; }).sort(function (a, b) { return rec(P[b]) - rec(P[a]); });
    var bonus = {}; plusRecent.forEach(function (i, k) { bonus[i] = Math.max(0, 8 - 2 * k); });
    /* 1. révisions dues aujourd'hui */
    var dues = K.ctx.R.filter(function (x) { return x.due <= auj; });
    if (dues.length) {
      var rat = dues.filter(function (x) { return x.boite === 1; }).length;
      L.push({ p: 100, type: 'revision', titre: 'Mes révisions du jour' + NB + ': ' + pl(dues.length, 'question'), lien: '/reviser/', bouton: 'Réviser maintenant',
        raison: rat ? pl(rat, 'question manquée', 'questions manquées') + ' ' + (rat > 1 ? 'reviennent' : 'revient') + ' aujourd’hui' + NB + ': la revoir le jour prévu, c’est ce qui l’ancre pour longtemps.'
          : 'Revoir une question le jour prévu, c’est ce qui la fait passer dans ta mémoire longue.' });
    }
    P.forEach(function (e, i) {
      if (e.avenir) return;
      var b = bonus[i] || 0, chap = (c.id === 'bases' ? '' : 'du chapitre ' + e.n);
      if (e.bases) {
        var x = e.jeux[0], lv = x.r && x.r.pct ? Object.keys(x.r.pct).filter(function (k) { return x.r.pct[k] < 0.7; }) : [];
        if (lv.length && e.tier < 1) L.push({ p: 84 + b, titre: libJeu(e.s) + NB + ': niveau ' + lv[0], lien: e.u, bouton: 'Rejouer ce niveau', raison: 'Tu réussis ' + Math.round(100 * x.r.pct[lv[0]]) + NB + '% au niveau ' + lv[0] + NB + ': 70' + NB + '% ouvrent l’épreuve Bronze.' });
        else if (e.touche && e.tier < 4) L.push({ p: 50 + b, titre: libJeu(e.s) + NB + ': épreuve ' + NOMS_T[e.tier], lien: e.u, bouton: 'Passer l’épreuve', raison: 'Tu as déjà travaillé ce jeu' + NB + ': l’épreuve ' + NOMS_T[e.tier] + ' est ta prochaine médaille.' });
        return;
      }
      var qf = e.q.qcm_final, qi = e.q.qcm_inter, fl = e.q.flash;
      if (e.hasQ && qf && ratio(qf) < 0.75) {
        var er = ERRCL[c.url], alt = er && er.ch ? { lien: '/sigma-arcade/' + er.slug + '/?ch=' + e.n, titre: er.titre + ', chapitre ' + e.n } : null;
        L.push({ p: 90 + b, titre: 'Reprendre le QCM final ' + chap, lien: e.u + '#qcm-final', bouton: 'Ouvrir le QCM final',
          raison: 'Ton meilleur QCM final est ' + qf.b + ' sur ' + qf.t + NB + ': il en faut ' + Math.ceil(0.75 * qf.t) + ' sans aide pour le tampon Or. Relis d’abord les corrections de tes erreurs.', alt: alt });
      }
      e.jeux.forEach(function (x) {
        if (!x.r || !x.r.pct) return;
        var faibles = Object.keys(x.r.pct).filter(function (k) { return x.r.pct[k] < 0.7; }).sort(function (a, b2) { return x.r.pct[a] - x.r.pct[b2]; });
        if (faibles.length && !x.m[0]) L.push({ p: 85 + b, titre: libJeu(x.s) + NB + ': niveau ' + faibles[0], lien: '/sigma-arcade/' + x.s + '/', bouton: 'Rejouer ce niveau',
          raison: 'Au niveau ' + faibles[0] + ', tu réussis ' + Math.round(100 * x.r.pct[faibles[0]]) + NB + '%' + NB + ': à 70' + NB + '% sur chaque niveau, l’épreuve Bronze s’ouvre.' });
      });
      if (e.hasQ && qi && ratio(qi) < 0.7) L.push({ p: 80 + b, titre: 'Refaire le QCM intermédiaire ' + chap, lien: e.u + '#entrainer', bouton: 'S’entraîner',
        raison: 'Ton meilleur score est ' + qi.b + ' sur ' + qi.t + NB + ': les explications de chaque erreur t’attendent, et 70' + NB + '% donnent l’Argent.' });
      if (e.hasQ && fl && ratio(fl) < 0.5) L.push({ p: 72 + b, titre: 'Questions flash ' + chap, lien: e.u + '#entrainer', bouton: 'Relancer les questions flash',
        raison: 'Tu as eu ' + fl.b + ' sur ' + fl.t + ' aux questions flash' + NB + ': relis la méthode de chaque question manquée, puis relance une série.' });
      if (e.touche && e.tier < 3) {
        var manque = e.tier === 0 ? (e.hasQ ? ['Faire les questions flash ' + chap, e.u + '#entrainer', 'Une première activité réussie à 50' + NB + '% donne le tampon Bronze.'] : ['Jouer ' + aJ(libJeu(e.jeux[0].s)), '/sigma-arcade/' + e.jeux[0].s + '/', 'Le Bronze du jeu donne le tampon Bronze de ce chapitre.'])
          : e.tier === 1 ? (e.hasQ ? ['Faire le QCM intermédiaire ' + chap, e.u + '#entrainer', 'Tu as le Bronze' + NB + ': 70' + NB + '% au QCM intermédiaire donnent l’Argent.'] : ['Viser l’Argent ' + aJ(libJeu(e.jeux[0].s)), '/sigma-arcade/' + e.jeux[0].s + '/', 'Tu as le Bronze' + NB + ': l’épreuve Argent du jeu donne l’Argent du chapitre.'])
          : (e.hasQ && !(qf && ratio(qf) >= 0.75) ? ['Passer le QCM final ' + chap, e.u + '#qcm-final', 'Tu as l’Argent' + NB + ': 9 bonnes réponses sur 12 au QCM final' + (e.hasG ? ' et l’Or à un jeu du chapitre' : '') + ' donnent l’Or.']
            : ['Viser l’Or ' + aJ(libJeu((e.jeux.filter(function (x) { return !x.m[2]; })[0] || e.jeux[0] || {}).s || '')), '/sigma-arcade/' + ((e.jeux.filter(function (x) { return !x.m[2]; })[0] || e.jeux[0] || {}).s || '') + '/', 'Ton QCM final est réussi' + NB + ': il ne manque que l’Or d’un jeu du chapitre.']);
        if (manque[1].indexOf('/sigma-arcade//') < 0) L.push({ p: 55 + b, titre: manque[0], lien: manque[1], bouton: 'Y aller', raison: manque[2] });
      }
    });
    /* prochaine escale */
    if (K.prochain >= 0 && !P[K.prochain].touche) {
      var e2 = P[K.prochain];
      L.push({ p: 40, titre: (c.id === 'bases' ? libJeu(e2.s) : 'Chapitre ' + e2.n + NB + ': ' + e2.t), lien: e2.u, bouton: c.id === 'bases' ? 'Jouer' : 'Ouvrir le chapitre',
        raison: K.nT ? 'C’est la prochaine escale de ton carnet' + NB + ': une page blanche à tamponner.' : 'Ton carnet est neuf' + NB + ': commence par cette escale et gagne ton premier tampon.' });
    }
    if (!L.length) {
      var pt = P.filter(function (e) { return !e.avenir && e.tier < 4; })[0];
      if (pt) L.push({ p: 30, titre: 'Défi Platine' + (c.id === 'bases' ? NB + ': ' + libJeu(pt.s) : ' du chapitre ' + pt.n), lien: pt.bases ? pt.u : pt.u + '#qcm-final', bouton: 'Relever le défi', raison: 'Tout est en Or' + NB + ': le Platine demande de raisonner et de démontrer, sans faute.' });
      else L.push({ p: 10, titre: 'Mes révisions du jour', lien: '/reviser/', bouton: 'Ouvrir mes révisions', raison: 'Ton carnet est complet en Platine' + NB + ': quelques questions par semaine gardent tout bien en mémoire.' });
    }
    L.sort(function (a, b) { return b.p - a.p; });
    var vu = {}, r = [];
    L.forEach(function (x) { if (!vu[x.lien] && r.length < 3) { vu[x.lien] = 1; r.push(x); } });
    return r;
  }

  /* ---------------- semaines actives, objectif, joker ---------------- */
  function semaines(J) {
    var auj = aujourdhui(), W = semaine(auj), A = {}, jours = {};
    J.j.forEach(function (d) { var w = semaine(d); A[w] = 1; if (w === W) jours[d] = 1; });
    var ws = Object.keys(A).map(Number).sort(function (a, b) { return a - b; }), w0 = ws.length ? Math.min(ws[0], W) : W;
    var jokers = 1, serie = 0, suite = 0, hist = [];
    for (var w = w0; w <= W; w++) {
      var etat;
      if (A[w]) { serie++; suite++; if (suite % 4 === 0 && jokers < 2) jokers++; etat = 'actif'; }
      else if (w === W) etat = 'encours';
      else if (serie > 0 && jokers > 0) { jokers--; etat = 'joker'; suite = 0; }
      else { serie = 0; suite = 0; etat = 'repos'; }
      hist.push({ w: w, etat: etat });
    }
    while (hist.length < 8) hist.unshift({ w: hist[0].w - 1, etat: 'avant' });
    var obj = J.obj >= 1 && J.obj <= 3 ? J.obj : 2;
    return { serie: serie, jokers: jokers, hist: hist.slice(-8), jours: Object.keys(jours).length, obj: obj, cetteSemaine: !!A[W] };
  }

  /* ---------------- dessin : tampon ---------------- */
  var INKS = ['bronze', 'argent', 'or', 'platine'];
  function rot(i) { var x = Math.sin((i + 1) * 12.9898) * 43758.5453; return ((x - Math.floor(x)) * 18 - 9).toFixed(1); }
  function tampon(e, c, i, opts) {
    opts = opts || {};
    var t = e.tier;
    if (!t) return '<div class="cv-tp cv-tp--vide" aria-hidden="true"><span>' + (e.avenir ? 'Bientôt' : 'Tampon à gagner') + '</span></div>';
    var haut = (c.id === 'bases' ? 'BASES' : (c.court || c.nom).toUpperCase()) + ' ★ ' + (c.id === 'bases' ? 'JEU ' : 'CH. ') + e.n;
    var lab = 'Tampon ' + NOMS_T[t - 1];
    return '<svg class="cv-tp cv-tp--' + INKS[t - 1] + (opts.neuf ? ' cv-tp--neuf' : '') + '" viewBox="0 0 120 120" role="img" aria-label="' + esc(lab) + '" style="--r:' + rot(i) + 'deg">' +
      '<g class="cv-encre">' +
      '<circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" stroke-width="3.2"/>' +
      '<circle cx="60" cy="60" r="47" fill="none" stroke="currentColor" stroke-width="1.2"/>' +
      '<text class="cv-tp__arc"><textPath href="#cv-arc-h" startOffset="50%" text-anchor="middle">' + esc(haut.slice(0, 26)) + '</textPath></text>' +
      '<text class="cv-tp__arc"><textPath href="#cv-arc-b" startOffset="50%" text-anchor="middle">SIGMA ARCADE</textPath></text>' +
      '<text class="cv-tp__nom" x="60" y="' + (t === 4 ? 64 : 66) + '" text-anchor="middle">' + NOMS_T[t - 1].toUpperCase() + '</text>' +
      '<text class="cv-tp__sig" x="60" y="' + (t === 4 ? 84 : 86) + '" text-anchor="middle">Σ</text>' +
      (t === 4 ? '<path d="M60 24l2.6 6 6 2.6-6 2.6-2.6 6-2.6-6-6-2.6 6-2.6z" fill="currentColor"/>' : '') +
      '</g></svg>';
  }
  function puce(t, avenir) { return '<i class="cv-puce cv-puce--' + (avenir ? 'avenir' : t ? INKS[t - 1] : 'vide') + '" aria-hidden="true"></i>'; }

  /* ---------------- dessin : pages ---------------- */
  var ETAT_T = ['Page à découvrir', 'Tampon Bronze', 'Tampon Argent', 'Tampon Or', 'Tampon Platine'];
  function pageChapitre(K, i, neuf) {
    var c = K.c, e = K.P[i], b = c.id === 'bases';
    var h = '<article class="cv-pc' + (e.touche ? '' : ' est-vierge') + '" aria-labelledby="cv-h-' + i + '">';
    h += '<header class="cv-pc__tete"><p class="cv-pc__num">' + (b ? 'Jeu ' + e.n : (c.id === 'snt' ? 'Thème ' : 'Chapitre ') + e.n) + '</p>' +
      '<h4 class="cv-pc__titre" id="cv-h-' + i + '">' + esc(e.t) + '</h4></header>';
    if (e.avenir) {
      return h + '<div class="cv-pc__tampon">' + tampon(e, c, i) + '<p class="cv-pc__etat">En préparation</p></div><p class="cv-pc__note">Ce chapitre sera publié au fil de l’année. Il ne compte pas encore pour tes titres.</p></article>';
    }
    var suiv = e.tier < 4 ? 'prochain' + NB + ': ' + NOMS_T[e.tier] : 'le plus haut tampon';
    h += '<div class="cv-pc__tampon">' + tampon(e, c, i, { neuf: neuf }) + '<div><p class="cv-pc__etat">' + ETAT_T[e.tier] + (neuf ? ' <span class="cv-neuf">nouveau</span>' : '') + '</p><p class="cv-pc__suiv">' + (e.touche ? suiv : 'Pas encore commencé' + NB + ': une page blanche à remplir.') + '</p></div></div>';
    h += '<ol class="cv-crit" aria-label="Critères des tampons">' + e.crit.map(function (k) {
      var cours = !k.ok && k.tier === e.tier;
      return '<li class="cv-crit__l' + (k.ok ? ' est-ok' : cours ? ' est-cours' : '') + '">' + puce(k.ok ? k.tier + 1 : 0) +
        '<div><p><b>' + NOMS_T[k.tier] + '</b>' + NB + ': ' + esc(k.texte) + '.</p>' + (k.preuve && (e.touche || k.ok) ? '<p class="cv-crit__p">' + esc(k.preuve) + '</p>' : '') + '</div>' +
        '<span class="cv-crit__v">' + (k.ok ? '<span class="s-sr">acquis</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg>' : '<span class="s-sr">à gagner</span>') + '</span></li>';
    }).join('') + '</ol>';
    if (e.rev) h += '<p class="cv-pc__rev">Révisions' + NB + ': ' + pl(e.rev.total, 'question suivie', 'questions suivies') + ', ' + pl(e.rev.solides, 'solide') + (e.rev.dues ? ', <b>' + e.rev.dues + ' à revoir aujourd’hui</b>' : '') + '.</p>';
    var liens = [];
    if (!b) liens.push('<a class="cv-lien" href="' + esc(e.u) + '">Ouvrir le chapitre</a>');
    e.jeux.forEach(function (x) { liens.push('<a class="cv-lien cv-lien--jeu" href="/sigma-arcade/' + esc(x.s) + '/">' + (b ? 'Jouer' : esc(libJeu(x.s))) + '<span class="cv-meds" aria-label="' + (x.nb ? 'médailles' + NB + ': ' + NOMS_T.filter(function (n, k) { return x.m[k]; }).join(', ') : 'aucune médaille') + '">' + x.m.map(function (v, k) { return '<i class="' + (v ? 'on cv-m' + k : '') + '"></i>'; }).join('') + '</span></a>'); });
    h += '<p class="cv-pc__liens">' + liens.join('') + '</p>';
    return h + '</article>';
  }
  function pageGarde(K) {
    var c = K.c;
    var h = '<article class="cv-garde" aria-labelledby="cv-h-garde"><p class="cv-garde__sur">Carnet de voyage</p>' +
      '<h4 class="cv-garde__titre" id="cv-h-garde">' + esc(c.nom) + '</h4>' +
      '<p class="cv-garde__rang">' + esc(titreTexte(K.titre, c)) + '</p>' +
      '<p class="cv-garde__txt">' + pl(K.n, c.id === 'bases' ? 'escale' : (c.id === 'snt' ? 'thème' : 'chapitre')) + ', ' + pl(K.nT, 'tampon') + ' gagné' + (K.nT > 1 ? 's' : '') + '. ' + esc(versTitre(K)) + '</p>' +
      '<ol class="cv-planche" aria-label="Planche des tampons">' + K.P.map(function (e, i) {
        return '<li title="' + esc((c.id === 'bases' ? '' : e.n + '. ') + e.t) + '">' + puce(e.tier, e.avenir) + '<span>' + e.n + '</span><span class="s-sr">' + esc(e.t) + ' : ' + (e.avenir ? 'en préparation' : ETAT_T[e.tier]) + '</span></li>';
      }).join('') + '</ol>' +
      '<p class="cv-garde__aide">Feuillette ton carnet' + NB + ': une page par ' + (c.id === 'bases' ? 'jeu' : 'chapitre') + '. Les pages blanches sont les escales qui restent à découvrir.</p></article>';
    return h;
  }
  function pageFin(K) {
    var c = K.c, n = K.n;
    var seaux = [1, 2, 3].map(function (k) {
      var ok = K.titre >= k, cond = k === 1 ? 'un premier tampon' : k === 2 ? 'la moitié des chapitres en Argent' : 'tous les chapitres en Or';
      return '<li class="cv-sceau' + (ok ? ' est-ok' : '') + '"><span class="cv-sceau__d" aria-hidden="true">' + ['', 'I', 'II', 'III'][k] + '</span><div><p><b>' + TITRES[k] + ' ' + esc(deClasse(c)) + '</b></p><p>' + (ok ? 'Titre obtenu.' : 'Il faut ' + cond + '.') + '</p></div></li>';
    }).join('');
    var h = '<article class="cv-fin" aria-labelledby="cv-h-fin"><p class="cv-garde__sur">Fin du voyage</p><h4 class="cv-fin__titre" id="cv-h-fin">' + (K.titre === 3 ? 'Virtuose ' + esc(deClasse(c)) : 'Les trois titres') + '</h4>';
    if (K.titre === 3) h += '<p class="cv-fin__txt">Tous les chapitres de ce carnet portent le tampon Or. ' + (K.nP === n ? 'Et tous sont en Platine' + NB + ': chapeau.' : 'Le Platine reste à conquérir, chapitre par chapitre.') + '</p>';
    else h += '<p class="cv-fin__txt">' + esc(versTitre(K)) + '</p>';
    return h + '<ol class="cv-sceaux">' + seaux + '</ol></article>';
  }

  /* ---------------- état d'affichage ---------------- */
  var cur = null, K = null, PAGES = [], pos = 0, double = false, occupe = false, enAttente = null, choixExplicite = false, neufs = {};
  var livre, pgG, pgD;
  function memo(v) { try { var st = mode() === 'perso' ? localStorage : sessionStorage; if (v === undefined) return st.getItem(K_CL); st.setItem(K_CL, v); } catch (e) {} return null; }
  function memoNiv() { try { var st = mode() === 'perso' ? localStorage : sessionStorage; return st.getItem(K_NIV); } catch (e) { return null; } }
  function maClasse() {
    var v = null, MC = win.SigmaMaClasse;
    if (MC && MC.lire) { try { v = MC.lire(); } catch (e) {} }          // module « Ma classe » (assets/js/sigma-ma-classe.js)
    if (!v) {                                                           // sinon, même lecture que ce module
      var lyc = mode() === 'lycee';
      try { v = (lyc ? sessionStorage : localStorage).getItem(K_MA); } catch (e) {}
      if (!v && !lyc) { try { v = sessionStorage.getItem(K_MA); } catch (e) {} }
    }
    if (!v) return null;
    try { var o = JSON.parse(v); if (o && typeof o === 'object') v = o.id || o.classe || ''; else if (typeof o === 'string') v = o; } catch (e) {}
    v = String(v || '').trim(); if (ANC[v]) v = ANC[v];
    return CL[v] ? v : null;
  }
  function classeDernierChapitre() {
    var u = (lireCh() || {}).last, m = /^\/(?:classes\/)?([a-z0-9-]+)\/chapitre\d+/.exec(u || ''); if (!m) return null;
    var id = ANC[m[1]] || m[1]; return CL[id] ? id : null;
  }
  function classesDuNiveau(v) { return ORDRE.concat(LI.bases ? ['bases'] : []).filter(function (id) { return niveauDe(id) === v; }); }
  function classePourNiveau(v) {
    var L = classesDuNiveau(v); if (!L.length) return null;
    var pref = [maClasse(), memo(), classeDernierChapitre()];
    for (var i = 0; i < pref.length; i++) if (pref[i] && L.indexOf(pref[i]) >= 0) return pref[i];
    return L[0];
  }
  function existe(id) { return !!CL[id] || (id === 'bases' && !!LI.bases); }
  function depuisHash() {
    var h = decodeURIComponent(location.hash.slice(1)); if (!h) return null;
    if (ANC[h]) h = ANC[h];
    if (existe(h) && !(LI[h] && h !== 'seconde' && h !== 'ses' && h !== 'snt' && h !== 'bases')) return h;
    var a = O && O.alias ? O.alias(h) : h; if (LI[a]) return classePourNiveau(a);
    return null;
  }
  function choisir() {
    var h = depuisHash(); if (h) { choixExplicite = true; return h; }
    var m = maClasse(); if (m) return m;
    var s = memo(); if (s && existe(s)) return s;
    var nv = memoNiv(); if (nv && LI[nv]) { var c = classePourNiveau(nv); if (c) return c; }
    var d = classeDernierChapitre(); if (d) return d;
    return CL.seconde ? 'seconde' : ORDRE[0];
  }
  function classeObj(id) { return id === 'bases' ? { id: 'bases', nom: 'Bases du collège', court: 'Bases', ch: [] } : CL[id]; }

  /* ---------------- sélecteur de classe ---------------- */
  function remplirSelect() {
    var s = $('cv-classe'); if (!s) return;
    var g = {}, ordreG = [];
    ORDRE.forEach(function (id) { var c = CL[id]; if (!g[c.groupe]) { g[c.groupe] = []; ordreG.push(c.groupe); } g[c.groupe].push(c); });
    var h = ordreG.map(function (k) { return '<optgroup label="' + esc(k) + '">' + g[k].map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nom) + '</option>'; }).join('') + '</optgroup>'; }).join('');
    if (LI.bases) h += '<optgroup label="Remise à niveau"><option value="bases">Bases du collège</option></optgroup>';
    s.innerHTML = h; s.value = cur;
  }

  /* ---------------- livre : mise en page, feuilletage ---------------- */
  function construirePages() {
    PAGES = [{ k: 'garde' }].concat(K.P.map(function (e, i) { return { k: 'ch', i: i }; }), [{ k: 'fin' }]);
  }
  function html(p) {
    if (!p) return '<div class="cv-blanc" aria-hidden="true"></div>';
    if (p.k === 'garde') return pageGarde(K);
    if (p.k === 'fin') return pageFin(K);
    return pageChapitre(K, p.i, !!neufs[p.i]);
  }
  function nbPos() { return double ? Math.ceil(PAGES.length / 2) : PAGES.length; }
  function pagesA(s) { return double ? [PAGES[2 * s], PAGES[2 * s + 1]] : [null, PAGES[s]]; }
  function posDePage(ip) { return double ? Math.floor(ip / 2) : ip; }
  function mesurer() {
    if (!livre) return;
    var m = doc.createElement('div'), w = pgD.getBoundingClientRect().width;
    if (!w) return;
    m.className = 'cv-mesure'; m.style.width = w + 'px'; livre.appendChild(m);
    var hmax = 0;
    PAGES.forEach(function (p) { m.innerHTML = '<div class="cv-page cv-page--d">' + html(p) + '</div>'; hmax = Math.max(hmax, m.firstChild.scrollHeight); });
    livre.removeChild(m);
    livre.style.setProperty('--cv-h', Math.ceil(hmax) + 'px');
  }
  function peindre() {
    var pp = pagesA(pos);
    poser(pgG, double ? pp[0] : null, !double); poser(pgD, pp[1]);
    pgG.classList.toggle('est-vide', !pp[0]); pgD.classList.toggle('est-vide', !pp[1]);
    majFolio();
    /* tampons neufs montrés : on les note comme vus */
    var vus = false; pp.forEach(function (p) { if (p && p.k === 'ch' && neufs[p.i]) { delete neufs[p.i]; vus = true; } });
    if (vus) enregistrerVus();
    majCarteIci();
  }
  function majFolio() {
    var pp = pagesA(pos);
    $('cv-prec').disabled = pos <= 0; $('cv-suiv').disabled = pos >= nbPos() - 1;
    var noms = pp.filter(Boolean).map(function (p) { return p.k === 'garde' ? 'page de garde' : p.k === 'fin' ? 'les trois titres' : ((K.c.id === 'bases' ? '' : (K.c.id === 'snt' ? 'thème ' : 'chapitre ') + K.P[p.i].n + ', ') + K.P[p.i].t + ', ' + (K.P[p.i].avenir ? 'en préparation' : ETAT_T[K.P[p.i].tier].toLowerCase())); });
    var ip = double ? 2 * pos : pos;
    $('cv-folio').textContent = (double && pp[1] ? 'Pages ' + (ip + 1) + ' et ' + (ip + 2) : 'Page ' + (ip + 1)) + ' sur ' + PAGES.length;
    livre.setAttribute('aria-label', 'Carnet ' + K.c.nom + ', ' + noms.join(' ; '));
  }
  /* n'écrit une page que si son contenu change (fin de feuilletage sans à-coup) */
  var gen = 0;
  function cle(p) { return p ? (p.k === 'ch' ? 'c' + p.i + (neufs[p.i] ? 'n' : '') : p.k) : '-'; }
  function poser(el, p, vide) { var k = vide ? '' : gen + ':' + cle(p); if (el._k === k) return; el._k = k; el.innerHTML = vide ? '' : html(p); }
  function feuille(cote, avant, arriere) {
    var f = doc.createElement('div');
    f.className = 'cv-feuille cv-feuille--' + cote; f.setAttribute('aria-hidden', 'true'); f.inert = true;
    f.innerHTML = '<div class="cv-face cv-face--av"><div class="cv-page">' + avant + '</div><i class="cv-ombre"></i></div><div class="cv-face cv-face--ar"><div class="cv-page">' + arriere + '</div><i class="cv-ombre"></i></div>';
    livre.appendChild(f); return f;
  }
  function aller(cible, anime) {
    cible = Math.max(0, Math.min(nbPos() - 1, cible));
    if (occupe) { enAttente = cible; return; }
    var avant = pos; if (cible === avant) { peindre(); return; }
    pos = cible;
    if (!anime || reduit || !livre.animate) { peindre(); return; }
    var fwd = pos > avant, f, kf, a0 = pagesA(avant), a1 = pagesA(pos);
    occupe = true; majFolio(); majCarteIci();
    if (double) {
      if (fwd) { poser(pgG, a0[0]); poser(pgD, a1[1]); pgD.classList.toggle('est-vide', !a1[1]); f = feuille('d', html(a0[1]), html(a1[0])); kf = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }]; }
      else { poser(pgG, a1[0]); poser(pgD, a0[1]); pgG.classList.toggle('est-vide', !a1[0]); f = feuille('g', html(a0[0]), html(a1[1])); kf = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }]; }
    } else {
      if (fwd) { poser(pgD, a1[1]); f = feuille('s', html(a0[1]), ''); kf = [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(-92deg)', opacity: 1, offset: .82 }, { transform: 'rotateY(-110deg)', opacity: 0 }]; }
      else { f = feuille('s', html(a1[1]), ''); kf = [{ transform: 'rotateY(-110deg)', opacity: 0 }, { transform: 'rotateY(-92deg)', opacity: 1, offset: .18 }, { transform: 'rotateY(0deg)', opacity: 1 }]; }
    }
    var duree = double ? 720 : 560;
    var an = f.animate(kf, { duration: duree, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards' });
    [].forEach.call(f.querySelectorAll('.cv-ombre'), function (o) { o.animate([{ opacity: 0 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: duree, easing: 'ease-in-out' }); });
    livre.classList.add('est-tourne');
    var fini = function () {
      if (!occupe) return; occupe = false; livre.classList.remove('est-tourne'); if (f.parentNode) f.parentNode.removeChild(f); peindre();
      if (enAttente != null) { var c = enAttente; enAttente = null; aller(c, true); }
    };
    an.onfinish = fini; an.oncancel = fini; setTimeout(fini, duree + 400);
  }
  function allerPage(ip, anime) { aller(posDePage(ip), anime); }

  /* ---------------- carte de l'année ---------------- */
  var carteW = 0;
  function carte() {
    var box = $('cv-carte'); if (!box || !K) return;
    var W = box.clientWidth || 300, P = K.P, n = P.length;
    carteW = W;
    var cols = W >= 1000 ? 7 : W >= 760 ? 6 : W >= 520 ? 4 : 3;
    var rows = Math.ceil(n / cols), rh = W >= 520 ? 136 : 150, lw = Math.min(150, Math.floor(W / cols) - 10), padX = Math.max(34, Math.ceil(lw / 2) + 6), top = 64;
    var H = top + (rows - 1) * rh + 92;
    var pts = P.map(function (e, i) { var r = Math.floor(i / cols), k = i % cols; if (r % 2) k = cols - 1 - k; var x = cols > 1 ? padX + k * (W - 2 * padX) / (cols - 1) : W / 2; return { x: x, y: top + r * rh, r: r }; });
    function seg(a, b) {
      if (a.r === b.r) return ' L' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
      var dx = (a.r % 2 ? -1 : 1) * Math.max(16, padX - 10);
      return ' C' + (a.x + dx * 1.3).toFixed(1) + ' ' + a.y.toFixed(1) + ' ' + (b.x + dx * 1.3).toFixed(1) + ' ' + b.y.toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
    }
    var d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1), dFait = d, dernier = -1;
    P.forEach(function (e, i) { if (e.tier >= 1) dernier = i; });
    var lim = Math.max(dernier, K.ici);
    for (var i = 1; i < n; i++) { var s = seg(pts[i - 1], pts[i]); d += s; if (i <= lim) dFait += s; }
    var svg = '<svg class="cv-carte__svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' +
      '<path class="cv-chemin" d="' + d + '"/>' + (lim > 0 ? '<path class="cv-chemin cv-chemin--fait" d="' + dFait + '"/>' : '') + '</svg>';
    var lab = K.c.id === 'bases' ? 'Jeu ' : K.c.id === 'snt' ? 'Thème ' : 'Chapitre ';
    var etapesHtml = '<ol class="cv-escales">' + P.map(function (e, i) {
      var p = pts[i], cls = 'cv-escale cv-escale--' + (e.avenir ? 'avenir' : e.tier ? INKS[e.tier - 1] : 'vide') + (i === K.ici ? ' est-ici' : '') + (i === K.prochain ? ' est-prochain' : '');
      var al = lab + e.n + ' : ' + e.t + ', ' + (e.avenir ? 'en préparation' : ETAT_T[e.tier].toLowerCase()) + (i === K.ici ? ', tu es ici' : '') + (i === K.prochain ? ', prochaine escale' : '');
      return '<li class="' + cls + '" style="left:' + p.x.toFixed(1) + 'px;top:' + p.y.toFixed(1) + 'px;--lw:' + lw + 'px">' +
        (i === K.ici ? '<span class="cv-repere cv-repere--ici" aria-hidden="true">Tu es ici</span>' : i === K.prochain ? '<span class="cv-repere cv-repere--prochain" aria-hidden="true">Prochaine escale</span>' : '') +
        '<button type="button" data-page="' + (i + 1) + '" aria-label="' + esc(al) + '"><span class="cv-escale__n">' + e.n + '</span></button>' +
        '<span class="cv-escale__t" aria-hidden="true">' + esc(e.t) + '</span></li>';
    }).join('') + '</ol>';
    box.style.height = H + 'px';
    box.innerHTML = svg + etapesHtml;
    $('cv-legende').innerHTML = '<span>' + puce(1) + 'Bronze</span><span>' + puce(2) + 'Argent</span><span>' + puce(3) + 'Or</span><span>' + puce(4) + 'Platine</span><span>' + puce(0) + 'à découvrir</span>';
  }
  function majCarteIci() {
    var box = $('cv-carte'); if (!box) return;
    var vis = pagesA(pos).filter(Boolean).filter(function (p) { return p.k === 'ch'; }).map(function (p) { return p.i; });
    [].forEach.call(box.querySelectorAll('.cv-escale'), function (li, i) { li.classList.toggle('est-ouverte', vis.indexOf(i) >= 0); var b = li.querySelector('button'); if (b) { if (vis.indexOf(i) >= 0) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); } });
  }

  /* ---------------- panneaux : titre, prochaine étape, semaines ---------------- */
  function panneauRang() {
    var c = K.c, el = $('cv-rang'), n = K.n || 1;
    var pc = Math.round(100 * (K.titre >= 2 ? K.nO / n : K.titre === 1 ? Math.min(1, K.nA / Math.max(1, Math.ceil(n / 2))) : 0));
    var marches = [1, 2, 3].map(function (k) { return '<li class="' + (K.titre >= k ? 'est-ok' : K.titre + 1 === k ? 'est-vise' : '') + '"><span>' + TITRES[k] + '</span></li>'; }).join('');
    el.innerHTML = '<div class="cv-rang__nom"><p class="cv-rang__titre">' + esc(titreTexte(K.titre, c)) + '</p><p class="cv-rang__vers">' + esc(versTitre(K)) + '</p></div>' +
      '<ol class="cv-marches" aria-label="Titres du carnet">' + marches + '</ol>' +
      '<p class="cv-rang__compte"><b>' + K.nT + '</b>' + NB + '/' + NB + n + ' tampons <span class="cv-rang__detail">' + [[K.nT - K.nA, 'Bronze'], [K.nA - K.nO, 'Argent'], [K.nO - K.nP, 'Or'], [K.nP, 'Platine']].filter(function (x) { return x[0]; }).map(function (x) { return x[0] + NB + x[1]; }).join(', ') + '</span></p>';
    el.setAttribute('data-titre', K.titre); el.style.setProperty('--pc', pc + '%');
  }
  var ICO = {
    revision: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/><path d="M12 8v4l3 2"/>',
    defaut: '<path d="M5 19l5-14 2 6 7 2z"/>'
  };
  function panneauEtape() {
    var L = etapes(K), x = L[0], el = $('cv-etape-c');
    if (!x) { el.innerHTML = ''; return; }
    var h = '<a class="cv-etape__go" href="' + esc(x.lien) + '"><svg class="cv-etape__ico" viewBox="0 0 24 24" aria-hidden="true">' + (ICO[x.type] || ICO.defaut) + '</svg>' +
      '<span class="cv-etape__t">' + esc(x.titre) + '</span><span class="cv-etape__b">' + esc(x.bouton) + '</span></a>' +
      '<p class="cv-etape__r"><span class="s-sr">Pourquoi' + NB + ': </span>' + esc(x.raison) + '</p>';
    var autres = L.slice(1).concat(x.alt ? [{ titre: x.alt.titre, lien: x.alt.lien, jeuErreurs: true }] : []).slice(0, 2);
    if (autres.length) h += '<p class="cv-etape__autres">Autres idées' + NB + ': ' + autres.map(function (a) { return '<a href="' + esc(a.lien) + '">' + esc(a.titre) + '</a>'; }).join(' ou ') + '</p>';
    el.innerHTML = h;
    el.setAttribute('data-type', x.type || '');
  }
  function panneauSemaines(J) {
    var S = semaines(J), el = $('cv-regul-c');
    var points = S.hist.map(function (x, i) {
      var d = dateSemaine(x.w), lib = 'semaine du ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' : ' + ({ actif: 'active', joker: 'joker de pause', repos: 'pause', encours: 'en cours', avant: 'avant ton carnet' })[x.etat];
      return '<li class="cv-sem cv-sem--' + x.etat + '" title="' + esc(lib) + '"><span class="s-sr">' + esc(lib) + '</span>' + (x.etat === 'joker' ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5l1.6 3.6 3.9.4-2.9 2.6.8 3.9L8 11l-3.4 2 .8-3.9-2.9-2.6 3.9-.4z"/></svg>' : '') + '</li>';
    }).join('');
    var msg;
    if (S.serie >= 2) msg = pl(S.serie, 'semaine active', 'semaines actives') + ' d’affilée.';
    else if (S.serie === 1) msg = 'Une semaine active' + NB + ': la série commence.';
    else msg = 'Chaque semaine est une nouvelle page' + NB + ': une activité suffit pour lancer ta série.';
    var objOk = S.jours >= S.obj;
    var segs = ''; for (var k = 0; k < S.obj; k++) segs += '<i class="' + (k < S.jours ? 'on' : '') + '"></i>';
    el.innerHTML = '<p class="cv-regul__serie"><b>' + (S.serie || '–') + '</b><span>' + esc(msg) + '</span></p>' +
      '<ol class="cv-sems" aria-label="Tes 8 dernières semaines">' + points + '</ol>' +
      '<div class="cv-obj"><p class="cv-obj__t">Objectif de la semaine' + NB + ': <b>' + pl(S.obj, 'jour actif', 'jours actifs') + '</b></p>' +
      '<div class="cv-obj__barre" role="img" aria-label="' + Math.min(S.jours, S.obj) + ' sur ' + S.obj + '">' + segs + '</div>' +
      '<p class="cv-obj__m">' + (objOk ? 'Objectif atteint cette semaine. Tout ce que tu fais en plus est un bonus.' : S.jours ? 'Encore ' + pl(S.obj - S.jours, 'jour') + ' d’ici dimanche, à ton rythme.' : 'Un petit quiz ou une partie suffit pour compter un jour.') + '</p>' +
      '<div class="cv-obj__choix" role="group" aria-label="Choisir mon objectif">' + [1, 2, 3].map(function (v) { return '<button type="button" data-obj="' + v + '" aria-pressed="' + (v === S.obj) + '">' + v + NB + 'j</button>'; }).join('') + '</div></div>' +
      '<p class="cv-joker">' + '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5l1.6 3.6 3.9.4-2.9 2.6.8 3.9L8 11l-3.4 2 .8-3.9-2.9-2.6 3.9-.4z"/></svg>' +
      (S.jokers ? pl(S.jokers, 'joker de pause', 'jokers de pause') + ' en réserve' + NB + ': une semaine sans activité ne casse pas ta série.' : 'Joker utilisé' + NB + ': quatre semaines actives en redonnent un.') + '</p>';
    return S;
  }

  /* ---------------- tampons neufs et cérémonie ---------------- */
  function signature() { return K.P.map(function (e) { return e.tier; }).join(''); }
  function enregistrerVus() { var J = lireJ(); J.vus[cur] = signature(); ecrireJ(J); }
  function detecterNeufs(J) {
    neufs = {};
    var s = J.vus[cur]; if (s == null) return false;           // premier passage : rien à fêter, on note l'état
    var a = false;
    K.P.forEach(function (e, i) { var avant = +(s.charAt(i) || 0); if (e.tier > avant) { neufs[i] = 1; a = true; } });
    return a;
  }
  function celebrees() { try { return JSON.parse(localStorage.getItem('sigma-celebrees')) || []; } catch (e) { return []; } }
  function ceremonie() {
    var P = SP(); if (!P || !K) return;
    var vu = celebrees(), cid = cur, fresh = null;
    for (var k = K.titre; k >= 1; k--) { var cle = 'carnet:' + cid + ':' + ['', 'apprenti', 'compagnon', 'maitre'][k]; if (vu.indexOf(cle) < 0) { fresh = fresh || k; vu.push(cle); } }
    if (K.titre === 3 && K.nP === K.n && K.n && vu.indexOf('carnet:' + cid + ':platine') < 0) { vu.push('carnet:' + cid + ':platine'); fresh = 4; }
    if (!fresh) return;
    try { localStorage.setItem('sigma-celebrees', JSON.stringify(vu)); } catch (e) {}
    var c = K.c, essais = 0;
    (function lancer() {
      if (doc.querySelector('.sp-cel') && essais++ < 20) { setTimeout(lancer, 500); return; }
      if (fresh === 1) { if (P.toast) P.toast('Nouveau titre' + NB + ': Novice ' + deClasse(c) + '. Ton premier tampon est dans le carnet.'); return; }
      var tier = fresh === 4 ? 'platine' : fresh === 3 ? 'or' : 'argent';
      allerPage(PAGES.length - 1, true);
      var fete = P.celebrate(tier, { label: 'Nouveau titre' + NB + '!', title: (fresh === 4 ? 'Virtuose ' : TITRES[fresh] + ' ') + deClasse(c), sub: fresh === 4 ? 'Tout le carnet est en Platine.' : fresh === 3 ? 'Tous les chapitres du carnet sont tamponnés en Or.' : 'La moitié de ton carnet est en Argent ou mieux.' });
      if (fete && fete.then) fete.then(function () { if (livre) livre.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' }); });
    })();
  }

  /* ---------------- rendu général ---------------- */
  function rendre(o) {
    o = o || {};
    var c = classeObj(cur); if (!c) return;
    K = calculer(c);
    var J = lireJ(); if (recolter(J)) ecrireJ(J);
    var aNeufs = detecterNeufs(J);
    if (J.vus[cur] == null) { J.vus[cur] = signature(); ecrireJ(J); }
    construirePages(); gen++;
    double = matchMedia('(min-width: 860px)').matches;
    livre.classList.toggle('est-double', double);
    remplirSelect();
    panneauRang(); panneauEtape(); panneauSemaines(J);
    mesurer();
    if (o.page != null) pos = posDePage(o.page);
    else if (o.nouvelleClasse || o.debut) {
      var cible = 0, nf = Object.keys(neufs).map(Number);
      if (aNeufs && nf.length) cible = nf[0] + 1; else if (K.ici >= 0) cible = K.ici + 1;
      pos = posDePage(cible);
    }
    pos = Math.max(0, Math.min(nbPos() - 1, pos));
    peindre();
    carte(); majCarteIci();
    var pp = $('passeport'); if (pp) pp.setAttribute('data-mode', mode() || '');
    if (o.debut || o.nouvelleClasse) setTimeout(ceremonie, 900); else ceremonie();
  }
  function changerClasse(id, push) {
    if (!existe(id) || id === cur) return;
    cur = id; memo(id); choixExplicite = true;
    rendre({ nouvelleClasse: true });
    var nv = niveauDe(id); if (O && O.ouvrirNiveau && nv) O.ouvrirNiveau(nv, push);
    if (push) { try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]theme=[^&]*/, '') + '#' + id); } catch (e) {} }
  }

  /* ---------------- branchements ---------------- */
  function brancher() {
    livre = $('cv-livre'); pgG = $('cv-pg-g'); pgD = $('cv-pg-d');
    if (!$('cv-defs')) {
      var d = doc.createElement('div'); d.id = 'cv-defs'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      d.innerHTML = '<svg width="0" height="0"><defs><path id="cv-arc-h" d="M17 60a43 43 0 0 1 86 0"/><path id="cv-arc-b" d="M22 64a38 38 0 0 0 76 0"/></defs></svg>';
      doc.body.appendChild(d);
    }
    $('cv-classe').addEventListener('change', function () { changerClasse(this.value, true); });
    $('cv-prec').addEventListener('click', function () { aller(pos - 1, true); });
    $('cv-suiv').addEventListener('click', function () { aller(pos + 1, true); });
    livre.addEventListener('keydown', function (e) {
      if (e.target !== livre && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      var k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); aller(pos + 1, true); }
      else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); aller(pos - 1, true); }
      else if (k === 'Home' && e.target === livre) { e.preventDefault(); aller(0, true); }
      else if (k === 'End' && e.target === livre) { e.preventDefault(); aller(nbPos() - 1, true); }
    });
    /* glisser du doigt pour tourner la page */
    var x0 = null, y0 = 0;
    livre.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; x0 = e.clientX; y0 = e.clientY; });
    livre.addEventListener('pointerup', function (e) { if (x0 == null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) aller(pos + (dx < 0 ? 1 : -1), true); });
    livre.addEventListener('pointercancel', function () { x0 = null; });
    $('cv-carte').addEventListener('click', function (e) {
      var b = e.target.closest('[data-page]'); if (!b) return;
      allerPage(+b.getAttribute('data-page'), true);
      var r = livre.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) livre.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
    });
    $('cv-regul-c').addEventListener('click', function (e) {
      var b = e.target.closest('[data-obj]'); if (!b) return;
      var J = lireJ(); J.obj = +b.getAttribute('data-obj'); ecrireJ(J); panneauSemaines(J);
      var f = $('cv-regul-c').querySelector('[data-obj="' + J.obj + '"]'); if (f) f.focus();
    });
    var eleve = $('sa-b-eleve'); if (eleve) eleve.addEventListener('click', function () { try { sessionStorage.removeItem(K_CL); } catch (e) {} }, true);
    var attente = 0;
    function plusTard() { clearTimeout(attente); attente = setTimeout(function () { rendre(); }, 80); }
    win.addEventListener('sigma-memoire', plusTard);
    win.addEventListener('sigma-revision', plusTard);
    win.addEventListener('sigma-appareil', plusTard);
    win.addEventListener('pageshow', function (e) { if (e.persisted) rendre(); });
    win.addEventListener('storage', function (e) {
      if (e.key === K_MA && !choixExplicite) { var m = maClasse(); if (m && m !== cur) changerClasse(m, false); }
      else if (e.key && /^sigma-/.test(e.key)) plusTard();
    });
    win.addEventListener('sigma-ma-classe', function () { var m = maClasse(); if (m && m !== cur) changerClasse(m, false); });
    var lw = innerWidth, tr = 0;
    win.addEventListener('resize', function () {
      clearTimeout(tr); tr = setTimeout(function () {
        var d2 = matchMedia('(min-width: 860px)').matches, box = $('cv-carte');
        if (d2 !== double) { var ip = double ? 2 * pos : pos; double = d2; livre.classList.toggle('est-double', double); mesurer(); pos = posDePage(ip); peindre(); }
        else if (innerWidth !== lw) { mesurer(); }
        if (box && box.clientWidth !== carteW) { carte(); majCarteIci(); }
        lw = innerWidth;
      }, 120);
    });
  }

  var api = {
    init: function (o) {
      O = o || {}; LI = O.niveaux || {};
      if (!$('cv-livre')) return null;
      brancher();
      cur = choisir();
      rendre({ debut: true });
      $('passeport').classList.add('est-pret');
      return {
        niveau: function () { return niveauDe(cur); },
        ancre: function () { return cur; },
        depuisAncre: function () { var h = depuisHash(); if (!h) return false; if (h !== cur) { cur = h; memo(h); choixExplicite = true; rendre({ nouvelleClasse: true }); var nv = niveauDe(h); if (O.ouvrirNiveau && nv) O.ouvrirNiveau(nv, false); } var s = $('passeport'); if (s) s.scrollIntoView(); return true; },
        rendre: function () { rendre(); }
      };
    },
    etat: function () {
      if (!K) return null;
      var J = lireJ();
      return { classe: cur, niveau: niveauDe(cur), titre: K.titre, titreTexte: titreTexte(K.titre, K.c), tampons: K.P.map(function (e) { return e.tier; }), ici: K.ici, prochain: K.prochain,
        etapes: etapes(K), semaines: semaines(J), journal: J.j.slice(), pages: PAGES.length, pos: pos, double: double };
    },
    aller: function (ip) { allerPage(ip, true); }
  };
  win.SigmaCarnet = api;
})();
