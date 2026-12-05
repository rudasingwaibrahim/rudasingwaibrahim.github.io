/* =====================================================================
   Σ Sigma — RÉPÉTITION ESPACÉE DES QUESTIONS FLASH (lot F2 du plan « hall of fame »)
   ---------------------------------------------------------------------
   Chaque question flash vue par l'élève entre dans un système à 5 boîtes.
   Une question réussie monte d'une boîte et revient plus tard ; une
   question manquée revient dès le lendemain (« à revoir bientôt »).

     boîte          1        2         3         4          5
     revient dans   1 jour   3 jours   7 jours   14 jours   30 jours

   Règles
     • Question vue pour la première fois (dans un quiz flash) : boîte 1,
       à revoir le lendemain, que la réponse soit juste ou non.
     • Question revue le jour prévu ou après : réponse juste → boîte suivante
       (la boîte 5 reste la boîte 5, à 30 jours) ; sinon → boîte 1, à revoir demain.
     • Question revue en avance (dans un quiz du chapitre) : réponse juste →
       rien ne change ; sinon → boîte 1, à revoir demain.

   Aucun compte, aucun serveur, aucune requête externe. L'état est gardé dans
   le navigateur (« sigma-revision-v1 ») : localStorage, ou sessionStorage en
   mode « Ordinateur du lycée » (clé « sigma-appareil »), donc effacé à la
   fermeture du navigateur et par « Changer d'élève » (sigma-memoire.js).
   Il ne contient que des nombres : dossier et numéro du chapitre, rang de
   la question, boîte, jour de la prochaine révision, empreinte de l'énoncé.

   Code de progression (sigma-memoire.js, lot F1) : l'état des boîtes voyage
   dans la section n° 5 du code global. Le module tient cette section à jour
   dans la réserve de SigmaMemoire à chaque écriture, et relit la réserve au
   chargement et après une restauration : aucun changement de sigma-memoire.js
   n'est nécessaire. Seule date du code : le jour où il a été produit, compté
   depuis le 1er janvier 2026 (indispensable au calendrier des révisions).

   API (window.SigmaRevision)
     INTERVALLES                     [1, 3, 7, 14, 30]
     noter(dossier, chapitre, rang, juste, enonce?)
                                     enregistre une question flash vue (appelé par quiz.js) ;
                                     → { boite, due, dans, etat: 'nouvelle' | 'consolidee' | 'a-revoir' | 'inchangee' }
     cartes()                        toutes les questions suivies : { dossier, ch, i, boite, due, h }
     dues(jour?)                     celles à revoir aujourd'hui, les plus anciennes d'abord
     resume(jour?)                   { total, dues, demain, boites: [n1…n5], prochain }  (pour un bandeau « n questions à revoir »)
     question(carte)                 promesse : l'énoncé (fichier /assets/quiz/<dossier>/chN.json), ou null s'il a disparu
     aujourdhui()                    numéro du jour courant ; dateDe(jour) → Date
     horloge.fixer(f | ms | null)    horloge simulée (tests) ; horloge.maintenant()
     code.encoder(), code.decoder(bits), code.synchroniser(), code.importer(bits?)
     effacer()                       oublie toutes les boîtes (bouton de la page, tests)
   Événement : window « sigma-revision » après chaque écriture.

   Page « Mes révisions du jour » : le module l'anime si la page contient un
   élément [data-revision] (reviser/index.html).
   ===================================================================== */
