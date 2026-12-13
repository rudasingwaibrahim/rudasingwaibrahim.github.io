/* =====================================================================
   Σ Sigma — BANDEAU « JE RÉVISE CE CHAPITRE » (lot D3 du plan « hall of fame »)
   ---------------------------------------------------------------------
   Chargé par _includes/cours-cards.html, après /assets/js/sigma-memoire.js
   (lot F1), seule source de l'état affiché : aucun stockage propre, aucun
   compte, aucune requête vers l'extérieur.

   1. Quiz à la demande. quiz.js (adresse dans l'attribut data-quiz-js de
      .chap) n'est plus chargé à l'ouverture de la page : il l'est quand une
      carte de quiz approche de l'écran, au survol, au focus ou au premier
      appui. Le fichier chN.json, KaTeX et les encouragements ne sont donc
      demandés que si l'élève va vers un quiz.

   2. Bandeau (section [data-pc]). Les maillons sont écrits par le gabarit
      (uniquement ceux dont la ressource existe) ; ce script peint leur état :
        cours      étape « J'ai compris le cours »          chapitres.etat(url).c
        flash      meilleur score des questions flash       quiz.meilleur(sid, 'flash')
        jeu        meilleure médaille des jeux du chapitre  medailles.du(jeu)
        qcm_final  meilleur score du QCM final              quiz.meilleur(sid, 'qcm_final')
        ds         étape « J'ai vérifié mes acquis »        chapitres.etat(url).v
      Un quiz est « réussi » à partir de 75 % (9/12 au QCM final, seuil de
      quiz.js) ; en dessous, il est « à revoir » et reste la prochaine étape.
      La prochaine étape est le premier maillon non franchi, dans l'ordre.
      Un maillon dont la carte a été masquée par quiz.js (activité absente
      du fichier) est retiré du bandeau.

   3. Appareil. Dès la première étape cochée ou le premier quiz terminé, si
      l'appareil n'a jamais été choisi, le choix « Mon téléphone / Ordinateur
      du lycée » est proposé (SigmaMemoire.appareil.choisir). En mode lycée,
      « Changer d'élève » remet tout à zéro (SigmaMemoire.appareil.changerEleve).

   Mise à jour : appui sur une case d'étape, fermeture d'un quiz, retour sur
   la page (jeu terminé dans un autre onglet), événement « sigma-memoire ».
   ===================================================================== */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var chap = doc.querySelector('.chap[data-chap-url]');
  if (!chap) return;
  var NB = ' ';
  function tous(sel, racine) { return Array.prototype.slice.call((racine || doc).querySelectorAll(sel)); }
  function el(nom, cls, txt) { var e = doc.createElement(nom); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ── 1. quiz.js à la demande ─────────────────────────────────────── */
  var QJS = chap.getAttribute('data-quiz-js');
  var qEtat = 0, qFile = [];                       // 0 : non chargé ; 1 : en cours ; 2 : prêt
  /* Prêt aussi si quiz.js a été chargé par ailleurs (sa fenêtre .qz-dialog existe) : jamais deux chargements. */
  function quizPret() { if (qEtat !== 2 && doc.querySelector('.qz-dialog')) qEtat = 2; return qEtat === 2; }
  function chargerQuiz(suite) {
    if (!QJS) return;
    if (quizPret()) { if (suite) suite(); return; }
    if (suite) qFile.push(suite);
    if (qEtat === 1) return;
    qEtat = 1;
    var s = doc.createElement('script'); s.src = QJS;
    s.onload = function () {
      qEtat = 2;
      var f = qFile; qFile = [];
      f.forEach(function (g) { try { g(); } catch (e) {} });
      planifier(false);                            // quiz.js peut masquer des cartes : le bandeau suit
    };
    s.onerror = function () { qEtat = 0; qFile = []; if (s.parentNode) s.parentNode.removeChild(s); };
    doc.head.appendChild(s);
  }
  if (QJS) {
    /* Premier appui avant le chargement : on charge, puis on rejoue l'appui. */
    doc.addEventListener('click', function (e) {
      if (quizPret() || !e.target.closest) return;
      var b = e.target.closest('[data-qz-open]');
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      chargerQuiz(function () { b.click(); });
    }, true);
    /* Approche : survol, focus, toucher. */
    ['pointerover', 'focusin', 'touchstart'].forEach(function (ev) {
      doc.addEventListener(ev, function (e) {
        if (quizPret() || !e.target.closest) return;
        if (e.target.closest('[data-qz-open], [data-pc-quiz]') || (cible && cible.quiz && e.target.closest('[data-pc-go]'))) chargerQuiz();
      }, { passive: true });
    });
    /* Défilement : les cartes de quiz approchent de l'écran. */
    var cibles = tous('.qz-shortcut, [data-qz-block]', chap);
    if ('IntersectionObserver' in window && cibles.length) {
      var io = new IntersectionObserver(function (en) {
        if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); chargerQuiz(); }
      }, { rootMargin: '700px 0px' });
      cibles.forEach(function (c) { io.observe(c); });
    } else {
      setTimeout(function () { chargerQuiz(); }, 1500);
    }
  }
  function boutonQuiz(act) {
    var bs = tous('[data-qz-open="' + act + '"]', chap).filter(function (b) { var i = b.closest('[data-qz-item]'); return !(i && i.hidden); });
    return bs[0] || null;
  }
  var cible = null;                                // maillon visé par le bouton principal du bandeau
  var retour = null;                               // élément à qui rendre le focus à la fermeture d'un quiz lancé du bandeau
  function ouvrirQuiz(act, depuis) {
    var b = boutonQuiz(act); if (!b) return false;
    retour = depuis || null;
    chargerQuiz(function () { b.click(); });
    return true;
  }

  /* ── 2. Bandeau ──────────────────────────────────────────────────── */
  var M = window.SigmaMemoire;
  var pc = chap.querySelector('[data-pc]');
  if (!pc || !M) return;

  var url = chap.getAttribute('data-chap-url');
  var SID = pc.getAttribute('data-pc-sid');
  var JEUX = (pc.getAttribute('data-pc-jeux') || '').split(',').filter(Boolean);
  var UNITE = pc.getAttribute('data-pc-unite') || 'chapitre';
  var SUIVANT = pc.getAttribute('data-pc-suivant'), CLASSE = pc.getAttribute('data-pc-classe');
  var SEUIL = 0.75;
  var RANGS = [['platine', 'Platine obtenu'], ['or', 'Or obtenu'], ['argent', 'Argent obtenu'], ['bronze', 'Bronze obtenu']];

  var $titre = pc.querySelector('[data-pc-titre]'), $note = pc.querySelector('[data-pc-note]');
  var $go = pc.querySelector('[data-pc-go]'), $goT = pc.querySelector('[data-pc-go-t]');
  var $barre = pc.querySelector('[data-pc-barre]'), $annonce = pc.querySelector('[data-pc-annonce]');
  var $app = pc.querySelector('[data-pc-app]'), $pied = pc.querySelector('[data-pc-pied]');
  var maillons = tous('[data-pc-m]', pc).map(function (li) {
    var e = li.querySelector('[data-pc-etat]');
    return { li: li, k: li.getAttribute('data-pc-m'), nom: li.getAttribute('data-pc-nom') || '', a: li.querySelector('a'), etat: e,
      repos: e ? (e.getAttribute('data-pc-repos') || e.textContent) : '', quiz: li.getAttribute('data-pc-quiz'), direct: li.getAttribute('data-pc-direct') };
  });
  if (!maillons.length || !$titre || !$go) return;

  function present(m) { return !m.quiz || !!boutonQuiz(m.quiz); }
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  /* État réel de chaque maillon présent, lu dans la mémoire locale. */
  function lire() {
    var rec = M.chapitres.etat(url) || {};
    return maillons.filter(present).map(function (m) {
      var e = { m: m, fait: false, cls: '', txt: m.repos, essai: false }, r;
      if (m.k === 'cours') { e.fait = !!rec.c; e.txt = e.fait ? 'lu' : 'à lire'; if (e.fait) e.cls = 'est-fait'; }
      else if (m.k === 'flash' || m.k === 'qcm_final') {
        r = SID ? M.quiz.meilleur(SID, m.k) : null;
        if (r && r.t > 0) {
          e.essai = true; e.fait = r.b / r.t >= SEUIL;
          e.txt = r.b + '/' + r.t + ' · ' + (e.fait ? 'réussi' : 'à revoir'); e.cls = e.fait ? 'est-fait' : 'est-revoir';
        } else e.txt = 'à faire';
      }
      else if (m.k === 'jeu') {
        var rang = -1;
        JEUX.forEach(function (j) {
          var d = M.medailles.du(j);
          RANGS.forEach(function (t, i) { if (d[t[0]] && (rang < 0 || i < rang)) rang = i; });
        });
        if (rang >= 0) { e.fait = true; e.txt = RANGS[rang][1]; e.cls = 'est-medaille'; } else e.txt = 'à jouer';
      }
      else if (m.k === 'ds') { e.fait = !!rec.v; if (e.fait) { e.txt = 'acquis vérifiés'; e.cls = 'est-fait'; } }
      return e;
    });
  }

  var empreinte = null;                            // dernier état peint (pour n'annoncer que les changements)
  function peindre(annoncer) {
    var E = lire(), n = E.length, faits = E.filter(function (e) { return e.fait; }).length;
    var suiv = null; E.forEach(function (e) { if (!suiv && !e.fait) suiv = e; });
    maillons.forEach(function (m) { m.li.hidden = !present(m); });
    E.forEach(function (e) {
      var li = e.m.li;
      li.classList.remove('est-fait', 'est-revoir', 'est-medaille', 'est-suivant');
      if (e.cls) li.classList.add(e.cls);
      if (e === suiv) { li.classList.add('est-suivant'); e.m.a.setAttribute('aria-current', 'step'); } else e.m.a.removeAttribute('aria-current');
      if (e.m.etat && e.m.etat.textContent !== e.txt) e.m.etat.textContent = e.txt;
    });
    var titre, note, lib, href;
    if (suiv) {
      titre = 'Prochaine étape' + NB + ': ' + suiv.m.nom + (suiv.essai ? ', nouvel essai' : '');
      lib = faits || suiv.essai ? 'Continuer' : 'Commencer';
      href = suiv.m.direct || suiv.m.a.getAttribute('href');
      if (!faits) note = suiv.essai ? 'Un nouvel essai, et le score monte.' : pluriel(n, 'étape') + ', à ton rythme.';
      else note = pluriel(faits, 'étape') + ' sur ' + n + ' franchie' + (faits > 1 ? 's' : '') + '. ' + (suiv.essai ? 'Un nouvel essai, et le score monte.' : 'Continue sur ta lancée.');
    } else {
      titre = (UNITE === 'thème' ? 'Thème' : 'Chapitre') + ' bouclé, bravo' + NB + '!';
      note = n === 1 ? 'L\'étape est franchie. Tu peux passer à la suite.' : 'Les ' + n + ' étapes sont franchies. Tu peux viser un meilleur score, ou passer à la suite.';
      if (SUIVANT) { lib = (UNITE === 'thème' ? 'Thème' : 'Chapitre') + ' suivant'; href = SUIVANT; }
      else if (CLASSE) { lib = 'Retour à la classe'; href = CLASSE; }
      else { lib = 'Revoir le cours'; href = '#comprendre'; }
    }
    cible = suiv ? suiv.m : null;
    if ($titre.textContent !== titre) $titre.textContent = titre;
    if ($note && $note.textContent !== note) $note.textContent = note;
    if ($goT && $goT.textContent !== lib) $goT.textContent = lib;
    if ($go.getAttribute('href') !== href) $go.setAttribute('href', href);
    if ($barre) {
      $barre.setAttribute('aria-valuemax', n); $barre.setAttribute('aria-valuenow', faits);
      $barre.setAttribute('aria-valuetext', pluriel(faits, 'étape') + ' sur ' + n);
      $barre.style.setProperty('--pc-v', (n ? Math.round(100 * faits / n) : 0) + '%');
    }
    var emp = E.map(function (e) { return e.m.k + ':' + (e.fait ? 1 : 0); }).join(',');
    if (annoncer && $annonce && empreinte !== null && emp !== empreinte) {
      var avant = {}; empreinte.split(',').forEach(function (x) { var p = x.split(':'); avant[p[0]] = p[1]; });
      var gagne = E.filter(function (e) { return e.fait && avant[e.m.k] === '0'; });
      if (gagne.length) $annonce.textContent = 'Étape franchie' + NB + ': ' + gagne.map(function (e) { return e.m.nom; }).join(', ') + '. ' + titre + '.';
      else $annonce.textContent = titre + '.';
    }
    empreinte = emp;
    return E;
  }

  /* ── 3. Appareil ─────────────────────────────────────────────────── */
  function aProgresse(E) {
    var rec = M.chapitres.etat(url) || {};
    return !!(rec.c || rec.e || rec.v) || E.some(function (e) { return e.essai; });
  }
  function lien(txt, fn) { var b = el('button', 'pc-lien', txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function pied(confirmer) {
    if (!$pied) return;
    var mode = M.appareil.mode();
    while ($pied.firstChild) $pied.removeChild($pied.firstChild);
    if (confirmer) {
      $pied.appendChild(el('span', '', 'Tout effacer pour l\'élève suivant' + NB + '?'));
      var oui = lien('Oui, changer d\'élève', function () { M.appareil.changerEleve(); });
      $pied.appendChild(oui);
      $pied.appendChild(lien('Annuler', function () { pied(false); var b = $pied.querySelector('[data-pc-eleve]'); if (b) b.focus(); }));
      oui.focus();
      return;
    }
    if (mode === 'lycee') {
      $pied.appendChild(el('span', '', 'Ordinateur du lycée.'));
      $pied.appendChild(lien('Modifier', function () { montrerChoix(null, true); }));
      var ce = lien('Changer d\'élève', function () { pied(true); }); ce.setAttribute('data-pc-eleve', '');
      $pied.appendChild(ce);
    } else if (mode === 'perso') {
      $pied.appendChild(el('span', '', 'Progression gardée sur cet appareil.'));
      $pied.appendChild(lien('Modifier', function () { montrerChoix(null, true); }));
    } else if (aProgresse(lire())) {
      $pied.appendChild(el('span', '', 'Sans compte.'));
      $pied.appendChild(lien('Choisir mon appareil', function () { montrerChoix(null, true); }));
    } else {
      $pied.appendChild(el('span', '', 'Sans compte' + NB + ': tout reste sur cet appareil.'));
    }
  }
  var ancre = null;                                // case d'étape sous laquelle le choix est affiché
  function montrerChoix(sous, focus) {
    if (!$app) return;
    ancre = sous || null;
    if (sous && sous.parentNode) { sous.parentNode.insertBefore($app, sous.nextSibling); $app.classList.add('pc-app--ici'); }
    else { pc.insertBefore($app, $pied || null); $app.classList.remove('pc-app--ici'); }
    var mode = M.appareil.mode();
    tous('[data-pc-mode]', $app).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pc-mode') === mode ? 'true' : 'false'); });
    $app.hidden = false;
    if (focus) { var b = $app.querySelector('[data-pc-mode]'); if (b) b.focus(); }
    else if ($annonce) $annonce.textContent = 'Où travailles-tu' + NB + '? Choisis «' + NB + 'Mon téléphone' + NB + '» ou «' + NB + 'Ordinateur du lycée' + NB + '».';
  }
  function cacherChoix() {
    if (!$app || $app.hidden) return;
    $app.hidden = true;
    pc.insertBefore($app, $pied || null); $app.classList.remove('pc-app--ici');
  }
  if ($app) {
    $app.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-pc-mode]');
      if (!b) return;
      var m = b.getAttribute('data-pc-mode'), rendre = ancre;
      if (!M.appareil.choisir(m)) return;
      cacherChoix(); pied(false); peindre(false);
      if ($annonce) $annonce.textContent = m === 'lycee'
        ? 'Ordinateur du lycée' + NB + ': ta progression s\'effacera à la fermeture du navigateur.'
        : 'Mon téléphone' + NB + ': ta progression reste enregistrée sur cet appareil.';
      var f = rendre && doc.contains(rendre) ? rendre : ($pied && $pied.querySelector('.pc-lien'));
      if (f) f.focus();
    });
  }

  /* ── 4. Mises à jour ─────────────────────────────────────────────── */
  var prevu = false, prevuAnnonce = false, prevuSous = null;
  function planifier(action, sous) {
    if (!maillons) return;                         // pas de bandeau (parcours guidé à la place) : quiz.js chargé seulement
    prevuAnnonce = prevuAnnonce || !!action; if (sous) prevuSous = sous;
    if (prevu) return; prevu = true;
    setTimeout(function () {
      prevu = false;
      var a = prevuAnnonce, s = prevuSous; prevuAnnonce = false; prevuSous = null;
      var enQuiz = body.classList.contains('qz-open');          // un quiz est ouvert : on ne parle pas par-dessus
      var E = peindre(a && !enQuiz);
      if (M.appareil.mode() !== null) return;
      pied(false);
      /* Première étape cochée ou premier quiz terminé : proposer le choix de l'appareil, là où l'élève se trouve. */
      var coche = s && s.getAttribute('aria-pressed') === 'true';
      if (a && !enQuiz && $app && $app.hidden && aProgresse(E) && (coche || !s)) montrerChoix(coche ? s : null, false);
    }, 0);
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.prog-btn');
    if (b && chap.contains(b)) planifier(true, b);
  });
  /* Bouton principal : lance directement le quiz quand la prochaine étape en est un. */
  $go.addEventListener('click', function (e) {
    if (cible && cible.quiz && ouvrirQuiz(cible.quiz, $go)) e.preventDefault();
  });
  /* Fermeture d'un quiz : l'état a pu changer ; le focus revient au bandeau si le quiz en venait. */
  if ('MutationObserver' in window) {
    var ouvert = body.classList.contains('qz-open');
    new MutationObserver(function () {
      var o = body.classList.contains('qz-open');
      if (o === ouvert) return; ouvert = o;
      if (!o) {
        planifier(true);
        if (retour) { var r = retour; retour = null; setTimeout(function () { if (doc.contains(r)) r.focus(); }, 0); }
      }
    }).observe(body, { attributes: true, attributeFilter: ['class'] });
    /* quiz.js masque les cartes des activités absentes du fichier : le maillon correspondant est retiré. */
    var mo = new MutationObserver(function () { planifier(false); });
    tous('[data-qz-item]', chap).forEach(function (x) { mo.observe(x, { attributes: true, attributeFilter: ['hidden'] }); });
  }
  window.addEventListener('sigma-memoire', function () { planifier(false); });
  window.addEventListener('sigma-appareil', function () { pied(false); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { pied(false); planifier(false); } });
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) planifier(false); });

  pied(false);
  peindre(false);
})();
