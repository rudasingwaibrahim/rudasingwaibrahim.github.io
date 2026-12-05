/* =====================================================================
   Σ Sigma — RECHERCHE PAR NOTION (lot F5 du plan « hall of fame »)
   ---------------------------------------------------------------------
   Moteur de recherche du site, sans dépendance ni requête externe : il lit
   /assets/data/recherche.json une seule fois, puis tout se passe dans la page.

   Ce que le module apporte :
     • un index des notions des programmes (_data/notions.yml) avec leurs
       synonymes : « delta » trouve le discriminant, « TVI » le théorème des
       valeurs intermédiaires ;
     • la tolérance aux fautes de frappe (« pytagore », « logaritme ») et aux
       mots incomplets (« proba », « trigo ») ;
     • des résultats groupés par notion, puis par classe ;
     • une suggestion quand rien n'est trouvé.

   Le module ne dessine pas la fenêtre de recherche et ne pose aucun écouteur :
   il fournit window.SigmaRecherche, que sigma.js appelle (voir le rapport du
   lot F5, « Intégration »).

   API
     charger(url?)            lit l'index (une seule fois) ; promesse
     preparer(donnees)        prépare l'index à partir du contenu de recherche.json (tests, hors ligne)
     pret()                   vrai quand l'index est prêt
     chercher(q, options)     options : type ('' | Classe | Chapitre | Cours | Exercices | Évaluation | Jeu | Notion),
                              classe (dossier de la classe courante, mis en tête), max (40 par défaut)
                              → { requete, elements, total, corrige, suggestion, vide }
                                elements : { genre: 'notion', notion, domaine, chapitres: [entrée…] }
                                        ou { genre: 'entree', entree }
     rendre(resultat)         → { html, options, statut } : lignes <li> pour la liste de résultats
     classeDe(chemin)         dossier de la classe d'une adresse du site, ou ''
     norm(texte)              minuscules sans accents (comparaisons)
     surligner(texte, q)      texte échappé, mots de la requête entre <mark>
   ===================================================================== */