(function () {
  'use strict';
  if (window.SigmaRevision) return;

  var CLE = 'sigma-revision-v1', CLE_MODE = 'sigma-appareil', CLE_MEM = 'sigma-memoire-v1', SECTION = '5';
  var INTERVALLES = [1, 3, 7, 14, 30];
  var LARGEURS = [1, 2, 3, 4, 5];                 // bits du délai restant, par boîte (délai ≤ intervalle)
  var EPOQUE = Date.UTC(2026, 0, 1) / 864e5;      // jour 0 = 1er janvier 2026
  var CACHE = 'revision-sigma-v1';                // copie des énoncés pour la révision hors connexion
  var MAX_SEANCE = 10, DUREE = 300;               // une séance : 10 questions au plus, 5 minutes indicatives

  /* ---------------- horloge (simulable) ---------------- */
  var faux = null;
  var horloge = {
    maintenant: function () { return faux ? faux() : Date.now(); },
    fixer: function (f) { faux = f == null ? null : (typeof f === 'function' ? f : function () { return +f; }); }
  };
  function jourDe(t) { var d = new Date(t); return Math.floor((t - d.getTimezoneOffset() * 60000) / 864e5) - EPOQUE; }
  function aujourdhui() { return jourDe(horloge.maintenant()); }
  function dateDe(j) { return new Date(2026, 0, 1 + j); }

  /* ---------------- stockage ---------------- */
  function Mem() { this.d = {}; }
  Mem.prototype.getItem = function (k) { return Object.prototype.hasOwnProperty.call(this.d, k) ? this.d[k] : null; };
  Mem.prototype.setItem = function (k, v) { this.d[k] = String(v); };
  Mem.prototype.removeItem = function (k) { delete this.d[k]; };
  var LS = null, SS = null;
  try { LS = window.localStorage; LS.getItem(CLE_MODE); } catch (e) { LS = null; }
  try { SS = window.sessionStorage; SS.getItem(CLE_MODE); } catch (e) { SS = null; }
  if (!LS) LS = new Mem();
  if (!SS) SS = new Mem();
  function modeLycee() { try { return LS.getItem(CLE_MODE) === 'lycee'; } catch (e) { return false; } }
  function magasin() { return modeLycee() ? SS : LS; }
  function vide() { return { v: 1, c: {} }; }
  function valide(o) { return !!o && typeof o === 'object' && !!o.c && typeof o.c === 'object'; }
  function analyser(s) { try { var o = JSON.parse(s); return valide(o) ? o : null; } catch (e) { return null; } }
  function lire() { var o = null; try { o = analyser(magasin().getItem(CLE)); } catch (e) {} return o || vide(); }
  function ecrire(st, silencieux) {
    try { magasin().setItem(CLE, JSON.stringify(st)); } catch (e) {}
    synchroniser(st);
    if (!silencieux) { try { window.dispatchEvent(new CustomEvent('sigma-revision')); } catch (e) {} }
  }
  /* Mode lycée sans sigma-memoire.js : ce module range lui-même ses données dans la session. */
  function ranger() {
    if (!modeLycee() || LS === SS) return;
    var a = null; try { a = analyser(LS.getItem(CLE)); } catch (e) {}
    if (!a) return;
    var st = lire(); fusionner(st, aPlat(a));
    try { SS.setItem(CLE, JSON.stringify(st)); LS.removeItem(CLE); } catch (e) {}
  }

  /* ---------------- cartes ---------------- */
  function empreinte(s) {
    s = String(s == null ? '' : s); var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  }
  function cle(dossier, ch) { return dossier + '/' + ch; }
  function aPlat(st) {
    var r = [];
    Object.keys(st.c).forEach(function (k) {
      var p = k.lastIndexOf('/'), d = k.slice(0, p), ch = +k.slice(p + 1), g = st.c[k] || {};
      Object.keys(g).forEach(function (i) {
        var x = g[i]; if (!x || !(x[0] >= 1 && x[0] <= 5)) return;
        r.push({ dossier: d, ch: ch, i: +i, boite: x[0] | 0, due: x[1] | 0, h: x[2] || '' });
      });
    });
    return r;
  }
  function cartes() { return aPlat(lire()); }
  function ordre(a, b) { return a.due - b.due || a.boite - b.boite || (a.dossier < b.dossier ? -1 : a.dossier > b.dossier ? 1 : 0) || a.ch - b.ch || a.i - b.i; }
  function dues(j) { if (j == null) j = aujourdhui(); return cartes().filter(function (c) { return c.due <= j; }).sort(ordre); }
  function resume(j) {
    if (j == null) j = aujourdhui();
    var L = cartes(), r = { total: L.length, dues: 0, demain: 0, boites: [0, 0, 0, 0, 0], prochain: null };
    L.forEach(function (c) {
      r.boites[c.boite - 1]++;
      if (c.due <= j) r.dues++; else { if (c.due === j + 1) r.demain++; if (r.prochain === null || c.due < r.prochain) r.prochain = c.due; }
    });
    return r;
  }
  function okId(dossier, ch, i) { return /^[a-z0-9-]+$/.test(String(dossier)) && ch === (ch | 0) && ch > 0 && ch < 1000 && i === (i | 0) && i >= 0 && i < 4096; }

  function noter(dossier, ch, i, juste, enonce) {
    ch = +ch; i = +i;
    if (!okId(dossier, ch, i)) return null;
    var st = lire(), k = cle(dossier, ch), g = st.c[k] || (st.c[k] = {}), x = g[i], j = aujourdhui(), etat;
    var h = enonce != null ? empreinte(enonce) : (x ? x[2] || '' : '');
    if (x && h && x[2] && x[2] !== h) x = null;            // l'énoncé de ce rang a changé : c'est une nouvelle question
    if (!x) { x = [1, j + INTERVALLES[0], h]; etat = juste ? 'nouvelle' : 'a-revoir'; }
    else if (!juste) { x = [1, j + INTERVALLES[0], h]; etat = 'a-revoir'; }
    else if (x[1] <= j) { var b = Math.min(5, x[0] + 1); x = [b, j + INTERVALLES[b - 1], h]; etat = 'consolidee'; }
    else { if (h) x[2] = h; etat = 'inchangee'; }
    g[i] = x; ecrire(st);
    return { boite: x[0], due: x[1], dans: x[1] - j, etat: etat };
  }
  /* Recale les boîtes d'un chapitre sur son fichier de questions (liste L) : une question dont le rang a changé
     est retrouvée par l'empreinte de son énoncé ; une question retirée du fichier est oubliée.
     Renvoie les empreintes du fichier : E (par rang) et H (empreinte → premier rang). */
  function recaler(dossier, ch, L) {
    var st = lire(), k = cle(dossier, ch), g = st.c[k], table = {}, change = false;
    var H = {}, E = [], ng = {}, i;
    for (i = 0; i < L.length; i++) { E[i] = empreinte(L[i] && L[i].q); if (H[E[i]] == null) H[E[i]] = i; }
    if (!g) return { E: E, H: H };
    var rangs = Object.keys(g);
    rangs.forEach(function (r) {                    // 1. questions restées à leur rang (ou venues d'un code, sans empreinte)
      var x = g[r]; if (!x) return;
      if (+r < L.length && (!x[2] || x[2] === E[+r])) { if (!x[2]) { x[2] = E[+r]; change = true; } ng[r] = x; table[r] = +r; }
    });
    rangs.forEach(function (r) {                    // 2. questions déplacées ou retirées
      var x = g[r]; if (!x || table[r] != null) return;
      var n = x[2] ? H[x[2]] : null; change = true;
      if (n != null && !ng[n]) { ng[n] = x; table[r] = n; } else table[r] = -1;
    });
    if (change) { if (Object.keys(ng).length) st.c[k] = ng; else delete st.c[k]; ecrire(st, true); }
    return { E: E, H: H };
  }
  function effacer() { try { magasin().removeItem(CLE); } catch (e) {} synchroniser(vide()); try { window.dispatchEvent(new CustomEvent('sigma-revision')); } catch (e) {} }

  /* Fusion sans perte : pour une même question, on garde l'état le plus récent
     (dernière révision estimée = jour prévu − intervalle de la boîte) ; à égalité, la boîte la plus haute. */
  function fusionner(st, L) {
    var n = 0;
    L.forEach(function (c) {
      if (!okId(c.dossier, c.ch, c.i) || !(c.boite >= 1 && c.boite <= 5)) return;
      var k = cle(c.dossier, c.ch), g = st.c[k] || (st.c[k] = {}), x = g[c.i];
      if (!x) { g[c.i] = [c.boite, c.due, c.h || '']; n++; return; }
      var da = x[1] - INTERVALLES[x[0] - 1], db = c.due - INTERVALLES[c.boite - 1];
      if (db > da || (db === da && c.boite > x[0])) { g[c.i] = [c.boite, c.due, x[2] || c.h || '']; n++; }
    });
    return n;
  }

  /* ---------------- section n° 5 du code de progression ---------------- */
  function bin(n, w) { var s = n.toString(2); while (s.length < w) s = '0' + s; return s; }
  function gamma(n) { var b = n.toString(2); return new Array(b.length).join('0') + b; }
  function registre() { var M = window.SigmaMemoire; return M && M.registres && M.registres.classes ? M.registres.classes : null; }
  /* Format : version (1 bit, 0) · jour de référence + 1 (gamma) · nombre de chapitres + 1 (gamma) ·
     par chapitre : écart de dossier + 1 (gamma), numéro du chapitre (absolu si le dossier change, sinon écart), nombre de questions (gamma),
     par question : écart de rang (gamma), boîte − 1 (3 bits), jours restants avant la révision (1 à 5 bits selon la boîte). */
  function encoder(st, ref) {
    var R = registre(); if (!R) return '';
    if (ref == null) ref = aujourdhui();
    var G = [];
    Object.keys((st || (st = lire())).c).forEach(function (k) {
      var p = k.lastIndexOf('/'), d = R.indexOf(k.slice(0, p)), ch = +k.slice(p + 1), g = st.c[k], L = [];
      if (d < 0 || !(ch > 0)) return;
      Object.keys(g).forEach(function (i) { var x = g[i]; if (x && x[0] >= 1 && x[0] <= 5 && +i >= 0) L.push([+i, x[0], x[1]]); });
      if (L.length) G.push([d, ch, L.sort(function (a, b) { return a[0] - b[0]; })]);
    });
    if (!G.length) return '';
    G.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var s = '0' + gamma(Math.max(0, ref) + 1) + gamma(G.length + 1), pd = 0, pc = 0;
    G.forEach(function (g) {
      s += gamma(g[0] - pd + 1);
      if (g[0] !== pd) pc = 0;
      s += gamma(g[1] - pc); pd = g[0]; pc = g[1];
      s += gamma(g[2].length);
      var pi = -1;
      g[2].forEach(function (x) {
        var r = Math.max(0, Math.min(INTERVALLES[x[1] - 1], x[2] - ref));
        s += gamma(x[0] - pi) + bin(x[1] - 1, 3) + bin(r, LARGEURS[x[1] - 1]); pi = x[0];
      });
    });
    return s;
  }
  function decoder(bits) {
    var R = registre(), p = 0, s = String(bits || '');
    if (!R || !/^[01]+$/.test(s)) return null;
    function lit(w) { if (p + w > s.length) throw 0; var v = parseInt(s.substr(p, w), 2); p += w; return v; }
    function gam() { var z = 0; while (lit(1) === 0) { if (++z > 24) throw 0; } return z ? (1 << z) + lit(z) : 1; }
    var out = [];
    try {
      if (lit(1) !== 0) return null;                       // format plus récent : conservé tel quel par la réserve
      var ref = gam() - 1, n = gam() - 1, pd = 0, pc = 0;
      if (n > 4096) return null;
      for (var a = 0; a < n; a++) {
        var d = pd + gam() - 1; if (d !== pd) pc = 0;
        var ch = pc + gam(), m = gam(), pi = -1; pd = d; pc = ch;
        if (m > 4096) return null;
        for (var q = 0; q < m; q++) {
          var i = pi + gam(), b = lit(3) + 1; if (b > 5) return null;
          var r = lit(LARGEURS[b - 1]); if (r > INTERVALLES[b - 1]) return null;
          pi = i;
          if (R[d]) out.push({ dossier: R[d], ch: ch, i: i, boite: b, due: ref + r, h: '' });
        }
      }
      if (p !== s.length) return null;
    } catch (e) { return null; }
    return { ref: ref, cartes: out };
  }
  function lireReserve() { try { var o = JSON.parse(magasin().getItem(CLE_MEM)); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  /* Recopie l'état des boîtes dans la réserve de SigmaMemoire : tout code produit ensuite l'emporte. */
  function synchroniser(st) {
    if (!registre()) return false;
    var bits = encoder(st || lire()), M = lireReserve() || { v: 1, reserve: {} };
    M.reserve = M.reserve || {};
    var S = M.reserve.sections || {};
    if ((S[SECTION] || '') === bits) return true;
    if (bits) { S[SECTION] = bits; M.reserve.sections = S; }
    else { delete S[SECTION]; if (M.reserve.sections && !Object.keys(S).length) delete M.reserve.sections; }
    try { magasin().setItem(CLE_MEM, JSON.stringify(M)); } catch (e) { return false; }
    return true;
  }
  /* Intègre une section n° 5 (celle de la réserve par défaut) : fusion, puis réserve remise à jour. */
  function importer(bits) {
    var M = lireReserve(), R = M && M.reserve, L = [];
    if (bits == null) bits = R && R.sections && R.sections[SECTION];
    if (bits) L.push(bits);
    /* sections reçues d'un code ou d'un fichier alors que l'appareil en avait une autre (sigma-memoire.js) */
    var att = R && R.attente && R.attente[SECTION];
    if (att && att.length) {
      L = L.concat(att); delete R.attente[SECTION]; if (!Object.keys(R.attente).length) delete R.attente;
      try { magasin().setItem(CLE_MEM, JSON.stringify(M)); } catch (e) {}
    }
    var st = lire(), n = 0, lu = false;
    L.forEach(function (b) { var d = decoder(b); if (d) { lu = true; n += fusionner(st, d.cartes); } });
    if (!lu) return 0;
    if (n) ecrire(st); else synchroniser(st);
    return n;
  }
  /* Restauration d'un code : la section n° 5 est lue dans le code lui-même, avant que SigmaMemoire ne la range. */
  function brancherMemoire() {
    var M = window.SigmaMemoire; if (!M || !M.code || M.code._revision) return;
    var restaurer = M.code.restaurer, enRestauration = false;
    M.code.restaurer = function (code) {
      var bits = null, n = 0, r;
      try { var d = M.code.lire(code); if (d && d.ok && d.etat && d.etat.sections) bits = d.etat.sections[SECTION] || d.etat.sections[+SECTION] || null; } catch (e) {}
      enRestauration = true;
      try { r = restaurer.apply(this, arguments); } finally { enRestauration = false; }
      if (r && r.ok) {
        if (bits) n = importer(bits);
        synchroniser();
        if (r.ajouts) r.ajouts.revisions = n;
        if (typeof r.total === 'number') r.total += n;
      }
      return r;
    };
    var generer = M.code.generer;
    M.code.generer = function () { synchroniser(); return generer.apply(this, arguments); };   // section recalculée au jour de la demande
    M.code._revision = true;
    try { window.addEventListener('sigma-memoire', function (ev) { if (!enRestauration && ev && ev.detail && ev.detail.domaine === 'reserve') importer(); }); } catch (e) {}
  }

  /* ---------------- énoncés ---------------- */
  var fichiers = {};
  function adresse(dossier, ch) { return '/assets/quiz/' + dossier + '/ch' + ch + '.json'; }
  function garder(u, res) { try { if (window.caches) return caches.open(CACHE).then(function (c) { return c.put(u, res); }).catch(function () {}); } catch (e) {} }
  function donnees(dossier, ch) {
    var u = adresse(dossier, ch);
    if (fichiers[u]) return fichiers[u];
    fichiers[u] = fetch(u, { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); garder(u, r.clone()); return r.json(); })
      .catch(function () {
        if (!window.caches) return null;
        return caches.match(u).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; });
      });
    return fichiers[u];
  }
  /* Appelé après noter() : garde une copie du fichier du chapitre pour la révision hors connexion (lue dans le cache, sans nouvel appel réseau si possible). */
  var gardes = {};
  function garderChapitre(dossier, ch) {
    var u = adresse(dossier, ch);
    if (gardes[u] || !window.caches || !window.fetch) return; gardes[u] = 1;
    try {
      caches.open(CACHE).then(function (c) {
        return c.match(u).then(function (hit) { if (!hit) return fetch(u, { credentials: 'same-origin', cache: 'force-cache' }).then(function (r) { if (r.ok) return c.put(u, r); }); });
      }).catch(function () {});
    } catch (e) {}
  }
  var tables = {};
  function question(c) {
    return donnees(c.dossier, c.ch).then(function (d) {
      var L = d && d.flash && d.flash.questions; if (!L) return undefined;       // fichier illisible (hors connexion) : on ne touche à rien
      var u = adresse(c.dossier, c.ch), t = tables[u] || (tables[u] = recaler(c.dossier, c.ch, L));
      var n = !c.h || t.E[c.i] === c.h ? c.i : t.H[c.h];                        // rang actuel : inchangé, ou retrouvé par l'empreinte
      if (n == null || !L[n]) return null;                                      // question retirée du chapitre
      c.i = n; c.h = t.E[n];
      return { q: L[n], titre: d.titre || '', chapitre: d.chapitre || c.ch };
    });
  }

  /* ---------------- démarrage ---------------- */
  ranger();
  brancherMemoire();
  if (registre()) importer();

  window.SigmaRevision = {
    version: 1, INTERVALLES: INTERVALLES.slice(),
    noter: function (dossier, ch, i, juste, enonce) { var r = noter(dossier, ch, i, juste, enonce); if (r) garderChapitre(dossier, +ch); return r; },
    cartes: cartes, dues: dues, resume: resume, question: question,
    aujourdhui: aujourdhui, dateDe: dateDe, horloge: horloge, effacer: effacer,
    code: { encoder: function () { return encoder(lire()); }, decoder: decoder, synchroniser: function () { return synchroniser(); }, importer: importer },
    _interne: { empreinte: empreinte, jourDe: jourDe, fusionner: fusionner, lire: lire, cle: CLE, cache: CACHE }
  };

  /* =================================================================
     PAGE « MES RÉVISIONS DU JOUR » (reviser/index.html)
     ================================================================= */
  var doc = document;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pluriel(n, mot, mots) { return n + ' ' + (n > 1 ? (mots || mot + 's') : mot); }
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function quand(n) { return n <= 0 ? 'aujourd’hui' : n === 1 ? 'demain' : 'dans ' + n + ' jours'; }
  function dateLongue(j) { var d = dateDe(j); return JOURS[d.getDay()] + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + MOIS[d.getMonth()]; }

  function page(root) {
    var Q = window.SigmaQuiz || null;
    var $etat = root.querySelector('[data-rv="etat"]'), $seance = root.querySelector('[data-rv="seance"]'),
        $boites = root.querySelector('[data-rv="boites"]'), $dire = root.querySelector('[data-rv="dire"]'),
        $code = root.querySelector('[data-rv="code"]');
    function ico(n) { var t = doc.getElementById('rv-ico-' + n); return t ? t.innerHTML : ''; }
    function md(s) { return Q ? Q.md(s) : esc(s); }
    function parle(s) { return Q && Q.speak ? Q.speak(s) : String(s); }
    function dire(s) { if ($dire) { $dire.textContent = ''; setTimeout(function () { $dire.textContent = s; }, 40); } }
    function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
    function bouton(txt, cls, fn) { var b = el('button', cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
    var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var enCours = null;

    /* ----- tableau des cinq boîtes ----- */
    function peindreBoites() {
      if (!$boites) return;
      var r = resume(), max = Math.max.apply(null, r.boites.concat([1]));
      $boites.querySelectorAll('[data-boite]').forEach(function (li) {
        var b = +li.getAttribute('data-boite'), n = r.boites[b - 1];
        var c = li.querySelector('[data-rv="n"]'); if (c) c.textContent = n;
        var s = li.querySelector('[data-rv="lib"]'); if (s) s.textContent = n > 1 ? 'questions' : 'question';
        var barre = li.querySelector('.s-barre'); if (barre) barre.style.setProperty('--s-valeur', (n ? Math.max(8, Math.round(100 * n / max)) : 0) + '%');
        li.classList.toggle('est-vide', !n);
      });
      var t = root.querySelector('[data-rv="total"]');
      if (t) t.textContent = r.total ? pluriel(r.total, 'question suivie', 'questions suivies') : 'Aucune question suivie pour l’instant';
    }

    /* ----- état du jour ----- */
    function accueil(apres) {
      enCours = null;
      var r = resume(), h = '';
      $seance.hidden = true; $seance.innerHTML = ''; $etat.hidden = false;
      if (!r.total) {
        h = '<div class="s-bandeau s-bandeau--action rv-bandeau" role="note">' + ico('eclair') +
          '<p class="s-bandeau__titre">Tes révisions commencent avec les questions flash</p>' +
          '<p class="s-bandeau__texte">Ouvre un chapitre et fais ses questions flash&nbsp;: chaque question vue viendra se ranger ici, puis reviendra au bon moment pour que tu la retiennes longtemps.</p>' +
          '<div class="s-bandeau__actions"><a class="s-btn s-btn--petit" href="/classes/">Choisir ma classe</a></div></div>';
      } else if (r.dues) {
        var n = Math.min(r.dues, MAX_SEANCE);
        h = '<div class="s-carte s-carte--relief rv-jour">' +
          '<p class="s-surtitre rv-sur">' + esc(dateLongue(aujourdhui())) + '</p>' +
          '<p class="rv-grand"><b class="s-chiffres">' + r.dues + '</b> ' + (r.dues > 1 ? 'questions t’attendent' : 'question t’attend') + ' aujourd’hui</p>' +
          '<p class="s-petit s-t2">' + (r.dues > MAX_SEANCE ? 'On commence par les ' + n + ' plus anciennes&nbsp;: cinq minutes suffisent. Tu pourras continuer ensuite.' : 'Cinq minutes suffisent pour les consolider.') + '</p>' +
          '<p class="rv-actions"><button class="s-btn s-btn--or s-btn--grand" type="button" data-rv="go">' + ico('eclair') + (apres ? 'Continuer' : 'Commencer') + ' <span class="s-sr">la séance de ' + pluriel(n, 'question') + '</span></button>' +
          '<span class="s-pastille">' + ico('minuteur') + ' 5&nbsp;min</span></p></div>';
      } else {
        h = '<div class="s-bandeau s-bandeau--reussite rv-bandeau" role="note">' + ico('coche-cercle') +
          '<p class="s-bandeau__titre">' + (apres ? 'Séance terminée, tout est à jour' : 'Tout est à jour pour aujourd’hui') + '</p>' +
          '<p class="s-bandeau__texte">' + (r.prochain !== null ? 'Prochaine révision ' + quand(r.prochain - aujourdhui()) + ' (' + esc(dateLongue(r.prochain)) + ')&nbsp;: ' + pluriel(cartes().filter(function (c) { return c.due === r.prochain; }).length, 'question') + '.' : '') +
          ' Pour ajouter des questions, fais les questions flash d’un nouveau chapitre.</p>' +
          '<div class="s-bandeau__actions"><a class="s-btn s-btn--petit s-btn--secondaire" href="/classes/">Voir mes chapitres</a></div></div>';
      }
      $etat.innerHTML = h;
      var go = $etat.querySelector('[data-rv="go"]'); if (go) go.addEventListener('click', lancer);
      peindreBoites(); peindreCode();
    }

    /* ----- séance ----- */
    function lancer() {
      var L = dues().slice(0, MAX_SEANCE);
      if (!L.length) return accueil();
      $etat.hidden = true; $seance.hidden = false;
      $seance.innerHTML = '<div class="s-carte rv-carte"><p class="s-petit s-t2" role="status">Préparation de tes questions…</p><span class="s-barre s-barre--attente s-barre--fine" aria-hidden="true"><span></span></span></div>';
      /* formules : on attend KaTeX au plus 2,5 s (hors connexion sans copie, les énoncés s'affichent en texte) */
      var pret = Q && Q.needKatex ? Promise.race([Q.needKatex(), new Promise(function (ok) { setTimeout(ok, 2500); })]) : Promise.resolve();
      Promise.all([pret].concat(L.map(function (c) { return question(c).catch(function () { return undefined; }); }))).then(function (all) {
        var file = [], illisibles = 0;
        L.forEach(function (c, k) { var x = all[k + 1]; if (x) file.push({ c: c, q: x.q, titre: x.titre, chapitre: x.chapitre }); else if (x === undefined) illisibles++; });
        if (!file.length) {
          if (!illisibles) return accueil();            // toutes les questions dues ont été retirées du site : état remis à jour
          $seance.innerHTML = '<div class="s-bandeau rv-bandeau" role="note">' + ico('info') + '<p class="s-bandeau__titre">Questions indisponibles hors connexion</p>' +
            '<p class="s-bandeau__texte">Tes boîtes sont bien gardées sur cet appareil. Les énoncés de ces chapitres n’y sont pas encore&nbsp;: reviens ici une fois connecté, ils seront ensuite disponibles hors connexion.</p>' +
            '<div class="s-bandeau__actions"><button class="s-btn s-btn--petit s-btn--secondaire" type="button" data-rv="retour">Revenir</button></div></div>';
          $seance.querySelector('[data-rv="retour"]').addEventListener('click', function () { accueil(); });
          return;
        }
        jouer(file);
      });
    }

    function jouer(file) {
      var k = 0, total = file.length, justes = 0, revoir = 0, bilanL = [], t0 = Date.now(), fini = false, minuterie = null;
      enCours = { touche: null };
      $seance.innerHTML =
        '<div class="rv-tete"><p class="s-petit rv-compte" data-rv="compte"></p>' +
        '<span class="s-pastille s-chiffres rv-temps" data-rv="temps" role="timer" aria-label="Temps restant">' + ico('minuteur') + ' <span>5:00</span></span>' +
        '<button class="s-btn s-btn--petit s-btn--secondaire" type="button" data-rv="stop">Arrêter<span class="s-sr"> la séance</span></button></div>' +
        '<span class="s-barre s-barre--fine rv-avance" data-rv="avance" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="0" aria-label="Avancement de la séance"><span></span></span>' +
        '<div class="s-carte rv-carte" data-rv="carte"></div>';
      var $carte = $seance.querySelector('[data-rv="carte"]'), $compte = $seance.querySelector('[data-rv="compte"]'),
          $temps = $seance.querySelector('[data-rv="temps"]'), $avance = $seance.querySelector('[data-rv="avance"]');
      $seance.querySelector('[data-rv="stop"]').addEventListener('click', function () { finir(true); });
      function tic() {
        var reste = DUREE - (Date.now() - t0) / 1000, s = $temps.querySelector('span');
        if (reste <= 0) { s.textContent = 'Prends ton temps'; $temps.setAttribute('aria-label', 'Les cinq minutes sont passées, tu peux finir tranquillement'); clearInterval(minuterie); minuterie = null; if (!fini) dire('Les cinq minutes sont passées. Tu peux finir tranquillement.'); return; }
        var m = Math.floor(reste / 60), sec = Math.floor(reste % 60);
        s.textContent = m + ':' + (sec < 10 ? '0' : '') + sec;
      }
      tic(); minuterie = setInterval(tic, 1000);
      function avancer() {
        var faits = Math.min(k, total);
        $avance.setAttribute('aria-valuenow', faits);
        $avance.style.setProperty('--s-valeur', Math.round(100 * faits / total) + '%');
        $avance.classList.toggle('est-vide', !faits);
      }
      function montrer() {
        var it = file[k], q = it.q, saisie = q.type === 'saisie';
        enCours.touche = null;
        $compte.innerHTML = '<b>Question ' + Math.min(k + 1, total) + '</b> sur ' + total + (it.rappel ? ' · <span class="rv-rappel">on la revoit tout de suite</span>' : '');
        avancer();
        $carte.innerHTML = '';
        var libelle = it.titre ? it.titre : 'Chapitre ' + it.chapitre;
        $carte.appendChild(el('p', 'rv-source', '<span class="s-pastille s-pastille--action">' + ico('eclair') + ' ' + esc(libelle) + '</span>' +
          (it.rappel ? '' : ' <span class="s-pastille">Boîte ' + it.c.boite + '</span>')));
        var $q = el('p', 'rv-q', md(q.q)); $q.id = 'rv-q'; $carte.appendChild($q);
        var nomQ = /\$/.test(q.q) ? parle(q.q) : null;
        function nommer(n) { if (nomQ) n.setAttribute('aria-label', nomQ); else n.setAttribute('aria-labelledby', 'rv-q'); }
        var $fb = el('div', 'rv-fb'); $fb.hidden = true;
        var $pied = el('div', 'rv-pied');
        if (saisie) {
          var champ = el('div', 's-champ rv-champ');
          var inp = el('input', 's-champ__zone rv-zone'); inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false;
          inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('enterkeyhint', 'done');
          inp.inputMode = (q.rep || []).every(function (r) { return /^[-−+]?[\d\s,./]+$/.test(r); }) ? 'decimal' : 'text';
          inp.placeholder = 'Ta réponse'; nommer(inp);
          if (Q && Q.mathPad) champ.appendChild(Q.mathPad(function () { return inp; }));
          champ.appendChild(inp);
          var aide = el('p', 's-champ__aide', 'Valide avec <kbd class="s-touche">Entrée</kbd>.'); champ.appendChild(aide);
          $carte.appendChild(champ); $carte.appendChild($fb);
          var valider = function () {
            if (inp.disabled) return;
            if (!inp.value.trim()) { inp.focus(); aide.textContent = 'Écris ta réponse, ou touche « Je ne sais pas encore ».'; dire('Écris ta réponse, ou touche « Je ne sais pas encore ».'); return; }
            var ok = Q ? Q.accept(inp.value, q) : (q.rep || []).indexOf(inp.value.trim()) >= 0;
            inp.disabled = true; champ.classList.add(ok ? 's-champ--reussite' : 's-champ--revoir'); aide.hidden = true;
            var pad = champ.querySelector('.qz-pad'); if (pad) pad.hidden = true;
            repondre(ok, $fb, $pied);
          };
          inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
          $pied.appendChild(bouton('Je ne sais pas encore', 's-btn s-btn--secondaire', function () { if (inp.disabled) return; inp.disabled = true; aide.hidden = true; var pad = champ.querySelector('.qz-pad'); if (pad) pad.hidden = true; repondre(false, $fb, $pied, true); }));
          $pied.appendChild(bouton('Valider', 's-btn', valider));
          setTimeout(function () { inp.focus({ preventScroll: true }); }, 30);
        } else {
          var liste = el('div', 'rv-choix'); liste.setAttribute('role', 'group'); nommer(liste);
          var choix = q.choix.map(function (c, i) { return { t: c, ok: i === q.bonne }; });
          if (!(q.choix.length <= 2 || q.fixe)) { for (var a = choix.length - 1; a > 0; a--) { var b = Math.floor(Math.random() * (a + 1)), tmp = choix[a]; choix[a] = choix[b]; choix[b] = tmp; } }
          var btns = [];
          choix.forEach(function (c, n) {
            var bt = el('button', 's-choix', '<span class="s-sr">' + 'ABCDEF'.charAt(n) + '&nbsp;: ' + esc(parle(c.t)) + '</span>' +
              '<span class="s-choix__lettre" aria-hidden="true">' + 'ABCDEF'.charAt(n) + '</span><span class="s-choix__texte" aria-hidden="true">' + md(c.t) + '</span>' +
              '<span class="s-choix__etat" aria-hidden="true"></span>');
            bt.type = 'button';
            bt.addEventListener('click', function () {
              if (bt.disabled) return;
              btns.forEach(function (o, m) { o.disabled = true; if (choix[m].ok) { o.classList.add('est-juste'); o.querySelector('.s-choix__etat').innerHTML = ico('coche') + ' Bonne réponse'; } });
              if (!c.ok) { bt.classList.add('est-a-revoir'); bt.querySelector('.s-choix__etat').innerHTML = ico('revoir') + ' À revoir bientôt'; }
              repondre(c.ok, $fb, $pied);
            });
            btns.push(bt); liste.appendChild(bt);
          });
          enCours.touche = function (e) {
            var n = '1234'.indexOf(e.key); if (n < 0) n = 'abcd'.indexOf(String(e.key || '').toLowerCase());
            if (n >= 0 && btns[n] && !btns[n].disabled && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); btns[n].click(); }
          };
          $carte.appendChild(liste); $carte.appendChild($fb);
          setTimeout(function () { if (btns[0]) btns[0].focus({ preventScroll: true }); }, 30);
        }
        $carte.appendChild($pied);
      }
      function repondre(ok, $fb, $pied, passe) {
        var it = file[k], q = it.q, bonne = q.type === 'saisie' ? (q.aff || q.rep[0]) : q.choix[q.bonne], r = null, suite = '';
        enCours.touche = null;
        if (!it.rappel) {
          r = noter(it.c.dossier, it.c.ch, it.c.i, ok, q.q);
          if (ok) justes++; else revoir++;
          bilanL.push({ it: it, ok: ok, r: r });
          if (!ok) file.push({ c: it.c, q: q, titre: it.titre, chapitre: it.chapitre, rappel: true });     // revue une fois en fin de séance, sans changer de boîte
        }
        if (it.rappel) suite = ok ? 'Tu l’as retrouvée. Elle reviendra demain pour bien s’installer.' : 'Elle reviendra demain&nbsp;: tu auras une nouvelle occasion.';
        else if (ok) suite = r && r.boite === 5 && it.c.boite === 5 ? 'Elle reste dans la boîte 5&nbsp;: prochaine révision ' + quand(r.dans) + '.' : 'Elle passe dans la boîte ' + (r ? r.boite : '') + '&nbsp;: prochaine révision ' + quand(r ? r.dans : 1) + '.';
        else suite = 'Elle revient demain, et une dernière fois à la fin de cette séance.';
        $fb.hidden = false; $fb.className = 'rv-fb s-bandeau ' + (ok ? 's-bandeau--reussite' : 's-bandeau--revoir');
        $fb.innerHTML = ico(ok ? 'coche-cercle' : 'revoir') +
          '<p class="s-bandeau__titre">' + (ok ? 'Bonne réponse&nbsp;!' : 'À revoir bientôt') + '</p>' +
          '<p class="s-bandeau__texte">' + (ok ? '' : (passe ? 'Voici la réponse' : 'Réponse attendue') + '&nbsp;: <b>' + md(bonne) + '</b>. ') + suite + '</p>' +
          (q.expl ? '<p class="s-bandeau__texte rv-expl">' + md(q.expl) + '</p>' : '');
        dire((ok ? 'Bonne réponse ! ' : 'À revoir bientôt. ' + (passe ? 'Voici la réponse' : 'Réponse attendue') + ' : ' + parle(bonne) + '. ') + suite.replace(/&nbsp;/g, ' '));
        $pied.innerHTML = '';
        var dernier = k === file.length - 1;
        var nx = bouton(dernier ? 'Voir mon bilan' : 'Question suivante', 's-btn', function () { k++; if (k < file.length) { total = Math.max(total, file.length); $avance.setAttribute('aria-valuemax', total); montrer(); haut(); } else finir(false); });
        $pied.appendChild(nx);
        k++; avancer(); k--;
        setTimeout(function () { nx.focus({ preventScroll: true }); if ($fb.scrollIntoView) $fb.scrollIntoView({ block: 'nearest', behavior: reduit ? 'auto' : 'smooth' }); }, 30);
      }
      function haut() { if ($seance.scrollIntoView) $seance.scrollIntoView({ block: 'start', behavior: reduit ? 'auto' : 'smooth' }); }
      function finir(arret) {
        fini = true; if (minuterie) clearInterval(minuterie);
        enCours = null;
        var vues = bilanL.length;
        if (!vues) return accueil();
        var r = resume(), duree = Math.round((Date.now() - t0) / 1000);
        var titre = !revoir ? 'Bravo, tout est consolidé&nbsp;!' : justes ? 'Bien joué&nbsp;!' : 'Séance faite&nbsp;: c’est ainsi qu’on progresse';
        var h = '<div class="s-carte s-carte--relief rv-bilan" tabindex="-1" data-rv="bilan">' +
          '<h2 class="s-h3 rv-bilan-t">' + titre + '</h2>' +
          '<p class="rv-pastilles"><span class="s-pastille s-pastille--reussite">' + ico('coche') + ' ' + pluriel(justes, 'question consolidée', 'questions consolidées') + '</span>' +
          (revoir ? ' <span class="s-pastille s-pastille--revoir">' + ico('revoir') + ' ' + revoir + ' à revoir bientôt</span>' : '') +
          ' <span class="s-pastille s-chiffres">' + ico('minuteur') + ' ' + (duree >= 60 ? Math.floor(duree / 60) + '&nbsp;min ' : '') + (duree % 60) + '&nbsp;s</span></p>' +
          '<p class="s-petit s-t2">' + (revoir ? 'Les questions à revoir reviennent demain&nbsp;: c’est en les retrouvant plusieurs fois qu’on les retient. ' : '') +
          (r.dues ? 'Il reste ' + pluriel(r.dues, 'question') + ' pour aujourd’hui.' : (r.prochain !== null ? 'Prochaine révision ' + quand(r.prochain - aujourdhui()) + ' (' + esc(dateLongue(r.prochain)) + ').' : '')) + '</p>' +
          '<ul class="rv-liste">' + bilanL.map(function (b) {
            return '<li><span class="s-pastille ' + (b.ok ? 's-pastille--reussite' : 's-pastille--revoir') + '">' + (b.ok ? 'Boîte ' + b.r.boite : 'À revoir') + '</span> <span class="rv-liste-q">' + md(b.it.q.q) + '</span> <span class="s-legende s-t3">' + esc(quand(b.r.dans)) + '</span></li>';
          }).join('') + '</ul>' +
          '<p class="rv-actions">' + (r.dues ? '<button class="s-btn s-btn--or" type="button" data-rv="encore">' + ico('eclair') + 'Continuer (' + Math.min(r.dues, MAX_SEANCE) + ')</button>' : '') +
          '<a class="s-btn s-btn--secondaire" href="/classes/">Voir mes chapitres</a></p></div>';
        $seance.innerHTML = h;
        var enc = $seance.querySelector('[data-rv="encore"]'); if (enc) enc.addEventListener('click', lancer);
        peindreBoites(); peindreCode();
        dire((revoir ? '' : 'Bravo, tout est consolidé. ') + pluriel(justes, 'question consolidée', 'questions consolidées') + (revoir ? ', ' + revoir + ' à revoir bientôt.' : '.'));
        var bl = $seance.querySelector('[data-rv="bilan"]'); setTimeout(function () { bl.focus({ preventScroll: true }); haut(); }, 30);
      }
      montrer();
    }
    doc.addEventListener('keydown', function (e) {
      if (!enCours || !enCours.touche) return;
      var t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      enCours.touche(e);
    });

    /* ----- emporter sa progression : code court, fichier de progression, QR code ----- */
    var qrP = null;
    function needQr() {
      if (window.SigmaQR) return Promise.resolve(window.SigmaQR);
      if (qrP) return qrP;
      qrP = new Promise(function (ok) {
        var s = doc.createElement('script'); s.src = '/assets/js/sigma-qr.js?v=1'; s.async = true;
        s.onload = function () { ok(window.SigmaQR || null); }; s.onerror = function () { qrP = null; ok(null); };
        doc.head.appendChild(s);
      });
      return qrP;
    }
    function peindreQr() {
      var M = window.SigmaMemoire, boite = $code && $code.querySelector('[data-rv="qr"]'), img = $code && $code.querySelector('[data-rv="qr-img"]');
      if (!M || !boite || boite.hidden || !img) return;
      needQr().then(function (Q) {
        var code = M.code.generer({ complet: true }), adr = M.code.lien(code), p = adr.slice(0, adr.length - code.replace(/-/g, '').length);
        var svg = Q ? Q.svg(Q.segmentsLien(p, code), { titre: 'QR code de ta progression' }) : '';
        img.innerHTML = svg || '<p class="s-petit">Ta progression est trop longue pour un QR code&nbsp;: utilise le fichier de progression.</p>';
      });
    }
    function peindreCode() {
      if (!$code) return;
      var M = window.SigmaMemoire, sortie = $code.querySelector('[data-rv="code-sortie"]');
      if (!M || !M.code) { $code.hidden = true; return; }
      $code.hidden = false;
      if (sortie) { synchroniser(); sortie.value = M.code.generer(); }
      var lyc = $code.querySelector('[data-rv="lycee"]'); if (lyc) lyc.hidden = !modeLycee();
      peindreQr();
    }
    function messageRestauration(r, origine) {
      var a = r.ajouts || {}, d = [], n = a.revisions || 0;
      if (a.chapitres) d.push(pluriel(a.chapitres, 'chapitre'));
      if (a.etapes) d.push(pluriel(a.etapes, 'étape'));
      if (a.quiz) d.push(pluriel(a.quiz, 'score de quiz', 'scores de quiz'));
      if (a.medailles) d.push(pluriel(a.medailles, 'médaille'));
      if (n) d.push(pluriel(n, 'question retrouvée', 'questions retrouvées') + ' dans tes boîtes');
      return origine + ' accepté : ' + (d.length ? d.join(', ') + '.' : 'ta progression est déjà à jour sur cet appareil.');
    }
    if ($code) {
      var copie = $code.querySelector('[data-rv="copier"]'), msg = $code.querySelector('[data-rv="code-msg"]'),
          saisie = $code.querySelector('[data-rv="code-saisie"]'), restau = $code.querySelector('[data-rv="restaurer"]'),
          sortie = $code.querySelector('[data-rv="code-sortie"]'), tele = $code.querySelector('[data-rv="telecharger"]'),
          ouvre = $code.querySelector('[data-rv="ouvrir"]'), qrBtn = $code.querySelector('[data-rv="qr-btn"]'), qrBoite = $code.querySelector('[data-rv="qr"]'),
          viaLien = false;
      if (copie && sortie) copie.addEventListener('click', function () {
        sortie.select();
        var fin = function (ok) { msg.textContent = ok ? 'Code copié.' : 'Sélectionne le code et copie-le.'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(sortie.value).then(function () { fin(true); }, function () { fin(false); });
        else { try { fin(doc.execCommand('copy')); } catch (e) { fin(false); } }
      });
      if (tele) tele.addEventListener('click', function () {
        var M = window.SigmaMemoire; if (!M || !M.fichier) return;
        synchroniser();
        msg.textContent = M.fichier.telecharger() ? 'Fichier « ' + M.fichier.nom() + ' » enregistré dans tes téléchargements.' : 'Le fichier n’a pas pu être créé sur cet appareil.';
      });
      if (ouvre) ouvre.addEventListener('click', function () {
        var M = window.SigmaMemoire; if (!M || !M.fichier) return;
        M.fichier.choisir().then(function (r) {
          if (r.annule) return;
          msg.textContent = r.ok ? messageRestauration(r, 'Fichier') : r.err;
          if (r.ok && !enCours) accueil();
        });
      });
      if (qrBtn && qrBoite) qrBtn.addEventListener('click', function () {
        qrBoite.hidden = !qrBoite.hidden;
        qrBtn.setAttribute('aria-expanded', String(!qrBoite.hidden));
        var t = qrBtn.querySelector('span'); if (t) t.textContent = qrBoite.hidden ? 'Afficher le QR code' : 'Masquer le QR code';
        peindreQr();
      });
      if (restau && saisie) restau.addEventListener('click', function () {
        var M = window.SigmaMemoire; if (!M) return;
        var r = M.code.restaurer(saisie.value);
        if (!r.ok) { msg.textContent = r.err; saisie.focus(); return; }
        msg.textContent = messageRestauration(r, viaLien ? 'QR code' : 'Code');
        saisie.value = '';
        if (viaLien) { viaLien = false; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
        if (!enCours) accueil();
      });
      /* Arrivée par le QR code (/reviser/#progression=…) : rien n'est restauré sans l'accord de l'élève. */
      var lireAncre = function () {
        var MM = window.SigmaMemoire, recu = MM && MM.code && MM.code.duLien ? MM.code.duLien() : null;
        if (recu && saisie) {
          viaLien = true; $code.open = true; saisie.value = recu;
          msg.textContent = 'Code reçu par QR code. Touche « Retrouver ma progression » pour l’ajouter à cet appareil (rien n’est effacé).';
          setTimeout(function () { try { $code.scrollIntoView({ block: 'start' }); restau.focus({ preventScroll: true }); } catch (e) {} }, 60);
        } else if (location.hash === '#emporter') { $code.open = true; setTimeout(function () { try { $code.scrollIntoView({ block: 'start' }); } catch (e) {} }, 60); }
      };
      lireAncre();
      window.addEventListener('hashchange', lireAncre);
    }
    window.addEventListener('sigma-revision', function () { if (!enCours) peindreBoites(); });
    accueil();
  }

  function demarrer() { var r = doc.querySelector('[data-revision]'); if (r) page(r); }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
