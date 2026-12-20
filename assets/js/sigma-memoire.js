/* =====================================================================
   Σ Sigma — MÉMOIRE LOCALE UNIFIÉE (lot F1 du plan « hall of fame »)
   ---------------------------------------------------------------------
   Un module unique pour lire et écrire la progression de l'élève sur tout
   le site : chapitres vus et étapes cochées, scores des quiz, scores des
   révisions, médailles de Sigma Arcade. Aucun compte, aucun serveur,
   aucune requête : tout reste dans le navigateur de l'élève.

   Chargement (vague 2) : <script src="/assets/js/sigma-memoire.js?v=2"></script>
   avant sigma.js, quiz.js et, dans les jeux, avant sigma-progression.js.
   Le module ne dessine rien et ne modifie aucune page : il fournit
   window.SigmaMemoire (API ci-dessous).

   1. APPAREIL (clé « sigma-appareil », toujours dans localStorage)
      « perso »  (Mon téléphone)          → progression dans localStorage ;
      « lycee »  (Ordinateur du lycée)    → progression dans sessionStorage,
                 effacée à la fermeture du navigateur ; au chargement du
                 module, toute donnée d'élève restée dans localStorage est
                 rangée dans la session (fusion sans perte), de sorte que le
                 stockage permanent ne garde que les réglages ;
      non choisi → comportement historique conservé à l'identique : chapitres,
                 quiz, devoirs et SNT dans localStorage ; Arcade et Atelier dans
                 sessionStorage (prudence sur un poste partagé).
      « Changer d'élève » (mode lycée) efface TOUTES les données d'élève des
      deux stockages (y compris brouillons, identités saisies dans l'Atelier
      et les devoirs) ; les réglages (appareil, thème, son, musique) restent.

   2. DONNÉES (formats historiques conservés : les modules non encore
      branchés continuent de fonctionner, et rien n'est à migrer)
      sigma-progression-v1  { ch: { "/classes/<classe>/chapitreN/": { title, classe, t, c, e, v } }, last }
      sigma-quiz-v1         { v: 1, s: { "<dossier>/chN" | "<dossier>/revisions": { <activité>: { b, t, d, n } } } }
      sigma-passeport-v1    { games: { <jeu>: { levels, pct, final, finals: { bronze|argent|or|platine: { best, last, total, acquis, date } }, title } } }
      sigma-memoire-v1      { reserve: … } (éléments d'un code plus récent que ce fichier, conservés pour ne rien perdre)

   3. CODE DE PROGRESSION GLOBAL
      Alphabet de 32 signes sans 0, O, 1, I (le même que les codes de médailles).
      Contenu : chapitres vus + étapes (cours, entraînement, vérification),
      dernier chapitre ouvert, meilleurs scores des quiz et des révisions
      (score / total), médailles. Seuls des index de registres fixes et des
      nombres y figurent : aucun texte libre, aucun titre, aucune date,
      aucune donnée personnelle.
      Structure binaire : en-tête (5 bits « 10 » + version) ; sections
      « type (3 bits), longueur (gamma d'Elias), contenu » terminées par le
      type 0 ; une section de type inconnu (code produit par une version plus
      récente) est sautée et conservée en réserve.
      Somme de contrôle : 6 signes, code BCH de bech32m (BIP-350) appliqué
      au préfixe « sigma-progression » : toute erreur portant sur 4 signes au
      plus est détectée jusqu'à 89 signes de données, et la probabilité qu'une
      erreur quelconque passe inaperçue est d'environ 1 sur 10^9.
      Le premier signe d'un code global est J à R ; celui d'un ancien code de
      médailles Sigma Arcade est A à H : les deux sont acceptés par restaurer().
      La restauration FUSIONNE (maximum de chaque élément) : elle n'efface
      jamais rien et n'ajoute jamais plus que ce que le code contient.

   4. REGISTRES — ORDRE FIXE : on ajoute À LA FIN, on ne retire ni ne déplace
      jamais rien (sinon les codes déjà distribués changeraient de sens).
      CLASSES : identifiants des classes et dossiers de quiz.
      JEUX    : copie conforme du registre de sigma-arcade/sigma-progression.js
                (un test vérifie l'égalité ; si SigmaProg.registry est plus
                long et cohérent, il est utilisé).

   API (window.SigmaMemoire) — voir aussi la page de test du lot F1
     version                               numéro de format du module
     appareil.mode()                       'perso' | 'lycee' | null
     appareil.choisir(m)                   change de mode et range les données (fusion sans perte)
     appareil.changerEleve(o)              mode lycée : remet tout à zéro ; o.recharger (défaut true),
                                           o.forcer (autorise hors mode lycée), o.reglages (efface aussi son et musique)
     appareil.ranger()                     range les données selon le mode (appelé au chargement)
     appareil.inventaire()                 { permanent: {eleve, reglages, autres}, session: {…} } (contrôle)
     chapitres.lire()                      { ch, last }
     chapitres.etat(url)                   enregistrement du chapitre ou null
     chapitres.visiter(url, {titre, classe})
     chapitres.etape(url, 'c'|'e'|'v', valeur?)   valeur absente : bascule ; renvoie l'enregistrement
     chapitres.nbEtapes(rec)               0 à 3
     chapitres.libelle(url)                titre connu, sinon « Classe · Chapitre N » (registre)
     quiz.lire()                           { v, s }
     quiz.meilleur(sid, act)               { b, t, d, n } ou null
     quiz.enregistrer(sid, act, score, total)   même règle que quiz.js ; { record, premier, meilleur }
     revisions.sid(dossier)                '<dossier>/revisions'
     revisions.meilleur(dossier, act)
     medailles.lire() / medailles.ecrire(p)     Passeport Sigma Arcade
     medailles.du(jeu)                     { bronze, argent, or, platine }
     medailles.compter()
     code.generer(o)                       code court (chapitres, étapes, scores, médailles) ; o.complet : y ajoute les
                                           boîtes des révisions (section n° 5)
     code.lien(code?)                      adresse /reviser/#progression=<code complet> (contenu du QR code)
     code.duLien(hash?)                    code contenu dans l'ancre, ou null
     fichier.telecharger()                 enregistre « sigma-progression-AAAA-MM-JJ.json » (code complet seulement)
     fichier.choisir()                     ouvre un fichier de progression ; promesse { ok, … } (fusion sans perte)
     fichier.ouvrirTexte(t), fichier.contenu(), fichier.nom(), fichier.codeDuTexte(t)
     code.lire(code)                       { ok, type: 'global'|'medailles', etat } ou { ok:false, err }
     code.restaurer(code)                  { ok, type, ajouts: {chapitres, etapes, quiz, medailles} } ou { ok:false, err }
     code.depuisEtat(etat), code.etat()    état codable (pour les tests)
     resume()                              compteurs pour l'affichage (chapitres, étapes, quiz, médailles)
     rediriger()                           redirige vers la session, en mode lycée, les accès directs à localStorage
                                           des modules non encore branchés (même principe que sigma-progression.js) ;
                                           installé automatiquement quand le mode lycée est actif ou choisi
     registres                             { classes, jeux(), activites, cles }
   Événement : window « sigma-memoire » (detail.domaine) après chaque écriture.
   ===================================================================== */