(function () {
  'use strict';
  if (window.SigmaRecherche) return;

  var PDF = '/assets/pdf/';
  var TYPES_DOC = ['Cours', 'Exercices', 'Évaluation'];
  var MOTS_DOC = ['cours lecon fiche activite', 'exercice planche dm devoir maison entrainement', 'evaluation ds devoir controle sujet blanc'];
  /* Poids d'un type à pertinence égale. */
  var POIDS = { Classe: 9, Notion: 8, Chapitre: 7, Jeu: 6, Atelier: 4, Cours: 4, Exercices: 3, 'Évaluation': 2, Page: 1 };
  var VIDES = { de: 1, du: 1, des: 1, d: 1, l: 1, le: 1, la: 1, les: 1, un: 1, une: 1, et: 1, a: 1, au: 1, aux: 1, en: 1, sur: 1, dans: 1, pour: 1, par: 1, avec: 1, ou: 1, qu: 1, que: 1, est: 1, ce: 1, comment: 1 };

  /* ---------------- texte ---------------- */
  function norm(s) {
    s = String(s == null ? '' : s);
    if (!/[^\x00-\x7f]/.test(s)) return s.toLowerCase().replace(/['`]/g, ' ');
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’'`]/g, ' ');
  }
  /* Forme serrée, pour les écritures symboliques : « x² = a », « y' = ay », « e^x ». */
  function serre(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/²/g, '2').replace(/³/g, '3').replace(/×/g, '*').replace(/[−–]/g, '-').replace(/[\s’'`^_{}\\$]/g, '');
  }
  function symbolique(s) { return /[=^²³+*\/()<>|∪∩∘≡']/.test(s) && /[a-z0-9]/i.test(s); }
  /* Racine légère d'un mot : pluriel et « ée » final (dérivée, dérivées, dérivé → derive). */
  function racine(w) {
    if (w.length > 3 && /[sx]$/.test(w) && !/(ss|us|is|os|ax|ex|ix)$/.test(w)) w = w.slice(0, -1);
    if (w.length > 4 && /ee$/.test(w)) w = w.slice(0, -1);
    return w;
  }
  function mots(s) {
    var a = norm(s).split(/[^a-z0-9]+/), r = [];
    for (var i = 0; i < a.length; i++) if (a[i]) r.push(racine(a[i]));
    return r;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* Distance de Damerau-Levenshtein bornée (renvoie max + 1 au-delà). */
  function distance(a, b, max) {
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > max) return max + 1;
    var p2 = null, p1 = [], cur, i, j;
    for (j = 0; j <= lb; j++) p1[j] = j;
    for (i = 1; i <= la; i++) {
      cur = [i]; var best = i;
      for (j = 1; j <= lb; j++) {
        var c = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        var v = Math.min(p1[j] + 1, cur[j - 1] + 1, p1[j - 1] + c);
        if (p2 && i > 1 && j > 1 && a.charCodeAt(i - 1) === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) v = Math.min(v, p2[j - 2] + 1);
        cur[j] = v; if (v < best) best = v;
      }
      if (best > max) return max + 1;
      p2 = p1; p1 = cur;
    }
    return p1[lb];
  }
  function tolerance(w) { return w.length < 4 ? 0 : w.length < 8 ? 1 : 2; }

  /* ---------------- index ---------------- */
  var IDX = null, attente = null;

  /* Ajoute les mots d'un champ à une entrée : m[racine] = poids le plus fort. */
  var memo = {};
  function champ(e, texte, poids) {
    if (!texte) return;
    var a = memo[texte] || (memo[texte] = mots(texte));
    for (var i = 0; i < a.length; i++) if (!(e.m[a[i]] >= poids)) e.m[a[i]] = poids;
  }
  function entree(t, u, k, c) { return { t: t, u: u, k: k, c: c || '', m: {}, nt: norm(t) }; }

  function preparer(donnees) {
    var idx = { entrees: [], notions: [], parCode: {}, alias: {}, ordre: {}, voc: {}, vocL: [], libres: [] };
    var vus = {}, i;
    (donnees || []).forEach(function (x) {
      if (!x || !x.k) return;
      if (x.k === 'Meta') { idx.alias = x.a || {}; return; }
      if (x.k === 'Notion') { idx.notions.push(x); return; }
      if (!x.u) return;
      var cle = x.u + '|' + (x.c || ''); if (vus[cle]) return; vus[cle] = 1;
      var e = entree(x.t, x.u, x.k, x.c);
      champ(e, x.t, 3); champ(e, x.c, 1);
      if (x.k === 'Classe') { idx.ordre[x.t] = Object.keys(idx.ordre).length; idx.ordre[x.u] = idx.ordre[x.t]; }
      if (x.k === 'Chapitre') {
        e.i = x.i || ''; e.dossier = e.i.split(':')[0] || ''; e.num = +(e.i.split(':')[1] || 0);
        e.titreCourt = String(x.t).replace(/^[^—]*—\s*/, '');
        champ(e, x.c, 1.5);
        if (e.i) (idx.parCode[e.i] = idx.parCode[e.i] || []).push(e);
        /* mots communs à tous les documents du chapitre (titre du chapitre, classe) : rangés une seule fois */
        var base = { m: {} }; champ(base, e.titreCourt, 2); champ(base, x.c, 1.5); base.ml = Object.keys(base.m);
        (x.d || []).forEach(function (d) {
          var u = d[2].charAt(0) === '/' ? d[2] : PDF + d[2], k = TYPES_DOC[d[0]] || 'Cours';
          var cd = u + '|' + x.c; if (vus[cd]) return; vus[cd] = 1;
          var f = entree(d[1] + ' · ' + e.titreCourt, u, k, x.c + ' · ' + String(x.t).replace(/\s*—.*$/, '').toLowerCase() + (d[3] ? ' · ' + d[3] : ''));
          champ(f, d[1], 3); champ(f, d[3], 1.5); champ(f, MOTS_DOC[d[0]] || '', 1);
          f.parent = e; f.dossier = e.dossier; f.b = base;
          idx.entrees.push(f);
        });
      }
      idx.entrees.push(e);
    });
    /* notions : mots du nom (poids 3) et des synonymes (2,5) ; chapitres résolus par « dossier:numéro » */
    idx.notions = idx.notions.map(function (x) {
      var n = entree(x.t, '', 'Notion', x.g);
      n.syn = String(x.s || '').split('|').filter(Boolean);
      n.nsyn = n.syn.map(norm);
      n.serres = [serre(x.t)].concat(n.syn.map(serre));
      champ(n, x.t, 3); n.syn.forEach(function (s) { champ(n, s, 2.5); }); champ(n, x.g, 1);
      n.chapitres = [];
      String(x.r || '').split(/\s+/).filter(Boolean).forEach(function (ref) {
        var p = ref.split(':'), code = (idx.alias[p[0]] || p[0]) + ':' + p[1];
        (idx.parCode[code] || []).forEach(function (c) { n.chapitres.push(c); });
      });
      return n;
    }).filter(function (n) { return n.chapitres.length; });
    /* vocabulaire (racines) pour les fautes de frappe et les suggestions ; mot d'origine gardé pour l'affichage */
    function voc(e, source) {
      for (var w in e.m) if (!idx.voc[w]) idx.voc[w] = 1;
      var a = String(source).toLowerCase().split(/[^a-z0-9\u00e0-\u00ff\u0153]+/);     // mots d'origine, accents gardés pour l'affichage
      for (var j = 0; j < a.length; j++) if (a[j].length > 3 && !/^\d+$/.test(a[j])) { var r = racine(norm(a[j])); if (idx.voc[r] === 1 || (typeof idx.voc[r] === 'string' && a[j].length < idx.voc[r].length)) idx.voc[r] = a[j]; }
    }
    idx.notions.forEach(function (n) { voc(n, n.t + ' ' + n.syn.join(' ')); });
    for (i = 0; i < idx.entrees.length; i++) if (idx.entrees[i].k === 'Chapitre' || idx.entrees[i].k === 'Jeu' || idx.entrees[i].k === 'Classe') voc(idx.entrees[i], idx.entrees[i].t);
    for (i = 0; i < idx.entrees.length; i++) for (var w in idx.entrees[i].m) if (!idx.voc[w]) idx.voc[w] = 1;
    /* (les mots communs des documents sont déjà ceux de leur chapitre) */
    idx.vocL = Object.keys(idx.voc);
    memo = {};
    IDX = idx;
    return idx;
  }

  function charger(url) {
    if (IDX) return Promise.resolve(IDX);
    if (attente) return attente;
    attente = fetch(url || '/assets/data/recherche.json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(preparer)
      .catch(function () { attente = null; return preparer([]); });
    return attente;
  }

  /* ---------------- correspondance d'un mot de la requête ---------------- */
  /* Renvoie { racine du vocabulaire : qualité (0 à 1) } et indique si une correction a été nécessaire. */
  function candidats(w, dernier) {
    var r = {}, n = 0, k, v, i, L = IDX.vocL;
    if (IDX.voc[w]) { r[w] = 1; n++; }
    if (/^\d+$/.test(w)) return { m: r, n: n, flou: false };
    if (w.length >= 2) {
      for (i = 0; i < L.length; i++) {
        v = L[i];
        if (v.length > w.length && v.lastIndexOf(w, 0) === 0) { r[v] = Math.max(r[v] || 0, dernier || w.length >= 4 ? 0.85 : 0.6); n++; }
      }
    }
    if (n) return { m: r, n: n, flou: false };
    var tol = tolerance(w); if (!tol) return { m: r, n: 0, flou: false };
    var best = tol + 1, pris = [];
    for (i = 0; i < L.length; i++) {
      v = L[i]; if (/^\d/.test(v)) continue;
      /* faute dans un mot complet, ou dans le début d'un mot plus long (saisie en cours) */
      var d = distance(w, v, tol);
      if (d > tol && v.length > w.length + 1 && w.length >= 5) d = distance(w, v.slice(0, w.length), tol) + 0.5;
      if (d < best) { best = d; pris = [v]; } else if (d === best) pris.push(v);
    }
    if (best <= tol + 0.5) {
      for (k = 0; k < pris.length; k++) r[pris[k]] = best <= 1 ? 0.7 : 0.5;
      return { m: r, n: pris.length, flou: true, vers: pris };
    }
    return { m: r, n: 0, flou: false };
  }
  /* Meilleure correspondance d'une entrée pour un mot : poids du champ × qualité, ou 0. */
  function touche(e, cand) {
    var s = 0, v, L = e.ml || (e.ml = Object.keys(e.m)), m = cand.m, q;
    for (var i = 0; i < L.length; i++) { q = m[L[i]]; if (q) { v = e.m[L[i]] * q; if (v > s) s = v; } }
    if (e.b) { L = e.b.ml; for (i = 0; i < L.length; i++) { q = m[L[i]]; if (q) { v = e.b.m[L[i]] * q; if (v > s) s = v; } } }
    return s;
  }

  function classeDe(chemin) {
    var m = /^\/(?:classes\/)?([a-z0-9-]+)\//.exec(String(chemin || '')); if (!m || !IDX) return '';
    var d = m[1], k;
    for (k in IDX.parCode) if (IDX.parCode[k][0].u.indexOf('/' + d + '/') >= 0) return IDX.parCode[k][0].dossier;
    return '';
  }

  /* ---------------- recherche ---------------- */
  function chercher(q, o) {
    o = o || {};
    var type = o.type || '', max = o.max || 40, classe = o.classe || '';
    var res = { requete: String(q || ''), elements: [], total: 0, corrige: null, suggestion: null, vide: false };
    if (!IDX) return res;
    var nq = norm(q).replace(/[^a-z0-9]+/g, ' ').trim(), sq = serre(q), sym = symbolique(String(q || ''));
    var toks = mots(q), i, j;
    var utiles = toks.filter(function (w) { return !VIDES[w]; });
    if (utiles.length) toks = utiles;
    /* écriture symbolique (« x² = a », « y' = ay ») : les lettres isolées ne sont pas des mots à chercher */
    if (sym) toks = toks.filter(function (w) { return w.length >= 3; });
    if (!toks.length && !(sym && sq.length >= 2)) {
      /* requête vide : accès rapide aux classes et aux jeux */
      res.vide = true;
      IDX.entrees.forEach(function (e) { if ((!type && (e.k === 'Classe' || e.k === 'Jeu')) || (type && e.k === type)) res.elements.push({ genre: 'entree', entree: e, s: POIDS[e.k] || 0 }); });
      res.elements.sort(function (a, b) { return b.s - a.s; });
      res.total = res.elements.length; res.elements = res.elements.slice(0, max);
      return res;
    }
    var cands = toks.map(function (w, k) { return candidats(w, k === toks.length - 1); });
    var flous = [];
    cands.forEach(function (c, k) { if (c.flou) flous.push(k); });

    function bonus(e) {
      var b = 0;
      if (nq && e.nt.replace(/[^a-z0-9]+/g, ' ').trim() === nq) b += 25;
      else if (nq && e.nt.lastIndexOf(nq, 0) === 0) b += 10;
      else if (nq.length > 3 && e.nt.indexOf(nq) >= 0) b += 6;
      if (classe && e.dossier === classe) b += 2;
      return b;
    }
    /* score d'une entrée : tous les mots doivent être trouvés (sauf « reste », confié à un autre niveau) */
    function score(e, permis) {
      var s = 0, manque = [];
      for (var k = 0; k < toks.length; k++) {
        var v = touche(e, cands[k]);
        if (v) s += v; else manque.push(k);
      }
      if (manque.length && !permis) return null;
      return { s: s, manque: manque };
    }

    var elements = [];
    /* 1. notions */
    var docsHerites = {};
    if (!type || type === 'Notion' || type === 'Chapitre' || TYPES_DOC.indexOf(type) >= 0) {
      IDX.notions.forEach(function (n) {
        var sc, chs = n.chapitres, b = 0, k;
        if (toks.length) {
          sc = score(n, true);
          if (sc.manque.length === toks.length) sc = null;
        }
        if (!sc && sym && sq.length >= 2) {
          for (k = 0; k < n.serres.length; k++) if (n.serres[k].indexOf(sq) >= 0) { sc = { s: n.serres[k] === sq ? 12 : 6, manque: [] }; break; }
        }
        if (!sc) return;
        if (sc.manque.length) {
          /* les mots restants doivent désigner une classe ou un chapitre de la notion (« pythagore seconde ») */
          chs = chs.filter(function (c) { for (var z = 0; z < sc.manque.length; z++) if (!touche(c, cands[sc.manque[z]])) return false; return true; });
          if (!chs.length) return;
          sc.s += sc.manque.length;
        }
        b = bonus(n);
        for (k = 0; k < n.nsyn.length && !sym; k++) {
          var ns = n.nsyn[k].replace(/[^a-z0-9]+/g, ' ').trim();
          if (ns === nq) { b = Math.max(b, 20); break; }
          if (nq.length > 3 && ns.lastIndexOf(nq, 0) === 0) b = Math.max(b, 8);
        }
        if (sym && sq.length >= 2) for (k = 0; k < n.serres.length; k++) if (n.serres[k] === sq) b = Math.max(b, 20);
        var total = sc.s + b + POIDS.Notion;
        if (type && type !== 'Notion' && type !== 'Chapitre') {
          /* filtre sur un type de document : les documents des chapitres de la notion héritent du score */
          chs.forEach(function (c) { docsHerites[c.u] = Math.max(docsHerites[c.u] || 0, total * 0.5); });
          return;
        }
        chs = chs.slice().sort(function (a, c2) {
          var ca = a.dossier === classe ? -1 : (IDX.ordre[a.c] == null ? 99 : IDX.ordre[a.c]), cb = c2.dossier === classe ? -1 : (IDX.ordre[c2.c] == null ? 99 : IDX.ordre[c2.c]);
          return ca - cb || a.num - c2.num;
        });
        elements.push({ genre: 'notion', notion: n.t, domaine: n.c, chapitres: chs, s: total });
      });
    }
    /* 2. entrées du site (classes, chapitres, jeux, pages, documents) */
    if (type !== 'Notion') {
      IDX.entrees.forEach(function (e) {
        if (type && e.k !== type) return;
        var sc = toks.length ? score(e, false) : null, h = e.parent && docsHerites[e.parent.u];
        if (!sc && !h) return;
        var s = sc ? sc.s + bonus(e) + (POIDS[e.k] || 0) : 0;
        if (h && h > s) s = h + (classe && e.dossier === classe ? 2 : 0);
        elements.push({ genre: 'entree', entree: e, s: s });
      });
    }
    elements.sort(function (a, b) {
      return b.s - a.s || (a.genre === 'notion' ? -1 : 0) - (b.genre === 'notion' ? -1 : 0) ||
        ((a.entree ? a.entree.t.length : 0) - (b.entree ? b.entree.t.length : 0));
    });
    /* au plus 5 groupes de notions ; un chapitre déjà présenté sous une notion n'est pas répété juste après */
    var nn = 0, deja = {}, sortie = [], lignes = 0;
    for (i = 0; i < elements.length && lignes < max; i++) {
      var el = elements[i];
      if (el.genre === 'notion') {
        if (++nn > 5) continue;
        for (j = 0; j < el.chapitres.length; j++) deja[el.chapitres[j].u] = 1;
        lignes += el.chapitres.length;
      } else {
        if (el.entree.k === 'Chapitre' && deja[el.entree.u] && !type) continue;
        lignes++;
      }
      sortie.push(el);
    }
    res.elements = sortie; res.total = elements.length;
    if (flous.length && sortie.length) {
      res.corrige = toks.map(function (w, k) { var c = cands[k]; return c.flou ? (typeof IDX.voc[c.vers[0]] === 'string' ? IDX.voc[c.vers[0]] : c.vers[0]) : (typeof IDX.voc[w] === 'string' ? IDX.voc[w] : w); }).join(' ');
    }
    if (!sortie.length) res.suggestion = suggerer(toks);
    return res;
  }

  /* Suggestion quand rien n'est trouvé : pour chaque mot, le mot du vocabulaire le plus proche. */
  function suggerer(toks) {
    var out = [], change = false;
    toks.forEach(function (w) {
      var c = candidats(w, true), ks = Object.keys(c.m);
      if (ks.length && !c.flou) { out.push(typeof IDX.voc[w] === 'string' ? IDX.voc[w] : (IDX.voc[w] ? w : (typeof IDX.voc[ks[0]] === 'string' ? IDX.voc[ks[0]] : ks[0]))); return; }
      var best = 4, mot = null, L = IDX.vocL;
      for (var i = 0; i < L.length; i++) {
        var v = L[i]; if (typeof IDX.voc[v] !== 'string' || Math.abs(v.length - w.length) > 3 || v.charAt(0) !== w.charAt(0)) continue;   // une faute porte rarement sur la première lettre (« thales » ne donne plus « while »)
        var d = distance(w, v, 3); if (d < best) { best = d; mot = IDX.voc[v]; }
      }
      if (mot && best <= Math.max(1, Math.floor(w.length / 3))) { out.push(mot); change = true; }
    });
    if (!out.length) return null;
    var s = out.join(' ');
    if (!change && norm(s) === norm(toks.join(' '))) {
      /* chaque mot existe mais pas ensemble : proposer le mot le plus rare, plus précis */
      if (out.length < 2) return null;
      s = out.slice().sort(function (a, b) { return b.length - a.length; })[0];
    }
    var essai = chercher(s, {});
    return essai.elements.length ? s : null;
  }

  /* ---------------- affichage ---------------- */
  function surligner(t, q) {
    var toks = norm(q).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 1 && !VIDES[w]; }).map(racine);
    t = String(t == null ? '' : t);
    if (!toks.length) return esc(t);
    var nt = norm(t), marks = [], i, k;
    if (nt.length !== t.length) return esc(t);
    toks.forEach(function (w) {
      var re = new RegExp('(^|[^a-z0-9])(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-z0-9]*)', 'g'), m;
      while ((m = re.exec(nt))) { var d = m.index + m[1].length; for (k = d; k < d + m[2].length; k++) marks[k] = 1; }
    });
    var out = '', on = false;
    for (i = 0; i < t.length; i++) {
      if (marks[i] && !on) { out += '<mark>'; on = true; }
      if (!marks[i] && on) { out += '</mark>'; on = false; }
      out += esc(t.charAt(i));
    }
    return out + (on ? '</mark>' : '');
  }
  function ligne(e, n, q, sous, titre, ctx) {
    var pdf = /\.pdf$/i.test(e.u);
    return '<li role="none"' + (sous ? ' class="sr-sous"' : '') + '><a role="option" id="sr-' + n + '" aria-selected="false" href="' + esc(e.u) + '"' + (pdf ? ' target="_blank" rel="noopener"' : '') + ' tabindex="-1">' +
      '<span class="sr-type" data-k="' + esc(e.k) + '">' + esc(e.k) + '</span>' +
      '<span><span class="sr-title">' + surligner(titre || e.t, q) + '</span><span class="sr-ctx">' + esc(ctx != null ? ctx : e.c) + (pdf ? ' · PDF' : '') + '</span></span></a></li>';
  }
  /* Lignes <li> de la liste de résultats (mêmes classes CSS que la recherche d'origine, plus sr-notion, sr-sous, sr-sugg). */
  function rendre(res) {
    var q = res.requete, h = '', n = 0;
    if (!IDX) return { html: '<li class="search-empty" role="presentation">Chargement…</li>', options: 0, statut: '' };
    if (!res.elements.length) {
      h = '<li class="search-empty" role="presentation">Aucun résultat pour <b>' + esc(q) + '</b>.' +
        (res.suggestion
          ? ' Essaie plutôt <button type="button" class="sr-sugg" data-suggestion="' + esc(res.suggestion) + '">' + esc(res.suggestion) + '</button>.'
          : ' Essaie un autre mot (« fonction », « vecteurs », « DS blanc »…).') + '</li>';
      return { html: h, options: 0, statut: 'Aucun résultat' + (res.suggestion ? '. Suggestion : ' + res.suggestion : '') };
    }
    if (res.vide) h += '<li class="search-empty" role="presentation">Accès rapide&nbsp;: <b>classes</b> et <b>jeux</b>. Tape un mot pour chercher partout&nbsp;: une notion, un chapitre, un document.</li>';
    if (res.corrige) h += '<li class="search-empty sr-corrige" role="presentation">Résultats pour <b>' + esc(res.corrige) + '</b>.</li>';
    res.elements.forEach(function (el) {
      if (el.genre === 'notion') {
        h += '<li class="sr-notion" role="presentation"><span class="sr-type" data-k="Notion">Notion</span><span><span class="sr-title">' + surligner(el.notion, q) + '</span><span class="sr-ctx">' + esc(el.domaine) + ' · ' + el.chapitres.length + ' chapitre' + (el.chapitres.length > 1 ? 's' : '') + '</span></span></li>';
        el.chapitres.forEach(function (c) { h += ligne(c, n++, '', true, c.c, String(c.t).replace(/\s*—\s*/, ' — ')); });
      } else h += ligne(el.entree, n++, q, false);
    });
    return { html: h, options: n, statut: n + (n > 1 ? ' résultats' : ' résultat') + (res.corrige ? ' pour ' + res.corrige : '') };
  }

  window.SigmaRecherche = {
    version: 1,
    charger: charger, preparer: preparer, pret: function () { return !!IDX; },
    chercher: chercher, rendre: rendre, classeDe: classeDe, norm: norm, surligner: surligner,
    _interne: { distance: distance, racine: racine, mots: mots, serre: serre, index: function () { return IDX; } }
  };
})();
