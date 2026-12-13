/* =====================================================================
   Σ Sigma — « Garder ce chapitre hors connexion » (lot F6 du plan « hall of fame »)
   ---------------------------------------------------------------------
   1. Page de chapitre (bloc [data-hl] de _includes/cours-cards.html) :
      sur appui de l'élève, et seulement alors, la page, ses quiz (chN.json
      et leurs scripts), ses vignettes, ses PDF (hors « Pour le professeur »)
      et les ressources de la page (styles, scripts, polices KaTeX) sont
      rangés dans un cache propre au chapitre : « sigma-garde:<adresse> ».
      L'espace utilisé est affiché ; « Retirer » supprime ce cache.
   2. Page /offline/ (bloc [data-hl-liste]) : liste de ce qui s'ouvre sans
      réseau (chapitres gardés, pages et documents déjà ouverts).
   Aucune donnée dans localStorage : la liste des chapitres gardés est lue
   dans les caches eux-mêmes (fiche /__sigma-garde__.json de chaque cache).
   Le service worker (sw.js) sert ces copies quand le réseau manque, laisse
   passer sans les dupliquer les requêtes marquées « X-Sigma-Garde » et
   rafraîchit les copies gardées quand l'élève rouvre le chapitre en ligne.
   Plafonds : 25 Mo par chapitre, 120 Mo pour l'ensemble des chapitres
   gardés, et une marge de 15 Mo laissée libre sur l'appareil.
   Mode « Ordinateur du lycée » (sigma-memoire.js) : rien n'est gardé.
   ===================================================================== */
