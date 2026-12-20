/* Σ Sigma — assistant « Sigma » : bulle d'aide sur toutes les pages, sans IA en ligne ni envoi.
   Base générée à chaque publication (/assets/data/assistant.json), chargée à la première ouverture.
   Moteur testable hors navigateur (SigmaAssistantMoteur.preparer / analyser) ; interface : Maki (mascotte SVG), lanceur rond,
   fenêtre de discussion non modale, journal aria-live, Échap ; aucun historique gardé ; styles /assets/css/assistant.css. */
(function (root) {
  'use strict';

  /* ═══════════════════════ 1. MOTEUR ═══════════════════════ */
  var Moteur = (function () {
    var B = null;

    function norm(s) {
      return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/n°/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
    }
    function racine(w) {
      if (w.length > 4 && /aux$/.test(w)) return w.slice(0, -3) + 'al';
      if (w.length > 3 && /[sx]$/.test(w) && !/(ss|us|is|os)$/.test(w)) w = w.slice(0, -1);
      if (w.length > 4 && /ee$/.test(w)) w = w.slice(0, -1);
      return w;
    }
    function dist(a, b, max) {
      if (a === b) return 0;
      var la = a.length, lb = b.length, d = [], i, j;
      if (Math.abs(la - lb) > max) return max + 1;
      for (i = 0; i <= la; i++) d[i] = [i];
      for (j = 0; j <= lb; j++) d[0][j] = j;
      for (i = 1; i <= la; i++) {
        var m = 99;
        for (j = 1; j <= lb; j++) {
          d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
          if (d[i][j] < m) m = d[i][j];
        }
        if (m > max) return max + 1;
      }
      return d[la][lb];
    }
    function tol(n) { return n <= 3 ? 0 : n <= 5 ? 1 : 2; }
    function sim(q, w) {
      if (q === w) return 1;
      var rq = racine(q), rw = racine(w);
      if (rq === rw) return 0.97;
      if (q.length >= 4 && w.indexOf(q) === 0) return 0.82;
      var t = tol(Math.min(rq.length, rw.length)); if (!t) return 0;
      var e = dist(rq, rw, t);
      return e > t ? 0 : e === 1 ? 0.86 : 0.7;
    }
    function egal(q, liste) { for (var i = 0; i < liste.length; i++) if (sim(q, liste[i]) >= 0.86) return true; return false; }

    var VIDES = ('a ai alors au aux avec besoin bah ben bjr bon bonjour bonsoir c ca ce cette ces cherche cherches chercher coucou d dans de des donne donner dois du e elle en est et etre euh faire faut hello help hey il j je l la le les leur lien m ma me merci mes moi mon montre montrer n ne ou oui non ouvrir page par peux peut plait pour qu que quel quelle quels quoi s sa salut se ses si sil slt stp svp sur t ta te tes toi ton trouve trouver tu un une veux voir voudrais vous y yo wesh aller va vais aide aider site truc genre comment donc puis plz please ok okay kel kelle ke jveux jvoudrais jcherche voila mettre met avoir as on nous').split(' ');
    var NOMBRES = { un: 1, une: 1, premier: 1, deux: 2, deuxieme: 2, trois: 3, troisieme: 3, quatre: 4, quatrieme: 4, cinq: 5, cinquieme: 5, six: 6, sixieme: 6, sept: 7, septieme: 7, huit: 8, huitieme: 8, neuf: 9, neuvieme: 9, dix: 10, dixieme: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20 };
    var MOTS_CH = ['chapitre', 'chapitres', 'chap', 'chp', 'ch', 'theme', 'themes', 'lecon', 'question', 'module', 'cha', 'chpt'];
    var SECTIONS = [
      ['#echauffement', 'flash', 'automatismes', 'echauffement'],
      ['#verifier', 'quiz', 'quizz', 'qcm', 'kiz', 'quize', 'test', 'tester', 'interro', 'interrogation', 'verifier', 'evaluer', 'autoevaluation'],
      ['#ds-blancs', 'ds', 'blanc', 'controle', 'evaluation', 'sujet', 'surveille', 'examen'],
      ['#comprendre', 'cours', 'lecon', 'fiche', 'resume', 'video', 'videos', 'definition', 'methode', 'comprendre', 'activite', 'activites', 'explication'],
      ['#entrainer', 'exercice', 'exercices', 'exo', 'exos', 'planche', 'planches', 'entrainement', 'entrainer', 'dm', 'maison', 'corrige', 'corriges', 'correction'],
      ['#jouer', 'jeu', 'jeux', 'jouer', 'game'],
      ['#erreurs', 'erreurs', 'piege', 'pieges']
    ];
    var LIB_SEC = { '#comprendre': 'le cours', '#entrainer': 'les exercices', '#verifier': 'le quiz', '#ds-blancs': 'les DS blancs', '#jouer': 'le jeu', '#echauffement': 'les questions flash', '#erreurs': 'les erreurs fréquentes' };
    var OUTILS = [
      ['calculatrice', 'calculatrice', 'calculette', 'calculer', 'casio', 'numworks', 'texas'],
      ['geogebra', 'geogebra', 'geogebre', 'gebra'],
      ['desmos', 'desmos', 'demos'],
      ['python', 'python', 'basthon', 'pyton', 'phyton', 'programmer', 'coder'],
      ['pronote', 'pronote', 'pronot', 'notes', 'absences']
    ];
    var PAGES = [
      ['/reviser/', 'revision', 'revisions', 'reviser', 'revise'],
      ['/sigma-arcade/', 'arcade', 'medaille', 'medailles', 'passeport'],
      ['/ressources/', 'ressource', 'ressources', 'outil', 'outils'],
      ['/contact/', 'contact', 'contacter', 'professeur', 'prof', 'ecrire', 'mail', 'message', 'monsieur'],
      ['/atelier/', 'atelier', 'html', 'css'],
      ['/histoire-des-mathematiques/', 'histoire', 'mathematiciens', 'mathematicien', 'savant', 'savants', 'biographie'],
      ['/mentions-legales/', 'mentions', 'legales', 'confidentialite', 'cookies']
    ];

    function preparer(kb) {
      var b = { kb: kb, cl: {}, ch: [], docs: [], df: {}, nd: 0, outils: {}, pages: {} }, parUrl = {};
      (kb.cl || []).forEach(function (c) { b.cl[c.id] = c; });
      (kb.ch || []).forEach(function (r) { var o = { c: r[0], n: +r[1], t: r[2], u: r[3], d: r[4] || '' }; b.ch.push(o); parUrl[r[0] + ':' + r[1]] = o; });
      function doc(type, mots, cibles, poids, nom) {
        var toks = [];
        mots.forEach(function (m) { norm(m).split(' ').forEach(function (w) { if (w.length > 1 && VIDES.indexOf(w) < 0 && toks.indexOf(w) < 0) toks.push(w); }); });
        toks.forEach(function (w) { b.df[w] = (b.df[w] || 0) + 1; });
        b.docs.push({ type: type, toks: toks, cibles: cibles, poids: poids, nom: nom || '' }); b.nd++;
      }
      b.ch.forEach(function (o) { doc('ch', [o.t, o.d], [o], 1); });
      var al = kb.al || {};
      (kb.no || []).forEach(function (n) {
        var cibles = String(n[2] || '').split(' ').map(function (r) { var p = r.split(':'); return parUrl[(al[p[0]] || p[0]) + ':' + p[1]]; }).filter(Boolean);
        if (cibles.length) doc('no', [n[0]].concat(String(n[1] || '').split('|')), cibles, 0.95, n[0]);
      });
      (kb.jx || []).forEach(function (j) { doc('jx', [j[1], j[2], j[3]], [{ t: j[2], u: '/sigma-arcade/' + j[0] + '/', jeu: 1, s: j[3] }], 0.8); });
      (kb.ou || []).forEach(function (o) { b.outils[norm(o[0]).split(' ')[0]] = { t: o[0], u: o[1], s: o[2], ext: /^https?:/.test(o[1]) }; });
      (kb.pg || []).forEach(function (p) { b.pages[p[1]] = { t: p[0], u: p[1] }; });
      B = b; return b;
    }

    function lire(texte) {
      var brut = norm(texte), toks = [];
      brut.split(' ').forEach(function (w) {
        var m;
        if (!w) return;
        if ((m = /^(ch|chap|chapitre|c|chp|theme)(\d{1,2})$/.exec(w))) { toks.push('chapitre', m[2]); return; }
        if ((m = /^(\d{1,2})(e|eme|ieme|er|ere|re|nd|nde|de|d)$/.exec(w))) { toks.push('#o' + m[1] + (/^(nd|nde|de|d)$/.test(m[2]) ? 's' : /^(er|ere|re)$/.test(m[2]) ? 'p' : '')); return; }
        if ((m = /^(mec|bts)(\d)$/.exec(w))) { toks.push('bts', m[2]); return; }
        toks.push(w);
      });
      return { brut: brut, toks: toks };
    }
    function a(toks, liste) { return toks.some(function (w) { return egal(w, liste); }); }
    function aExact(toks, liste) { return toks.some(function (w) { return liste.indexOf(w) >= 0; }); }

    function traits(L) {
      var t = L.toks, s = ' ' + L.brut + ' ', f = {};
      t.forEach(function (w, i) {
        var suiv = t[i + 1] || '';
        if (/^nombres?$/.test(t[i - 1] || '') && /^premi/.test(w)) return;
        if (w === '#o2s' || /^(seconde|segonde|scd|sde|2nd|2nde|2de|secnde|segond)$/.test(w) || (w === 'second' && suiv !== 'degre')) f.niv = 'seconde';
        else if ((w === '#o1p' || w === '#o1') && suiv === 'annee') f.an = 1;
        else if (w === '#o2' && suiv === 'annee') f.an = 2;
        else if (w === '#o1p' || w === 'premiere' || w === 'prem' || (w.length > 6 && w !== 'premier' && sim(w, 'premiere') >= 0.86)) { if (suiv === 'annee') f.an = 1; else f.niv = 'premiere'; }
        else if (/^(terminale|terminal|term|tle|tale|termi|terminle|terminales|tal|tl)$/.test(w) || (w.length > 6 && sim(w, 'terminale') >= 0.86)) f.niv = 'terminale';
        else if (/^(bts|mec)$/.test(w)) f.niv = 'bts';
        else if ((/^#o[3-6]$/.test(w) || /^(college|colege|sixieme|cinquieme|quatrieme|troisieme)$/.test(w)) && suiv !== 'chapitre' && suiv !== 'annee' && suiv !== 'theme') f.college = true;
      });
      if (/ (deuxieme|2e|2eme|seconde) annee /.test(s)) f.an = 2;
      if (/ (premiere|1ere|1re) annee /.test(s)) f.an = 1;
      if (f.an && f.niv !== 'bts') f.niv = 'bts';
      if (f.niv === 'bts' && !f.an) { var n = t.filter(function (w) { return w === '1' || w === '2'; })[0]; if (n) f.an = +n; }
      if (a(t, ['techno', 'technologique', 'technologie', 'stmg', 'sti2d', 'st2s', 'sthr', 'std2a', 'stav']) || aExact(t, ['tech', 'sti', 'stl'])) f.voie = 'techno';
      if (aExact(t, ['sti2d', 'sti', 'stl'])) f.serie = 'pc';
      if (aExact(t, ['stmg', 'st2s', 'sthr', 'std2a', 'stav'])) f.serie = 'tc';
      if (aExact(t, ['ses']) || /\b(economie|economique|eco|sciences economiques)\b/.test(L.brut)) f.mat = 'ses';
      else if (aExact(t, ['snt']) || /\bsciences numeriques\b/.test(L.brut)) f.mat = 'snt';
      else if (/\b(enseignement scientifique|ens sci|ens scientifique|enseignement sci)\b/.test(L.brut) || aExact(t, ['ensci', 'enssci'])) f.mat = 'es';
      else if (a(t, ['complementaire', 'complementaires']) || aExact(t, ['compl', 'comp', 'complem'])) f.mat = 'comp';
      else if (a(t, ['expert', 'experte', 'expertes', 'experts'])) f.mat = 'exp';
      else if (/\b(physique|chimie|pc)\b/.test(L.brut)) f.mat = 'pc';
      else if (a(t, ['specialite', 'speciale']) || aExact(t, ['spe', 'spec'])) f.mat = 'spe';
      else if (/\btronc commun\b|\btous les eleves\b/.test(L.brut) || aExact(t, ['tronc'])) f.mat = 'tc';
      if (f.serie === 'tc') f.mat = 'tc';
      return f;
    }
    function classesDe(f) {
      var R = [], n = f.niv, p = n !== 'terminale', t = n !== 'premiere';
      if (f.college) return ['college'];
      if (f.mat === 'ses') return ['ses'];
      if (f.mat === 'snt') return ['snt'];
      if (n === 'seconde') return ['seconde'];
      if (n === 'bts') return f.an === 2 ? ['bts-mec2'] : f.an === 1 ? ['bts-mec1'] : ['bts-mec1', 'bts-mec2'];
      if (f.voie === 'techno' || f.mat === 'pc' || f.mat === 'tc') {
        if (f.mat !== 'pc') { if (p) R.push('premiere-techno-tronc-commun'); if (t) R.push('tale-techno-commun'); }
        if (f.mat !== 'tc') { if (p) R.push('premiere-techno-spe'); if (t) R.push('tale-techno-spe'); }
        return R;
      }
      if (f.mat === 'spe') { if (p) R.push('premiere-spe-maths'); if (t) R.push('terminale-spe-maths'); return R; }
      if (f.mat === 'es') return ['premiere-enseignement-scientifique'];
      if (f.mat === 'comp') return ['terminale-maths-complementaires'];
      if (f.mat === 'exp') return ['terminale-maths-expertes'];
      if (n === 'premiere') return ['premiere-spe-maths', 'premiere-enseignement-scientifique', 'premiere-techno-tronc-commun', 'premiere-techno-spe'];
      if (n === 'terminale') return ['terminale-spe-maths', 'terminale-maths-complementaires', 'terminale-maths-expertes', 'tale-techno-commun', 'tale-techno-spe'];
      return R;
    }

    function valeur(x) { return /^\d{1,2}$/.test(x) ? +x : /^#o\d+[ps]?$/.test(x) ? +x.replace(/\D/g, '') : 0; }
    function numero(L, attendChapitre) {
      var t = L.toks;
      for (var i = 0; i < t.length; i++) {
        var w = t[i];
        if (MOTS_CH.indexOf(w) < 0 && !(w.length >= 5 && sim(w, 'chapitre') >= 0.7)) continue;
        for (var j = i + 1; j < Math.min(t.length, i + 4); j++) {
          var x = t[j];
          if (valeur(x)) return valeur(x);
          if (NOMBRES[x]) { var v = NOMBRES[x]; if (v === 10 && NOMBRES[t[j + 1]] < 10) v += NOMBRES[t[j + 1]]; return v; }
          if (!/^(numero|num|no|le|la|du|de|des|n)$/.test(x)) break;
        }
        var av = t[i - 1] || '';
        if (valeur(av)) return valeur(av);
        if (NOMBRES[av] && /(ieme|premier)$/.test(av)) return NOMBRES[av];
      }
      if (attendChapitre) {
        // « un jeu », « une calculatrice » : « un/une » est ici un article, pas le chiffre 1.
        var seuls = t.filter(function (w) { return valeur(w) || (NOMBRES[w] && !(t.length > 1 && (w === 'un' || w === 'une'))); });
        if (seuls.length === 1 && t.length <= 3) return valeur(seuls[0]) || NOMBRES[seuls[0]];
      }
      return 0;
    }
    function section(L) {
      var t = L.toks, best = null;
      if (/\bds\b|\bdevoirs? surveilles?\b/.test(L.brut)) return '#ds-blancs';
      if (/\bquestions? flash\b/.test(L.brut)) return '#echauffement';
      if (/\bdevoirs? maison\b/.test(L.brut)) return '#entrainer';
      SECTIONS.forEach(function (S) { if (!best && t.some(function (w) { return w.length > 1 && egal(w, S.slice(1)); })) best = S[0]; });
      return best;
    }
    function outil(L) {
      var r = [];
      OUTILS.forEach(function (O) {
        if (L.toks.some(function (w) { return O.slice(1).some(function (m) { return w === m || (w.length >= 5 && sim(w, m) >= 0.86); }); })) r.push(O[0]);
      });
      if (/\b(geo gebra|jeo gebra|jeogebra|geogebr)\b/.test(L.brut) && r.indexOf('geogebra') < 0) r.push('geogebra');
      if (/\bemploi du temps\b|\bcahier de textes?\b|\bmes notes\b/.test(L.brut) && r.indexOf('pronote') < 0) r.push('pronote');
      if (/\b(tracer|dessiner) (une|la|des|ma) (courbe|fonction)s?\b|\bcalculatrice graphique\b/.test(L.brut)) { if (r.indexOf('geogebra') < 0) r.push('geogebra'); if (r.indexOf('desmos') < 0) r.push('desmos'); }
      return r;
    }
    function pageVoulue(L) {
      var t = L.toks, b = L.brut;
      if (/\brevisions? du jour\b|\bmes revisions\b|\breviser\b|\bquestions? a revoir\b/.test(b)) return '/reviser/';
      if (/\bdevoirs? en ligne\b/.test(b)) return '/devoirs/';
      if (/\bactivites? en ligne\b/.test(b)) return '/en-ligne/';
      if (/\bmathematicien de la semaine\b/.test(b)) return '/mathematicien-de-la-semaine/';
      if (/\btoutes les classes\b|\bliste des classes\b/.test(b)) return '/classes/';
      if (/\bsigma arcade\b|\barcade\b|\btous les jeux\b|\bles jeux\b/.test(b)) return '/sigma-arcade/';
      for (var i = 0; i < PAGES.length; i++) {
        var P = PAGES[i];
        if (t.some(function (w) { return w.length > 2 && P.slice(1).some(function (m) { return w === m || (w.length >= 6 && sim(w, m) >= 0.86); }); })) return P[0];
      }
      return null;
    }

    var INTENTS = [].concat.apply([], SECTIONS.map(function (s) { return s.slice(1); })).concat(MOTS_CH, ['seconde', 'premiere', 'terminale', 'techno', 'technologique', 'bts', 'mec', 'maths', 'math', 'mathematiques', 'mathematique', 'spe', 'specialite', 'annee', 'classe', 'numero', 'cherche', 'sti2d', 'stl', 'stmg', 'generale', 'tronc', 'commun', 'eleves', 'tous', 'revoir', 'travailler', 'apprendre', 'reviser', 'revision', 'revisions', 'ses', 'snt', 'complementaire', 'complementaires', 'expertes', 'expert', 'tle', 'term', '2nde', '2de']);
    function sujet(L, classe) {
      var q = L.toks.filter(function (w) { return w.length > 1 && !/^\d+$/.test(w) && w[0] !== '#' && VIDES.indexOf(w) < 0 && INTENTS.indexOf(w) < 0; });
      if (!q.length || !B) return [];
      var scores = {}, info = {};
      B.docs.forEach(function (d) {
        var s = 0, n = 0;
        q.forEach(function (w) {
          var best = 0, bw = null;
          d.toks.forEach(function (x) { var v = sim(w, x); if (v > best) { best = v; bw = x; } });
          if (best) { s += best * Math.log(1 + B.nd / (B.df[bw] || 1)); n++; }
        });
        if (!n) return;
        var cover = n / q.length;
        s = s * cover * d.poids / Math.sqrt(Math.max(1, d.toks.length / 3));
        d.cibles.forEach(function (c) {
          var v = s * (classe && c.c === classe ? 1.6 : 1);
          if (!scores[c.u] || v > scores[c.u]) { scores[c.u] = v; info[c.u] = { c: c, via: d.type === 'no' ? d.nom : '', cover: cover }; }
        });
      });
      var r = Object.keys(scores).map(function (u) { return { u: u, s: scores[u], c: info[u].c, via: info[u].via, cover: info[u].cover }; })
        .filter(function (x) { return x.cover >= 0.5 && x.s > 0.9; })
        .sort(function (x, y) { return y.s - x.s; });
      if (classe && r.length) {                              // sa classe d'abord : les autres seulement si elle n'a rien
        var mien = r.filter(function (x) { return x.c.c === classe; });
        if (mien.length && mien[0].s >= r[0].s * 0.45) r = mien.concat(r.filter(function (x) { return x.c.jeu; }).slice(0, 1));
      }
      return r;
    }

    function nomCl(id) { var c = B && B.cl[id]; return c ? c.n : id; }
    function lienCh(o, ancre) {
      var lib = LIB_SEC[ancre];
      return { t: (o.c === 'snt' ? 'Thème ' : 'Chapitre ') + o.n + ' : ' + o.t, s: lib ? 'Ouvrir ' + lib : nomCl(o.c), u: o.u + (ancre || '') };
    }
    function chDe(classe, n) { return B.ch.filter(function (o) { return o.c === classe && o.n === n; })[0] || null; }
    function chDeUrl(u) { return B.ch.filter(function (o) { return o.u === u; })[0] || null; }
    function choixClasses(ids) {
      return ids.map(function (id) { var c = B.cl[id] || { n: id }; return { t: c.p === 'Seconde' || c.p === 'BTS MEC' ? c.p + ' — ' + c.t : c.n, act: { classe: id }, g: c.g }; });
    }
    function choixNiveaux() {
      return [['Seconde', 'seconde', 'seconde'], ['Première', 'premiere', 'generale'], ['Terminale', 'terminale', 'generale'], ['Première techno', 'premiere techno', 'techno'], ['Terminale techno', 'terminale techno', 'techno'], ['BTS MEC', 'bts', 'postbac'], ['Collège', 'college', '']]
        .map(function (x) { return { t: x[0], dit: x[1], g: x[2] }; });
    }
    function lienOutil(k) { var o = B.outils[k]; return o ? { t: o.t, s: o.s, u: o.u, ext: o.ext } : null; }
    function lienPage(u, s) { var p = B.pages[u] || { t: u, u: u }; return { t: p.t, u: p.u, s: s || '' }; }
    var SOUS = { '/reviser/': 'Les questions flash à revoir aujourd’hui', '/sigma-arcade/': 'Tous les jeux, par niveau et par thème', '/contact/': 'Écrire au professeur', '/ressources/': 'Les outils de la classe et des sites choisis' };

    function analyser(texte, ctx) {
      ctx = ctx || {};
      var L = lire(texte), t = L.toks, R = { texte: '', liens: [], choix: [] };
      var att = ctx.attente || null, classe = ctx.classe || null, pre = '';
      if (!B) { R.texte = 'Un instant…'; return R; }
      if (!t.length) { R.texte = classe ? 'Quel chapitre cherches-tu ? Écris son numéro ou son nom.' : 'Tu es en quelle classe ?'; if (!classe) R.choix = choixNiveaux(); return R; }
      var salut = /^(bonjour|salut|coucou|hello|bjr|slt|bonsoir|yo|wesh|hey|cc)\b/.test(L.brut);
      var merci = /\b(merci|mrc|thanks|cool|super|genial|top)\b/.test(L.brut) && t.length <= 4;
      if (/\b(changer|change|modifier|autre)\b/.test(L.brut) && /\bclasse\b/.test(L.brut)) {
        R.texte = 'D’accord ! Tu es en quelle classe ?'; R.choix = choixNiveaux(); R.attente = { quoi: 'classe' }; R.oublier = true; return R;
      }
      if (/\b(continuer|reprendre|dernier chapitre|ou j en etais)\b/.test(L.brut) && ctx.dernier) {
        var dch = chDeUrl(ctx.dernier); R.texte = 'Voici ton dernier chapitre ouvert :'; R.liens = [dch ? lienCh(dch) : { t: 'Mon dernier chapitre', u: ctx.dernier }]; return R;
      }

      var f = traits(L), ids = classesDe(f);
      if (ids[0] === 'college') {
        R.texte = 'Pour le collège, Sigma a un petit frère : π Pi, le site du collège.';
        R.liens = [{ t: 'π Pi, le site du collège', s: 'De la 6e à la 3e', u: 'https://pi.ibrahim-rudasingwa.fr/', ext: true }]; return R;
      }
      if (ids.length === 1) {
        if (ids[0] !== classe) { R.classe = ids[0]; pre = 'D’accord, ' + nomCl(ids[0]) + '. '; }
        classe = ids[0];
      } else if (ids.length > 1 && ids.indexOf(classe) < 0) {
        R.texte = 'D’accord ! Laquelle de ces classes est la tienne ?'; R.choix = choixClasses(ids);
        R.attente = { quoi: 'classe', n: numero(L, false) || (att && att.n) || 0, sec: section(L) || (att && att.sec) || null }; return R;
      }

      var outs = outil(L), pg = pageVoulue(L), sec = section(L);
      var num = numero(L, !!(att && att.quoi === 'chapitre') || (!!classe && t.length <= 2));
      if (!num && att && att.n && R.classe) num = att.n;
      if (!sec && att && att.sec && (num || R.classe)) sec = att.sec;
      if (outs.length && !num) {
        R.texte = pre + (outs.length > 1 ? 'Voici les outils, ils s’ouvrent dans un nouvel onglet :' : 'Voici l’outil, il s’ouvre dans un nouvel onglet :');
        outs.forEach(function (k) { var l = lienOutil(k); if (l) R.liens.push(l); });
        R.liens.push(lienPage('/ressources/', 'Tous les outils de la classe'));
        return R;
      }
      if (pg && !num) {
        R.texte = pre + 'Voici la page :'; R.liens = [lienPage(pg, SOUS[pg])];
        if (pg === '/sigma-arcade/' && ctx.page) { var ip = chDeUrl(ctx.page.u); if (ip) R.liens.unshift(lienCh(ip, '#jouer')); }
        return R;
      }

      if (num) {
        if (!classe) { R.texte = 'Avec plaisir ! D’abord, tu es en quelle classe ?'; R.choix = choixNiveaux(); R.attente = { quoi: 'classe', n: num, sec: sec }; return R; }
        var o = chDe(classe, num);
        if (o) { R.texte = pre + (sec ? 'Voilà ce que tu cherches :' : 'Voilà ton chapitre :'); R.liens = [lienCh(o, sec)]; if (sec) { var lt = lienCh(o); lt.t = 'Toute la page du chapitre ' + o.n; R.liens.push(lt); } R.chapitre = o.u; return R; }
        var nb = B.ch.filter(function (x) { return x.c === classe; }).length;
        R.texte = pre + 'Je ne trouve pas de chapitre ' + num + ' en ' + nomCl(classe) + (nb ? ' : il y en a ' + nb + '.' : '.');
        R.liens = [{ t: 'Tous les chapitres de ma classe', s: nomCl(classe), u: (B.cl[classe] || {}).u || '/classes/' }]; return R;
      }

      var res = sujet(L, classe);
      if (res.length) {
        var top = res[0].s, garde = res.filter(function (x) { return x.s >= top * 0.72; }).slice(0, 3);
        if (sec === '#jouer') {
          var jeux = res.filter(function (x) { return x.c.jeu; }).slice(0, 2);
          R.liens = jeux.map(function (x) { return { t: x.c.t, s: 'Jeu Sigma Arcade · ' + x.c.s, u: x.c.u }; })
            .concat(garde.filter(function (x) { return !x.c.jeu; }).slice(0, 2).map(function (x) { return lienCh(x.c, '#jouer'); }));
        } else {
          R.liens = garde.map(function (x) { return x.c.jeu ? { t: x.c.t, s: 'Jeu Sigma Arcade · ' + x.c.s, u: x.c.u } : lienCh(x.c, sec); });
        }
        if (R.liens.length) {
          R.texte = pre + (R.liens.length > 1 ? 'J’ai trouvé ' + R.liens.length + ' pages. Laquelle ?' : 'Voilà ce que j’ai trouvé :');
          if (res[0].via && R.liens.length === 1) R.texte = pre + 'Pour « ' + res[0].via + ' », voici le chapitre :';
          if (classe && !res[0].c.jeu && res[0].c.c !== classe) R.texte = pre + 'Je ne le trouve pas dans ta classe, mais il est traité ici :';
          if (R.liens.length === 1 && !res[0].c.jeu) R.chapitre = res[0].c.u;
          return R;
        }
      }

      if (sec) {
        var ici = ctx.page && ctx.page.u ? chDeUrl(ctx.page.u) : null, der = ctx.dernier ? chDeUrl(ctx.dernier) : null;
        if (sec === '#jouer' && !ici) {
          // Un jeu sans chapitre précisé : tous les jeux de la classe, le dernier chapitre en raccourci, et le choix du chapitre.
          R.texte = pre + (classe ? 'Les jeux de quel chapitre ? Touche son numéro, ou ouvre tous les jeux de ta classe.' : 'Voici les jeux :');
          R.liens = [lienPage('/sigma-arcade/' + (classe ? '#' + classe : ''), classe ? 'Tous les jeux · ' + nomCl(classe) : SOUS['/sigma-arcade/'])];
          R.liens[0].t = 'Tous les jeux de ma classe';
          if (der && der.c === classe) { var lj = lienCh(der, '#jouer'); lj.s = 'Ton dernier chapitre · ' + lj.s; R.liens.push(lj); }
          if (classe) {
            R.choix = B.ch.filter(function (x) { return x.c === classe; }).map(function (x) { return { t: (x.c === 'snt' ? 'Thème ' : 'Ch. ') + x.n, dit: 'chapitre ' + x.n, titre: x.t }; });
            R.attente = { quoi: 'chapitre', sec: sec };
          } else {
            // Classe inconnue : on la demande, et la réponse continue avec les jeux de cette classe.
            R.texte = 'Avec plaisir ! Tu es en quelle classe ? Je te montre ses jeux.';
            R.liens[0].t = 'Tous les jeux de Sigma Arcade';
            R.choix = choixNiveaux(); R.attente = { quoi: 'classe', sec: sec };
          }
          return R;
        }
        if (ici && (!classe || ici.c === classe || !ctx.ma)) { R.texte = pre + 'Dans ce chapitre :'; R.liens = [lienCh(ici, sec)]; R.chapitre = ici.u; return R; }
        if (!classe) { R.texte = 'D’accord ! Tu es en quelle classe ?'; R.choix = choixNiveaux(); R.attente = { quoi: 'classe', sec: sec }; return R; }
        R.texte = pre + 'Pour quel chapitre ? Touche son numéro ou écris son nom.';
        if (der && der.c === classe) { R.liens = [lienCh(der, sec)]; R.liens[0].s = 'Ton dernier chapitre · ' + R.liens[0].s; }
        R.choix = B.ch.filter(function (x) { return x.c === classe; }).map(function (x) { return { t: (x.c === 'snt' ? 'Thème ' : 'Ch. ') + x.n, dit: 'chapitre ' + x.n, titre: x.t }; });
        R.attente = { quoi: 'chapitre', sec: sec }; return R;
      }

      if (R.classe || ids.length === 1) {
        R.texte = pre + 'Quel chapitre cherches-tu ? Écris son numéro ou son nom (par exemple « chapitre 4 » ou « les vecteurs »).';
        R.liens = [{ t: 'Tous les chapitres de ma classe', s: nomCl(classe), u: B.cl[classe].u }];
        if (classe === 'seconde' && !/\bmath/.test(L.brut)) R.choix = [{ t: 'Plutôt SES', act: { classe: 'ses' }, g: 'seconde' }, { t: 'Plutôt SNT', act: { classe: 'snt' }, g: 'seconde' }];
        R.attente = { quoi: 'chapitre' }; return R;
      }
      if (merci) { R.texte = 'Avec plaisir ! Bon travail. Je reste là si tu as besoin.'; return R; }
      if (salut && t.length <= 2) { R.texte = classe ? 'Bonjour ! Quel chapitre cherches-tu ?' : 'Bonjour ! Tu es en quelle classe ?'; if (!classe) R.choix = choixNiveaux(); R.attente = { quoi: classe ? 'chapitre' : 'classe' }; return R; }

      R.incompris = true;
      R.texte = 'Je n’ai pas bien compris. Essaie avec le numéro du chapitre ou un mot du cours (par exemple « chapitre 4 » ou « les vecteurs »).';
      R.liens = [{ t: 'Chercher « ' + String(texte).trim().slice(0, 40) + ' » dans le site', s: 'La recherche de Sigma', recherche: String(texte).trim() }];
      if (classe) R.liens.push({ t: 'Tous les chapitres de ma classe', s: nomCl(classe), u: B.cl[classe].u });
      else R.choix = choixNiveaux();
      return R;
    }
    /* Classe d'une adresse (anciennes comprises) : seule source de la classe, rien n'est stocké. */
    function classeDeUrl(u) {
      if (!B || !u) return null;
      for (var id in B.cl) { var c = B.cl[id]; if ([c.u].concat(c.x ? c.x.split(' ') : []).some(function (b) { return b && u.indexOf(b) === 0; })) return id; }
      return null;
    }
    return { classeDeUrl: classeDeUrl, classe: function (id) { return B && B.cl[id] || null; }, preparer: preparer, analyser: analyser, norm: norm, dist: dist, lire: lire, traits: traits, classesDe: classesDe, choixNiveaux: choixNiveaux };
  })();
  root.SigmaAssistantMoteur = Moteur;
  if (typeof module !== 'undefined' && module.exports) { module.exports = Moteur; return; }
  if (typeof document === 'undefined') return;

  /* ═══════════════════════ 2. INTERFACE ═══════════════════════ */
  /* Maki (maki de Mayotte, dessin original). Aucun historique : rien n'est gardé, chaque ouverture repart à vide.
     Pas de dictée (19/12/2026) : la voix pourrait partir vers un service extérieur. */
  var d = document, w = window;
  if (w.SigmaAssistant || /^\/(devoirs|offline|design)\//.test(location.pathname) || d.querySelector('.dv-bar, [data-sans-assistant]')) return;
  var BASE = '/assets/data/assistant.json?v=1', CSS = '/assets/css/assistant.css?v=3', NOM = 'Maki', VU = 'sigma-assistant-salue';
  var STATUT = 'En ligne · répond tout de suite';
  var ctx = { classe: null, page: null, dernier: null, attente: null, ma: false }, pret = null, ouvert = false, el = {}, CHOIX = [], file = null, tour = 0, minuteur = 0;
  var MOT_SEC = { '#verifier': 'quiz', '#ds-blancs': 'ds blanc', '#comprendre': 'cours', '#entrainer': 'exercices', '#jouer': 'jeu', '#echauffement': 'questions flash', '#erreurs': 'erreurs' };

  function h(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var ICO = {
    fermer: '<path d="M6 6l12 12M18 6 6 18"/>', envoyer: '<path d="M12 19V5M6 11l6-6 6 6"/>', bas: '<path d="m6 9 6 6 6-6"/>',
    suite: '<path d="m9 6 6 6-6 6"/>', ouvrir: '<path d="M7 17 17 7M8 7h9v9"/>', cherche: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
    livre: '<path d="M5 4h14v16H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>',
    jeu: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4M15.5 11.5h.01M18 13.5h.01"/>',
    reprendre: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>', page: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6"/>'
  };
  function ico(k) { return '<svg class="sa-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICO[k] + '</svg>'; }
  /* Humeurs : accueil, reflexion, contente, desolee. */
  function maki(hum) {
    var s = '<span class="sa-av" aria-hidden="true"><svg viewBox="0 0 64 64" focusable="false"><circle class="sa-av__f" cx="32" cy="32" r="32"/>' +
      '<path fill="#e7b57a" d="M9 30 3 33l6 5-6 5 8 3-4 6 10-1 4 6 11-3 11 3 4-6 10 1-4-6 8-3-6-5 6-5-6-3-3-6H12z"/>' +
      '<path fill="#6d5747" d="M14.5 25c-3-6-1-11 4-11.5 3-.3 5 2.5 5.5 6zM49.5 25c3-6 1-11-4-11.5-3-.3-5 2.5-5.5 6z"/>' +
      '<path fill="#e7b57a" d="M17 21.5c-1.5-3.5 0-5.5 2.5-5.3l2 3.3zM47 21.5c1.5-3.5 0-5.5-2.5-5.3l-2 3.3z"/>' +
      '<ellipse cx="32" cy="33" rx="19.5" ry="18.5" fill="#8b7563"/>' +
      '<path fill="#332823" d="M14.5 32c0-7 6.5-10.5 12-7.5 2.2 1.2 3.5 2.6 5.5 2.6s3.3-1.4 5.5-2.6c5.5-3 12 .5 12 7.5 0 5-4 8-8.5 8.8L38.2 49c-1 3.2-3.2 4.6-6.2 4.6s-5.2-1.4-6.2-4.6l-2-8.2c-4.5-.8-8.5-3.8-8.5-8.8z"/>';
    if (hum === 'contente') s += '<path d="M20.5 33q4.5-6 9 0M34.5 33q4.5-6 9 0" fill="none" stroke="#f5a93a" stroke-width="3.2" stroke-linecap="round"/>';
    else {
      var x = hum === 'reflexion' ? 1.7 : 0, y = hum === 'reflexion' ? -1.9 : hum === 'desolee' ? 1.7 : 0;
      s += '<circle cx="25" cy="32" r="6" fill="#f5a93a"/><circle cx="39" cy="32" r="6" fill="#f5a93a"/><g fill="#160f0c"><circle cx="' + (25 + x) + '" cy="' + (32.4 + y) + '" r="3"/><circle cx="' + (39 + x) + '" cy="' + (32.4 + y) + '" r="3"/></g>' +
        '<g fill="#fff"><circle cx="' + (23.6 + x) + '" cy="' + (30.6 + y) + '" r="1.2"/><circle cx="' + (37.6 + x) + '" cy="' + (30.6 + y) + '" r="1.2"/></g>';
    }
    s += '<path d="' + ({ reflexion: 'M20 24q5-1.5 9 .5M35 22q4-3.5 9-.5', contente: 'M20 23q5-3.5 9 0M35 23q4-3.5 9 0', desolee: 'M20.5 25.5 28.5 22.5M43.5 25.5 35.5 22.5' }[hum] || 'M20 23.5q5-3 9 0M35 23.5q4-3 9 0') +
      '" fill="none" stroke="#d9c2ab" stroke-width="2" stroke-linecap="round"/><ellipse cx="32" cy="47.2" rx="2.8" ry="1.9" fill="#0f0a08"/>';
    s += hum === 'contente' ? '<path d="M27.6 50q4.4 6 8.8 0z" fill="#e9d6c2"/><path d="M29.4 51.6q2.6 2.6 5.2 0z" fill="#d9776a"/>'
      : '<path d="' + ({ reflexion: 'M30 52h4.5', desolee: 'M28.8 53q3.2-2.4 6.4 0' }[hum] || 'M28.5 51.2q3.5 2.6 7 0') + '" fill="none" stroke="#e9d6c2" stroke-width="1.8" stroke-linecap="round"/>';
    return s + '</svg></span>';
  }
  function reduit() { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function heure() { var t = new Date(); return ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2); }
  /* Contexte en mémoire vive : classe de la page, ou choisie dans la discussion. */
  function lireContexte() {
    ctx.classe = Moteur.classeDeUrl(location.pathname); ctx.ma = false; ctx.attente = null; ctx.dernier = null;
    try { var P = w.SigmaMemoire && w.SigmaMemoire.chapitres.lire(); ctx.dernier = (P && P.last) || null; } catch (e) {}
  }
  function charger() {
    if (pret) return pret;
    pret = fetch(BASE, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (kb) {
      Moteur.preparer(kb);
      var u = location.pathname, o = (kb.ch || []).filter(function (r) { return r[3] === u; })[0];
      if (o) ctx.page = { u: u, c: o[0], n: o[1] };
      return true;
    }).catch(function () { pret = null; return false; });
    return pret;
  }

  function construire() {
    var lanceur = h('button', 'sa-lanceur sa-th'); lanceur.type = 'button';
    lanceur.setAttribute('aria-expanded', 'false'); lanceur.setAttribute('aria-controls', 'sa-fenetre');
    lanceur.innerHTML = maki('accueil') + ico('bas') + '<span class="sa-lanceur__pastille" aria-hidden="true"></span><span class="s-sr">Aide : ' + NOM + ', l’assistant de Sigma, trouve ta page</span>';
    var f = h('section', 'sa-fenetre sa-th'); f.id = 'sa-fenetre'; f.hidden = true;
    f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'false'); f.setAttribute('aria-labelledby', 'sa-titre');
    f.innerHTML = '<span class="sa-poignee" aria-hidden="true"></span><header class="sa-tete"><span class="sa-tete__av">' + maki('accueil') + '</span><div class="sa-tete__txt"><h2 class="sa-titre" id="sa-titre" tabindex="-1">' + NOM + '<span class="s-sr">, l’assistant de Sigma</span></h2><p class="sa-sous" id="sa-sous">' + STATUT + '</p></div>' +
      '<button class="sa-fermer" type="button" aria-label="Fermer l’assistant">' + ico('fermer') + '</button></header>' +
      '<ol class="sa-fil" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation avec ' + NOM + '"></ol>' +
      '<form class="sa-saisie" autocomplete="off"><label class="s-sr" for="sa-champ">Écris ta question</label><div class="sa-champ-zone">' +
      '<input id="sa-champ" class="sa-champ" type="text" enterkeyhint="send" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="140" placeholder="Écris ici… ex. : chapitre 4">' +
      '<button class="sa-envoyer" type="submit" aria-label="Envoyer">' + ico('envoyer') + '</button></div></form>' +
      '<p class="sa-pied">Réponses calculées sur ton appareil. Rien n’est envoyé ni gardé.</p>';
    d.body.appendChild(lanceur); d.body.appendChild(f);
    el = { lanceur: lanceur, f: f, fil: f.querySelector('.sa-fil'), champ: f.querySelector('.sa-champ'), form: f.querySelector('.sa-saisie'), titre: f.querySelector('.sa-titre'), sous: f.querySelector('.sa-sous'), tav: f.querySelector('.sa-tete__av') };
    lanceur.addEventListener('click', function () { basculer(!ouvert, true); });
    f.querySelector('.sa-fermer').addEventListener('click', function () { basculer(false, true); });
    el.form.addEventListener('submit', function (e) { e.preventDefault(); var v = el.champ.value.trim(); if (!v) { el.champ.focus(); return; } el.champ.value = ''; dire(v); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); basculer(false, true); } });
    f.addEventListener('click', function (e) {
      var a = e.target.closest('a.sa-lien');
      if (a && !a.target) setTimeout(function () { basculer(false); }, 0);
      var b = e.target.closest('[data-sa-i]'); if (b) choisir(b);
    });
    glisser(f.querySelector('.sa-tete'));
    teaser();
  }
  /* Téléphone : glisser l'en-tête vers le bas ferme la feuille. */
  function glisser(zone) {
    var y0 = null, dy = 0;
    zone.addEventListener('touchstart', function (e) { if (w.innerWidth < 600 && !e.target.closest('button')) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
    zone.addEventListener('touchmove', function (e) { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); el.f.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    zone.addEventListener('touchend', function () { if (y0 == null) return; y0 = null; el.f.style.transform = ''; if (dy > 90) basculer(false, true); });
  }
  function teaser() {
    var vu = '1'; try { vu = localStorage.getItem(VU); } catch (e) {}
    if (vu) return;
    setTimeout(function () {
      if (ouvert || d.body.classList.contains('menu-open')) return;
      var t = h('div', 'sa-teaser sa-th'); t.setAttribute('role', 'note');
      t.innerHTML = '<button class="sa-teaser__msg" type="button"><strong>Salut, moi c’est ' + NOM + ' !</strong>Je t’aide à trouver un cours, un quiz ou un jeu.</button><button class="sa-teaser__x" type="button" aria-label="Masquer le message de ' + NOM + '">' + ico('fermer') + '</button>';
      d.body.appendChild(t); el.teaser = t;
      try { localStorage.setItem(VU, '1'); } catch (e) {}
      t.firstChild.addEventListener('click', function () { basculer(true); });
      t.lastChild.addEventListener('click', function () { cacherTeaser(); el.lanceur.focus(); });
      setTimeout(cacherTeaser, 12000);
    }, 1800);
  }
  function cacherTeaser() { if (el.teaser) { el.teaser.remove(); el.teaser = null; } }
  function humeur(hm) { el.tav.innerHTML = maki(hm); }
  function basculer(o, rendre) {
    if (o === ouvert) return;
    ouvert = o; el.lanceur.setAttribute('aria-expanded', o ? 'true' : 'false');
    d.documentElement.classList.toggle('sa-ouvert', o);
    var f = el.f; f.classList.remove('sa-entre', 'sa-sort'); clearTimeout(minuteur);
    if (o) {
      cacherTeaser();
      // Aucun historique : chaque ouverture repart d'une discussion vide.
      tour++; file = null; el.fil.textContent = ''; CHOIX = []; f.classList.remove('sa-anim'); humeur('accueil'); el.sous.textContent = STATUT;
      f.hidden = false; if (!reduit()) { void f.offsetWidth; f.classList.add('sa-entre'); }
      var n = tour; (pret || charger()).then(function () { if (n === tour) { lireContexte(); accueil(); } });
      var tactile = w.matchMedia && w.matchMedia('(hover: none)').matches;
      (tactile ? el.titre : el.champ).focus({ preventScroll: true });
    } else {
      tour++;
      if (reduit()) f.hidden = true;
      else { f.classList.add('sa-sort'); minuteur = setTimeout(function () { f.hidden = true; f.classList.remove('sa-sort'); }, 150); }
      if (rendre) el.lanceur.focus();
    }
  }

  function ligne(qui) {
    var li = h('li', 'sa-msg sa-msg--' + qui), corps = h('div', 'sa-msg__corps');
    if (qui !== 'moi') li.insertAdjacentHTML('afterbegin', maki(qui === 'ecrit' ? 'reflexion' : qui));
    li.appendChild(corps); return li;
  }
  function bulle(qui, texte, hm) {
    var li = ligne(qui === 'moi' ? 'moi' : hm || 'accueil'); if (qui !== 'moi') li.className = 'sa-msg sa-msg--sigma';
    var p = h('p', 'sa-bulle', texte);
    p.insertBefore(h('span', 's-sr', qui === 'moi' ? 'Toi : ' : NOM + ' : '), p.firstChild);
    li.lastChild.appendChild(p); el.fil.appendChild(li); defiler(); return li;
  }
  function defiler() { requestAnimationFrame(function () { el.fil.scrollTop = el.fil.scrollHeight; }); }
  function pied(li) { var t = h('span', 'sa-heure', heure()); t.setAttribute('aria-hidden', 'true'); li.lastChild.appendChild(t); }
  /* File des réponses : « Maki écrit… » ≤ 600 ms (aucun si mouvement réduit), puis la réponse. */
  function repondre(R) {
    var n = tour, prec = file || Promise.resolve();
    file = prec.then(function () {
      if (n !== tour) return;
      if (reduit()) return afficher(R);
      return new Promise(function (ok) {
        var e = ligne('ecrit'); e.className = 'sa-msg sa-ecrit'; e.setAttribute('aria-hidden', 'true');
        e.lastChild.innerHTML = '<p class="sa-bulle"><i></i><i></i><i></i></p>';
        el.fil.appendChild(e); defiler(); humeur('reflexion'); el.sous.textContent = NOM + ' écrit…';
        setTimeout(function () { e.remove(); if (n === tour) afficher(R); ok(); }, Math.min(600, 320 + String(R.texte || '').length * 2));
      });
    });
  }
  function typeLien(l) { return l.recherche ? 'cherche' : l.ext ? 'ext' : /^\/sigma-arcade\//.test(l.u) ? 'jeu' : /^Continuer/.test(l.t) ? 'reprendre' : /^\/classes\//.test(l.u) ? 'livre' : 'page'; }
  function afficher(R) {
    var trouve = R.liens && R.liens.some(function (l) { return l && !l.recherche; }), hm = R.incompris ? 'desolee' : trouve || /^Avec plaisir/.test(R.texte || '') ? 'contente' : 'accueil';
    el.f.classList.toggle('sa-anim', !reduit());
    var li = bulle('sigma', R.texte || '', hm), corps = li.lastChild;
    humeur(hm); el.sous.textContent = STATUT;
    if (R.liens && R.liens.length) {
      var ul = h('ul', 'sa-liens');
      R.liens.forEach(function (l) {
        if (!l) return;
        var it = h('li'), a, k = typeLien(l);
        if (l.recherche) { a = h('button', 'sa-lien sa-lien--cherche'); a.type = 'button'; a.setAttribute('data-sa-i', CHOIX.push({ recherche: l.recherche }) - 1); }
        else { a = h('a', 'sa-lien sa-lien--' + k); a.href = l.u; if (l.ext) { a.target = '_blank'; a.rel = 'noopener'; } }
        a.innerHTML = '<span class="sa-lien__ico">' + ico(k === 'ext' ? 'page' : k) + '</span>';
        var c = h('span', 'sa-lien__txt'); c.appendChild(h('span', 'sa-lien__t', l.t)); if (l.s) c.appendChild(h('span', 'sa-lien__s', l.s));
        if (l.ext) c.appendChild(h('span', 's-sr', ' (nouvel onglet)'));
        a.appendChild(c); a.insertAdjacentHTML('beforeend', '<span class="sa-lien__fl">' + ico(l.recherche ? 'cherche' : l.ext ? 'ouvrir' : 'suite') + '</span>');
        it.appendChild(a); ul.appendChild(it);
      });
      corps.appendChild(ul);
    }
    if (R.choix && R.choix.length) {
      var box = h('div', 'sa-choix' + (R.choix.length > 8 ? ' sa-choix--serre' : ''));
      box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Réponses possibles');
      R.choix.forEach(function (c) {
        var b = h('button', 'sa-puce' + (c.g ? ' sa-puce--cat cat--' + c.g : ''), c.t); b.type = 'button';
        if (c.titre) { b.setAttribute('aria-label', c.t + ' : ' + c.titre); b.title = c.titre; }
        b.setAttribute('data-sa-i', CHOIX.push(c) - 1); box.appendChild(b);
      });
      corps.appendChild(box);
    }
    pied(li); defiler();
  }
  function accueil() {
    var c = ctx.classe && Moteur.classe(ctx.classe), R = { texte: 'Bonjour, moi c’est ' + NOM + ' ! ', liens: [] };
    if (c) {
      R.texte += 'Tu es sur ' + c.n + '. Quel chapitre cherches-tu ?';
      R.choix = [{ t: 'Le cours', dit: 'le cours' }, { t: 'Le quiz', dit: 'le quiz' }, { t: 'Le DS blanc', dit: 'le ds blanc' }, { t: 'Un jeu', dit: 'un jeu' }, { t: 'Une calculatrice', dit: 'calculatrice' }, { t: 'Une autre classe', dit: 'changer de classe' }];
      ctx.attente = { quoi: 'chapitre' };
    } else {
      R.texte += 'Écris un chapitre, une notion ou un outil : je te donne la page.';
      R.choix = [{ t: 'Un jeu', dit: 'un jeu' }, { t: 'Réviser', dit: 'réviser' }, { t: 'Une calculatrice', dit: 'calculatrice' }, { t: 'GeoGebra', dit: 'geogebra' }, { t: 'Choisir ma classe', dit: 'changer de classe' }];
    }
    // Pas de carte « Continuer mon chapitre » à l'accueil de la discussion (décision du professeur, 20/12/2026).
    repondre(R);
  }
  function choisir(b) {
    var c = CHOIX[+b.getAttribute('data-sa-i')]; if (!c) return;
    if (c.recherche != null) {
      var s = d.querySelector('[data-search-open]');
      basculer(false);
      if (s) { s.click(); setTimeout(function () { var champ = d.getElementById('search-input'); if (champ) { champ.value = c.recherche; champ.dispatchEvent(new Event('input', { bubbles: true })); } }, 80); }
      return;
    }
    if (c.act && c.act.classe) {
      bulle('moi', c.t);
      var id = c.act.classe, reste = ctx.attente && (ctx.attente.n || ctx.attente.sec) ? ctx.attente : null;
      ctx.classe = id; ctx.ma = true;
      (pret || charger()).then(function () {
        var R, k = Moteur.classe(id) || {}, nom = k.n || c.t;
        if (reste) {
          R = Moteur.analyser((reste.n ? 'chapitre ' + reste.n + ' ' : '') + (reste.sec ? MOT_SEC[reste.sec] : ''), ctx);
          R.texte = 'D’accord, ' + nom + '. ' + R.texte;
        } else R = { texte: 'D’accord, ' + nom + '. Quel chapitre cherches-tu ? Écris son numéro ou son nom.', liens: [{ t: 'Tous les chapitres de ma classe', s: nom, u: k.u || '/classes/' }], attente: { quoi: 'chapitre' } };
        if (R.chapitre) ctx.dernier = R.chapitre;
        ctx.attente = R.attente || null; repondre(R);
      });
      return;
    }
    if (c.t === 'Seconde' && c.dit === 'seconde') {
      bulle('moi', c.t);
      ctx.attente = { quoi: 'classe', n: ctx.attente && ctx.attente.n, sec: ctx.attente && ctx.attente.sec };
      repondre({ texte: 'En Seconde : maths, SES ou SNT ?', choix: [{ t: 'Maths', act: { classe: 'seconde' }, g: 'seconde' }, { t: 'SES', act: { classe: 'ses' }, g: 'seconde' }, { t: 'SNT', act: { classe: 'snt' }, g: 'seconde' }] });
      return;
    }
    if (c.dit) dire(c.dit, c.t);
  }
  function dire(v, affiche) {
    bulle('moi', affiche || v);
    (pret || charger()).then(function (ok) {
      if (!ok) { repondre({ texte: 'Je n’arrive pas à ouvrir mes fiches pour le moment. Le menu des classes et la recherche restent là.', liens: [{ t: 'Toutes les classes', u: '/classes/' }, { t: 'Chercher dans le site', recherche: v }] }); return; }
      var R = Moteur.analyser(v, ctx);
      if (R.oublier) { ctx.classe = null; ctx.ma = false; }
      if (R.classe) { ctx.classe = R.classe; ctx.ma = true; }
      if (R.chapitre) ctx.dernier = R.chapitre;
      ctx.attente = R.attente || null;
      repondre(R);
    });
  }

  function demarrer() {
    w.SigmaAssistant = { ouvrir: function () { if (el.f) basculer(true); }, fermer: function () { if (el.f) basculer(false); }, dire: function (v) { if (!el.f) return; if (!ouvert) basculer(true); dire(v); }, ctx: ctx };
    var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = CSS;
    l.onload = construire; l.onerror = function () { w.SigmaAssistant = null; };
    d.head.appendChild(l);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})(typeof window !== 'undefined' ? window : globalThis);
