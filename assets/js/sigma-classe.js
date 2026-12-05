/* =====================================================================
   Σ Sigma — CARTES DE PROGRESSION DES PAGES DE CLASSE (lot D4)
   ---------------------------------------------------------------------
   Remplit, sur une page de classe (_includes/chapter-list.html) et sur
   la page « Toutes les classes », l'état de chaque carte à partir de la
   mémoire locale : anneau à un segment par étape, mention d'état,
   bilan de la classe et bouton « Continuer ».

   Source des données : window.SigmaMemoire (assets/js/sigma-memoire.js,
   lot F1) quand le gabarit du site l'a chargé. À défaut, lecture seule
   des deux clés historiques (sigma-progression-v1, sigma-passeport-v1).
   Ce fichier ne charge pas lui-même la mémoire, n'écrit rien dans le
   stockage, n'émet aucune requête et ne manipule aucune donnée
   personnelle.

   Étapes d'un chapitre (attribut data-sc-etapes de la carte) :
     c  Comprendre   e  S'entraîner   v  Vérifier : cases cochées dans le chapitre ;
     j  Jouer : au moins un jeu Sigma Arcade du chapitre (data-sc-jeux) a été joué.
   data-sc-alias : anciennes adresses du même chapitre (classes fusionnées),
   dont la progression déjà enregistrée reste comptée.
   ===================================================================== */