(function () {
  'use strict';
  if (window.SigmaMemoire) return;

  var VERSION = 1;

  /* ---------------- clés ---------------- */
  var CLE_MODE = 'sigma-appareil';
  var K_CH = 'sigma-progression-v1', K_QZ = 'sigma-quiz-v1', K_PP = 'sigma-passeport-v1', K_MEM = 'sigma-memoire-v1';
  /* Données d'élève (à cloisonner, à effacer au changement d'élève). */
  var ELEVE = /^(sigma-progression-v1$|sigma-quiz-v1$|sigma-passeport-v1$|sigma-memoire-v|sigma-encouragements-v1$|sigma-celebrees$|sigma-revision-|sigma-examen-|gt-best-|asl-best-|asc-best-|de-prog-|sigma-atelier-v1:|sigma-atelier-ident$|sigma-guide-v1$|sigma-devoir-v1:|sigma-devoirs-ident$|sigma-snt-html-|sigma-memoire-voyage$|cat-)/;
  /* Réglages de l'appareil (jamais effacés par défaut, jamais dans le code). */
  var REGLAGE = /^(sigma-appareil$|sigma-theme$|sigma-fanfare$|asc-son$|sigma-musique$|sigma-musique-style-)/;
  var REGLAGE_SON = /^(sigma-fanfare$|asc-son$|sigma-musique$|sigma-musique-style-)/;
  /* Mode non choisi : clés historiquement écrites en session (Arcade, Atelier). */
  var SESSION_HIST = /^(sigma-passeport-v1$|sigma-encouragements-v1$|sigma-celebrees$|gt-best-|asl-best-|asc-best-|de-prog-|sigma-atelier-v1:|sigma-atelier-ident$)/;

  /* ---------------- accès bruts (contournent toute interception) ---------------- */
  function Mem() { this.d = {}; }
  Mem.prototype.getItem = function (k) { return Object.prototype.hasOwnProperty.call(this.d, k) ? this.d[k] : null; };
  Mem.prototype.setItem = function (k, v) { this.d[k] = String(v); };
  Mem.prototype.removeItem = function (k) { delete this.d[k]; };
  Mem.prototype.key = function (i) { return Object.keys(this.d)[i] || null; };
  Object.defineProperty(Mem.prototype, 'length', { get: function () { return Object.keys(this.d).length; } });

  var LS = null, SS = null;
  try { LS = window.localStorage; LS.getItem(CLE_MODE); } catch (e) { LS = null; }
  try { SS = window.sessionStorage; SS.getItem(CLE_MODE); } catch (e) { SS = null; }
  if (!LS) LS = new Mem();          // navigateur sans stockage : mémoire de la page seulement
  if (!SS) SS = new Mem();
  var SP = window.Storage && window.Storage.prototype;
  var oGet = SP && SP.getItem, oSet = SP && SP.setItem, oRem = SP && SP.removeItem, oKey = SP && SP.key;
  function natif(st) { return SP && st instanceof window.Storage; }
  function lireBrut(st, k) { try { return natif(st) ? oGet.call(st, k) : st.getItem(k); } catch (e) { return null; } }
  function ecrireBrut(st, k, v) { try { if (natif(st)) oSet.call(st, k, v); else st.setItem(k, v); return true; } catch (e) { return false; } }
  function effacerBrut(st, k) { try { if (natif(st)) oRem.call(st, k); else st.removeItem(k); } catch (e) {} }
  function cles(st, re) {
    var a = [];
    try { for (var i = 0; i < st.length; i++) { var k = natif(st) ? oKey.call(st, i) : st.key(i); if (k != null && (!re || re.test(k))) a.push(k); } } catch (e) {}
    return a;
  }
  /* « Ma classe » supprimée (décision du 20/12/2026) : la classe n'est plus mémorisée ; l'ancienne clé est effacée une fois. */
  effacerBrut(LS, 'sigma-ma-classe'); effacerBrut(SS, 'sigma-ma-classe');
  function json(st, k) { try { return JSON.parse(lireBrut(st, k)); } catch (e) { return null; } }

  /* ---------------- appareil ---------------- */
  function mode() { var m = lireBrut(LS, CLE_MODE); return m === 'perso' || m === 'lycee' ? m : null; }
  function stockage(cle) {
    var m = mode();
    if (m === 'perso') return LS;
    if (m === 'lycee') return SS;
    return SESSION_HIST.test(cle) ? SS : LS;
  }
  function signaler(domaine) { try { window.dispatchEvent(new CustomEvent('sigma-memoire', { detail: { domaine: domaine } })); } catch (e) {} }

  /* ---------------- fusions sans perte ---------------- */
  function vide(cle) {
    if (cle === K_CH) return { ch: {} };
    if (cle === K_QZ) return { v: 1, s: {} };
    if (cle === K_PP) return { games: {} };
    if (cle === K_MEM) return { v: 1, reserve: {} };
    return null;
  }
  function valide(cle, o) {
    if (!o || typeof o !== 'object') return false;
    if (cle === K_CH) return !!o.ch && typeof o.ch === 'object';
    if (cle === K_QZ) return !!o.s && typeof o.s === 'object';
    if (cle === K_PP) return !!o.games && typeof o.games === 'object';
    if (cle === K_MEM) return true;
    return false;
  }
  function fusionCh(a, b) {
    Object.keys(b.ch || {}).forEach(function (u) {
      var x = b.ch[u] || {}, y = a.ch[u];
      if (!y) { a.ch[u] = x; return; }
      ['c', 'e', 'v'].forEach(function (k) { if (x[k]) y[k] = 1; });
      if (!y.title && x.title) y.title = x.title;
      if (!y.classe && x.classe) y.classe = x.classe;
      if ((x.t || 0) > (y.t || 0)) y.t = x.t;
    });
    if (b.last && (!a.last || !a.ch[a.last] || ((b.ch[b.last] || {}).t || 0) >= ((a.ch[a.last] || {}).t || 0))) a.last = b.last;
    return a;
  }
  function ratio(r) { return r && r.t ? r.b / r.t : -1; }
  function fusionQz(a, b) {
    Object.keys(b.s || {}).forEach(function (sid) {
      var x = b.s[sid] || {}, y = a.s[sid] = a.s[sid] || {};
      Object.keys(x).forEach(function (act) {
        var u = y[act], v = x[act]; if (!v) return;
        if (!u) { y[act] = v; return; }
        var n = Math.max(u.n || 0, v.n || 0);
        if (ratio(v) > ratio(u)) { y[act] = v; }
        y[act].n = n;
      });
    });
    return a;
  }
  var TIERS = ['bronze', 'argent', 'or', 'platine'];
  function finalsOf(r) { return (r && (r.finals || (r.final ? { argent: r.final } : null))) || {}; }
  function fusionPp(a, b) {                       // même règle que SigmaProg.merge
    Object.keys(b.games || {}).forEach(function (g) {
      var x = b.games[g] || {}, y = a.games[g] = a.games[g] || { levels: {}, final: null, title: x.title || '' };
      y.levels = y.levels || {};
      y.title = y.title || x.title || '';
      Object.keys(x.levels || {}).forEach(function (l) { y.levels[l] = Math.max(y.levels[l] || 0, x.levels[l]); });
      if (x.pct) { y.pct = y.pct || {}; Object.keys(x.pct).forEach(function (l) { y.pct[l] = Math.max(y.pct[l] || 0, x.pct[l]); }); }
      var fx = finalsOf(x); if (!y.finals) y.finals = finalsOf(y);
      Object.keys(fx).forEach(function (t) {
        var u = y.finals[t], v = fx[t];
        if (!u) y.finals[t] = v;
        else y.finals[t] = { best: Math.max(u.best || 0, v.best || 0), last: u.last, total: u.total || v.total, acquis: !!(u.acquis || v.acquis), date: u.date || v.date };
      });
      if (y.finals.argent) y.final = y.finals.argent;
    });
    return a;
  }
  function fusionMem(a, b) {
    var ra = a.reserve = a.reserve || {}, rb = b.reserve || {};
    ['medailles', 'chapitres'].forEach(function (k) {
      if (!rb[k]) return; ra[k] = ra[k] || {};
      Object.keys(rb[k]).forEach(function (i) { ra[k][i] = (ra[k][i] | 0) | (rb[k][i] | 0); });
    });
    if (rb.quiz) { ra.quiz = ra.quiz || {}; Object.keys(rb.quiz).forEach(function (i) { var u = ra.quiz[i], v = rb.quiz[i]; if (!u || v[1] * (u[2] || 1) > u[1] * (v[2] || 1)) ra.quiz[i] = v; }); }
    if (rb.sections) { ra.sections = ra.sections || {}; Object.keys(rb.sections).forEach(function (t) {
      var u = ra.sections[t], v = rb.sections[t]; if (!u) { ra.sections[t] = v; return; }
      if (u !== v) { ra.attente = ra.attente || {}; var L = ra.attente[t] = ra.attente[t] || []; if (L.indexOf(v) < 0) L.push(v); }   // fusionnée par son module
    }); }
    if (rb.attente) { ra.attente = ra.attente || {}; Object.keys(rb.attente).forEach(function (t) { var L = ra.attente[t] = ra.attente[t] || []; (rb.attente[t] || []).forEach(function (v) { if (L.indexOf(v) < 0) L.push(v); }); }); }
    return a;
  }
  function fusionEnc(a, b) {
    if (!a || !a.k) return b; if (!b || !b.k) return a;
    Object.keys(b.k).forEach(function (k) {
      var u = a.k[k], v = b.k[k]; if (!u) { a.k[k] = v; return; }
      var w = (v.ld || '') > (u.ld || '') ? JSON.parse(JSON.stringify(v)) : u;
      var bu = u.bt ? u.b / u.bt : 0, bv = v.bt ? v.b / v.bt : 0;
      if (bv > bu) { w.b = v.b; w.bt = v.bt; } else { w.b = u.b; w.bt = u.bt; }
      w.n = Math.max(u.n || 0, v.n || 0); a.k[k] = w;
    });
    return a;
  }
  /* Fusion de la valeur brute vs (source) dans wd (destination) ; renvoie la chaîne à écrire. */
  function fusionner(k, wd, vs, sessionGagne) {
    if (wd === null) return vs;
    if (vs === null) return wd;
    var a, b;
    try { a = JSON.parse(wd); b = JSON.parse(vs); } catch (e) { a = b = undefined; }
    if (k === K_CH && valide(k, a) && valide(k, b)) return JSON.stringify(fusionCh(a, b));
    if (k === K_QZ && valide(k, a) && valide(k, b)) return JSON.stringify(fusionQz(a, b));
    if (k === K_PP && valide(k, a) && valide(k, b)) return JSON.stringify(fusionPp(a, b));
    if (k === K_MEM && a && b) return JSON.stringify(fusionMem(a, b));
    if (k === 'sigma-encouragements-v1' && a && b) return JSON.stringify(fusionEnc(a, b));
    if (k === 'sigma-celebrees' && Array.isArray(a) && Array.isArray(b)) { b.forEach(function (x) { if (a.indexOf(x) < 0) a.push(x); }); return JSON.stringify(a); }
    if (/^(gt-best-|asl-best-|asc-best-)/.test(k) && !isNaN(+wd) && !isNaN(+vs)) return String(Math.max(+wd, +vs));
    if (/^de-prog-/.test(k) && a && b && Array.isArray(a.solved) && Array.isArray(b.solved)) { b.solved.forEach(function (x) { if (a.solved.indexOf(x) < 0) a.solved.push(x); }); return JSON.stringify(a); }
    return sessionGagne;                            // travail libre : la copie de la session (travail en cours) l'emporte
  }
  /* Déplace les données d'élève de « src » vers « dst » (fusion), puis les efface de « src ». */
  function deplacer(src, dst) {
    var n = 0;
    cles(src, ELEVE).forEach(function (k) {
      var vs = lireBrut(src, k), vd = lireBrut(dst, k);
      var v = fusionner(k, vd, vs, src === SS ? vs : (vd !== null ? vd : vs));
      if (ecrireBrut(dst, k, v)) { effacerBrut(src, k); n++; }
    });
    return n;
  }
  function ranger() {
    var m = mode(), n = 0;
    if (m === 'lycee' && natif(SS)) n = deplacer(LS, SS);
    else if (m === 'perso' && natif(LS)) n = deplacer(SS, LS);
    if (n) signaler('appareil');
    return n;
  }
  function choisir(m) {
    if (m !== 'perso' && m !== 'lycee') return false;
    ecrireBrut(LS, CLE_MODE, m);
    if (m === 'lycee') rediriger();
    ranger();
    try { window.dispatchEvent(new CustomEvent('sigma-appareil', { detail: m })); } catch (e) {}
    return true;
  }
  function changerEleve(o) {
    o = o || {};
    if (mode() !== 'lycee' && !o.forcer) return false;
    [SS, LS].forEach(function (st) {
      cles(st, ELEVE).forEach(function (k) { effacerBrut(st, k); });
      if (o.reglages) cles(st, REGLAGE_SON).forEach(function (k) { effacerBrut(st, k); });
    });
    effacerBrut(SS, 'sigma-prof');
    ecrireBrut(SS, 'sigma-nouvel-eleve', '1');      // message « Nouvel élève » de sigma-progression.js
    signaler('appareil');
    if (o.recharger !== false) { try { location.reload(); } catch (e) {} }
    return true;
  }
  function inventaire() {
    function tri(st) {
      var r = { eleve: [], reglages: [], autres: [] };
      cles(st).forEach(function (k) { (ELEVE.test(k) ? r.eleve : REGLAGE.test(k) ? r.reglages : r.autres).push(k); });
      return r;
    }
    return { mode: mode(), permanent: tri(LS), session: tri(SS) };
  }

  /* ---------------- lecture / écriture des domaines ---------------- */
  function lire(cle) {
    var o = json(stockage(cle), cle);
    if (!valide(cle, o)) return vide(cle);
    if (cle === K_QZ && !o.v) o.v = 1;
    return o;
  }
  function ecrire(cle, o, domaine) { var ok = ecrireBrut(stockage(cle), cle, JSON.stringify(o)); signaler(domaine); return ok; }

  /* ---------------- registres (ORDRE FIXE, ajout en fin seulement) ---------------- */
  var CLASSES = ['seconde220', 'seconde219', 'seconde', 'ses', 'snt', 'premiere-spe-maths', 'premiere-enseignement-scientifique',
    'terminale-spe-maths', 'terminale-maths-complementaires', 'terminale-maths-expertes', 'premiere-techno-tronc-commun',
    'premiere-techno-spe', 'tale-techno-commun', 'tale-techno-spe', 'bts-mec1', 'bts-mec2', 'terminale-techno-commun', 'terminale-techno-spe'];
  var NOMS = { seconde220: 'Seconde 220', seconde219: 'Seconde 219', seconde: 'Seconde', ses: 'SES — Seconde', snt: 'SNT — Seconde',
    'premiere-spe-maths': 'Première — Spécialité maths', 'premiere-enseignement-scientifique': 'Première — Enseignement scientifique',
    'terminale-spe-maths': 'Terminale — Spécialité maths', 'terminale-maths-complementaires': 'Terminale — Maths complémentaires',
    'terminale-maths-expertes': 'Terminale — Maths expertes', 'premiere-techno-tronc-commun': 'Première techno — Maths (tous les élèves)',
    'premiere-techno-spe': 'Première techno — Physique-chimie et mathématiques (STI2D, STL)', 'tale-techno-commun': 'Terminale techno — Maths (tous les élèves)',
    'tale-techno-spe': 'Terminale techno — Physique-chimie et mathématiques (STI2D, STL)',
    'bts-mec1': 'BTS MEC — Management économique de la construction — 1re année', 'bts-mec2': 'BTS MEC — Management économique de la construction — 2e année' };
  /* Copie conforme du registre de sigma-arcade/sigma-progression.js (vérifiée par les tests). */
  var JEUX = ['ascenseur-relatifs', 'sacs-surprise', 'machine-abracadabra', 'carreleur-malin', 'ascenseur-litteral', 'balance-equations', 'le-cartographe',
    'detective-erreur', 'trois-royaumes', 'montagnes-russes', 'le-clip', 'cent-pour-cent', 'pilote-du-lagon', 'pile-au-milieu', 'show-des-drones',
    'le-grand-tirage', 'fresque-des-possibles', 'rayons-croises', 'ligne-neon', 'coup-de-sonde', 'glisseur-etoiles', 'zoom-carre', 'envol-plongee',
    'regle-a-zeros', 'la-cagnotte', 'le-delta', 'batons-d-or', 'le-pivot', 'tours-de-suite', 'planche-rasante', 'ricochets', 'carre-de-lumiere',
    'le-bowl', 'la-partition', 'fleur-d-eau', 'le-moulinet', 'kaleidoscope', 'compas-elastique', 'le-monorail', 'atelier-optimum', 'ombre-a-pic',
    'la-traceuse', 'les-ecluses', 'les-haubans', 'carrefour-des-parcours', 'zero-defaut', 'cellule-suspecte', 'sans-faux-pas', 'le-grand-arbre',
    'le-sonar', 'sourire-ou-moue', 'aire-libre', 'le-courant', 'la-grande-roue', 'le-tunnel', 'le-miroir', 'cube-de-verre', 'pas-a-pas',
    'le-metreur', 'le-palonnier', 'zero-malfacon',
    'paquets-express', 'inspecteur-web', 'la-playlist', 'decodeur-gps', 'labo-pixel', 'le-petit-monde',
    'objets-malins',
    'rally'];
  function jeux() {
    var r = window.SigmaProg && window.SigmaProg.registry;
    if (r && r.length > JEUX.length) { for (var i = 0; i < JEUX.length; i++) if (r[i] !== JEUX[i]) return JEUX; return r.slice(); }
    return JEUX;
  }
  /* Activités des quiz (ordre fixe) et total par défaut (nombre de questions servies). */
  var ACTS = ['flash', 'qcm_inter', 'trous', 'qcm_final', 'approfondissement'];
  var DEFAUT = { flash: 10, qcm_inter: 8, trous: 0, qcm_final: 12, approfondissement: 6 };

  var RE_CH = /^\/(?:classes\/)?([a-z0-9-]+)\/chapitre(\d{1,3})\/?(?:index\.html)?$/;
  function analyserUrl(u) {
    var m = RE_CH.exec(String(u || '')); if (!m) return null;
    var i = CLASSES.indexOf(m[1]); if (i < 0) return null;
    return { classe: i, n: +m[2] };
  }
  /* Fusion des Secondes (décembre 2026) : les chapitres de « Seconde 219 » et « Seconde 220 » sont ceux de « Seconde ».
     Les registres gardent seconde220 et seconde219 (codes déjà distribués) ; les adresses sont ramenées à /classes/seconde/. */
  var RE_SECONDE_ANCIENNE = /^\/classes\/seconde(?:219|220)\/chapitre(\d{1,3})\/?(?:index\.html)?$/;
  function canon(u) { var m = RE_SECONDE_ANCIENNE.exec(String(u || '')); return m ? '/classes/seconde/chapitre' + m[1] + '/' : u; }
  function urlChapitre(ci, n) { return canon('/classes/' + CLASSES[ci] + '/chapitre' + n + '/'); }
  /* Reporte, sans perte, les enregistrements des anciennes adresses vers la nouvelle (étapes réunies, visite la plus
     récente, titre de la nouvelle page s'il est connu) ; idempotent. Renvoie le nombre d'enregistrements reportés. */
  function migrerSecondes(P) {
    var n = 0;
    Object.keys(P.ch || {}).forEach(function (u) {
      var v = canon(u); if (v === u) return;
      var x = P.ch[u] || {}, y = P.ch[v];
      if (!y) { y = P.ch[v] = {}; Object.keys(x).forEach(function (k) { y[k] = x[k]; }); }
      else {
        ['c', 'e', 'v'].forEach(function (k) { if (x[k]) y[k] = 1; });
        if (!y.title && x.title) y.title = x.title;
        if ((x.t || 0) > (y.t || 0)) y.t = x.t;
        if (!x.code) delete y.code;                 // une vraie visite l'emporte sur un enregistrement venu d'un code
      }
      if (/^Seconde 2(19|20)$/.test(y.classe || '')) y.classe = 'Seconde';
      delete P.ch[u]; n++;
    });
    if (P.last && canon(P.last) !== P.last) { P.last = canon(P.last); n = n || 1; }
    return n;
  }
  function migrerStockages() {
    var n = 0;
    [LS, SS].forEach(function (st) {
      var P = json(st, K_CH); if (!valide(K_CH, P)) return;
      if (migrerSecondes(P) && ecrireBrut(st, K_CH, JSON.stringify(P))) n++;
    });
    if (n) signaler('chapitres');
  }
  var RE_SID = /^([a-z0-9-]+)\/(?:ch(\d{1,3})|(revisions))$/;
  function analyserSid(s) {
    var m = RE_SID.exec(String(s || '')); if (!m) return null;
    var i = CLASSES.indexOf(m[1]); if (i < 0) return null;
    return { dossier: i, unite: m[3] ? 0 : +m[2] };
  }
  function sidDe(di, u) { return CLASSES[di] + '/' + (u === 0 ? 'revisions' : 'ch' + u); }

  /* ---------------- domaine : chapitres ---------------- */
  function aujourdhui() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var chapitres = {
    lire: function () { return lire(K_CH); },
    etat: function (url) { return lire(K_CH).ch[url] || null; },
    visiter: function (url, o) {
      o = o || {}; var P = lire(K_CH), r = P.ch[url] || {};
      if (o.titre != null) r.title = String(o.titre);
      if (o.classe != null) r.classe = String(o.classe);
      r.t = Date.now(); P.ch[url] = r; P.last = url; ecrire(K_CH, P, 'chapitres'); return r;
    },
    etape: function (url, k, valeur) {
      if (k !== 'c' && k !== 'e' && k !== 'v') return null;
      var P = lire(K_CH), r = P.ch[url] || {};
      r[k] = (valeur === undefined ? !r[k] : !!valeur) ? 1 : 0; r.t = Date.now();
      P.ch[url] = r; P.last = url; ecrire(K_CH, P, 'chapitres'); return r;
    },
    nbEtapes: function (r) { return r ? (r.c ? 1 : 0) + (r.e ? 1 : 0) + (r.v ? 1 : 0) : 0; },
    libelle: function (url) {
      var r = lire(K_CH).ch[url], a = analyserUrl(url);
      if (r && r.title) return (r.classe ? r.classe + ' · ' : '') + r.title;
      if (!a) return '';
      var c = CLASSES[a.classe];
      return (NOMS[c] ? NOMS[c] + ' · ' : '') + (c === 'snt' ? 'Thème ' : 'Chapitre ') + a.n;
    }
  };

  /* ---------------- domaine : quiz et révisions ---------------- */
  var quiz = {
    lire: function () { return lire(K_QZ); },
    meilleur: function (sid, act) { var c = lire(K_QZ).s[sid]; return (c && c[act]) || null; },
    enregistrer: function (sid, act, score, total) {          // règle identique à record() de quiz.js
      score = +score || 0; total = +total || 0; if (!total) return { record: false, premier: false, meilleur: null };
      var d = lire(K_QZ), c = d.s[sid] || (d.s[sid] = {}), r = c[act], mieux = !r || score / total > r.b / r.t;
      if (mieux) c[act] = { b: score, t: total, d: aujourdhui(), n: (r ? r.n || 0 : 0) + 1 };
      else r.n = (r.n || 0) + 1;
      ecrire(K_QZ, d, 'quiz');
      return { record: mieux && !!r, premier: !r, meilleur: c[act] };
    }
  };
  var revisions = {
    sid: function (dossier) { return dossier + '/revisions'; },
    meilleur: function (dossier, act) { return quiz.meilleur(dossier + '/revisions', act); },
    enregistrer: function (dossier, act, score, total) { return quiz.enregistrer(dossier + '/revisions', act, score, total); }
  };

  /* ---------------- domaine : médailles (Passeport) ---------------- */
  function medaillesDe(r) { var F = finalsOf(r), o = {}; TIERS.forEach(function (t) { o[t] = !!(F[t] && F[t].acquis); }); return o; }
  function masque(r) { var m = medaillesDe(r); return (m.bronze ? 1 : 0) | (m.argent ? 2 : 0) | (m.or ? 4 : 0) | (m.platine ? 8 : 0); }
  var medailles = {
    lire: function () { return lire(K_PP); },
    ecrire: function (p) { return ecrire(K_PP, valide(K_PP, p) ? p : vide(K_PP), 'medailles'); },
    du: function (jeu) { return medaillesDe(lire(K_PP).games[jeu]); },
    compter: function () { var p = lire(K_PP), n = 0; Object.keys(p.games).forEach(function (g) { var m = masque(p.games[g]); while (m) { n += m & 1; m >>= 1; } }); return n; }
  };

  /* =================================================================
     CODE DE PROGRESSION
     ================================================================= */
  var ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';           // 32 signes : ni 0, ni O, ni 1, ni I
  function bin(n, w) { var s = n.toString(2); while (s.length < w) s = '0' + s; return s; }
  function gamma(n) { var b = n.toString(2); return new Array(b.length).join('0') + b; }   // n ≥ 1
  function bits(n) { return n > 0 ? n.toString(2).length : 1; }
  function Lecteur(s) { this.s = s; this.p = 0; }
  Lecteur.prototype.lit = function (w) { if (w === 0) return 0; if (this.p + w > this.s.length) throw new Error('fin'); var v = parseInt(this.s.substr(this.p, w), 2); this.p += w; return v; };
  Lecteur.prototype.gamma = function () { var z = 0; while (this.lit(1) === 0) { if (++z > 24) throw new Error('gamma'); } return z ? (1 << z) + this.lit(z) : 1; };
  Lecteur.prototype.reste = function () { return this.s.length - this.p; };

  /* Somme de contrôle : code BCH de bech32m (BIP-350), sur des signes de 5 bits. */
  var GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3], CONST = 0x2bc830a3, PREFIXE = 'sigma-progression';
  function polymod(v) {
    var chk = 1;
    for (var i = 0; i < v.length; i++) {
      var b = chk >>> 25; chk = ((chk & 0x1ffffff) << 5) ^ v[i];
      for (var j = 0; j < 5; j++) if ((b >>> j) & 1) chk ^= GEN[j];
    }
    return chk >>> 0;
  }
  function prefixe() { var r = [], i; for (i = 0; i < PREFIXE.length; i++) r.push(PREFIXE.charCodeAt(i) >> 5); r.push(0); for (i = 0; i < PREFIXE.length; i++) r.push(PREFIXE.charCodeAt(i) & 31); return r; }
  function somme(data) { var p = polymod(prefixe().concat(data, [0, 0, 0, 0, 0, 0])) ^ CONST, r = []; for (var i = 0; i < 6; i++) r.push((p >>> (5 * (5 - i))) & 31); return r; }
  function sommeOK(vals) { return polymod(prefixe().concat(vals)) === CONST; }

  /* État codable : uniquement des index et des nombres.
     { chapitres: [[classe, n, masque c|e|v (1|2|4)]], dernier: [classe, n] | null,
       quiz: [[dossier, unite (0 = révisions), act, b, t]], medailles: [[jeu, masque]], reserve } */
  function etat() {
    var P = lire(K_CH), Q = lire(K_QZ), G = lire(K_PP), M = lire(K_MEM), R = M.reserve || {};
    var e = { chapitres: [], dernier: null, quiz: [], medailles: [], reserve: R, ignores: [] };
    Object.keys(P.ch).forEach(function (u) {
      var a = analyserUrl(u), r = P.ch[u] || {};
      if (!a) { e.ignores.push('chapitre ' + u); return; }
      e.chapitres.push([a.classe, a.n, (r.c ? 1 : 0) | (r.e ? 2 : 0) | (r.v ? 4 : 0)]);
    });
    var al = P.last && P.ch[P.last] && analyserUrl(P.last); if (al) e.dernier = [al.classe, al.n];
    Object.keys(Q.s).forEach(function (sid) {
      var a = analyserSid(sid), c = Q.s[sid] || {};
      Object.keys(c).forEach(function (act) {
        var r = c[act], k = ACTS.indexOf(act);
        if (!a || k < 0 || !r || !(r.t >= 1) || !(r.b >= 0) || r.b > r.t || r.t > 4095 || r.b !== Math.floor(r.b) || r.t !== Math.floor(r.t)) { e.ignores.push('quiz ' + sid + ' ' + act); return; }
        e.quiz.push([a.dossier, a.unite, k, r.b, r.t]);
      });
    });
    var J = jeux();
    Object.keys(G.games).forEach(function (g) {
      var m = masque(G.games[g]); if (!m) return;
      var i = J.indexOf(g); if (i < 0) { e.ignores.push('jeu ' + g); return; }
      e.medailles.push([i, m]);
    });
    /* réserve (éléments d'un code plus récent) : réémise telle quelle */
    Object.keys(R.medailles || {}).forEach(function (i) { i = +i; if (i >= J.length) e.medailles.push([i, R.medailles[i] & 15]); });
    Object.keys(R.chapitres || {}).forEach(function (s) { var p = s.split(':'); e.chapitres.push([+p[0], +p[1], R.chapitres[s] & 7]); });
    Object.keys(R.quiz || {}).forEach(function (s) { var p = s.split(':'), v = R.quiz[s]; e.quiz.push([+p[0], +p[1], v[0], v[1], v[2]]); });
    return e;
  }
  function trier(a) { return a.sort(function (x, y) { for (var i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; }); }
  function grouper(liste) { var g = []; liste.forEach(function (x) { var d = g[g.length - 1]; if (!d || d.k !== x[0]) g.push(d = { k: x[0], l: [] }); d.l.push(x); }); return g; }

  function secChapitres(L) {
    var s = '', G = grouper(trier(L.slice())), pc = -1;
    s += gamma(G.length);
    G.forEach(function (g) {
      s += gamma(g.k - pc) + gamma(g.l.length); pc = g.k;
      var pn = -1; g.l.forEach(function (x) { s += gamma(x[1] - pn) + bin(x[2] & 7, 3); pn = x[1]; });
    });
    return s;
  }
  function secQuiz(L) {
    var s = '', G = grouper(trier(L.slice())), pd = -1;
    s += gamma(G.length);
    G.forEach(function (g) {
      var U = []; g.l.forEach(function (x) { var d = U[U.length - 1]; if (!d || d.u !== x[1]) U.push(d = { u: x[1], a: {} }); d.a[x[2]] = x; });
      s += gamma(g.k - pd) + gamma(U.length); pd = g.k;
      var pu = -1;
      U.forEach(function (u) {
        s += gamma(u.u - pu); pu = u.u;
        var m = 0; ACTS.forEach(function (_, k) { if (u.a[k]) m |= 1 << k; }); s += bin(m, 5);
        ACTS.forEach(function (act, k) {
          var x = u.a[k]; if (!x) return;
          var b = x[3], t = x[4];
          if (DEFAUT[act] && t === DEFAUT[act]) s += '1'; else s += '0' + gamma(t);
          s += bin(b, bits(t));
        });
      });
    });
    return s;
  }
  function secMedailles(L) {
    L = trier(L.slice());
    var sp = '1' + gamma(L.length), p = -1;
    L.forEach(function (x) { sp += gamma(x[0] - p) + bin(x[1], 4); p = x[0]; });
    var N = L.length ? L[L.length - 1][0] + 1 : 0, de = '0' + gamma(N || 1), M = {};
    L.forEach(function (x) { M[x[0]] = x[1]; });
    for (var i = 0; i < (N || 1); i++) de += bin(M[i] || 0, 4);
    return sp.length <= de.length ? sp : de;
  }
  function section(type, contenu) { return bin(type, 3) + gamma(contenu.length + 1) + contenu; }

  /* o.sans : types de sections de la réserve à ne pas émettre (code court : la section n° 5, boîtes des révisions). */
  function depuisEtat(e, o) {
    var s = '10' + bin(0, 3);                               // en-tête : famille « global », version de format 0
    if (e.chapitres.length) s += section(1, secChapitres(e.chapitres));
    if (e.quiz.length) s += section(2, secQuiz(e.quiz));
    if (e.medailles.length) s += section(3, secMedailles(e.medailles));
    if (e.dernier) s += section(4, gamma(e.dernier[0] + 1) + gamma(e.dernier[1] + 1));
    var sec = (e.reserve && e.reserve.sections) || {};
    var sans = (o && o.sans) || [];
    Object.keys(sec).sort().forEach(function (t) { if (/^[01]*$/.test(sec[t]) && sans.indexOf(String(t)) < 0) s += section(+t, sec[t]); });
    s += bin(0, 3);                                          // fin
    while (s.length % 5) s += '0';
    var v = []; for (var i = 0; i < s.length; i += 5) v.push(parseInt(s.substr(i, 5), 2));
    v = v.concat(somme(v));
    var out = ''; v.forEach(function (x) { out += ALPHA.charAt(x); });
    return out.replace(/(.{4})(?=.)/g, '$1-');
  }
  /* Code court (par défaut) : chapitres, étapes, scores, médailles — recopiable à la main.
     Code complet ({ complet: true }) : y ajoute les boîtes des révisions (section n° 5) ; il voyage par le
     fichier de progression ou le QR code, trop long pour être recopié. */
  var SECTIONS_LONGUES = ['5'];
  function generer(o) { return depuisEtat(etat(), { sans: o && o.complet ? [] : SECTIONS_LONGUES }); }

  /* ---------------- lecture d'un code ---------------- */
  var ERR_VIDE = 'Saisis ton code de progression.';
  var ERR_COURT = 'Ce code est trop court : vérifie que tu l’as recopié en entier.';
  var ERR_FAUX = 'Ce code n’est pas valide : un signe a sans doute été mal recopié. Vérifie-le et réessaie.';
  function nettoyer(code) { return String(code || '').toUpperCase().replace(/[\s\-–—_.·]+/g, ''); }
  function signesOK(s) {
    if (!s) return { ok: false, err: ERR_VIDE };
    var bad = s.replace(new RegExp('[' + ALPHA + ']', 'g'), '');
    if (bad) {
      var c = bad.charAt(0);
      return { ok: false, err: (c === '0' || c === 'O' || c === '1' || c === 'I') ? 'Ce code ne contient jamais les signes 0, O, 1 ni I : vérifie le signe « ' + c + ' ».' : 'Le signe « ' + c + ' » ne fait pas partie des codes Sigma.' };
    }
    return null;
  }
  function lireGlobal(s) {
    if (s.length < 8) return { ok: false, err: ERR_COURT };
    var v = []; for (var i = 0; i < s.length; i++) v.push(ALPHA.indexOf(s.charAt(i)));
    if (!sommeOK(v)) return { ok: false, err: ERR_FAUX };
    var b = ''; v.slice(0, v.length - 6).forEach(function (x) { b += bin(x, 5); });
    var L = new Lecteur(b), e = { chapitres: [], dernier: null, quiz: [], medailles: [], sections: {} };
    try {
      if (L.lit(2) !== 2) return { ok: false, err: ERR_FAUX };
      var ver = L.lit(3);
      if (ver !== 0) return { ok: false, err: 'Ce code vient d’une version plus récente du site : actualise la page (ou reconnecte-toi à Internet) puis réessaie.' };
      for (var garde = 0; garde < 64; garde++) {
        var type = L.lit(3); if (type === 0) break;
        var lg = L.gamma() - 1; if (lg > L.reste()) throw new Error('longueur');
        var sous = new Lecteur(b.substr(L.p, lg)); L.p += lg;
        if (type === 1) {
          var G = sous.gamma(), pc = -1;
          if (G > 256) throw 0;
          for (var g = 0; g < G; g++) {
            pc += sous.gamma(); var k = sous.gamma(), pn = -1; if (k > 512) throw 0;
            for (var j = 0; j < k; j++) { pn += sous.gamma(); e.chapitres.push([pc, pn, sous.lit(3)]); }
          }
        } else if (type === 2) {
          var G2 = sous.gamma(), pd = -1; if (G2 > 256) throw 0;
          for (var g2 = 0; g2 < G2; g2++) {
            pd += sous.gamma(); var nu = sous.gamma(), pu = -1; if (nu > 512) throw 0;
            for (var q = 0; q < nu; q++) {
              pu += sous.gamma(); var m = sous.lit(5); if (!m) throw 0;
              for (var a = 0; a < ACTS.length; a++) {
                if (!(m & (1 << a))) continue;
                var t = sous.lit(1) ? DEFAUT[ACTS[a]] : sous.gamma();
                if (!t || t > 4095) throw 0;
                var sc = sous.lit(bits(t)); if (sc > t) throw 0;
                e.quiz.push([pd, pu, a, sc, t]);
              }
            }
          }
        } else if (type === 3) {
          if (sous.lit(1)) { var n3 = sous.gamma(), p3 = -1; if (n3 > 1024) throw 0; for (var z = 0; z < n3; z++) { p3 += sous.gamma(); var mk = sous.lit(4); if (!mk) throw 0; e.medailles.push([p3, mk]); } }
          else { var N = sous.gamma(); if (N > 1024) throw 0; for (var y = 0; y < N; y++) { var m2 = sous.lit(4); if (m2) e.medailles.push([y, m2]); } }
        } else if (type === 4) {
          e.dernier = [sous.gamma() - 1, sous.gamma() - 1];
        } else { e.sections[type] = sous.s; continue; }     // section future : conservée telle quelle
        if (sous.reste() !== 0) throw new Error('reste');
      }
      if (type !== 0 || L.reste() >= 5 || /1/.test(b.substr(L.p))) return { ok: false, err: ERR_FAUX };
    } catch (x) { return { ok: false, err: ERR_FAUX }; }
    return { ok: true, type: 'global', etat: e };
  }
  /* Ancien code de médailles Sigma Arcade (sigma-progression.js, version 1) : copie fidèle de son décodeur. */
  var SEL_ANCIEN = 'sigma-arcade|code|v1';
  function h15(b) {
    var s = b + '|' + SEL_ANCIEN, h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ((h ^ (h >>> 15) ^ (h >>> 30)) & 0x7fff) >>> 0;
  }
  function lireAncien(s) {
    if (s.length < 5) return { ok: false, err: ERR_COURT };
    var b = ''; for (var i = 0; i < s.length; i++) b += bin(ALPHA.indexOf(s.charAt(i)), 5);
    var BAD = { ok: false, err: ERR_FAUX }, L = new Lecteur(b), e = { chapitres: [], dernier: null, quiz: [], medailles: [], sections: {} };
    try {
      if (L.lit(2) !== 1) return BAD;
      if (!L.lit(1)) {
        var n = L.lit(7), prev = -1;
        for (var j = 0; j < n; j++) { var ix = L.lit(7), mk = L.lit(4); if (ix <= prev || !mk) return BAD; prev = ix; e.medailles.push([ix, mk]); }
      } else {
        var N = L.lit(7); if (N < 1) return BAD;
        for (var q = 0; q < N; q++) { var m2 = L.lit(4); if (m2) e.medailles.push([q, m2]); }
      }
      var charge = b.substr(0, L.p), sum = L.lit(15);
      if (sum !== h15(charge)) return BAD;
      var rest = b.substr(L.p); if (rest.length >= 5 || /1/.test(rest)) return BAD;
    } catch (x) { return BAD; }
    return { ok: true, type: 'medailles', etat: e };
  }
  function lireCode(code) {
    var s = nettoyer(code), err = signesOK(s); if (err) return err;
    var tete = ALPHA.indexOf(s.charAt(0)) >> 3;              // 2 premiers bits
    if (tete === 2) return lireGlobal(s);
    if (tete === 1) return lireAncien(s);
    return { ok: false, err: ERR_FAUX };
  }

  /* ---------------- restauration (fusion : jamais de perte, jamais plus que le code) ---------------- */
  function appliquer(e) {
    var aj = { chapitres: 0, etapes: 0, quiz: 0, medailles: 0, reserve: 0 };
    var P = lire(K_CH), Q = lire(K_QZ), G = lire(K_PP), M = lire(K_MEM), R = M.reserve = M.reserve || {}, J = jeux(), today = aujourdhui();
    var nomsEtapes = ['c', 'e', 'v'];
    e.chapitres.forEach(function (x) {
      if (x[0] >= CLASSES.length) { R.chapitres = R.chapitres || {}; R.chapitres[x[0] + ':' + x[1]] = (R.chapitres[x[0] + ':' + x[1]] | 0) | x[2]; aj.reserve++; return; }
      var u = urlChapitre(x[0], x[1]), r = P.ch[u];
      if (!r) { r = P.ch[u] = { title: (CLASSES[x[0]] === 'snt' ? 'Thème ' : 'Chapitre ') + x[1], classe: NOMS[CLASSES[x[0]]] || '', t: 0, code: 1 }; aj.chapitres++; }   // libellés tirés des registres (le vrai titre revient à la visite)
      nomsEtapes.forEach(function (k, i) { if ((x[2] & (1 << i)) && !r[k]) { r[k] = 1; aj.etapes++; } });
    });
    if (e.dernier && e.dernier[0] < CLASSES.length && (!P.last || !P.ch[P.last])) { var ud = urlChapitre(e.dernier[0], e.dernier[1]); if (P.ch[ud]) P.last = ud; }
    e.quiz.forEach(function (x) {
      if (x[0] >= CLASSES.length) { R.quiz = R.quiz || {}; var cle = x[0] + ':' + x[1] + ':' + x[2], o = R.quiz[cle]; if (!o || x[3] * o[2] > o[1] * x[4]) R.quiz[cle] = [x[2], x[3], x[4]]; aj.reserve++; return; }
      var sid = sidDe(x[0], x[1]), act = ACTS[x[2]], c = Q.s[sid] = Q.s[sid] || {}, r = c[act];
      if (!r || x[3] / x[4] > ratio(r)) { c[act] = { b: x[3], t: x[4], d: r ? r.d : today, n: r ? r.n || 1 : 1, code: 1 }; aj.quiz++; }
    });
    e.medailles.forEach(function (x) {
      var g = J[x[0]];
      if (!g) { R.medailles = R.medailles || {}; R.medailles[x[0]] = (R.medailles[x[0]] | 0) | x[1]; aj.reserve++; return; }
      var r = G.games[g] = G.games[g] || { levels: {}, final: null, title: '' };
      if (!r.finals) r.finals = finalsOf(r);
      TIERS.forEach(function (t, k) {
        if (!(x[1] & (1 << k))) return;
        var o = r.finals[t]; if (o && o.acquis) return;
        r.finals[t] = { best: o ? o.best : null, last: o ? o.last : null, total: o ? o.total : 10, acquis: true, date: today, code: true };
        aj.medailles++;
      });
      if (r.finals.argent) r.final = r.finals.argent;
    });
    /* Sections que ce module ne sait pas lire (n° 5 : boîtes des révisions, lues par sigma-revision.js) : jamais de perte.
       Si l'appareil en a déjà une différente, celle du code est mise « en attente » ; sigma-revision.js la fusionne
       (chargé ici à la demande pour la n° 5) puis vide l'attente. */
    var revisionAttendue = false;
    Object.keys(e.sections || {}).forEach(function (t) {
      var b = e.sections[t]; R.sections = R.sections || {};
      if (!R.sections[t]) { R.sections[t] = b; aj.reserve++; }
      else if (R.sections[t] !== b) {
        R.attente = R.attente || {}; var L = R.attente[t] = R.attente[t] || [];
        if (L.indexOf(b) < 0) { L.push(b); if (L.length > 8) L.shift(); aj.reserve++; }
      }
      if (String(t) === '5') revisionAttendue = true;
    });
    var migres = migrerSecondes(P);
    if (aj.chapitres || aj.etapes || e.dernier || migres) ecrire(K_CH, P, 'chapitres');
    if (aj.quiz) ecrire(K_QZ, Q, 'quiz');
    if (aj.medailles) ecrire(K_PP, G, 'medailles');
    if (aj.reserve) ecrire(K_MEM, M, 'reserve');
    if (revisionAttendue && !window.SigmaRevision) chargerRevision();
    return aj;
  }
  function chargerRevision() {
    try {
      if (document.querySelector('script[data-sigma-revision]')) return;
      var s = document.createElement('script'); s.src = '/assets/js/sigma-revision.js?v=1'; s.async = true; s.setAttribute('data-sigma-revision', '');
      document.head.appendChild(s);
    } catch (e) {}
  }
  function restaurer(code) {
    var d = lireCode(code); if (!d.ok) return d;
    var aj = appliquer(d.etat);
    return { ok: true, type: d.type, ajouts: aj, total: aj.chapitres + aj.etapes + aj.quiz + aj.medailles };
  }

  function resume() {
    var P = lire(K_CH), Q = lire(K_QZ), n = 0, q = 0;
    Object.keys(P.ch).forEach(function (u) { n += chapitres.nbEtapes(P.ch[u]); });
    Object.keys(Q.s).forEach(function (s) { q += Object.keys(Q.s[s] || {}).length; });
    return { chapitres: Object.keys(P.ch).length, etapes: n, quiz: q, medailles: medailles.compter(), dernier: P.last && P.ch[P.last] ? P.last : null };
  }

  /* ---------------- fichier de progression et lien du QR code ----------------
     Le fichier ne contient que le code complet (signes de l'alphabet du code, somme de contrôle comprise) :
     { "format": "sigma-progression", "version": 1, "code": "…" }. Aucun nom, aucune date, aucun texte libre.
     Il est produit et lu dans le navigateur : rien n'est envoyé. */
  var FORMAT_FICHIER = 'sigma-progression';
  function api() { return window.SigmaMemoire || null; }                       // passe par les extensions (sigma-revision.js)
  function codeComplet() { var M = api(); return M ? M.code.generer({ complet: true }) : generer({ complet: true }); }
  function contenuFichier() { return JSON.stringify({ format: FORMAT_FICHIER, version: 1, code: codeComplet() }, null, 1) + '\n'; }
  function nomFichier() { return 'sigma-progression-' + aujourdhui() + '.json'; }
  function telecharger() {
    try {
      var b = new Blob([contenuFichier()], { type: 'application/json' }), u = URL.createObjectURL(b), a = document.createElement('a');
      a.href = u; a.download = nomFichier(); a.rel = 'noopener'; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(u); if (a.parentNode) a.parentNode.removeChild(a); }, 1000);
      return true;
    } catch (e) { return false; }
  }
  var ERR_FICHIER = 'Ce fichier n’est pas un fichier de progression Sigma. Choisis le fichier « sigma-progression-….json » enregistré sur ton autre appareil.';
  function codeDuTexte(t) {
    t = String(t == null ? '' : t).replace(/^\uFEFF/, '').trim();
    if (!t) return null;
    if (t.charAt(0) === '{') { try { var o = JSON.parse(t); return o && o.format === FORMAT_FICHIER && typeof o.code === 'string' ? o.code : null; } catch (e) { return null; } }
    return t.length < 4000 && /^[0-9A-Za-z\s\-–—_.·]+$/.test(t) ? t : null;          // un code seul, collé dans un fichier texte
  }
  function ouvrirTexte(t) {
    var c = codeDuTexte(t); if (!c) return { ok: false, err: ERR_FICHIER };
    var M = api(), r = M ? M.code.restaurer(c) : restaurer(c);
    return r.ok ? r : { ok: false, err: ERR_FICHIER };
  }
  /* Ouvre le sélecteur de fichiers ; promesse du résultat de la restauration (ou { ok:false, annule:true }). */
  function choisirFichier() {
    return new Promise(function (ok) {
      var i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json,text/plain';
      i.style.display = 'none'; document.body.appendChild(i);
      var fini = false;
      function fin(r) { if (fini) return; fini = true; if (i.parentNode) i.parentNode.removeChild(i); ok(r); }
      i.addEventListener('change', function () {
        var f = i.files && i.files[0]; if (!f) { fin({ ok: false, annule: true }); return; }
        if (f.size > 65536) { fin({ ok: false, err: ERR_FICHIER }); return; }
        var lr = new FileReader();
        lr.onload = function () { fin(ouvrirTexte(lr.result)); };
        lr.onerror = function () { fin({ ok: false, err: 'Le fichier n’a pas pu être lu. Réessaie.' }); };
        lr.readAsText(f);
      });
      i.addEventListener('cancel', function () { fin({ ok: false, annule: true }); });
      i.click();
    });
  }
  var ANCRE = '#progression=';
  function lien(code) { var o = ''; try { o = location.origin; } catch (e) {} return o + '/reviser/' + ANCRE + nettoyer(code || codeComplet()); }
  function codeDuLien(h) { h = String(h == null ? (location.hash || '') : h); return h.indexOf(ANCRE) === 0 ? nettoyer(decodeURIComponent(h.slice(ANCRE.length))) : null; }

  /* ---------------- redirection facultative des modules non branchés ---------------- */
  var redirige = false;
  function rediriger() {
    if (redirige || !SP || !natif(LS) || !natif(SS)) return false;
    var g = SP.getItem, s = SP.setItem, r = SP.removeItem;
    function cible(st, k) { return st === LS && mode() === 'lycee' && ELEVE.test(String(k)) ? SS : st; }
    SP.getItem = function (k) { return g.call(cible(this, k), k); };
    SP.setItem = function (k, v) { return s.call(cible(this, k), k, v); };
    SP.removeItem = function (k) { return r.call(cible(this, k), k); };
    redirige = true; return true;
  }

  /* ---------------- démarrage ---------------- */
  if (mode() === 'lycee') rediriger();   // les modules non encore branchés retrouvent les données rangées dans la session
  ranger();
  migrerStockages();                      // anciennes adresses de Seconde 219 / 220 → /classes/seconde/
  try {
    window.addEventListener('storage', function (ev) { if (ev.key === K_CH || ev.key === K_QZ || ev.key === K_PP) signaler(ev.key === K_CH ? 'chapitres' : ev.key === K_QZ ? 'quiz' : 'medailles'); });
  } catch (e) {}

  window.SigmaMemoire = {
    version: VERSION,
    appareil: { mode: mode, choisir: choisir, changerEleve: changerEleve, ranger: ranger, inventaire: inventaire },
    chapitres: chapitres, quiz: quiz, revisions: revisions, medailles: medailles,
    code: { generer: generer, lire: lireCode, restaurer: restaurer, depuisEtat: depuisEtat, etat: etat, lien: lien, duLien: codeDuLien },
    fichier: { contenu: contenuFichier, nom: nomFichier, telecharger: telecharger, ouvrirTexte: ouvrirTexte, choisir: choisirFichier, codeDuTexte: codeDuTexte },
    resume: resume, rediriger: rediriger,
    registres: { classes: CLASSES.slice(), jeux: jeux, activites: ACTS.slice(), defauts: DEFAUT, cles: { chapitres: K_CH, quiz: K_QZ, passeport: K_PP, memoire: K_MEM, eleve: ELEVE, reglages: REGLAGE } },
    _interne: { migrerSecondes: migrerSecondes, canon: canon, analyserUrl: analyserUrl, analyserSid: analyserSid, fusionner: fusionner, polymod: polymod, sommeOK: sommeOK, ALPHA: ALPHA }
  };
})();