(function () {
  'use strict';
  if (window.SigmaHorsLigne) return;
  var doc = document;
  var PREFIXE = 'sigma-garde:';
  var FICHE = '/__sigma-garde__.json';
  var MO = 1024 * 1024;
  var MAX_CHAP = 25 * MO, MAX_TOTAL = 120 * MO, MARGE = 15 * MO;
  var EXCLUS = /^\/(sw\.js|assets\/pyodide\/|\.well-known\/|__sigma-garde__)/;
  var KATEX = ['/assets/lib/katex/katex.min.css', '/assets/lib/katex/katex.min.js', '/assets/lib/katex/contrib/auto-render.min.js'];
  var QUIZ_JS = ['/assets/js/encouragements.js?v=3', '/assets/css/encouragements.css?v=3', '/assets/js/sigma-revision.js?v=1', '/assets/css/echelle.css?v=2'];
  var possible = 'caches' in window && 'serviceWorker' in navigator && window.isSecureContext !== false && !!window.fetch;

  /* ---------- outils ---------- */
  function taille(n) {
    if (n < 1024 * 100) return Math.max(1, Math.round(n / 1024)) + ' ko';
    if (n < MO) return Math.round(n / 1024) + ' ko';
    return (n / MO).toFixed(n < 10 * MO ? 1 : 0).replace('.', ',') + ' Mo';
  }
  function date(t) {
    try { return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }); } catch (e) { return ''; }
  }
  function adresse(u) {                       // URL complète de même origine, ou null
    try { var x = new URL(u, location.href); return x.origin === location.origin && !EXCLUS.test(x.pathname) ? x.href.split('#')[0] : null; } catch (e) { return null; }
  }
  function chemin(u) { return new URL(u, location.href).pathname; }   // clé de rangement : sans ?v= ni #
  function nomCache(p) { return PREFIXE + p; }
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function modeLycee() {
    var m = window.SigmaMemoire;
    try { return !!(m && m.appareil && m.appareil.mode() === 'lycee'); } catch (e) { return false; }
  }

  /* ---------- liste des chapitres gardés (lue dans les caches) ---------- */
  function liste() {
    if (!possible) return Promise.resolve([]);
    return caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf(PREFIXE) === 0 && k.indexOf('#') < 0; }).map(function (k) {
        return caches.open(k).then(function (c) { return c.match(FICHE); })
          .then(function (r) { return r ? r.json() : null; })
          .then(function (f) { if (f) f.cache = k; return f; })
          .catch(function () { return null; });
      }));
    }).then(function (all) {
      return all.filter(Boolean).sort(function (a, b) { return (b.date || 0) - (a.date || 0); });
    });
  }
  function retirer(p) { return caches.delete(nomCache(p)); }
  function total(l) { return l.reduce(function (s, f) { return s + (f.taille || 0); }, 0); }

  /* ---------- inventaire d'une page de chapitre ---------- */
  function inventaire(racine) {
    var res = {}, docs = [], vus = {};
    function aj(u) { var a = adresse(u); if (a) res[a] = 1; }
    aj(location.pathname);
    doc.querySelectorAll('link[rel="stylesheet"][href], link[rel="preload"][href], link[rel="manifest"][href], script[src], img[src]').forEach(function (n) {
      aj(n.getAttribute('href') || n.getAttribute('src'));
    });
    racine.querySelectorAll('a[href]').forEach(function (a) {
      var u = adresse(a.getAttribute('href'));
      if (!u || !/\.pdf$/i.test(new URL(u).pathname) || a.closest('.chap-prof')) return;
      var p = chemin(u);
      if (vus[p]) return; vus[p] = 1;
      var li = a.closest('li'), t = li && li.querySelector('.doc-title');
      var titre = (t ? t.textContent.trim() : a.textContent.trim()) || p.split('/').pop();
      if (a.classList.contains('doc-btn--corr')) titre += ' — corrigé';
      docs.push({ url: u, chemin: p, titre: titre });
    });
    var chap = doc.querySelector('.chap[data-chap-url]') || racine;
    var q = chap.getAttribute('data-quiz'), qjs = chap.getAttribute('data-quiz-js');
    if (q) { aj(q); if (qjs) aj(qjs); QUIZ_JS.forEach(aj); }
    var katex = !!(q || doc.querySelector('main[data-katex], script[src*="katex"], link[href*="katex"]'));   // main[data-katex] : KaTeX demandé à l'approche d'une formule (lot C6)
    if (katex) KATEX.forEach(aj);
    try {
      performance.getEntriesByType('resource').forEach(function (e) {
        if (/\.(css|js|json|woff2?|webp|png|svg|jpe?g)(\?|$)/.test(e.name)) aj(e.name);
      });
    } catch (e) {}
    docs.forEach(function (d) { delete res[d.url]; });
    return { ressources: Object.keys(res), docs: docs, katex: katex, quiz: !!q };
  }

  /* Réponse déjà en cache (aucun téléchargement), sinon réseau, marqué pour que sw.js ne le range pas deux fois. */
  function obtenir(u) {
    return caches.match(u).then(function (r) {
      if (r && r.ok) return r;
      return fetch(u, { credentials: 'same-origin', headers: { 'X-Sigma-Garde': '1' } });
    });
  }
  function policesKatex() {
    return obtenir('/assets/lib/katex/katex.min.css').then(function (r) { return r && r.ok ? r.text() : ''; }).then(function (css) {
      var out = {}, re = /url\((?:["']?)(fonts\/[^)"'?#]+\.woff2)/g, m;
      while ((m = re.exec(css))) out[location.origin + '/assets/lib/katex/' + m[1]] = 1;
      return Object.keys(out);
    }).catch(function () { return []; });
  }
  function erreur(code) { var e = new Error(code); e.code = code; return e; }

  /* Garde le chapitre : renvoie la fiche enregistrée. suivi(fait, nombre) pour la barre. */
  function garder(racine, info, suivi) {
    var page = location.pathname, nom = nomCache(page), tmp = nom + '#en-cours', inv = inventaire(racine);
    var avant = 0, cache, fiche;
    return liste().then(function (l) {
      avant = total(l.filter(function (f) { return f.url !== page; }));
      if (avant >= MAX_TOTAL) throw erreur('total');
      var est = navigator.storage && navigator.storage.estimate ? navigator.storage.estimate() : Promise.resolve(null);
      return est;
    }).then(function (e) {
      if (e && e.quota && e.quota - (e.usage || 0) < MARGE + 2 * MO) throw erreur('place');
      return inv.katex ? policesKatex() : [];
    }).then(function (polices) {
      polices.forEach(function (p) { if (inv.ressources.indexOf(p) < 0) inv.ressources.push(p); });
      return caches.delete(tmp).then(function () { return caches.open(tmp); });   // l'ancienne copie reste intacte jusqu'au succès
    }).then(function (c) {
      cache = c;
      var file = inv.ressources.map(function (u) { return { url: u, doc: false }; })
        .concat(inv.docs.map(function (d) { return { url: d.url, doc: d }; }));
      var n = file.length, fait = 0, octets = 0, manquants = 0, i = 0;
      suivi(0, n);
      function un(t) {
        return obtenir(t.url).then(function (r) {
          if (!r || !r.ok) { if (t.doc) manquants++; return; }
          var type = r.headers.get('Content-Type') || '';
          return r.blob().then(function (b) {
            octets += b.size;
            if (octets > MAX_CHAP) throw erreur('chapitre');
            if (avant + octets > MAX_TOTAL) throw erreur('total');
            if (t.doc) t.doc.taille = b.size;
            return cache.put(chemin(t.url), new Response(b, { headers: { 'Content-Type': type } }));
          });
        }, function () { if (t.doc) manquants++; }).then(function () { suivi(++fait, n); });
      }
      function ouvrier() { if (i >= n) return Promise.resolve(); var t = file[i++]; return un(t).then(ouvrier); }
      return Promise.all([ouvrier(), ouvrier(), ouvrier()]).then(function () {
        return cache.match(page).then(function (r) { if (!r) throw erreur('reseau'); });
      }).then(function () {
        fiche = {
          v: 1, url: page, titre: info.titre || doc.title, classe: info.classe || '', date: Date.now(), taille: octets,
          fichiers: n - manquants, quiz: inv.quiz, manquants: manquants,
          docs: inv.docs.filter(function (d) { return d.taille; }).map(function (d) { return { chemin: d.chemin, titre: d.titre, taille: d.taille }; })
        };
        return cache.put(FICHE, new Response(JSON.stringify(fiche), { headers: { 'Content-Type': 'application/json' } }));
      });
    }).then(function () {
      /* Bascule : la copie complète remplace l'ancienne, puis le cache provisoire est supprimé. */
      return caches.delete(nom).then(function () { return caches.open(nom); }).then(function (dest) {
        return cache.keys().then(function (reqs) {
          return Promise.all(reqs.map(function (r) { return cache.match(r).then(function (x) { return dest.put(r, x); }); }));
        });
      }).then(function () { return caches.delete(tmp); });
    }).then(function () {
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
      return fiche;
    }).catch(function (e) {
      var code = e && e.code ? e.code : (e && (e.name === 'QuotaExceededError' || /quota/i.test(e.message || '')) ? 'place' : 'reseau');
      var nettoie = caches.delete(tmp);
      return nettoie.then(function () { throw erreur(code); });
    });
  }

  var MESSAGES = {
    total: 'Tes chapitres gardés occupent déjà près de ' + taille(MAX_TOTAL) + ', le plafond prévu pour ne pas encombrer ton téléphone. Retire un chapitre que tu as terminé (page « Hors connexion »), puis garde celui-ci.',
    chapitre: 'Ce chapitre dépasse ' + taille(MAX_CHAP) + ' : il reste disponible en ligne. Ouvre ses PDF un par un, ils restent aussi lisibles sans réseau.',
    place: 'Ton téléphone manque de place pour garder ce chapitre. Libère un peu d’espace (photos, vidéos) ou retire un chapitre déjà gardé, puis réessaie.',
    reseau: 'Le téléchargement s’est interrompu : vérifie ta connexion et réessaie. Rien n’a été gardé à moitié, et une copie déjà gardée reste intacte.'
  };

  /* ---------- bloc de la page de chapitre ---------- */
  function bloc(sec) {
    var chap = doc.querySelector('.chap[data-chap-url]');
    var page = location.pathname;
    var info = {
      titre: (chap && chap.getAttribute('data-chap-title')) || doc.title,
      classe: (chap && chap.getAttribute('data-chap-classe')) || ''
    };
    var u = sec.getAttribute('data-hl-unite') || 'chapitre';
    var $etat = sec.querySelector('[data-hl-etat]'), $act = sec.querySelector('[data-hl-actions]');
    var $barre = sec.querySelector('[data-hl-barre]'), $ann = sec.querySelector('[data-hl-annonce]');
    var occupe = false;

    function annonce(t) { if ($ann) { $ann.textContent = ''; setTimeout(function () { $ann.textContent = t; }, 60); } }
    function bouton(txt, cls, fn) { var b = el('button', 'btn btn--sm' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function lienListe() { var a = el('a', 'hl-lien', 'Tout ce qui s’ouvre sans réseau'); a.href = '/offline/'; return a; }
    function ecrire(txt, cls) { $etat.textContent = ''; $etat.className = 'hl-etat' + (cls ? ' ' + cls : ''); if (typeof txt === 'string') $etat.textContent = txt; else $etat.appendChild(txt); }

    /* data-hl-pret : le script a pris la main ; la règle d'affichage anticipé de chapitre.css (html.a-hl) ne s'applique plus. */
    function montrer(v) { sec.hidden = !v; sec.setAttribute('data-hl-pret', ''); }
    function peindre(msg) {
      if (occupe) return;
      if (modeLycee()) {
        montrer(true); sec.classList.remove('est-garde');
        ecrire('Sur un ordinateur partagé, rien n’est gardé : garde plutôt ce ' + u + ' sur ton téléphone.');
        $act.textContent = ''; return;
      }
      liste().then(function (l) {
        var f = null; l.forEach(function (x) { if (x.url === page) f = x; });
        montrer(true);
        $act.textContent = '';
        if (f) {
          sec.classList.add('est-garde');
          var frag = doc.createDocumentFragment();
          frag.appendChild(el('b', null, 'Gardé sur cet appareil'));
          frag.appendChild(doc.createTextNode(' · ' + taille(f.taille) + ' · le ' + date(f.date)));
          var tot = el('span', 'hl-total', l.length > 1 ? 'Tes ' + l.length + ' ' + u + 's gardés : ' + taille(total(l)) + '.' : 'Cours' + (f.quiz ? ', quiz' : '') + ' et PDF s’ouvrent même sans réseau.');
          frag.appendChild(tot);
          ecrire(frag, 'hl-etat--ok');
          if (msg) { var m = el('span', 'hl-total', msg); $etat.appendChild(m); }
          $act.appendChild(bouton('Mettre à jour', 'btn--ghost', function () { lancer(true); }));
          $act.appendChild(bouton('Retirer', 'btn--ghost', function () {
            retirer(page).then(function () { annonce('Retiré de cet appareil : l’espace est libéré.'); peindre('Retiré de cet appareil : l’espace est libéré.'); });
          }));
          $act.appendChild(lienListe());
        } else {
          sec.classList.remove('est-garde');
          ecrire(msg || 'Garde ce ' + u + ' sur cet appareil : le cours, les quiz et les PDF s’ouvriront même sans réseau.', msg ? 'hl-etat--info' : '');
          var b = bouton('Garder ce ' + u + ' hors connexion', '', function () { lancer(false); });
          if (navigator.onLine === false) { b.disabled = true; $etat.appendChild(el('span', 'hl-total', 'Le bouton s’active dès le retour du réseau.')); }
          $act.appendChild(b);
          if (l.length) $act.appendChild(lienListe());
        }
      }).catch(function () { montrer(false); });
    }

    function lancer(maj) {
      if (occupe) return;
      occupe = true;
      $act.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      ecrire(maj ? 'Mise à jour en cours…' : 'Préparation du téléchargement…');
      $barre.hidden = false; sec.setAttribute('aria-busy', 'true');
      var span = $barre.querySelector('span');
      garder(sec.closest('.chap') || doc.body, info, function (fait, n) {
        var p = n ? Math.round(fait * 100 / n) : 0;
        span.style.width = p + '%';
        $barre.setAttribute('aria-valuenow', String(p));
        $barre.setAttribute('aria-valuetext', fait + ' fichier' + (fait > 1 ? 's' : '') + ' sur ' + n);
        if (n) $etat.textContent = (maj ? 'Mise à jour : ' : 'Téléchargement : ') + fait + ' fichier' + (fait > 1 ? 's' : '') + ' sur ' + n;
      }).then(function (f) {
        occupe = false; $barre.hidden = true; sec.removeAttribute('aria-busy');
        var msg = f.manquants ? f.manquants + ' document' + (f.manquants > 1 ? 's n’ont pas pu être téléchargés' : ' n’a pas pu être téléchargé') + ' : réessaie « Mettre à jour » plus tard.' : null;
        annonce('C’est gardé : ' + taille(f.taille) + '. Ce ' + u + ' s’ouvre maintenant même sans réseau.');
        peindre(msg);
      }, function (e) {
        occupe = false; $barre.hidden = true; sec.removeAttribute('aria-busy');
        var m = MESSAGES[e.code] || MESSAGES.reseau;
        annonce(m);
        peindre(m);
      });
    }

    peindre();
    window.addEventListener('online', function () { peindre(); });
    window.addEventListener('offline', function () { peindre(); });
    window.addEventListener('sigma-appareil', function () { peindre(); });
  }

  /* ---------- page /offline/ ---------- */
  function listePage(racine) {
    var $ch = racine.querySelector('[data-hl-chapitres]'), $pg = racine.querySelector('[data-hl-pages]');
    var $pdf = racine.querySelector('[data-hl-docs]'), $esp = racine.querySelector('[data-hl-espace]');
    var $lead = racine.querySelector('[data-hl-lead]');
    if ($lead && location.pathname !== '/offline/') {
      $lead.textContent = 'Cette page n’est pas encore enregistrée sur cet appareil. Dès que le réseau revient, touche « Réessayer ». En attendant, voici ce que tu peux ouvrir.';
    }
    function lien(href, titre, sous, ico) {
      var a = el('a'); a.href = href;
      var i = el('span', 'l-ico', ico); i.setAttribute('aria-hidden', 'true'); a.appendChild(i);
      var s = el('span'); s.appendChild(el('b', null, titre)); s.appendChild(el('small', null, sous)); a.appendChild(s);
      var li = el('li'); li.appendChild(a); return li;
    }
    function vide(ul, txt) { ul.textContent = ''; var li = el('li', 'hl-vide'); li.appendChild(el('span', 'muted', txt)); ul.appendChild(li); }
    if (!possible) {
      vide($ch, 'Ce navigateur ne permet pas de garder des chapitres. Ouvre Sigma dans Chrome, Firefox ou Safari à jour.');
      vide($pg, '—'); vide($pdf, '—'); return;
    }
    function peindre() {
      liste().then(function (l) {
        var gardes = {};
        $ch.textContent = '';
        if (!l.length) vide($ch, 'Aucun chapitre gardé pour l’instant. Sur la page d’un chapitre, touche « Garder ce chapitre hors connexion » : il s’ouvrira ici même sans réseau.');
        l.forEach(function (f) {
          gardes[f.url] = 1;
          var li = el('li', 'hl-carte');
          var a = el('a', 'hl-carte-t'); a.href = f.url;
          a.appendChild(el('b', null, f.titre)); a.appendChild(el('small', null, (f.classe ? f.classe + ' · ' : '') + taille(f.taille) + ' · gardé le ' + date(f.date)));
          li.appendChild(a);
          if (f.docs && f.docs.length) {
            var d = el('details', 'hl-docs'), s = el('summary', null, f.docs.length + ' PDF' + (f.quiz ? ' et les quiz' : ''));
            d.appendChild(s);
            var ul = el('ul', 'hl-docs-l');
            f.docs.forEach(function (x) { gardes[x.chemin] = 1; var i = el('li'), b = el('a', null, x.titre); b.href = x.chemin; b.target = '_blank'; b.rel = 'noopener'; i.appendChild(b); i.appendChild(el('small', null, ' ' + taille(x.taille))); ul.appendChild(i); });
            d.appendChild(ul); li.appendChild(d);
          }
          var r = el('button', 'btn btn--sm btn--ghost hl-retirer', 'Retirer'); r.type = 'button';
          r.setAttribute('aria-label', 'Retirer « ' + f.titre + ' » de cet appareil');
          r.addEventListener('click', function () { retirer(f.url).then(peindre); });
          li.appendChild(r);
          $ch.appendChild(li);
        });
        var est = navigator.storage && navigator.storage.estimate ? navigator.storage.estimate().catch(function () { return null; }) : Promise.resolve(null);
        est.then(function (e) {
          var t = l.length ? l.length + (l.length > 1 ? ' chapitres gardés' : ' chapitre gardé') + ' · ' + taille(total(l)) + ' utilisés sur les ' + taille(MAX_TOTAL) + ' prévus.' : '';
          if (e && e.usage) t += (t ? ' ' : '') + 'Sigma occupe en tout ' + taille(e.usage) + ' sur cet appareil.';
          $esp.textContent = t; $esp.hidden = !t;
        });
        return gardes;
      }).then(function (gardes) {
        return caches.keys().then(function (keys) {
          var pg = keys.filter(function (k) { return k.indexOf('sigma-pages') === 0; });
          var pd = keys.filter(function (k) { return k.indexOf('sigma-pdf') === 0; });
          return Promise.all([lire(pg), lire(pd)]).then(function (r) { autres(r[0], r[1], gardes); });
        });
      }).catch(function () {});
    }
    function lire(noms) {
      return Promise.all(noms.map(function (k) { return caches.open(k).then(function (c) { return c.keys(); }); }))
        .then(function (all) { return [].concat.apply([], all); });
    }
    function titreDe(req) {
      return caches.match(req).then(function (r) { return r ? r.text() : ''; }).then(function (h) {
        var m = /<title>([^<]*)<\/title>/i.exec(h || '');
        if (!m) return null;
        var t = doc.createElement('textarea'); t.innerHTML = m[1];
        return t.value.replace(/\s*[|·—-]\s*Σ?\s*Sigma.*$/i, '').trim();
      }).catch(function () { return null; });
    }
    function autres(pages, pdfs, gardes) {
      var vus = {};
      pages = pages.filter(function (r) {
        var p = new URL(r.url).pathname;
        if (p === '/offline/' || gardes[p] || vus[p]) return false; vus[p] = 1; return true;
      }).reverse().slice(0, 60);
      Promise.all(pages.map(titreDe)).then(function (titres) {
        $pg.textContent = '';
        pages.forEach(function (r, i) {
          var p = new URL(r.url).pathname;
          $pg.appendChild(lien(p, titres[i] || (p === '/' ? 'Accueil' : p.replace(/^\/classes\//, '').replace(/\/$/, '').replace(/\//g, ' › ')), 'Page déjà ouverte', '🔖'));
        });
        if (!pages.length) vide($pg, 'Les pages que tu ouvres avec le réseau s’ajoutent ici automatiquement.');
      });
      var vd = {};
      $pdf.textContent = '';
      pdfs.forEach(function (r) {
        var p = new URL(r.url).pathname;
        if (gardes[p] || vd[p]) return; vd[p] = 1;
        var nom = decodeURIComponent(p.split('/').pop()).replace(/\.pdf$/i, '').replace(/-/g, ' ');
        $pdf.appendChild(lien(p, nom, 'PDF déjà ouvert', '📄'));
      });
      if (!$pdf.children.length) vide($pdf, 'Les PDF que tu ouvres avec le réseau restent ensuite lisibles ici.');
    }
    peindre();
  }

  window.SigmaHorsLigne = { possible: possible, liste: liste, retirer: retirer, garder: garder, inventaire: inventaire, plafonds: { chapitre: MAX_CHAP, total: MAX_TOTAL, marge: MARGE } };

  function demarrer() {
    if (!possible) return;
    /* Copies provisoires laissées par un téléchargement interrompu (onglet fermé) : supprimées. */
    caches.keys().then(function (k) { k.forEach(function (n) { if (n.indexOf(PREFIXE) === 0 && n.indexOf('#') > 0) caches.delete(n); }); }).catch(function () {});
    var s = doc.querySelector('[data-hl]'); if (s) bloc(s);
    var l = doc.querySelector('[data-hl-liste]'); if (l) listePage(l);
  }
  function demarrerListe() { var l = doc.querySelector('[data-hl-liste]'); if (l && !possible) listePage(l); }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { demarrer(); demarrerListe(); });
  else { demarrer(); demarrerListe(); }
})();