(function () {
  'use strict';
  var doc = document, win = window;
  var K_CH = 'sigma-progression-v1', K_PP = 'sigma-passeport-v1';

  /* ---------------- lecture de la mémoire ---------------- */
  function brut(cle) {
    var o = null;
    [win.localStorage, win.sessionStorage].forEach(function (st) {
      try { var v = JSON.parse(st.getItem(cle)); if (v && typeof v === 'object') o = o ? fusion(o, v) : v; } catch (e) {}
    });
    return o;
  }
  function fusion(a, b) {                      // repli sans le module : réunion des deux stockages
    ['ch', 'games'].forEach(function (k) {
      if (!b[k]) return; a[k] = a[k] || {};
      Object.keys(b[k]).forEach(function (u) { if (!a[k][u]) a[k][u] = b[k][u]; });
    });
    if (!a.last && b.last) a.last = b.last;
    return a;
  }
  function lire() {
    var M = win.SigmaMemoire, P = null, G = null;
    try { if (M) { P = M.chapitres.lire(); G = M.medailles.lire(); } } catch (e) { P = G = null; }
    if (!P) P = brut(K_CH);
    if (!G) G = brut(K_PP);
    P = P && typeof P === 'object' ? P : {}; G = G && typeof G === 'object' ? G : {};
    return { ch: P.ch || {}, last: P.last || null, jeux: G.games || {} };
  }

  /* ---------------- état d'une carte ---------------- */
  function mots(s) { return String(s || '').split(/\s+/).filter(Boolean); }
  function jeuJoue(r) {
    if (!r || typeof r !== 'object') return false;
    var k, o;
    o = r.levels; if (o) for (k in o) if (o[k] > 0) return true;
    o = r.pct; if (o) for (k in o) if (o[k] > 0) return true;
    o = r.finals; if (o) for (k in o) if (o[k]) return true;
    return !!r.final;
  }
  function etatCarte(carte, D) {
    var urls = [carte.getAttribute('data-sc-url')].concat(mots(carte.getAttribute('data-sc-alias')));
    var etapes = mots(carte.getAttribute('data-sc-etapes'));
    var fait = {}, vu = false, t = 0;
    urls.forEach(function (u) {
      var r = D.ch[u]; if (!r) return;
      vu = true; if (r.t > t) t = r.t;
      ['c', 'e', 'v'].forEach(function (k) { if (r[k]) fait[k] = true; });
    });
    if (etapes.indexOf('j') >= 0) mots(carte.getAttribute('data-sc-jeux')).forEach(function (s) { if (jeuJoue(D.jeux[s])) fait.j = true; });
    var n = 0; etapes.forEach(function (k) { if (fait[k]) n++; });
    return { urls: urls, etapes: etapes, fait: fait, n: n, total: etapes.length, vu: vu || n > 0, t: t };
  }
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  function peindreCarte(carte, e) {
    carte.querySelectorAll('[data-sc-seg]').forEach(function (c) {
      c.classList.toggle('est-fait', !!e.fait[c.getAttribute('data-sc-seg')]);
    });
    var fini = e.total > 0 && e.n === e.total;
    carte.classList.toggle('est-fait', fini);
    /* États : ouvert (chapitre consulté, aucune étape cochée), commencé (au moins une étape), terminé. */
    carte.classList.toggle('est-ouvert', e.vu && e.n === 0);
    carte.classList.toggle('est-commence', e.n > 0 && !fini);
    var etat = carte.querySelector('[data-sc-etat]'), dit = carte.querySelector('[data-sc-dit]');
    var txt = '';
    if (fini) txt = 'Terminé';
    else if (e.n > 0) txt = 'Commencé · ' + e.n + ' sur ' + e.total;
    else if (e.vu) txt = 'Ouvert';
    if (etat) {
      etat.hidden = !txt;
      etat.className = 'cl-carte__etat' + (fini ? ' s-pastille s-pastille--reussite' : e.n > 0 ? ' est-commence' : '');
      etat.textContent = '';
      if (fini) { var g = doc.getElementById('cl-gabarit-coche'); if (g && g.content) etat.appendChild(g.content.cloneNode(true)); etat.appendChild(doc.createTextNode(' ')); }
      etat.appendChild(doc.createTextNode(txt));
    }
    if (dit) dit.textContent = fini ? ', terminé' : e.n > 0 ? ', ' + pluriel(e.n, 'étape') + ' sur ' + e.total + ' faite' + (e.n > 1 ? 's' : '') : e.vu ? ', ouvert, aucune étape cochée' : '';
  }

  /* ---------------- page d'une classe ---------------- */
  function peindreClasse(D) {
    var cartes = [].slice.call(doc.querySelectorAll('.cl-carte[data-sc-url]'));
    if (!cartes.length) return;
    var fait = 0, total = 0, suite = null, enCours = null, premiere = null, dernier = null;
    cartes.forEach(function (carte) {
      var e = etatCarte(carte, D);
      peindreCarte(carte, e);
      fait += e.n; total += e.total;
      var fini = e.n === e.total;
      if (!fini && !premiere && !e.vu) premiere = carte;
      if (!fini && e.vu && (!enCours || e.t > enCours.t)) enCours = { carte: carte, t: e.t };
      if (!fini && D.last && e.urls.indexOf(D.last) >= 0) dernier = carte;
    });
    suite = dernier || (enCours && enCours.carte) || premiere;
    var racine = doc.querySelector('.cl'); if (racine) racine.setAttribute('data-sc-pret', '');
    var bilan = doc.querySelector('[data-sc-bilan]'); if (!bilan) return;
    if (!total) { bilan.hidden = true; return; }
    var pc = Math.round(100 * fait / total);
    if (fait > 0 && pc === 0) pc = 1;
    if (fait < total && pc === 100) pc = 99;
    var txt = bilan.querySelector('[data-sc-bilan-txt]'), barre = bilan.querySelector('[data-sc-bilan-barre]'),
        arc = bilan.querySelector('[data-sc-bilan-arc]'), lien = bilan.querySelector('[data-sc-bilan-suite]'),
        pb = bilan.querySelector('[role="progressbar"]');
    if (txt) txt.textContent = fait === 0 ? '· à toi de jouer : coche ta première étape'
      : fait === total ? '· ' + total + ' étapes sur ' + total + ', tout est terminé. Bravo !'
      : '· ' + pluriel(fait, 'étape') + ' sur ' + total + ' (' + pc + ' %)';
    if (barre) barre.style.width = pc + '%';
    if (arc) arc.style.strokeDasharray = pc + ' 100';
    if (pb) pb.setAttribute('aria-valuenow', pc);
    bilan.classList.toggle('est-fait', fait === total);
    if (lien) {
      if (suite) {
        var a = suite.querySelector('.s-carte__lien'), lib = suite.querySelector('.cl-carte__lib');
        lien.href = a ? a.getAttribute('href') : '#t-chapitres';
        lien.textContent = (suite === premiere ? (fait === 0 ? 'Commencer' : 'Continuer') : 'Reprendre')
          + ' : ' + (lib ? lib.textContent.trim().toLowerCase() : 'la suite');
        lien.hidden = false; lien.classList.remove('est-reserve'); lien.removeAttribute('tabindex'); lien.removeAttribute('aria-hidden');
      } else lien.hidden = true;
    }
    bilan.hidden = false;
  }

  /* ---------------- page « Toutes les classes » ---------------- */
  function peindreListe(D) {
    doc.querySelectorAll('[data-sc-resume]').forEach(function (carte) {
      var prefixes = mots(carte.getAttribute('data-sc-resume')), vus = {}, etapes = 0, ici = false;
      Object.keys(D.ch).forEach(function (u) {
        var m = /^(\/classes\/[a-z0-9-]+\/)chapitre(\d+)\/$/.exec(u); if (!m || prefixes.indexOf(m[1]) < 0) return;
        var r = D.ch[u] || {}; vus[m[2]] = (vus[m[2]] || 0) | (r.c ? 1 : 0) | (r.e ? 2 : 0) | (r.v ? 4 : 0);
        if (u === D.last) ici = true;
      });
      var n = Object.keys(vus).length;
      Object.keys(vus).forEach(function (k) { var b = vus[k]; etapes += (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1); });
      var z = carte.querySelector('[data-sc-resume-txt]'); if (!z) return;
      /* Même règle que les cartes de chapitre : chapitres seulement ouverts → « Ouvert » ; dès une étape cochée → « En cours ». */
      z.hidden = !n;
      z.textContent = n ? (ici ? 'Reprendre' : etapes ? 'En cours' : 'Ouvert') + (etapes ? ' · ' + pluriel(etapes, 'étape') + ' cochée' + (etapes > 1 ? 's' : '') : '') : '';
      z.classList.toggle('s-pastille--action', etapes > 0);
      carte.classList.toggle('est-ouvert', n > 0 && !etapes);
      carte.classList.toggle('est-commence', etapes > 0);
    });
  }

  function peindre() { var D = lire(); peindreClasse(D); peindreListe(D); }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', peindre); else peindre();
  win.addEventListener('pageshow', function (ev) { if (ev.persisted) peindre(); });
  win.addEventListener('sigma-memoire', peindre);
  win.addEventListener('storage', function (ev) { if (!ev.key || ev.key === K_CH || ev.key === K_PP) peindre(); });
})();
