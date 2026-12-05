/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — scripts du gabarit (menu, recherche, thème, progression, installation)
   Aucun service externe ; tout fonctionne sans compte et sans cookie.
   Modules associés : assets/js/sigma-memoire.js (lot F1, chargé avant ce fichier : mémoire locale
   unifiée) et assets/js/sigma-recherche.js (lot F5 : moteur de recherche, demandé à l'ouverture
   de la recherche seulement). Sans eux (page ancienne gardée hors connexion), le fichier se replie
   sur la clé historique « sigma-progression-v1 » et signale que la recherche est indisponible.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var desktop = window.matchMedia('(min-width: 1100px)');

  /* ── Menu ─────────────────────────────────────────────────────────── */
  var panel = doc.getElementById('site-menu');
  var toggles = Array.prototype.slice.call(doc.querySelectorAll('[data-menu-toggle]'));
  var lastToggle = null;
  function setMenu(open, from) {
    if (!panel) return;
    panel.hidden = !open;
    body.classList.toggle('menu-open', open);
    toggles.forEach(function (t) {
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (t.classList.contains('menu-btn')) {
        var l = t.querySelector('.lbl'); if (l) l.textContent = open ? 'Fermer' : 'Menu';
      }
    });
    if (open) { lastToggle = from || null; panel.scrollTop = 0; }
    else if (from === 'esc' && lastToggle) { lastToggle.focus(); }
  }
  toggles.forEach(function (t) {
    t.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(panel.hidden, t);
    });
  });
  if (panel) {
    panel.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('a')) setMenu(false);
    });
    doc.addEventListener('click', function () { if (!panel.hidden) setMenu(false); });
    panel.querySelectorAll('.menu-group-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var sub = doc.getElementById(b.getAttribute('aria-controls'));
        var open = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (sub) sub.hidden = !open;
      });
    });
  }
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel && !panel.hidden) setMenu(false, 'esc');
  });
  if (desktop.addEventListener) desktop.addEventListener('change', function () { if (panel && !panel.hidden) setMenu(false); });

  /* ── Formules (KaTeX) ─────────────────────────────────────────────────
     Lot C6 : sur un chapitre à formules (<main data-katex>), la bibliothèque n'est demandée que lorsqu'une formule
     approche de l’écran (à moins d’un écran, au-dessus ou au-dessous), ou dès le premier usage du clavier (lecteur d'écran, navigation au clavier).
     Feuille, script et extension sont attendus avant le rendu : aucune formule n'est mise en forme à moitié.
     Hors connexion, les fichiers viennent de la copie gardée (sigma-horsligne.js, sw.js). */
  var KX = '/assets/lib/katex/';
  function rendreFormules() {
    if (!window.renderMathInElement) return;
    try {
      window.renderMathInElement(doc.querySelector('main') || body, {
        delimiters: [{ left: '$', right: '$', display: false }],
        macros: { '\\vv': '\\overrightarrow{#1}' },
        throwOnError: false, ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'input']
      });
    } catch (e) {}
  }
  function attendre(test, src) {
    return new Promise(function (ok) {
      if (test()) return ok();
      if (src && !doc.querySelector('script[src="' + src + '"]')) { var sc = doc.createElement('script'); sc.src = src; sc.async = false; doc.head.appendChild(sc); }
      var t0 = Date.now();
      (function guette() { if (test() || Date.now() - t0 > 15000) ok(); else setTimeout(guette, 40); })();
    });
  }
  var katexPret = null;
  function chargerKatex() {
    if (katexPret) return katexPret;
    var css = new Promise(function (ok) {
      var l = doc.querySelector('link[href*="katex.min.css"]');
      if (l) return ok();
      l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = KX + 'katex.min.css';
      l.onload = l.onerror = function () { ok(); }; doc.head.appendChild(l);
      setTimeout(ok, 8000);
    });
    var js = attendre(function () { return !!window.katex; }, KX + 'katex.min.js')
      .then(function () { return attendre(function () { return !!window.renderMathInElement; }, KX + 'contrib/auto-render.min.js'); });
    katexPret = Promise.all([css, js]).then(rendreFormules);
    return katexPret;
  }
  window.SigmaFormules = { charger: chargerKatex };
  var mainK = doc.querySelector('main[data-katex]');
  if (window.renderMathInElement) rendreFormules();
  else if (mainK) {
    var porteurs = [], tw = doc.createTreeWalker(mainK, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        return n.nodeValue.indexOf('$') >= 0 && !(n.parentNode && n.parentNode.closest && n.parentNode.closest('script,noscript,style,textarea,pre,code'))
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    while (tw.nextNode()) { var pe = tw.currentNode.parentNode; if (porteurs.indexOf(pe) < 0) porteurs.push(pe); }
    if (porteurs.length) {
      if ('IntersectionObserver' in window) {
        var guetteur = new IntersectionObserver(function (es) {
          for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { guetteur.disconnect(); chargerKatex(); return; }
        }, { rootMargin: '100% 0px 100% 0px' });
        porteurs.forEach(function (e) { guetteur.observe(e); });
      } else chargerKatex();
      doc.addEventListener('keydown', function () { chargerKatex(); }, { once: true });
      /* Impression et lecture continue (lecteur d'écran) : sans ce filet, une page imprimée avant tout défilement
         montrerait le texte LaTeX brut. La bibliothèque est donc aussi demandée une fois la page chargée et au repos,
         après le premier affichage (le LCP n'est pas touché), et au plus tard à la demande d'impression. */
      window.addEventListener('beforeprint', chargerKatex);
      var auRepos = function () { setTimeout(function () { (window.requestIdleCallback || function (f) { setTimeout(f, 1); })(chargerKatex, { timeout: 3000 }); }, 2500); };
      if (doc.readyState === 'complete') auRepos(); else window.addEventListener('load', auRepos);
    }
  }

  /* ── Liens PDF : nouvel onglet (contenus anciens) ─────────────────── */
  doc.querySelectorAll('a[href$=".pdf"]:not([target])').forEach(function (a) {
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* ── Statistiques anonymes (GoatCounter, sans cookies) ─────────────
     Clics sur les PDF et ouverture des jeux Sigma Arcade, comptés comme événements.
     Sans effet si GoatCounter n'est pas activé (goatcounter_code vide). */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var gc = window.goatcounter;
    if (!gc || typeof gc.count !== 'function') return;
    var u; try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin) return;
    var path = null, title = (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (/\.pdf$/i.test(u.pathname)) path = 'pdf' + decodeURIComponent(u.pathname);
    else { var m = u.pathname.match(/^\/sigma-arcade\/([a-z0-9-]+)\/?$/); if (m) path = 'jeu/' + m[1]; }
    if (!path) return;
    try { gc.count({ path: path, title: title || path, event: true }); } catch (err) {}
  });

  /* ── Recherche ────────────────────────────────────────────────────────
     Fenêtre, clavier et focus sont gérés ici ; le moteur (index des notions, tolérance aux fautes,
     regroupement et rendu des résultats) est window.SigmaRecherche, dans assets/js/sigma-recherche.js. */
  var dlg = doc.getElementById('search');
  var input = doc.getElementById('search-input');
  var list = doc.getElementById('search-results');
  var status = doc.getElementById('search-status');
  var filterBtns = dlg ? Array.prototype.slice.call(dlg.querySelectorAll('.search-filters button')) : [];
  var loading = null, kind = '', sel = -1, opener = null, srKo = false;
  var SR_URL = (doc.currentScript && doc.currentScript.getAttribute('data-recherche')) || '/assets/js/sigma-recherche.js?v=1';

  /* Charge le moteur (une seule fois), puis son index. Appelé à l'intention (survol, focus) et à l'ouverture. */
  function load() {
    if (loading) return loading;
    loading = new Promise(function (ok) {
      if (window.SigmaRecherche) return ok();
      var sc = doc.createElement('script');
      sc.src = SR_URL; sc.async = true;
      sc.onload = function () { ok(); };
      sc.onerror = function () { srKo = true; ok(); };
      doc.head.appendChild(sc);
    }).then(function () {
      var SR = window.SigmaRecherche;
      if (!SR) { srKo = true; return null; }
      return SR.charger();
    }).catch(function () { srKo = true; return null; });
    return loading;
  }
  function render() {
    var SR = window.SigmaRecherche;
    sel = -1; input.removeAttribute('aria-activedescendant');
    if (!SR) {
      list.innerHTML = '<li class="search-empty" role="presentation">' + (srKo ? 'La recherche n\'est pas disponible hors connexion pour le moment. Elle reviendra dès que la connexion sera rétablie.' : 'Chargement…') + '</li>';
      input.setAttribute('aria-expanded', 'false');
      if (status) status.textContent = srKo ? 'Recherche indisponible hors connexion' : '';
      return;
    }
    var r = SR.rendre(SR.chercher(input.value, { type: kind, classe: SR.classeDe(location.pathname) }));
    list.innerHTML = r.html;
    input.setAttribute('aria-expanded', r.options ? 'true' : 'false');
    if (status) status.textContent = r.statut;
  }
  function move(d) {
    var opts = list.querySelectorAll('[role="option"]');
    if (!opts.length) return;
    if (sel >= 0 && opts[sel]) opts[sel].setAttribute('aria-selected', 'false');
    sel = (sel + d + opts.length) % opts.length;
    opts[sel].setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', opts[sel].id);
    opts[sel].scrollIntoView({ block: 'nearest' });
  }
  function openSearch(q, from) {
    if (!dlg) return;
    opener = from || doc.activeElement;
    if (panel && !panel.hidden) setMenu(false);
    dlg.hidden = false;
    body.classList.add('search-open');
    body.style.overflow = 'hidden';
    if (typeof q === 'string') input.value = q;
    input.focus();
    if (srKo) { srKo = false; loading = null; }   /* nouvel essai après un échec (connexion revenue) */
    render();
    load().then(render);
  }
  function closeSearch() {
    if (!dlg || dlg.hidden) return;
    dlg.hidden = true;
    body.classList.remove('search-open');
    body.style.overflow = '';
    input.removeAttribute('aria-activedescendant');
    var o = opener; opener = null;
    if (o && o !== body && o.focus && doc.contains(o)) o.focus();
  }
  /* Éléments atteignables à la tabulation dans la fenêtre (les résultats se parcourent aux flèches). */
  function tabbables() {
    return Array.prototype.slice.call(dlg.querySelectorAll('input, button, a[href], [tabindex]')).filter(function (n) {
      return !n.disabled && n.getAttribute('tabindex') !== '-1' && n.getClientRects().length > 0;
    });
  }
  if (dlg) {
    doc.querySelectorAll('[data-search-open]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openSearch(undefined, b); });
      b.addEventListener('pointerenter', load, { once: true });
      b.addEventListener('focus', load, { once: true });
    });
    dlg.querySelector('[data-search-close]').addEventListener('click', closeSearch);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeSearch(); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') {
        var opts = list.querySelectorAll('a[role="option"]');
        var a = opts[sel >= 0 ? sel : 0];
        if (a) { e.preventDefault(); a.click(); if (a.target === '_blank') closeSearch(); }
      }
    });
    filterBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        kind = b.getAttribute('data-k');
        filterBtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        render(); input.focus();
      });
    });
    /* Fenêtre modale : Échap la ferme où que soit le focus ; la tabulation boucle à l'intérieur. */
    doc.addEventListener('keydown', function (e) {
      if (dlg.hidden) return;
      if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); closeSearch(); return; }
      if (e.key === 'Tab') {
        var f = tabbables(); if (!f.length) return;
        var first = f[0], last = f[f.length - 1], i = f.indexOf(doc.activeElement);
        if (i < 0) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
        else if (e.shiftKey && i === 0) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); first.focus(); }
      }
    }, true);
    doc.addEventListener('focusin', function (e) {
      if (!dlg.hidden && !dlg.contains(e.target)) input.focus();
    });
    list.addEventListener('click', function (e) {
      var g = e.target.closest('[data-suggestion]');
      if (g) { input.value = g.getAttribute('data-suggestion'); render(); input.focus(); return; }
      var a = e.target.closest('a'); if (a && a.target === '_blank') closeSearch();
    });
    doc.addEventListener('keydown', function (e) {
      var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K'))) {
        if (dlg.hidden) { e.preventDefault(); openSearch(); }
      }
    });
    var qp = new URLSearchParams(location.search).get('q');
    if (qp) openSearch(qp);
  }

  /* ── Parcours du chapitre : étape active ──────────────────────────── */
  var pnav = doc.querySelector('.parcours-nav');
  if (pnav && 'IntersectionObserver' in window) {
    var links = {};
    pnav.querySelectorAll('a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.toggle('is-active', k === x.target.id); });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    Object.keys(links).forEach(function (k) { var s = doc.getElementById(k); if (s) io.observe(s); });
  }

  /* ── Mathématicien de la semaine (ancien accueil gardé hors connexion) ── */
  (function () {
    var data = window.mathData || [];
    var img = doc.getElementById('math-image');
    if (!data.length || !img) return;
    var $ = function (id) { return doc.getElementById(id); };
    var start = new Date(new Date().getFullYear(), 0, 1);
    var cur = Math.floor(Math.floor((Date.now() - start) / 86400000) / 7) % data.length;
    img.addEventListener('error', function () { img.style.visibility = 'hidden'; });
    function show(i) {
      var m = data[i]; if (!m) return;
      img.style.visibility = '';
      if (m.image) img.src = m.image;
      img.alt = 'Portrait de ' + (m.nom || '');
      $('math-name').textContent = m.nom || '';
      $('math-dates').textContent = m.dates || '';
      $('math-resume').textContent = m.resume || '';
      $('math-apport').textContent = m.apport || '';
      $('math-citation').textContent = m.citation ? '« ' + m.citation + ' »' : '';
    }
    var p = $('math-prev'), n = $('math-next');
    if (p) p.addEventListener('click', function () { cur = (cur - 1 + data.length) % data.length; show(cur); });
    if (n) n.addEventListener('click', function () { cur = (cur + 1) % data.length; show(cur); });
    show(cur);
  })();


  /* ── Ma progression (sur cet appareil, sans compte) ───────────────────
     Lecture et écriture passent par window.SigmaMemoire (lot F1), qui respecte le choix
     « Mon téléphone / Ordinateur du lycée ». Sans ce module, repli sur la clé historique. */
  var PKEY = 'sigma-progression-v1';
  var Mem = window.SigmaMemoire && window.SigmaMemoire.chapitres ? window.SigmaMemoire.chapitres : null;
  function pload() {
    if (Mem) { try { var d = Mem.lire(); if (d && d.ch) return d; } catch (e) {} return { ch: {} }; }
    try { return JSON.parse(localStorage.getItem(PKEY)) || { ch: {} }; } catch (e) { return { ch: {} }; }
  }
  function psave(d) { try { localStorage.setItem(PKEY, JSON.stringify(d)); } catch (e) {} }
  function pcount(r) { return r ? (r.c ? 1 : 0) + (r.e ? 1 : 0) + (r.v ? 1 : 0) : 0; }
  (function () {
    var chap = doc.querySelector('.chap[data-chap-url]');
    var P = pload();
    if (chap) {
      var url = chap.getAttribute('data-chap-url');
      var titre = chap.getAttribute('data-chap-title'), classe = chap.getAttribute('data-chap-classe');
      var rec;
      if (Mem) { try { rec = Mem.visiter(url, { titre: titre, classe: classe }); } catch (e) {} rec = rec || {}; }
      else { rec = P.ch[url] || {}; rec.title = titre; rec.classe = classe; rec.t = Date.now(); P.ch[url] = rec; P.last = url; psave(P); }
      var map = { c: '1', e: '2', v: '4' };
      var paint = function () {
        chap.querySelectorAll('.prog-btn').forEach(function (b) { b.setAttribute('aria-pressed', rec[b.getAttribute('data-prog')] ? 'true' : 'false'); });
        Object.keys(map).forEach(function (k) {
          var a = doc.querySelector('.parcours-nav a[data-step="' + map[k] + '"]'); if (a) a.classList.toggle('is-done', !!rec[k]);
        });
      };
      chap.querySelectorAll('.prog-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = b.getAttribute('data-prog');
          if (Mem) { try { rec = Mem.etape(url, k) || rec; } catch (e) {} }
          else { rec[k] = rec[k] ? 0 : 1; rec.t = Date.now(); P = pload(); P.ch[url] = rec; P.last = url; psave(P); }
          paint();
        });
      });
      /* Une étape cochée ailleurs (quiz réussi, code de progression restauré, changement d'élève) se reflète ici. */
      if (Mem) window.addEventListener('sigma-memoire', function (e) {
        if (e.detail && e.detail.domaine && e.detail.domaine !== 'chapitres') return;
        try { rec = Mem.etat(url) || {}; } catch (err) {}
        paint();
      });
      paint();
    }
    // ancienne page de classe gardée hors connexion : points de progression + barre globale
    var metas = doc.querySelectorAll('[data-prog-url]');
    if (metas.length) {
      var done = 0, total = metas.length * 3, any = false;
      metas.forEach(function (m) {
        var r = P.ch[m.getAttribute('data-prog-url')], n = pcount(r);
        done += n; if (r) any = true;
        var d = doc.createElement('span'); d.className = 'ch-dots'; d.setAttribute('aria-label', n + ' étape' + (n > 1 ? 's' : '') + ' sur 3 cochée' + (n > 1 ? 's' : ''));
        d.innerHTML = '<i' + (r && r.c ? ' class="on"' : '') + '></i><i' + (r && r.e ? ' class="on"' : '') + '></i><i' + (r && r.v ? ' class="on"' : '') + '></i>';
        m.appendChild(d);
      });
      var box = doc.getElementById('class-prog');
      if (box && any) {
        var pc = Math.round(100 * done / total);
        box.hidden = false;
        doc.getElementById('class-prog-txt').textContent = done + ' étape' + (done > 1 ? 's' : '') + ' sur ' + total + ' (' + pc + ' %)';
        doc.getElementById('class-prog-bar').style.width = pc + '%';
        box.querySelector('[role="progressbar"]').setAttribute('aria-valuenow', pc);
      }
    }
    // ancien accueil gardé hors connexion : reprendre
    var res = doc.getElementById('reprendre');
    if (res && P.last && P.ch[P.last]) {
      var r = P.ch[P.last], n = pcount(r), lib = '';
      if (Mem) { try { lib = Mem.libelle(P.last); } catch (e) {} }
      if (!lib) lib = (r.classe ? r.classe + ' · ' : '') + (r.title || '');
      doc.getElementById('resume-title').textContent = lib + ' — ' + n + ' étape' + (n > 1 ? 's' : '') + ' sur 3';
      doc.getElementById('resume-bar').style.width = Math.round(100 * n / 3) + '%';
      res.querySelector('[role="progressbar"]').setAttribute('aria-valuenow', n);
      doc.getElementById('resume-link').href = P.last;
      res.hidden = false;
    }
  })();

  /* ── Thème clair / sombre ─────────────────────────────────────────── */
  (function () {
    var btn = doc.getElementById('theme-toggle');
    if (!btn) return;
    function cur() { return doc.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
    function sync() {
      var light = cur() === 'light';
      btn.setAttribute('aria-pressed', light ? 'true' : 'false');
      btn.setAttribute('aria-label', light ? 'Passer en thème sombre' : 'Passer en thème clair');
      var m = doc.querySelector('meta[name="theme-color"]'), fond = '';
      try { fond = getComputedStyle(doc.documentElement).getPropertyValue('--s-fond').trim(); } catch (e) {}
      if (m && fond) m.content = fond;
    }
    btn.addEventListener('click', function () {
      var next = cur() === 'light' ? 'dark' : 'light';
      if (next === 'light') doc.documentElement.setAttribute('data-theme', 'light');
      else doc.documentElement.removeAttribute('data-theme');
      try { localStorage.setItem('sigma-theme', next); } catch (e) {}
      sync();
    });
    /* Sans choix enregistré, le thème suit le réglage clair ou sombre de l'appareil (le choix de l'élève reste prioritaire). */
    var sys = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)');
    function chosen() { try { var t = localStorage.getItem('sigma-theme'); return t === 'light' || t === 'dark'; } catch (e) { return false; } }
    function follow() {
      if (chosen()) return;
      if (sys.matches) doc.documentElement.setAttribute('data-theme', 'light');
      else doc.documentElement.removeAttribute('data-theme');
      sync();
    }
    if (sys) { if (sys.addEventListener) sys.addEventListener('change', follow); else if (sys.addListener) sys.addListener(follow); }
    sync();
  })();

  /* ── Application installable (PWA) ─────────────────────────────────── */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    var wantReload = false;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').then(function (reg) {
        function offer(w) {
          if (!w || !navigator.serviceWorker.controller) return;
          var t = doc.getElementById('update-toast'); if (!t) return;
          t.hidden = false;
          t.querySelector('button').onclick = function () { wantReload = true; w.postMessage({ type: 'SKIP_WAITING' }); };
        }
        if (reg.waiting) offer(reg.waiting);
        reg.addEventListener('updatefound', function () {
          var w = reg.installing;
          if (w) w.addEventListener('statechange', function () { if (w.state === 'installed') offer(w); });
        });
      }).catch(function () {});
      // recharge seulement si l'élève a demandé la mise à jour (pas lors de la première installation)
      navigator.serviceWorker.addEventListener('controllerchange', function () { if (wantReload) { wantReload = false; location.reload(); } });
    });
  }
  (function () {
    var btns = doc.querySelectorAll('[data-install]');
    var guide = doc.getElementById('install-guide');
    if (!btns.length) return;
    var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (standalone) return;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var deferred = null;
    function show() { btns.forEach(function (b) { b.hidden = false; }); }
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; show(); });
    if (ios) show();
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; btns.forEach(function (x) { x.hidden = true; }); }); }
        else if (guide) { guide.hidden = false; var c = guide.querySelector('button'); if (c) c.focus(); }
      });
    });
    if (guide) {
      guide.querySelector('button').addEventListener('click', function () { guide.hidden = true; });
      guide.addEventListener('keydown', function (e) { if (e.key === 'Escape') guide.hidden = true; });
    }
    window.addEventListener('appinstalled', function () { btns.forEach(function (x) { x.hidden = true; }); });
  })();
})();
