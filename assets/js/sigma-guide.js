/* =====================================================================
   Σ Sigma — PARCOURS GUIDÉ D'UN CHAPITRE (pilote : Seconde, chapitre 1)
   ---------------------------------------------------------------------
   Gabarit : _includes/parcours-guide.html ; données : _data/parcours.yml.
   Un élève seul, qui lit peu, doit pouvoir faire tout le chapitre :
     - frise de pastilles : faite = verte, en cours = animée, à venir = grise ;
     - UN gros bouton « Continuer » qui mène toujours à la prochaine chose à faire ;
     - consigne d'une ligne avec icône ;
     - récompense à chaque étape : pastille verte, son discret (réglage son du site,
       clé « sigma-fanfare »), phrase d'encouragement ;
     - progression mémorisée sur l'appareil (localStorage « sigma-guide-v1 », dans try/catch) ;
       « Continuer » reprend là où l'élève s'était arrêté.
   Types d'étape (attribut data-pg-type) :
     doc     documents PDF (data-pg-docs : [{t, h, c?, p?}]) : « Continuer » ouvre le document suivant
             (nouvel onglet) ; une fois tout ouvert, « Continuer » valide l'étape ;
     quiz    activité de quiz.js (flash, qcm_inter, trous, qcm_final) : « Continuer » l'ouvre ; l'étape est
             franchie à la fin de l'activité (événement « sigma-quiz-fin »), le QCM final à partir du seuil ;
     carnet  carnet guidé (data-pg-carnet) : ouvert dans un nouvel onglet ; franchi quand le carnet est terminé
             (bilan du carnet sur l'appareil) ou quand l'élève le confirme.
   Liens avec l'existant : les cases « J'ai compris le cours » (c), « Je me suis entraîné » (e), « J'ai vérifié
   mes acquis » (v) sont cochées quand les étapes cours, planches et DS blanc sont franchies (et inversement) ;
   les meilleurs scores de quiz déjà enregistrés (SigmaMemoire) comptent.
   ===================================================================== */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var R = doc.querySelector('[data-pg]');
  if (!R) return;
  var NB = ' ';
  var KEY = 'sigma-guide-v1', URL0 = R.getAttribute('data-pg-url'), SID = R.getAttribute('data-pg-sid');
  var SUIVANT = R.getAttribute('data-pg-suivant'), CLASSE = R.getAttribute('data-pg-classe');
  var T = {}; try { T = JSON.parse(R.querySelector('[data-pg-textes]').textContent); } catch (e) { T = { etapes: {}, encouragements: [] }; }
  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tous(sel, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(sel)); }
  function el(n, c, h) { var e = doc.createElement(n); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function json(s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } }

  /* ── État sur l'appareil ─────────────────────────────────────────── */
  function lireTout() { try { var d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function ecrire() { try { var d = lireTout(); d[URL0] = { s: S, t: Date.now() }; localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  var S = (lireTout()[URL0] || {}).s || {};

  var $titre = R.querySelector('[data-pg-titre]'), $cons = R.querySelector('[data-pg-consigne]'), $consT = R.querySelector('[data-pg-consigne-t]');
  var $consIco = $cons.querySelector('.pg-c-ico'), $go = R.querySelector('[data-pg-go]'), $goT = R.querySelector('[data-pg-go-t]');
  var $plus = R.querySelector('[data-pg-plus]'), $bravo = R.querySelector('[data-pg-bravo]'), $barre = R.querySelector('[data-pg-barre]');
  var $note = R.querySelector('[data-pg-note]'), $app = R.querySelector('[data-pg-app]'), $frise = R.querySelector('[data-pg-frise]');

  var E = tous('[data-pg-k]', R).map(function (li, i) {
    var a = li.querySelector('.pg-pastille');
    return { k: li.getAttribute('data-pg-k'), type: li.getAttribute('data-pg-type'), li: li, a: a, i: i,
      docs: json(li.getAttribute('data-pg-docs'), []), videos: json(li.getAttribute('data-pg-videos'), []),
      carnet: li.getAttribute('data-pg-carnet'), carnetId: li.getAttribute('data-pg-carnet-id'),
      cible: a.getAttribute('data-pg-cible'), nom: (T.etapes[li.getAttribute('data-pg-k')] || {}).nom || li.textContent.trim(),
      ico: li.querySelector('.pg-ico').innerHTML, sr: li.querySelector('[data-pg-etat]') };
  });
  if (!E.length) return;
  function etat(e) { return S[e.k] || (S[e.k] = { e: 'afaire', o: [] }); }
  function txt(e, cle) { return ((T.etapes || {})[e.k] || {})[cle] || ''; }

  /* ── Liens avec la mémoire du site ───────────────────────────────── */
  var M = window.SigmaMemoire || null;
  /* PROG : cases cochées quand l'étape est franchie ; LU : cases qui, cochées à la main, font franchir l'étape.
     « J'ai vérifié mes acquis » (v) ne fait jamais franchir le DS blanc. */
  var PROG = { cours: 'c', planches: 'e', ds: 'v' }, LU = { cours: 'c', planches: 'e' };
  function progBtn(k) { return doc.querySelector('.prog-btn[data-prog="' + PROG[k] + '"]'); }
  function seuilFinal() { return 9; }
  function synchroniser() {
    E.forEach(function (e) {
      var s = etat(e);
      if (s.e === 'fait') return;
      if (LU[e.k]) { var b = progBtn(e.k); if (b && b.getAttribute('aria-pressed') === 'true') s.e = 'fait'; }
      if (e.type === 'quiz' && M && M.quiz && SID) {
        var r = M.quiz.meilleur(SID, e.k);
        if (r && r.t > 0) {
          if (e.k === 'qcm_final') { if (r.b >= Math.min(seuilFinal(), r.t)) s.e = 'fait'; else s.e = 'essai'; }
          else s.e = 'fait';
        }
      }
      if (e.type === 'carnet' && carnetFini(e)) s.e = 'fait';
    });
  }
  function carnetTravail(e) {
    if (!e || !e.carnetId) return null;
    var cle = 'sigma-atelier-v1:' + e.carnetId, v = null;
    try { v = localStorage.getItem(cle); } catch (x) {}
    if (!v) { try { v = sessionStorage.getItem(cle); } catch (x) {} }
    return json(v, null);
  }
  function carnetFini(e) { var d = carnetTravail(e), b = d && d.bilan; return !!(b && b.total > 0 && b.reussies >= b.total); }
  /* exercices du carnet réussis avec aide, dont le jumeau n'est pas encore réussi seul (champ « consolider » de sigma-echelle.js) */
  function aConsolider() {
    var e = E.filter(function (x) { return x.type === 'carnet'; })[0], d = carnetTravail(e), n = 0;
    if (d && d.cellules) Object.keys(d.cellules).forEach(function (k) { if (d.cellules[k] && d.cellules[k].consolider) n++; });
    return { e: e, n: n };
  }
  /* une étape quiz absente du fichier (carte masquée par quiz.js) est retirée */
  function present(e) {
    if (e.type !== 'quiz') return true;
    var b = doc.querySelector('[data-qz-open="' + e.k + '"]'); if (!b) return false;
    var it = b.closest('[data-qz-item]'); return !(it && it.hidden);
  }

  /* ── Son discret (réglage « sigma-fanfare » du site) ─────────────── */
  var ac = null;
  function sonOn() { try { return localStorage.getItem('sigma-fanfare') !== '0'; } catch (e) { return true; } }
  function carillon(fort) {
    if (!sonOn()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var t = ac.currentTime, notes = fort ? [659.25, 830.61, 987.77, 1318.5] : [659.25, 987.77];
      notes.forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.12); g.gain.exponentialRampToValueAtTime(0.07, t + i * 0.12 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.45);
        o.connect(g); g.connect(ac.destination); o.start(t + i * 0.12); o.stop(t + i * 0.12 + 0.5);
      });
    } catch (e) {}
  }

  /* ── Peinture ────────────────────────────────────────────────────── */
  var sel = null;                       // étape choisie par l'élève sur la frise (sinon : la prochaine à faire)
  function visibles() { return E.filter(present); }
  function courante() {
    var V = visibles();
    if (sel) { var x = V.filter(function (e) { return e.k === sel; })[0]; if (x) return x; }
    for (var i = 0; i < V.length; i++) if (etat(V[i]).e !== 'fait') return V[i];
    return null;
  }
  function docSuivant(e) { var s = etat(e); for (var i = 0; i < e.docs.length; i++) if ((s.o || []).indexOf(i) < 0) return i; return -1; }
  function plural(n, m) { return n + ' ' + m + (n > 1 ? 's' : ''); }
  function lienPlus(h, t, ext, cls) {
    var a = el('a', 'pg-lien' + (cls ? ' ' + cls : ''), esc(t) + (ext ? '<span class="sr-only"> (nouvel onglet)</span>' : ''));
    a.href = h; if (ext) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function peindre() {
    var V = visibles(), n = V.length, faits = V.filter(function (e) { return etat(e).e === 'fait'; }).length, c = courante();
    E.forEach(function (e) { e.li.hidden = !present(e); });
    V.forEach(function (e, i) {
      var s = etat(e).e, li = e.li;
      li.classList.toggle('est-fait', s === 'fait');
      li.classList.toggle('est-cour', e === c);
      li.classList.toggle('est-essai', s === 'essai' || s === 'ouvert');
      if (e === c) e.a.setAttribute('aria-current', 'step'); else e.a.removeAttribute('aria-current');
      e.sr.textContent = ', étape ' + (i + 1) + ' sur ' + n + ' : ' + (s === 'fait' ? 'faite' : e === c ? 'en cours' : s === 'essai' ? 'à retenter' : 'à venir');
    });
    $barre.setAttribute('aria-valuemax', n); $barre.setAttribute('aria-valuenow', faits);
    $barre.setAttribute('aria-valuetext', plural(faits, 'étape') + ' sur ' + n);
    $barre.firstElementChild.style.width = (n ? Math.round(100 * faits / n) : 0) + '%';
    $note.textContent = faits ? plural(faits, 'étape') + ' sur ' + n + ' franchie' + (faits > 1 ? 's' : '') + '. Sans compte : tout reste sur cet appareil.' : 'Sans compte : ta progression reste sur cet appareil.';
    var K = aConsolider();
    if (K.e) {
      K.e.li.classList.toggle('est-consolider', K.n > 0);
      if (K.n > 0) K.e.sr.textContent += ', ' + K.n + ' exercice' + (K.n > 1 ? 's' : '') + ' à consolider';
    }
    $plus.innerHTML = ''; $plus.hidden = true;
    $go.removeAttribute('target'); $go.removeAttribute('rel'); delete $go.dataset.pgAction;
    /* Avant le DS blanc (ou en fin de chapitre) : « Continuer » propose d'abord les jumeaux en attente */
    if (K.n > 0 && K.e && !sel && (!c || c.k === 'ds') && S._plusTard !== K.n) {
      V.forEach(function (e) { e.li.classList.toggle('est-cour', e === K.e); if (e === K.e) e.a.setAttribute('aria-current', 'step'); else e.a.removeAttribute('aria-current'); });
      $titre.textContent = (c ? 'Avant le DS blanc' : 'Pour finir') + NB + ': consolide';
      $consIco.innerHTML = K.e.ico;
      $consT.textContent = 'Refais sans aide ' + (K.n > 1 ? 'les ' + K.n + ' exercices jumeaux' : 'l\'exercice jumeau') + ' du carnet';
      $goT.textContent = 'Continuer';
      $go.href = K.e.carnet + '#consolider'; $go.target = '_blank'; $go.rel = 'noopener'; $go.dataset.pgAction = 'consolider';
      var pt = el('button', 'pg-lien', c ? 'Plus tard : passer au DS blanc' : 'Plus tard'); pt.type = 'button';
      pt.addEventListener('click', function () { S._plusTard = K.n; ecrire(); peindre(); $go.focus(); });
      $plus.appendChild(pt); $plus.hidden = false;
      return;
    }
    if (!c) {
      $titre.textContent = 'Chapitre bouclé, bravo' + NB + '!';
      $consIco.innerHTML = R.querySelector('.pg-coche').innerHTML;
      $consT.textContent = 'Toutes les étapes sont faites. Tu peux viser un meilleur score, ou passer à la suite.';
      $goT.textContent = SUIVANT ? 'Chapitre suivant' : CLASSE ? 'Retour à la classe' : 'Revoir le cours';
      $go.href = SUIVANT || CLASSE || '#comprendre';
      return;
    }
    var s = etat(c), num = V.indexOf(c) + 1;
    $titre.textContent = (faits ? 'Étape ' + num + ' sur ' + n : 'Commence ici') + NB + ': ' + c.nom;
    $consIco.innerHTML = c.ico;
    $goT.textContent = 'Continuer';
    var ligne = txt(c, 'faire'), action = 'cible', href = c.cible, plus = [];
    if (c.type === 'doc') {
      var j = docSuivant(c);
      if (j >= 0) {
        var d = c.docs[j];
        ligne = j > 0 ? 'Continue avec' + NB + ': ' + d.t : txt(c, 'faire');
        if (d.p) ligne += ' (' + plural(d.p, 'page') + ')';
        action = 'doc'; href = d.h; $go.dataset.pgDoc = j;
        if (j > 0) plus.push(lienPlus(c.docs[j - 1].h, 'Rouvrir : ' + c.docs[j - 1].t, true));
      } else {
        ligne = txt(c, 'fini') || 'Fini ? Touche « Continuer »';
        action = 'fait'; href = '#';
        c.docs.forEach(function (d) {
          plus.push(lienPlus(d.h, 'Rouvrir : ' + d.t, true));
          if (d.c) plus.push(lienPlus(d.c, 'Corrigé : ' + d.t, true, 'pg-lien--corr'));
        });
      }
      c.videos.forEach(function (v) { plus.push(lienPlus(v.h, '▶ Regarde la vidéo' + (v.d ? ' (' + v.d + ')' : '') + NB + ': ' + v.t, true, 'pg-lien--video')); });
    } else if (c.type === 'quiz') {
      action = 'quiz';
      if (s.e === 'essai' && txt(c, 'encore')) ligne = txt(c, 'encore');
    } else if (c.type === 'carnet') {
      if (s.e === 'ouvert') { ligne = txt(c, 'fini'); action = 'fait'; href = '#'; plus.push(lienPlus(c.carnet, 'Rouvrir le carnet', true)); }
      else { action = 'carnet'; href = c.carnet; }
    }
    $consT.textContent = ligne;
    $go.href = href; $go.dataset.pgAction = action;
    if (action === 'doc' || action === 'carnet') { $go.target = '_blank'; $go.rel = 'noopener'; }
    plus.push(lienPlus(c.cible, 'Voir dans la page', false, 'pg-lien--page'));
    plus.forEach(function (a) { $plus.appendChild(a); });
    $plus.hidden = !plus.length;
  }

  /* ── Récompense ──────────────────────────────────────────────────── */
  var annonceT = null;
  function bravo(e) {
    var V = visibles(), fin = V.every(function (x) { return etat(x).e === 'fait'; });
    var enc = T.encouragements || [], ph = enc.length ? enc[Math.floor(Math.random() * enc.length)] : 'Bravo' + NB + '!';
    var suiv = courante();
    $bravo.innerHTML = '<span class="pg-bravo-ic" aria-hidden="true">★</span><span><b>' + esc(txt(e, 'bravo') || ph) + '</b> ' + esc(fin ? 'Tout le chapitre est fait' + NB + '!' : ph + (suiv ? ' Prochaine étape' + NB + ': ' + suiv.nom + '.' : '')) + '</span>';
    $bravo.classList.remove('is-on'); void $bravo.offsetWidth; $bravo.classList.add('is-on');
    e.li.classList.remove('vient-de-finir'); void e.li.offsetWidth; e.li.classList.add('vient-de-finir');
    carillon(fin);
    clearTimeout(annonceT); annonceT = setTimeout(function () { e.li.classList.remove('vient-de-finir'); }, 1600);
    proposerAppareil();
  }
  function valider(e) {
    var s = etat(e); if (s.e === 'fait') return;
    s.e = 'fait'; s.t = Date.now(); sel = null; ecrire();
    if (PROG[e.k]) { var b = progBtn(e.k); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }
    peindre(); bravo(e);
    var c = courante(); if (c) faireVoir(c);
  }
  function faireVoir(e) {
    /* la pastille courante reste visible dans la frise (défilement horizontal sur téléphone) */
    try {
      var f = $frise, li = e.li, g = li.offsetLeft - f.clientWidth / 2 + li.clientWidth / 2;
      if (f.scrollWidth > f.clientWidth) f.scrollTo({ left: Math.max(0, g), behavior: reduit ? 'auto' : 'smooth' });
    } catch (x) {}
  }

  /* ── Appareil : choix proposé une fois, après la première étape ──── */
  function proposerAppareil() {
    if (!$app || !M || !M.appareil || M.appareil.mode() !== null) return;
    $app.hidden = false;
  }
  if ($app) $app.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-pg-mode]'); if (!b || !M) return;
    M.appareil.choisir(b.getAttribute('data-pg-mode')); $app.hidden = true; ecrire();
    $bravo.textContent = b.getAttribute('data-pg-mode') === 'lycee' ? 'Ordinateur du lycée : ta progression s\'effacera à la fermeture du navigateur.' : 'C\'est noté : ta progression reste sur cet appareil.';
    $go.focus();
  });

  /* ── Actions ─────────────────────────────────────────────────────── */
  var quizDe = null;                    // étape quiz lancée depuis le parcours
  function ouvrirQuiz(e) {
    var b = doc.querySelector('[data-qz-open="' + e.k + '"]');
    if (!b) return false;
    quizDe = e; b.click();               // sigma-parcours.js charge quiz.js au premier appui puis rejoue l'appui
    return true;
  }
  $go.addEventListener('click', function (ev) {
    var c = courante(), a = $go.dataset.pgAction;
    if (!c) return;
    if (a === 'doc') {
      var s = etat(c), j = +$go.dataset.pgDoc;
      if (!s.o) s.o = [];
      if (s.o.indexOf(j) < 0) s.o.push(j);
      if (s.e === 'afaire') s.e = 'ouvert';
      ecrire(); setTimeout(peindre, 60);             // le lien s'ouvre (nouvel onglet), puis la consigne change
    } else if (a === 'carnet') {
      etat(c).e = 'ouvert'; ecrire(); setTimeout(peindre, 60);
    } else if (a === 'fait') {
      ev.preventDefault(); valider(c);
    } else if (a === 'quiz') {
      ev.preventDefault();
      if (!ouvrirQuiz(c)) location.hash = c.cible;
    }
  });
  E.forEach(function (e) {
    e.a.addEventListener('click', function (ev) {
      ev.preventDefault();
      sel = e.k; peindre();
      var s = etat(e).e;
      $bravo.textContent = 'Étape choisie' + NB + ': ' + e.nom + (s === 'fait' ? ' (déjà faite : tu peux la refaire).' : '.') + ' Touche « Continuer ».';
      $go.focus({ preventScroll: true });
      try { $go.scrollIntoView({ block: 'nearest', behavior: reduit ? 'auto' : 'smooth' }); } catch (x) {}
    });
  });

  /* Fin d'une activité de quiz : l'étape est franchie (le QCM final, à partir du seuil). La récompense
     s'affiche à la fermeture de la fenêtre du quiz. */
  var enAttente = null;
  window.addEventListener('sigma-quiz-fin', function (ev) {
    var d = ev.detail || {}; if (SID && d.sid !== SID) return;
    var e = E.filter(function (x) { return x.k === d.act; })[0]; if (!e) return;
    var s = etat(e);
    if (e.k === 'qcm_final' && d.seul < Math.min(seuilFinal(), d.total)) { if (s.e !== 'fait') { s.e = 'essai'; ecrire(); } return; }
    if (s.e !== 'fait') enAttente = e;
  });
  if ('MutationObserver' in window) {
    var ouvert = body.classList.contains('qz-open');
    new MutationObserver(function () {
      var o = body.classList.contains('qz-open'); if (o === ouvert) return; ouvert = o;
      if (!o) {
        if (enAttente) { var e = enAttente; enAttente = null; valider(e); } else peindre();
        if (quizDe) { quizDe = null; setTimeout(function () { $go.focus({ preventScroll: true }); }, 0); }
      }
    }).observe(body, { attributes: true, attributeFilter: ['class'] });
    var mo = new MutationObserver(function () { peindre(); });
    tous('[data-qz-item]').forEach(function (x) { mo.observe(x, { attributes: true, attributeFilter: ['hidden'] }); });
  }
  /* retour sur l'onglet (document lu, carnet terminé dans l'autre onglet) */
  function retour() {
    E.forEach(function (e) { if (e.type === 'carnet' && etat(e).e !== 'fait' && carnetFini(e)) { valider(e); } });
    peindre();
  }
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) retour(); });
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) retour(); });
  /* une case « J'ai compris le cours »… cochée à la main fait franchir l'étape correspondante */
  doc.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.prog-btn'); if (!b) return;
    setTimeout(function () {
      Object.keys(LU).forEach(function (k) {
        var e = E.filter(function (x) { return x.k === k; })[0];
        if (e && LU[k] === b.getAttribute('data-prog') && b.getAttribute('aria-pressed') === 'true' && etat(e).e !== 'fait') valider(e);
      });
    }, 0);
  });

  R.classList.add('pg--js');
  synchroniser(); ecrire(); peindre();
  var c0 = courante(); if (c0) setTimeout(function () { faireVoir(c0); }, 50);
})();
