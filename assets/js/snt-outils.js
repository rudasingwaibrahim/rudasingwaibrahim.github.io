/* Σ Sigma — outils SNT des activités en ligne (/en-ligne/snt-…/), blocs de _data/activites_en_ligne.yml :
   - html   : éditeur HTML/CSS à aperçu immédiat. L'aperçu est un cadre isolé (iframe sandbox sans aucune
              permission, contenu passé par srcdoc, politique de sécurité qui interdit toute requête externe) :
              aucun script n'y est exécuté, aucun lien ne s'y ouvre, rien n'est envoyé au site.
              Le travail est gardé sur l'appareil (localStorage) et peut être téléchargé en fichier .html.
   - url    : simulateur d'URL et de requête HTTP (décomposition, domaine réel, paramètres, requête GET ou POST).
   - graphe : mini-graphe de pages pour la popularité (liens entrants, méthode du partage, surfeur aléatoire).
   - carte  : carte imaginaire à couches, zoom par niveaux, mesure de distance (thème Localisation).
   - itineraire : itinéraire sur un graphe pondéré, calcul du meilleur chemin « comme un logiciel ».
   - rvb    : mélangeur de couleurs RVB (binaire, TSL).
   - pyimage : programme Python appliqué aux pixels d'une image (fonctions fournies, sans listes visibles).
   - exif   : lecture locale des métadonnées EXIF d'une photo JPEG.
   - confid : réglages de confidentialité d'un profil fictif (aucun vrai réseau, aucun compte).
   - reseau : graphe de relations (distances, rayon, diamètre, centre).
   - robot  : robot simulé piloté par une table de correspondance de commandes (« A70 », « L1 »…).
   - table  : tableur simplifié pour une ou deux tables CSV (tri, filtre, calcul, croisement, fichier CSV de l'appareil).
   - nuage  : stockage dans le nuage simulé (deux appareils, synchronisation automatique ou manuelle, partage, sauvegarde).
   - ihm    : objet connecté simulé (pièce : lampe, ventilateur, volet ; capteurs de température et de luminosité)
              et construction d'une IHM simple (2 à 4 boutons, 1 ou 2 affichages de capteurs).
   Aucun cookie, aucun compte, aucune requête vers un autre site (seulement des fichiers du site lui-même). */
(function () {
  'use strict';
  var doc = document;
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function cfgOf(root) { try { return JSON.parse(root.querySelector('script[type="application/json"]').textContent) || {}; } catch (e) { return {}; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } return null; }
  function debounce(fn, ms) { var t = null; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }

  /* ───────────── Éditeur HTML / CSS ───────────── */
  var CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'";
  function pageComplete(html, css, titre, apercu) {
    return '<!DOCTYPE html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n' +
      (apercu ? '<meta http-equiv="Content-Security-Policy" content="' + CSP + '">\n<base target="_blank">\n' : '<meta name="viewport" content="width=device-width, initial-scale=1">\n') +
      '<title>' + (titre || 'Ma page').replace(/</g, '&lt;') + '</title>\n<style>\n' + css.replace(/<\/style/gi, '<\\/style') + '\n</style>\n</head>\n<body>\n' + html + '\n</body>\n</html>\n';
  }
  function sansCibles(html) { /* aperçu seulement : les liens gardent leur aspect mais ne mènent nulle part */
    var d = new DOMParser().parseFromString('<!DOCTYPE html><html><head></head><body>' + html + '</body></html>', 'text/html');
    d.querySelectorAll('base').forEach(function (e) { e.remove(); });
    d.querySelectorAll('*').forEach(function (e) {
      var n = e.localName.toLowerCase();
      if (n === 'a' || n === 'area') {
        if (e.namespaceURI === 'http://www.w3.org/2000/svg') { e.removeAttribute('href'); e.removeAttribute('xlink:href'); }
        else if (e.hasAttribute('href')) e.setAttribute('href', '#');
        e.removeAttribute('target'); e.removeAttribute('ping');
      }
    });
    return d.head.innerHTML + d.body.innerHTML;
  }
  function HtmlBox(root) {
    var c = cfgOf(root), self = this;
    this.root = root; this.c = c;
    this.key = 'sigma-snt-html-' + (root.getAttribute('data-html') || 'page');
    this.h = root.querySelector('[data-html-code]');
    this.s = root.querySelector('[data-css-code]');
    this.f = root.querySelector('[data-html-apercu]');
    this.state = root.querySelector('[data-html-state]');
    this.h0 = c.html || ''; this.s0 = c.css || '';
    var saved = null; try { saved = JSON.parse(store(this.key) || 'null'); } catch (e) { saved = null; }
    this.h.value = saved && typeof saved.h === 'string' ? saved.h : this.h0;
    this.s.value = saved && typeof saved.s === 'string' ? saved.s : this.s0;
    if (saved) this.say('Ton travail précédent a été retrouvé sur cet appareil.');
    var upd = debounce(function () { self.render(); self.save(); }, 250);
    [this.h, this.s].forEach(function (t) {
      t.addEventListener('input', upd);
      t.addEventListener('keydown', function (e) {
        if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
          e.preventDefault();
          var a = t.selectionStart, b = t.selectionEnd;
          t.value = t.value.slice(0, a) + '  ' + t.value.slice(b); t.selectionStart = t.selectionEnd = a + 2; upd();
        }
      });
    });
    root.querySelectorAll('[data-html-act]').forEach(function (b) {
      b.addEventListener('click', function () { self[b.getAttribute('data-html-act')](); });
    });
    this.render();
  }
  HtmlBox.prototype.say = function (t) { if (this.state) this.state.textContent = t; };
  HtmlBox.prototype.render = function () { this.f.srcdoc = pageComplete(sansCibles(this.h.value), this.s.value, this.c.titre_page, true); };
  HtmlBox.prototype.save = function () { store(this.key, JSON.stringify({ h: this.h.value, s: this.s.value })); this.say('Enregistré sur cet appareil.'); };
  HtmlBox.prototype.reset = function () {
    if (!window.confirm('Revenir au code de départ ? Tes modifications seront effacées.')) return;
    this.h.value = this.h0; this.s.value = this.s0; store(this.key, null); this.render(); this.say('Code de départ rétabli.');
  };
  HtmlBox.prototype.download = function () {
    var txt = pageComplete(this.h.value, this.s.value, this.c.titre_page, false);
    var blob = new Blob([txt], { type: 'text/html;charset=utf-8' });
    var a = el('a'); a.href = URL.createObjectURL(blob); a.download = this.c.fichier || 'ma-page.html';
    doc.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    this.say('Fichier « ' + a.download + ' » téléchargé : ouvre-le avec ton navigateur.');
  };

  /* ───────────── Simulateur d'URL et de requête HTTP ───────────── */
  function UrlBox(root) {
    var c = cfgOf(root), self = this;
    this.root = root; this.c = c;
    this.inp = root.querySelector('[data-url-in]');
    this.err = root.querySelector('[data-url-err]');
    this.parts = root.querySelector('[data-url-parts]');
    this.dom = root.querySelector('[data-url-dom]');
    this.sec = root.querySelector('[data-url-sec]');
    this.tbody = root.querySelector('[data-url-params]');
    this.req = root.querySelector('[data-url-req]');
    this.post = root.querySelector('[data-url-post]');
    this.inp.value = c.url || 'https://www.bibliotheque.example/livres/recherche?mot=lune&page=2';
    this.inp.addEventListener('input', function () { self.analyse(true); });
    this.post.addEventListener('change', function () { self.analyse(false); });
    root.querySelector('[data-url-add]').addEventListener('click', function () { self.addParam(); });
    root.querySelectorAll('[data-url-ex]').forEach(function (b) {
      b.addEventListener('click', function () { self.inp.value = b.getAttribute('data-url-ex'); self.analyse(true); self.inp.focus(); });
    });
    this.analyse(true);
  }
  UrlBox.prototype.parse = function () {
    var s = this.inp.value.trim();
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) return { erreur: 'Une URL commence par un protocole suivi de « :// » (par exemple https://).' };
    var u; try { u = new URL(s); } catch (e) { return { erreur: 'Cette adresse n’est pas une URL valide.' }; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return { erreur: 'Le protocole du Web est http ou https (ici : ' + u.protocol.replace(':', '') + ').' };
    return { u: u, brut: s };
  };
  function dec(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
  function chip(cls, label, val) {
    var d = el('div', 'su-part su-part--' + cls);
    d.appendChild(el('span', 'su-part-l', label)); d.appendChild(el('code', null, val)); return d;
  }
  UrlBox.prototype.analyse = function (rebuildParams) {
    var r = this.parse(), self = this;
    this.parts.textContent = ''; this.dom.textContent = '';
    if (r.erreur) { this.err.textContent = r.erreur; this.err.hidden = false; this.sec.className = 'su-sec'; this.sec.textContent = ''; this.req.textContent = ''; if (rebuildParams) this.tbody.textContent = ''; return; }
    this.err.hidden = true;
    var u = r.u, host = u.hostname, labels = host.split('.');
    /* terminaisons à deux niveaux (gouv.fr, co.uk, github.io…) : le domaine réel a alors trois parties */
    var deux = /\.(gouv|asso|com|co|ac|org|net|edu|github)\.[a-z]{2,3}$/i.test(host) ? 3 : 2;
    this.parts.appendChild(chip('proto', 'Protocole', u.protocol.replace(':', '')));
    this.parts.appendChild(chip('dom', 'Nom de domaine', host + (u.port ? ':' + u.port : '')));
    this.parts.appendChild(chip('chem', 'Chemin', dec(u.pathname)));
    this.parts.appendChild(chip('par', 'Paramètres', u.search ? dec(u.search.slice(1).replace(/\+/g, ' ')) : '(aucun)'));
    if (u.hash) this.parts.appendChild(chip('frag', 'Ancre (dans la page)', dec(u.hash.slice(1))));
    /* domaine réel : les deux dernières parties du nom (cas général ; trois pour les terminaisons à deux niveaux) */
    var reel = /^\d+(\.\d+){3}$/.test(host) ? host : labels.slice(-deux).join('.');
    var p = el('p');
    if (/^\d+(\.\d+){3}$/.test(host)) { p.appendChild(doc.createTextNode('Le serveur est désigné par une adresse IP, sans nom de domaine : méfiance.')); }
    else {
      p.appendChild(doc.createTextNode('Domaine réel (lu de droite à gauche) : '));
      p.appendChild(el('b', null, reel));
      if (labels.length > deux) p.appendChild(doc.createTextNode(' — « ' + labels.slice(0, -deux).join('.') + ' » n’est qu’un sous-domaine choisi par le propriétaire de ' + reel + '.'));
    }
    this.dom.appendChild(p);
    if (u.username || u.password) {
      this.dom.appendChild(el('p', 'su-alerte', 'Attention : ce qui est avant « @ » n’est pas le nom du site (c’est un identifiant). Le vrai serveur est ' + host + '.'));
    }
    if (u.protocol === 'https:') { this.sec.className = 'su-sec su-sec--ok'; this.sec.textContent = '🔒 HTTPS : page sécurisée, les échanges sont chiffrés. Le cadenas ne prouve pas que le site est honnête : vérifie aussi le domaine réel.'; }
    else { this.sec.className = 'su-sec su-sec--ko'; this.sec.textContent = '⚠ HTTP : page non sécurisée, les échanges circulent en clair. Ne saisis jamais de mot de passe sur une telle page.'; }
    if (rebuildParams) {
      this.tbody.textContent = '';
      u.searchParams.forEach(function (v, k) { self.addParam(k, v, true); });
    }
    this.requete(u);
  };
  UrlBox.prototype.addParam = function (k, v, silent) {
    var tr = el('tr'), self = this;
    var i1 = el('input'); i1.type = 'text'; i1.value = k || ''; i1.setAttribute('aria-label', 'Nom du paramètre'); i1.spellcheck = false;
    var i2 = el('input'); i2.type = 'text'; i2.value = v || ''; i2.setAttribute('aria-label', 'Valeur du paramètre'); i2.spellcheck = false;
    var bx = el('button', 'btn btn--ghost btn--sm su-del', '✕'); bx.type = 'button'; bx.setAttribute('aria-label', 'Retirer ce paramètre');
    var t1 = el('td'), t2 = el('td'), t3 = el('td'); t1.appendChild(i1); t2.appendChild(i2); t3.appendChild(bx);
    tr.appendChild(t1); tr.appendChild(t2); tr.appendChild(t3); this.tbody.appendChild(tr);
    [i1, i2].forEach(function (i) { i.addEventListener('input', function () { self.fromParams(); }); });
    bx.addEventListener('click', function () { tr.remove(); self.fromParams(); });
    if (!silent) { i1.focus(); }
  };
  UrlBox.prototype.fromParams = function () {
    var r = this.parse(); if (r.erreur) return;
    var u = r.u, sp = new URLSearchParams();
    this.tbody.querySelectorAll('tr').forEach(function (tr) {
      var i = tr.querySelectorAll('input'); if (i[0].value.trim()) sp.append(i[0].value.trim(), i[1].value);
    });
    var q = sp.toString();
    this.inp.value = u.origin + u.pathname + (q ? '?' + q : '') + u.hash;
    this.analyse(false);
  };
  UrlBox.prototype.requete = function (u) {
    var post = this.post.checked, q = u.search.slice(1);
    var lignes = [(post ? 'POST ' : 'GET ') + (u.pathname || '/') + (post || !q ? '' : '?' + q) + ' HTTP/1.1',
      'Host: ' + u.host, 'User-Agent: (navigateur de l’élève)', 'Accept: text/html', 'Accept-Language: fr'];
    if (post) { lignes.push('Content-Type: application/x-www-form-urlencoded', 'Content-Length: ' + new TextEncoder().encode(q).length, '', q); }
    this.req.textContent = lignes.join('\n');
  };

  /* ───────────── Mini-graphe de popularité ───────────── */
  function GrapheBox(root) {
    var c = cfgOf(root), self = this;
    this.root = root;
    this.noms = String(c.pages || 'A,B,C,D').split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 6);
    this.n = this.noms.length;
    this.adj = []; for (var i = 0; i < this.n; i++) { this.adj.push([]); for (var j = 0; j < this.n; j++) this.adj[i].push(false); }
    this.adj0 = null;
    String(c.liens || '').split(/\s+/).forEach(function (l) {
      var m = l.split('>'); var a = self.noms.indexOf(m[0]), b = self.noms.indexOf(m[1]);
      if (a > -1 && b > -1 && a !== b) self.adj[a][b] = true;
    });
    this.adj0 = JSON.stringify(this.adj);
    this.svg = root.querySelector('[data-gr-svg]');
    this.mat = root.querySelector('[data-gr-mat]');
    this.res = root.querySelector('[data-gr-res]');
    this.etapeTxt = root.querySelector('[data-gr-etape]');
    root.querySelectorAll('[data-gr-act]').forEach(function (b) { b.addEventListener('click', function () { self[b.getAttribute('data-gr-act')](); }); });
    this.buildMatrix(); this.restart();
  }
  GrapheBox.prototype.buildMatrix = function () {
    var self = this, t = this.mat; t.textContent = '';
    var thead = el('thead'), tr = el('tr'); tr.appendChild(el('th', null, 'de \\ vers'));
    this.noms.forEach(function (nm) { var th = el('th', null, nm); th.scope = 'col'; tr.appendChild(th); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el('tbody');
    for (var i = 0; i < this.n; i++) {
      var r = el('tr'), th = el('th', null, this.noms[i]); th.scope = 'row'; r.appendChild(th);
      for (var j = 0; j < this.n; j++) {
        var td = el('td');
        if (i === j) { td.textContent = '—'; td.className = 'gr-diag'; }
        else {
          var cb = el('input'); cb.type = 'checkbox'; cb.checked = this.adj[i][j];
          cb.setAttribute('aria-label', 'Lien de la page ' + this.noms[i] + ' vers la page ' + this.noms[j]);
          (function (a, b, box) { box.addEventListener('change', function () { self.adj[a][b] = box.checked; self.restart(); }); })(i, j, cb);
          td.appendChild(cb);
        }
        r.appendChild(td);
      }
      tb.appendChild(r);
    }
    t.appendChild(tb);
  };
  GrapheBox.prototype.draw = function () {
    var NS = 'http://www.w3.org/2000/svg', s = this.svg, n = this.n, R = 100, C = 150, pos = [];
    while (s.firstChild) s.removeChild(s.firstChild);
    var defs = doc.createElementNS(NS, 'defs'), mk = doc.createElementNS(NS, 'marker');
    mk.setAttribute('id', 'gr-fl-' + this.root.id); mk.setAttribute('viewBox', '0 0 10 10'); mk.setAttribute('refX', '10'); mk.setAttribute('refY', '5');
    mk.setAttribute('markerWidth', '7'); mk.setAttribute('markerHeight', '7'); mk.setAttribute('orient', 'auto-start-reverse');
    var pth = doc.createElementNS(NS, 'path'); pth.setAttribute('d', 'M0,0 L10,5 L0,10 z'); pth.setAttribute('class', 'gr-tete');
    mk.appendChild(pth); defs.appendChild(mk); s.appendChild(defs);
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + 2 * Math.PI * i / n; pos.push([C + R * Math.cos(a), C + R * Math.sin(a)]); }
    var pts = this.points, max = Math.max.apply(null, pts.concat([1e-9]));
    for (i = 0; i < n; i++) for (var j = 0; j < n; j++) if (this.adj[i][j]) {
      var x1 = pos[i][0], y1 = pos[i][1], x2 = pos[j][0], y2 = pos[j][1], dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
      var ux = dx / L, uy = dy / L, off = this.adj[j][i] ? 7 : 0, ox = -uy * off, oy = ux * off, r1 = 24, r2 = 27;
      var ln = doc.createElementNS(NS, 'line');
      ln.setAttribute('x1', x1 + ux * r1 + ox); ln.setAttribute('y1', y1 + uy * r1 + oy);
      ln.setAttribute('x2', x2 - ux * r2 + ox); ln.setAttribute('y2', y2 - uy * r2 + oy);
      ln.setAttribute('class', 'gr-arc'); ln.setAttribute('marker-end', 'url(#gr-fl-' + this.root.id + ')');
      s.appendChild(ln);
    }
    for (i = 0; i < n; i++) {
      var g = doc.createElementNS(NS, 'g'), ci = doc.createElementNS(NS, 'circle'), tx = doc.createElementNS(NS, 'text'), sc = doc.createElementNS(NS, 'text');
      ci.setAttribute('cx', pos[i][0]); ci.setAttribute('cy', pos[i][1]); ci.setAttribute('r', 22); ci.setAttribute('class', 'gr-som');
      ci.style.setProperty('--gr-a', (0.15 + 0.85 * pts[i] / max).toFixed(2));
      tx.setAttribute('x', pos[i][0]); tx.setAttribute('y', pos[i][1] + 6); tx.setAttribute('class', 'gr-nom'); tx.textContent = this.noms[i];
      /* étiquette des points à l'extérieur du cercle, sans chevaucher les flèches */
      var ca = (pos[i][0] - C) / R, sa = (pos[i][1] - C) / R;
      var lx = pos[i][0] + ca * 30, ly = pos[i][1] + sa * 30 + 4;
      if (Math.abs(ca) < 0.5) { lx = pos[i][0]; ly = pos[i][1] + (sa > 0 ? 40 : -30); }
      sc.setAttribute('x', lx); sc.setAttribute('y', ly); sc.setAttribute('class', 'gr-pts');
      sc.setAttribute('text-anchor', Math.abs(ca) < 0.5 ? 'middle' : (ca > 0 ? 'start' : 'end'));
      sc.textContent = fmt(pts[i]) + ' pts';
      g.appendChild(ci); g.appendChild(tx); g.appendChild(sc); s.appendChild(g);
    }
    var desc = [];
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (this.adj[i][j]) desc.push(this.noms[i] + ' vers ' + this.noms[j]);
    s.setAttribute('aria-label', 'Graphe des pages. Liens : ' + (desc.join(', ') || 'aucun') + '.');
  };
  function fmt(x) { var r = Math.round(x * 100) / 100; return String(r).replace('.', ','); }
  GrapheBox.prototype.entrants = function (j) { var c = 0; for (var i = 0; i < this.n; i++) if (this.adj[i][j]) c++; return c; };
  GrapheBox.prototype.sortants = function (i) { var c = 0; for (var j = 0; j < this.n; j++) if (this.adj[i][j]) c++; return c; };
  GrapheBox.prototype.restart = function () {
    this.k = 0; this.points = []; for (var i = 0; i < this.n; i++) this.points.push(100 / this.n);
    this.surf = null; this.show();
  };
  GrapheBox.prototype.step = function () {
    var n = this.n, nv = [], i, j;
    for (i = 0; i < n; i++) nv.push(0);
    for (i = 0; i < n; i++) {
      var s = this.sortants(i);
      if (s === 0) { for (j = 0; j < n; j++) nv[j] += this.points[i] / n; } /* page sans lien : ses points vont à toutes les pages */
      else for (j = 0; j < n; j++) if (this.adj[i][j]) nv[j] += this.points[i] / s;
    }
    this.points = nv; this.k++; this.show();
  };
  GrapheBox.prototype.surfeur = function () {
    var n = this.n, cpt = [], p = 0, N = 10000;
    for (var i = 0; i < n; i++) cpt.push(0);
    for (var t = 0; t < N; t++) {
      var s = this.sortants(p);
      if (Math.random() < 0.15 || s === 0) p = Math.floor(Math.random() * n);
      else { var k = Math.floor(Math.random() * s); for (var j = 0; j < n; j++) if (this.adj[p][j]) { if (k === 0) { p = j; break; } k--; } }
      cpt[p]++;
    }
    this.surf = cpt.map(function (c) { return 100 * c / N; }); this.show();
  };
  GrapheBox.prototype.reset = function () { this.adj = JSON.parse(this.adj0); this.buildMatrix(); this.restart(); };
  GrapheBox.prototype.show = function () {
    this.draw();
    this.etapeTxt.textContent = this.k === 0 ? 'Départ : ' + fmt(100 / this.n) + ' points par page.' : 'Après ' + this.k + ' étape' + (this.k > 1 ? 's' : '') + ' de partage.';
    var t = this.res; t.textContent = '';
    var th = el('thead'), tr = el('tr');
    ['Page', 'Liens entrants', 'Points', 'Surfeur'].forEach(function (h) { var x = el('th', null, h); x.scope = 'col'; tr.appendChild(x); });
    th.appendChild(tr); t.appendChild(th);
    var tb = el('tbody');
    for (var i = 0; i < this.n; i++) {
      var r = el('tr'); var h = el('th', null, this.noms[i]); h.scope = 'row'; r.appendChild(h);
      r.appendChild(el('td', null, String(this.entrants(i))));
      r.appendChild(el('td', null, fmt(this.points[i])));
      var td = el('td');
      if (this.surf) {
        var bar = el('span', 'gr-bar'); bar.style.width = Math.max(2, this.surf[i]) + '%';
        td.appendChild(bar); td.appendChild(el('span', 'gr-pc', fmt(Math.round(this.surf[i] * 10) / 10) + ' %'));
      } else td.textContent = '—';
      r.appendChild(td); tb.appendChild(r);
    }
    t.appendChild(tb);
  };

  /* ───────────── Carte à couches (thème Localisation) ─────────────
     Carte d'une petite ville imaginaire, dessinée en SVG : couches à afficher ou masquer, zoom par niveaux
     (chaque niveau a son propre dessin : rues, bâtiments et noms apparaissent en zoomant), routes de largeur
     fixe à l'écran, mesure d'une distance entre deux points. Largeur de la carte entière : 4 km. */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, att, parent) { var e = doc.createElementNS(SVGNS, tag); for (var k in att) e.setAttribute(k, att[k]); if (parent) parent.appendChild(e); return e; }
  var COUCHES = [
    { id: 'photo', nom: 'Photographie aérienne' }, { id: 'relief', nom: 'Relief (courbes de niveau)' },
    { id: 'eau', nom: 'Cours d’eau' }, { id: 'routes', nom: 'Routes principales' }, { id: 'rues', nom: 'Rues' },
    { id: 'bat', nom: 'Bâtiments' }, { id: 'train', nom: 'Voie ferrée et gare' }, { id: 'noms', nom: 'Noms des lieux' }
  ];
  var NIVEAUX = [ /* [x, y, largeur, hauteur] de la zone affichée ; largeur réelle = largeur × 10 m */
    [0, 0, 400, 300], [100, 75, 200, 150], [150, 112.5, 100, 75]
  ];
  function CarteBox(root) {
    var self = this, c = cfgOf(root);
    this.root = root; this.niv = 0; this.mesure = []; this.c = c;
    this.svg = root.querySelector('[data-carte-svg]');
    this.info = root.querySelector('[data-carte-info]');
    this.mes = root.querySelector('[data-carte-mes]');
    var box = root.querySelector('[data-carte-couches]');
    this.vis = {};
    COUCHES.forEach(function (k) {
      var on = !(c.masquees || []).includes(k.id); self.vis[k.id] = on;
      var lab = el('label', 'carte-ck'), cb = el('input'); cb.type = 'checkbox'; cb.checked = on;
      cb.addEventListener('change', function () { self.vis[k.id] = cb.checked; self.render(); });
      lab.appendChild(cb); lab.appendChild(doc.createTextNode(' ' + k.nom)); box.appendChild(lab);
    });
    root.querySelectorAll('[data-carte-act]').forEach(function (b) { b.addEventListener('click', function () { self[b.getAttribute('data-carte-act')](); }); });
    this.svg.addEventListener('click', function (e) { self.clic(e); });
    this.dessiner(); this.render();
    var t = null; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { self.render(); }, 150); });
  }
  CarteBox.prototype.dessiner = function () {
    var s = this.svg, g = {};
    COUCHES.forEach(function (k) { g[k.id] = sv('g', { 'data-couche': k.id }, s); });
    this.g = g;
    sv('rect', { x: 0, y: 0, width: 400, height: 300, fill: '#f3efe2' }, s).parentNode.insertBefore(s.lastChild, s.firstChild);
    /* photographie aérienne : parcelles */
    var champs = [[0, 0, 120, 80, '#9cb86e'], [120, 0, 110, 60, '#b8c47a'], [300, 0, 100, 90, '#8fae63'], [0, 200, 140, 100, '#a9bf72'], [280, 210, 120, 90, '#c2c98a'], [140, 90, 140, 120, '#b7b2a6'], [230, 0, 70, 70, '#7fa35a']];
    champs.forEach(function (r) { sv('rect', { x: r[0], y: r[1], width: r[2], height: r[3], fill: r[4], opacity: 0.85 }, g.photo); });
    /* relief : collines */
    [[330, 60, 60, 38, '100 m'], [330, 60, 38, 22, '150 m'], [330, 60, 16, 9, '200 m'], [60, 250, 50, 30, '100 m']].forEach(function (r) {
      sv('ellipse', { cx: r[0], cy: r[1], rx: r[2], ry: r[3], fill: 'none', stroke: '#a0703c', 'stroke-width': 1.2, 'vector-effect': 'non-scaling-stroke' }, g.relief);
      var t = sv('text', { x: r[0], y: r[1] - r[3] + 8, fill: '#8a5a2b', 'data-taille': 9, 'data-niv': 0 }, g.relief); t.textContent = r[4];
    });
    /* cours d'eau */
    sv('path', { d: 'M0,212 C60,192 90,240 150,232 S250,200 300,214 S370,250 400,244', fill: 'none', stroke: '#3d8fd6', 'stroke-width': 5, 'vector-effect': 'non-scaling-stroke' }, g.eau);
    /* routes principales (largeur fixe à l'écran) */
    ['M0,95 L400,110', 'M205,0 L195,300'].forEach(function (d) {
      sv('path', { d: d, fill: 'none', stroke: '#7a4b12', 'stroke-width': 8, 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round' }, g.routes);
      sv('path', { d: d, fill: 'none', stroke: '#f2a33a', 'stroke-width': 6, 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round' }, g.routes);
    });
    /* rues : visibles à partir du niveau 2 */
    var rues = ['M150,120 L260,124', 'M150,140 L258,144', 'M170,95 L168,190', 'M230,98 L226,190', 'M150,175 L250,178', 'M120,100 L150,175', 'M260,104 L290,180'];
    rues.forEach(function (d) { sv('path', { d: d, fill: 'none', stroke: '#ffffff', 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke', 'data-niv': 1, 'stroke-linecap': 'round' }, g.rues); });
    /* bâtiments : visibles au niveau 3 */
    [157, 174, 186, 211].forEach(function (x) { [126, 147, 162].forEach(function (y) {
      sv('rect', { x: x, y: y, width: 8, height: 9, fill: '#c7533f', 'data-niv': 2 }, g.bat);
    }); });
    [[234, 148, 12, 10], [236, 128, 12, 10]].forEach(function (r) { sv('rect', { x: r[0], y: r[1], width: r[2], height: r[3], fill: '#9c3b2c', 'data-niv': 2 }, g.bat); });
    /* voie ferrée et gare */
    sv('path', { d: 'M0,60 L400,72', fill: 'none', stroke: '#333', 'stroke-width': 3, 'stroke-dasharray': '8 5', 'vector-effect': 'non-scaling-stroke' }, g.train);
    sv('rect', { x: 210, y: 62, width: 18, height: 10, fill: '#333' }, g.train);
    /* noms : chaque nom a un niveau minimal */
    [[205, 40, 'Ville', 0, 13], [40, 205, 'Rivière', 0, 11], [376, 14, 'Colline', 0, 11], [219, 58, 'Gare', 1, 10], [190, 160, 'Mairie', 1, 10], [240, 140, 'Lycée', 1, 10],
     [155, 190, 'Parc', 1, 10], [270, 195, 'Stade', 1, 10], [178, 117, 'Rue des Écoles', 2, 9], [178, 137, 'Rue du Marché', 2, 9], [172, 172, 'Allée du Parc', 2, 9]].forEach(function (n) {
      var t = sv('text', { x: n[0], y: n[1], fill: '#1d2a44', 'font-weight': n[3] ? 600 : 800, 'data-taille': n[4], 'data-niv': n[3] }, g.noms); t.textContent = n[2];
    });
    /* repères ponctuels de la mairie et du stade (mesure de l'activité) */
    [[190, 164], [270, 199]].forEach(function (q) { sv('circle', { cx: q[0], cy: q[1], r: 2.5, fill: '#1d2a44', 'data-niv': 1, 'data-pt': 1 }, g.noms); });
    this.mesG = sv('g', {}, s);
  };
  CarteBox.prototype.render = function () {
    var n = NIVEAUX[this.niv], self = this, s = this.svg;
    s.setAttribute('viewBox', n.join(' '));
    var px = s.getBoundingClientRect().width || 400, u = n[2] / px; /* unités de carte par pixel d'écran */
    COUCHES.forEach(function (k) { self.g[k.id].style.display = self.vis[k.id] ? '' : 'none'; });
    s.querySelectorAll('[data-niv]').forEach(function (e) { e.style.display = Number(e.getAttribute('data-niv')) <= self.niv ? '' : 'none'; });
    s.querySelectorAll('text[data-taille]').forEach(function (e) { e.setAttribute('font-size', (Number(e.getAttribute('data-taille')) * 1.25 * u).toFixed(3)); e.setAttribute('text-anchor', 'middle'); e.setAttribute('font-family', 'system-ui, sans-serif'); e.setAttribute('paint-order', 'stroke'); e.setAttribute('stroke', 'rgba(255,255,255,.85)'); e.setAttribute('stroke-width', (3 * u).toFixed(3)); });
    this.mesG.querySelectorAll('circle').forEach(function (c) { c.setAttribute('r', (5 * u).toFixed(3)); });
    s.querySelectorAll('circle[data-pt]').forEach(function (c) { c.setAttribute('r', (4 * u).toFixed(3)); });
    var largeur = n[2] * 10; /* mètres */
    this.info.textContent = 'Niveau de zoom ' + (this.niv + 1) + ' sur 3 — la carte affichée couvre ' + (largeur >= 1000 ? String(largeur / 1000).replace('.', ',') + ' km' : largeur + ' m') + ' de large.';
    var vis = COUCHES.filter(function (k) { return self.vis[k.id]; }).map(function (k) { return k.nom.toLowerCase(); });
    s.setAttribute('aria-label', 'Carte imaginaire, zoom ' + (this.niv + 1) + ' sur 3. Couches affichées : ' + (vis.join(', ') || 'aucune') + '.');
  };
  CarteBox.prototype.plus = function () { if (this.niv < 2) { this.niv++; this.render(); } };
  CarteBox.prototype.moins = function () { if (this.niv > 0) { this.niv--; this.render(); } };
  CarteBox.prototype.effacer = function () { this.mesure = []; while (this.mesG.firstChild) this.mesG.removeChild(this.mesG.firstChild); this.mes.textContent = 'Touche la carte en deux points pour mesurer la distance qui les sépare.'; };
  CarteBox.prototype.clic = function (e) {
    var pt = this.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var m = this.svg.getScreenCTM(); if (!m) return;
    var p = pt.matrixTransform(m.inverse());
    if (this.mesure.length === 2) this.effacer();
    this.mesure.push([p.x, p.y]);
    sv('circle', { cx: p.x, cy: p.y, r: 2, fill: '#d6336c' }, this.mesG);
    if (this.mesure.length === 2) {
      var a = this.mesure[0], b = this.mesure[1];
      sv('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#d6336c', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }, this.mesG);
      var d = Math.round(Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])) * 10 / 10) * 10;
      this.mes.textContent = 'Distance à vol d’oiseau : environ ' + d + ' m.';
    } else this.mes.textContent = 'Premier point placé : touche un second point.';
    this.render();
  };

  /* ───────────── Itinéraire sur un graphe (thème Localisation) ─────────────
     L'élève construit un chemin en touchant des sommets voisins ; l'outil additionne les durées.
     « Calcul du logiciel » affiche le meilleur itinéraire, comme le ferait un logiciel de navigation
     (l'algorithme utilisé n'est pas au programme et n'est pas montré). */
  function ItiBox(root) {
    var self = this, c = cfgOf(root);
    this.root = root; this.c = c;
    this.S = {}; this.noms = [];
    String(c.sommets || '').split(/\s+/).forEach(function (t) { var m = t.split(':'); if (m.length === 3) { self.S[m[0]] = [Number(m[1]), Number(m[2])]; self.noms.push(m[0]); } });
    this.A0 = [];
    String(c.aretes || '').split(/\s+/).forEach(function (t) { var m = t.match(/^(\w+)-(\w+):([\d.]+)$/); if (m) self.A0.push([m[1], m[2], Number(m[3])]); });
    this.dep = c.depart || this.noms[0]; this.arr = c.arrivee || this.noms[this.noms.length - 1];
    this.svg = root.querySelector('[data-iti-svg]'); this.out = root.querySelector('[data-iti-out]');
    this.voisinsBox = root.querySelector('[data-iti-voisins]'); this.mod = root.querySelector('[data-iti-mod]');
    if (this.mod) this.mod.addEventListener('change', function () { self.logiciel = null; self.show(); });
    root.querySelectorAll('[data-iti-act]').forEach(function (b) { b.addEventListener('click', function () { self[b.getAttribute('data-iti-act')](); }); });
    this.chemin = [this.dep]; this.logiciel = null; this.show();
  }
  ItiBox.prototype.aretes = function () {
    var c = this.c, on = this.mod && this.mod.checked;
    return this.A0.map(function (a) {
      if (on && c.modif && (a[0] + '-' + a[1] === c.modif.arete || a[1] + '-' + a[0] === c.modif.arete)) return [a[0], a[1], Number(c.modif.poids)];
      return a;
    });
  };
  ItiBox.prototype.poids = function (u, v) {
    var A = this.aretes(); for (var i = 0; i < A.length; i++) if ((A[i][0] === u && A[i][1] === v) || (A[i][0] === v && A[i][1] === u)) return A[i][2];
    return null;
  };
  ItiBox.prototype.voisins = function (u) { var self = this; return this.noms.filter(function (v) { return v !== u && self.poids(u, v) !== null; }); };
  ItiBox.prototype.ajouter = function (v) {
    var u = this.chemin[this.chemin.length - 1];
    if (u === this.arr) return;
    if (this.poids(u, v) === null || this.chemin.indexOf(v) > -1) return;
    this.chemin.push(v); this.show();
  };
  ItiBox.prototype.retour = function () { if (this.chemin.length > 1) { this.chemin.pop(); this.show(); } };
  ItiBox.prototype.effacer = function () { this.chemin = [this.dep]; this.logiciel = null; this.show(); };
  ItiBox.prototype.calculer = function () {
    var self = this, dist = {}, prev = {}, faits = {};
    this.noms.forEach(function (v) { dist[v] = Infinity; }); dist[this.dep] = 0;
    for (;;) {
      var u = null; this.noms.forEach(function (v) { if (!faits[v] && (u === null || dist[v] < dist[u])) u = v; });
      if (u === null || dist[u] === Infinity) break; faits[u] = true;
      this.voisins(u).forEach(function (v) { var d = dist[u] + self.poids(u, v); if (d < dist[v]) { dist[v] = d; prev[v] = u; } });
    }
    var ch = [this.arr]; while (prev[ch[0]]) ch.unshift(prev[ch[0]]);
    this.logiciel = { chemin: ch, duree: dist[this.arr] }; this.show();
  };
  ItiBox.prototype.duree = function (ch) { var t = 0; for (var i = 1; i < ch.length; i++) t += this.poids(ch[i - 1], ch[i]); return t; };
  ItiBox.prototype.show = function () {
    var s = this.svg, self = this; while (s.firstChild) s.removeChild(s.firstChild);
    var dans = function (ch, a, b) { for (var i = 1; i < ch.length; i++) if ((ch[i - 1] === a && ch[i] === b) || (ch[i - 1] === b && ch[i] === a)) return true; return false; };
    this.aretes().forEach(function (a) {
      var p = self.S[a[0]], q = self.S[a[1]];
      var cls = 'iti-ar' + (dans(self.chemin, a[0], a[1]) ? ' iti-ar--moi' : '') + (self.logiciel && dans(self.logiciel.chemin, a[0], a[1]) ? ' iti-ar--log' : '');
      sv('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], 'class': cls }, s);
      var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      sv('rect', { x: mx - 11, y: my - 9, width: 22, height: 18, rx: 4, 'class': 'iti-pb' }, s);
      var t = sv('text', { x: mx, y: my + 5, 'class': 'iti-p' }, s); t.textContent = String(a[2]);
    });
    var fin = this.chemin[this.chemin.length - 1], vs = fin === this.arr ? [] : this.voisins(fin).filter(function (v) { return self.chemin.indexOf(v) < 0; });
    this.noms.forEach(function (v) {
      var p = self.S[v], g = sv('g', { 'class': 'iti-s' + (self.chemin.indexOf(v) > -1 ? ' iti-s--moi' : '') + (vs.indexOf(v) > -1 ? ' iti-s--ok' : '') }, s);
      sv('circle', { cx: p[0], cy: p[1], r: 17 }, g);
      var t = sv('text', { x: p[0], y: p[1] + 6 }, g); t.textContent = v;
      if (vs.indexOf(v) > -1) g.addEventListener('click', function () { self.ajouter(v); });
    });
    /* boutons accessibles (clavier, lecteur d'écran) */
    this.voisinsBox.textContent = '';
    vs.forEach(function (v) {
      var b = el('button', 'btn btn--sm', 'Aller vers ' + v + ' (' + self.poids(fin, v) + ' min)'); b.type = 'button';
      b.addEventListener('click', function () { self.ajouter(v); }); self.voisinsBox.appendChild(b);
    });
    var txt = 'Ton chemin : ' + this.chemin.join(' → ') + ' — durée ' + this.duree(this.chemin) + ' min.';
    if (fin === this.arr) txt += ' Arrivé en ' + this.arr + '.';
    else if (!vs.length) txt += ' Impasse : reviens en arrière.';
    else txt += ' Choisis le sommet suivant (les sommets possibles sont entourés).';
    if (this.logiciel) txt += '\nCalcul du logiciel : ' + this.logiciel.chemin.join(' → ') + ' — ' + this.logiciel.duree + ' min.';
    this.out.textContent = txt;
    s.setAttribute('aria-label', 'Graphe routier. ' + txt);
  };

  /* ───────────── Mélangeur RVB (thème Photographie) ─────────────
     Trois curseurs de 0 à 255 (8 bits par composante) ; écriture décimale et binaire ;
     valeurs TSL (teinte, saturation, lumière) ; bouton « saturation à 0 » qui donne le gris correspondant. */
  function rvbVersTsl(r, v, b) {
    r /= 255; v /= 255; b /= 255;
    var max = Math.max(r, v, b), min = Math.min(r, v, b), l = (max + min) / 2, s = 0, t = 0, d = max - min;
    if (d > 0) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (max === r) t = 60 * (((v - b) / d) % 6); else if (max === v) t = 60 * ((b - r) / d + 2); else t = 60 * ((r - v) / d + 4);
      if (t < 0) t += 360;
    }
    return [Math.round(t) % 360, Math.round(s * 100), Math.round(l * 100)];
  }
  function RvbBox(root) {
    var self = this, c = cfgOf(root);
    this.root = root; this.inp = {};
    ['r', 'v', 'b'].forEach(function (k) {
      var i = root.querySelector('[data-rvb-' + k + ']'); self.inp[k] = i;
      i.value = (c.depart || {})[k] != null ? c.depart[k] : 128;
      i.addEventListener('input', function () { self.show(); });
    });
    this.carre = root.querySelector('[data-rvb-carre]'); this.out = root.querySelector('[data-rvb-out]');
    root.querySelectorAll('[data-rvb-ex]').forEach(function (bt) {
      bt.addEventListener('click', function () { var t = bt.getAttribute('data-rvb-ex').split(','); self.inp.r.value = t[0]; self.inp.v.value = t[1]; self.inp.b.value = t[2]; self.show(); });
    });
    root.querySelector('[data-rvb-gris]').addEventListener('click', function () {
      /* saturation à 0 : la lumière L est gardée, la couleur devient un gris de niveau L */
      var r = +self.inp.r.value, v = +self.inp.v.value, b = +self.inp.b.value;
      var g = Math.round((Math.max(r, v, b) + Math.min(r, v, b)) / 2);
      self.inp.r.value = g; self.inp.v.value = g; self.inp.b.value = g; self.show();
    });
    this.show();
  }
  function bin8(n) { var s = Number(n).toString(2); while (s.length < 8) s = '0' + s; return s; }
  function hex2(n) { var s = Number(n).toString(16).toUpperCase(); return s.length < 2 ? '0' + s : s; }
  RvbBox.prototype.show = function () {
    var r = +this.inp.r.value, v = +this.inp.v.value, b = +this.inp.b.value, tsl = rvbVersTsl(r, v, b);
    this.carre.style.background = 'rgb(' + r + ',' + v + ',' + b + ')';
    this.root.querySelector('[data-rvb-rv]').textContent = r;
    this.root.querySelector('[data-rvb-vv]').textContent = v;
    this.root.querySelector('[data-rvb-bv]').textContent = b;
    this.out.textContent = 'RVB (' + r + ', ' + v + ', ' + b + ')\n' +
      'En binaire : ' + bin8(r) + ' ' + bin8(v) + ' ' + bin8(b) + '  (3 × 8 = 24 bits)\n' +
      'TSL : teinte ' + tsl[0] + '°, saturation ' + tsl[1] + ' %, lumière ' + tsl[2] + ' %';
    this.carre.setAttribute('aria-label', 'Couleur RVB ' + r + ', ' + v + ', ' + b);
  };

  /* ───────────── Python sur une image (thème Photographie) ─────────────
     Le programme de l'élève est exécuté par le Python du site (même travailleur que les activités Python),
     précédé de fonctions fournies invisibles : largeur(), hauteur(), rouge(x, y), vert(x, y), bleu(x, y),
     colorier(x, y, r, v, b). À la fin, l'image résultat est renvoyée sous forme de texte et dessinée ici. */
  var MARQUE = '§IMAGE§';
  function PyImgBox(root) {
    var self = this, c = cfgOf(root);
    this.root = root; this.c = c;
    this.ed = root.querySelector('[data-pi-code]'); this.start = this.ed.defaultValue; /* code de la page, même si le carnet a rétabli celui de l'élève */
    this.out = root.querySelector('[data-pi-out]'); this.state = root.querySelector('[data-pi-state]');
    this.cvA = root.querySelector('[data-pi-avant]'); this.cvB = root.querySelector('[data-pi-apres]');
    root.querySelectorAll('[data-pi-act]').forEach(function (b) { b.addEventListener('click', function () { self[b.getAttribute('data-pi-act')](); }); });
    this.ed.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); var a = self.ed.selectionStart, z = self.ed.selectionEnd; self.ed.setRangeText('    ', a, z, 'end'); }
    });
    this.say('Chargement de l’image…');
    var img = new Image();
    img.onload = function () {
      self.w = img.naturalWidth; self.h = img.naturalHeight;
      var cv = doc.createElement('canvas'); cv.width = self.w; cv.height = self.h;
      var cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
      var px = cx.getImageData(0, 0, self.w, self.h).data, hex = '';
      for (var i = 0; i < px.length; i += 4) hex += hex2(px[i]) + hex2(px[i + 1]) + hex2(px[i + 2]);
      self.hex = hex; self.dessiner(self.cvA, hex);
      self.say('Image chargée (' + self.w + ' × ' + self.h + ' pixels). Démarrage de Python…');
      self.boot();
    };
    img.onerror = function () { self.say('L’image n’a pas pu être chargée.'); };
    img.src = c.image;
  }
  PyImgBox.prototype.say = function (t) { if (this.state) this.state.textContent = t; };
  PyImgBox.prototype.print = function (t, cls) {
    /* affichage groupé (une mise à jour par image d'écran) et plafonné : des milliers de print ne figent pas la page */
    var self = this;
    if (!this.tampon) this.tampon = [];
    this.nbLignes = (this.nbLignes || 0) + 1;
    if (this.nbLignes === 2001) { t = '… affichage limité à 2 000 lignes.\n'; cls = 'py-info'; }
    else if (this.nbLignes > 2001 && cls !== 'py-err') return;
    this.tampon.push(el('span', cls || null, t));
    if (this.attenteAff) return;
    this.attenteAff = true;
    requestAnimationFrame(function () {
      self.attenteAff = false;
      var f = doc.createDocumentFragment(); self.tampon.forEach(function (e) { f.appendChild(e); }); self.tampon = [];
      self.out.appendChild(f); self.out.scrollTop = self.out.scrollHeight;
    });
  };
  PyImgBox.prototype.dessiner = function (cv, hex) {
    cv.width = this.w; cv.height = this.h;
    var cx = cv.getContext('2d'), id = cx.createImageData(this.w, this.h), n = this.w * this.h;
    for (var i = 0; i < n; i++) {
      id.data[4 * i] = parseInt(hex.substr(6 * i, 2), 16); id.data[4 * i + 1] = parseInt(hex.substr(6 * i + 2, 2), 16);
      id.data[4 * i + 2] = parseInt(hex.substr(6 * i + 4, 2), 16); id.data[4 * i + 3] = 255;
    }
    cx.putImageData(id, 0, 0);
  };
  PyImgBox.prototype.prelude = function () {
    return [
      '_L, _H = ' + this.w + ', ' + this.h,
      '_SRC = bytes.fromhex("' + this.hex + '")',
      '_DST = bytearray(_SRC)',
      'def largeur():\n    return _L',
      'def hauteur():\n    return _H',
      'def _i(x, y):\n    if not (isinstance(x, int) and isinstance(y, int)):\n        raise TypeError("x et y doivent être des entiers")\n    if not (0 <= x < _L and 0 <= y < _H):\n        raise IndexError("le pixel (" + str(x) + ", " + str(y) + ") est hors de l\'image (largeur " + str(_L) + ", hauteur " + str(_H) + ")")\n    return 3 * (y * _L + x)',
      'def rouge(x, y):\n    return _SRC[_i(x, y)]',
      'def vert(x, y):\n    return _SRC[_i(x, y) + 1]',
      'def bleu(x, y):\n    return _SRC[_i(x, y) + 2]',
      'def colorier(x, y, r, v, b):\n    k = _i(x, y)\n    for j, c in enumerate((r, v, b)):\n        c = int(round(c))\n        _DST[k + j] = 0 if c < 0 else (255 if c > 255 else c)'
    ].join('\n') + '\n';
  };
  PyImgBox.prototype.boot = function () {
    var self = this;
    try { this.wk = new Worker('/assets/js/en-ligne-py-worker.mjs', { type: 'module' }); }
    catch (e) { this.say('Python ne peut pas démarrer sur ce navigateur.'); return; }
    this.ready = false; this.busy = false;
    this.wk.onmessage = function (e) {
      var m = e.data || {};
      if (m.type === 'ready') { self.ready = true; self.say('Python est prêt : clique sur « Exécuter ».'); if (self.attente) { self.attente = false; self.run(); } }
      else if (m.type === 'out') {
        var t = m.text, k = t.indexOf(MARQUE);
        if (k > -1) { var h = t.slice(k + MARQUE.length).trim(); self.dessiner(self.cvB, h); t = t.slice(0, k); }
        if (t) self.print(t);
      }
      else if (m.type === 'err') self.print(m.text.replace(/Ligne (\d+)/, function (_, n) { return 'Ligne ' + Math.max(1, n - self.decal); }).replace(/ \(<programme>, line \d+\)/, ''), 'py-err');
      else if (m.type === 'fatal') self.say('Python n’a pas pu démarrer (' + m.text + ').');
      else if (m.type === 'done') { self.busy = false; self.root.classList.remove('is-running'); self.say('Terminé.'); }
    };
  };
  PyImgBox.prototype.run = function () {
    if (!this.hex) return;
    if (!this.wk) this.boot();
    if (!this.ready) { this.attente = true; this.say('Chargement de Python… le programme partira tout seul.'); return; }
    if (this.busy) return;
    /* Les fonctions fournies sont compilées à part (fichier « <fourni> ») : une erreur dans le programme de l'élève
       est signalée à sa propre ligne, et la préparation n'occupe qu'une ligne (décalage de 1). */
    var u8 = new TextEncoder().encode(this.prelude()), hx = '';
    for (var i = 0; i < u8.length; i++) hx += hex2(u8[i]);
    this.decal = 1;
    var code = 'exec(compile(bytes.fromhex("' + hx + '").decode("utf-8"), "<fourni>", "exec"))\n' + this.ed.value + '\nprint("' + MARQUE + '" + _DST.hex())\n';
    this.out.textContent = ''; this.tampon = []; this.nbLignes = 0; this.print('>>> exécution du programme\n', 'py-info');
    this.busy = true; this.root.classList.add('is-running'); this.say('Exécution…');
    this.wk.postMessage({ type: 'run', code: code });
  };
  PyImgBox.prototype.stop = function () {
    if (this.wk) this.wk.terminate(); this.wk = null; this.busy = false; this.root.classList.remove('is-running');
    this.print('\nProgramme arrêté.\n', 'py-err'); this.boot();
  };
  PyImgBox.prototype.reset = function () { this.ed.value = this.start; try { this.ed.dispatchEvent(new Event('input')); } catch (e) {} this.out.textContent = ''; this.say('Code de départ rétabli.'); };

  /* ───────────── Lecteur de métadonnées EXIF (thème Photographie) ─────────────
     Lit sur l'appareil, sans rien envoyer, les métadonnées EXIF d'une photo JPEG choisie par l'élève
     (ou de la photo d'exemple du site) : appareil, date, réglages de prise de vue, dimensions, auteur, localisation. */
  function lireExif(buf) {
    var dv = new DataView(buf), res = {};
    if (dv.getUint16(0) !== 0xFFD8) return null;
    var p = 2;
    while (p + 4 < dv.byteLength) {
      var m = dv.getUint16(p), len = dv.getUint16(p + 2);
      if (m === 0xFFE1 && dv.getUint32(p + 4) === 0x45786966) { return lireTiff(dv, p + 10, res); }
      if ((m & 0xFF00) !== 0xFF00 || m === 0xFFDA) break;
      p += 2 + len;
    }
    return res;
  }
  function lireTiff(dv, t, res) {
    var le = dv.getUint16(t) === 0x4949;
    var u16 = function (o) { return dv.getUint16(o, le); }, u32 = function (o) { return dv.getUint32(o, le); };
    var TAILLE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
    function valeur(e) {
      var type = u16(e + 2), n = u32(e + 4), taille = (TAILLE[type] || 1) * n, o = taille > 4 ? t + u32(e + 8) : e + 8, i, out = [];
      if (!TAILLE[type] || n > 1024 || o + taille > dv.byteLength) return null; /* valeur absente, trop longue ou hors du fichier : ignorée */
      if (type === 2) { var s = ''; for (i = 0; i < n; i++) { var ch = dv.getUint8(o + i); if (!ch) break; s += String.fromCharCode(ch); } try { return decodeURIComponent(escape(s)).trim(); } catch (x) { return s.trim(); } }
      for (i = 0; i < n; i++) {
        if (type === 3) out.push(u16(o + 2 * i)); else if (type === 4) out.push(u32(o + 4 * i));
        else if (type === 5 || type === 10) { var a = u32(o + 8 * i), b = u32(o + 8 * i + 4); out.push(b ? a / b : 0); if (type === 5) out[out.length - 1] = { n: a, d: b, v: b ? a / b : 0 }; }
        else out.push(dv.getUint8(o + i));
      }
      return n === 1 ? out[0] : out;
    }
    function ifd(o) { var r = {}, n = Math.min(u16(o), 512); for (var i = 0; i < n; i++) { var e = o + 2 + 12 * i; if (e + 12 > dv.byteLength) break; var val = valeur(e); if (val != null) r[u16(e)] = val; } return r; }
    var i0 = ifd(t + u32(t + 4));
    res.ifd0 = i0;
    if (i0[0x8769] != null) res.exif = ifd(t + i0[0x8769]);
    if (i0[0x8825] != null) res.gps = ifd(t + i0[0x8825]);
    return res;
  }
  function ExifBox(root) {
    var self = this, c = cfgOf(root);
    this.root = root; this.tab = root.querySelector('[data-exif-tab]'); this.msg = root.querySelector('[data-exif-msg]');
    this.apercu = root.querySelector('[data-exif-img]');
    root.querySelector('[data-exif-file]').addEventListener('change', function (e) { var f = e.target.files && e.target.files[0]; if (f) self.fichier(f); });
    root.querySelector('[data-exif-ex]').addEventListener('click', function () {
      fetch(c.exemple).then(function (r) { return r.blob(); }).then(function (b) { self.fichier(new File([b], 'photo-exemple.jpg', { type: 'image/jpeg' })); })
        .catch(function () { self.msg.textContent = 'La photo d’exemple n’a pas pu être chargée.'; });
    });
  }
  ExifBox.prototype.fichier = function (f) {
    var self = this;
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = URL.createObjectURL(f); this.apercu.src = this.url; this.apercu.hidden = false;
    var rd = new FileReader();
    rd.onload = function () {
      var r = null; try { r = lireExif(rd.result); } catch (e) { r = null; }
      self.afficher(f, r);
    };
    rd.onerror = function () { self.afficher(f, null); };
    rd.readAsArrayBuffer(f.slice(0, 1048576)); /* les métadonnées sont au début du fichier : 1 Mio suffit, même pour une très grosse photo */
  };
  function dms(v, ref) {
    if (!v || v.length !== 3 || !/^[NSEW]$/.test(ref)) return null;
    var d = v[0] && v[0].v, m = v[1] && v[1].v, s = v[2] && v[2].v, dec = d + m / 60 + s / 3600;
    if (!isFinite(dec)) return null;
    if (ref === 'S' || ref === 'W') dec = -dec;
    return Math.round(d) + '° ' + Math.round(m) + '′ ' + (Math.round(s * 100) / 100) + '″ ' + ref + '  (soit ' + (Math.round(dec * 100000) / 100000).toString().replace('.', ',') + ' en degrés décimaux)';
  }
  ExifBox.prototype.afficher = function (f, r) {
    var t = this.tab; t.textContent = '';
    var lignes = [['Nom du fichier', f.name], ['Taille du fichier', (Math.round(f.size / 1024 * 10) / 10).toString().replace('.', ',') + ' Kio']];
    var vide = function (o) { return !o || !Object.keys(o).length; };
    if (!r || (vide(r.ifd0) && vide(r.exif) && vide(r.gps))) {
      this.msg.textContent = r === null ? 'Ce fichier n’est pas une image JPEG lisible : ses métadonnées ne sont pas lues ici.' : 'Aucune métadonnée EXIF lisible dans ce fichier (elles ont pu être retirées, être abîmées, ou l’appareil ne les écrit pas).';
    } else {
      var a = r.ifd0 || {}, e = r.exif || {}, g = r.gps || {};
      var q = function (x) { return x && typeof x.v === 'number' ? x : null; };
      var tx = function (x) { return typeof x === 'string' && x ? x.slice(0, 200) : null; };
      var nb = function (x) { return typeof x === 'number' ? x : (x && typeof x[0] === 'number' ? x[0] : null); };
      if (tx(a[0x010F])) lignes.push(['Fabricant', tx(a[0x010F])]);
      if (tx(a[0x0110])) lignes.push(['Modèle de l’appareil', tx(a[0x0110])]);
      if (tx(e[0x9003]) || tx(a[0x0132])) lignes.push(['Date de la prise de vue', (tx(e[0x9003]) || tx(a[0x0132])).replace(/^(\d{4}):(\d\d):(\d\d)/, '$3/$2/$1')]);
      if (q(e[0x829A]) && e[0x829A].v > 0) lignes.push(['Temps de pose (vitesse)', (e[0x829A].v >= 1 ? String(Math.round(e[0x829A].v * 10) / 10).replace('.', ',') : '1/' + Math.round(1 / e[0x829A].v)) + ' s']);
      if (q(e[0x829D])) lignes.push(['Ouverture (diaphragme)', 'f/' + String(Math.round(e[0x829D].v * 10) / 10).replace('.', ',')]);
      if (nb(e[0x8827]) != null) lignes.push(['Sensibilité ISO', String(nb(e[0x8827]))]);
      if (q(e[0x920A])) lignes.push(['Focale de l’objectif', String(Math.round(e[0x920A].v * 10) / 10).replace('.', ',') + ' mm']);
      if (nb(e[0xA002]) && nb(e[0xA003])) lignes.push(['Dimensions de l’image', nb(e[0xA002]) + ' × ' + nb(e[0xA003]) + ' pixels']);
      if (tx(a[0x013B])) lignes.push(['Auteur', tx(a[0x013B])]);
      if (tx(a[0x8298])) lignes.push(['Droits (copyright)', tx(a[0x8298])]);
      var la = dms(g[2], g[1]), lo = dms(g[4], g[3]);
      if (la) lignes.push(['Latitude', la]); if (lo) lignes.push(['Longitude', lo]);
      if (q(g[6])) lignes.push(['Altitude', String(Math.round(g[6].v)) + ' m']);
      this.msg.textContent = (la ? 'Attention : cette photo contient le lieu de la prise de vue. Toute personne qui reçoit le fichier peut le lire. ' : '') + 'Lecture faite sur ton appareil : rien n’est envoyé au site.';
    }
    lignes.forEach(function (l) { var tr = el('tr'), th = el('th', null, l[0]); th.scope = 'row'; tr.appendChild(th); tr.appendChild(el('td', null, String(l[1]))); t.appendChild(tr); });
  };

  /* ───────────── Réglages de confidentialité d'un profil (thème Réseaux sociaux) ─────────────
     Profil fictif d'un réseau social simulé (aucun vrai réseau, aucun compte) : l'élève règle qui voit chaque
     information et les accès d'une application tierce, puis regarde le profil « vu par » une personne inconnue ou une personne amie. */
  var INFOS = [
    { id: 'photo', nom: 'Photo de profil', val: 'un dessin de paysage', def: 'public' },
    { id: 'nomaff', nom: 'Nom affiché', val: 'Compte d’exemple', def: 'public' },
    { id: 'etab', nom: 'Établissement scolaire', val: 'un lycée (nom fictif)', def: 'public', sensible: 'il indique où te trouver les jours de classe' },
    { id: 'tel', nom: 'Numéro de téléphone', val: '06 •• •• •• •• (fictif)', def: 'amis', sensible: 'n’importe qui pourrait t’appeler ou t’écrire' },
    { id: 'ident', nom: 'Liste des identifications sur photos', val: '9 photos publiées par d’autres comptes', def: 'public', sensible: 'elle montre ton visage et tes proches, photographiés par d’autres' },
    { id: 'pub', nom: 'Publications', val: '24 photos et messages', def: 'public' },
    { id: 'abo', nom: 'Liste des abonnés et abonnements', val: '180 comptes', def: 'public', sensible: 'elle montre ton entourage' },
    { id: 'mail', nom: 'Adresse électronique', val: 'compte@exemple.example', def: 'moi', sensible: 'elle sert à t’envoyer des messages trompeurs' }
  ];
  var NIV = { public: 0, amis: 1, moi: 2 };
  function ConfidBox(root) {
    var self = this;
    this.root = root; this.reg = {}; this.prive = root.querySelector('[data-cf-prive]');
    this.vue = root.querySelector('[data-cf-vue]'); this.out = root.querySelector('[data-cf-out]'); this.conseils = root.querySelector('[data-cf-conseils]');
    var tb = root.querySelector('[data-cf-reg]');
    INFOS.forEach(function (it) {
      var tr = el('tr'), th = el('th', null, it.nom); th.scope = 'row'; tr.appendChild(th);
      var td = el('td'), s = el('select'); s.setAttribute('aria-label', 'Qui voit : ' + it.nom);
      [['public', 'Tout le monde'], ['amis', 'Mes amis'], ['moi', 'Moi seul']].forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; s.appendChild(op); });
      s.value = it.def; self.reg[it.id] = s; s.addEventListener('change', function () { self.show(); });
      td.appendChild(s); tr.appendChild(td); tb.appendChild(tr);
    });
    this.appli = root.querySelectorAll('[data-cf-app]');
    this.appli.forEach(function (c) { c.addEventListener('change', function () { self.show(); }); });
    root.querySelector('[data-cf-retirer]').addEventListener('click', function () { self.appli.forEach(function (c) { c.checked = false; }); self.show(); });
    this.prive.addEventListener('change', function () { self.show(); });
    this.vue.addEventListener('change', function () { self.show(); });
    root.querySelector('[data-cf-reset]').addEventListener('click', function () {
      INFOS.forEach(function (it) { self.reg[it.id].value = it.def; }); self.prive.checked = false; self.appli.forEach(function (c) { c.checked = true; }); self.show();
    });
    this.show();
  }
  ConfidBox.prototype.niveau = function (it) {
    var n = NIV[this.reg[it.id].value];
    if (this.prive.checked && n === 0 && (it.id === 'pub' || it.id === 'abo' || it.id === 'ident')) n = 1; /* compte privé : publications et identifications réservées aux abonnés acceptés */
    return n;
  };
  ConfidBox.prototype.show = function () {
    var self = this, v = this.vue.value, vu = v === 'inconnu' ? 0 : (v === 'ami' ? 1 : 2), ul = this.out, cs = this.conseils;
    ul.textContent = ''; cs.textContent = '';
    INFOS.forEach(function (it) {
      var ok = self.niveau(it) <= vu, li = el('li', ok ? 'cf-vu' : 'cf-cache');
      li.appendChild(el('b', null, it.nom + ' : ')); li.appendChild(doc.createTextNode(ok ? it.val : 'masqué')); ul.appendChild(li);
      if (it.sensible && self.niveau(it) === 0) cs.appendChild(el('li', null, it.nom + ' visible par tout le monde : ' + it.sensible + '.'));
    });
    var acces = []; this.appli.forEach(function (c) { if (c.checked) acces.push(c.getAttribute('data-cf-app')); });
    if (acces.length) cs.appendChild(el('li', null, 'L’application tierce « Quiz des animaux » a accès à : ' + acces.join(', ') + '. Elle n’en a pas besoin pour fonctionner.'));
    if (!cs.children.length) cs.appendChild(el('li', 'cf-ok', 'Aucune information sensible n’est visible par tout le monde, et aucune application tierce n’a d’accès inutile.'));
  };

  /* ───────────── Graphe de relations : distances, rayon, diamètre, centre (thème Réseaux sociaux) ───────────── */
  function ReseauBox(root) {
    var self = this, c = cfgOf(root);
    this.root = root; this.S = {}; this.noms = [];
    String(c.sommets || '').split(/\s+/).forEach(function (t) { var m = t.split(':'); if (m.length === 3) { self.S[m[0]] = [Number(m[1]), Number(m[2])]; self.noms.push(m[0]); } });
    this.A = []; String(c.aretes || '').split(/\s+/).forEach(function (t) { var m = t.split('-'); if (m.length === 2 && self.S[m[0]] && self.S[m[1]]) self.A.push(m); });
    this.svg = root.querySelector('[data-rs-svg]'); this.out = root.querySelector('[data-rs-out]'); this.bilan = root.querySelector('[data-rs-bilan]');
    this.choix = root.querySelector('[data-rs-choix]');
    this.noms.forEach(function (v) { var b = el('button', 'btn btn--ghost btn--sm', v); b.type = 'button'; b.setAttribute('aria-label', 'Distances depuis ' + v); b.addEventListener('click', function () { self.depuis(v); }); self.choix.appendChild(b); });
    root.querySelector('[data-rs-bilan-btn]').addEventListener('click', function () { self.montrerBilan(); });
    this.sel = null; this.dessiner();
  }
  ReseauBox.prototype.voisins = function (u) { var r = []; this.A.forEach(function (a) { if (a[0] === u) r.push(a[1]); else if (a[1] === u) r.push(a[0]); }); return r; };
  ReseauBox.prototype.bfs = function (s) {
    var d = {}, file = [s], self = this; d[s] = 0;
    while (file.length) { var u = file.shift(); self.voisins(u).forEach(function (v) { if (d[v] == null) { d[v] = d[u] + 1; file.push(v); } }); }
    return d;
  };
  ReseauBox.prototype.dmax = function (s) { var d = this.bfs(s), m = 0, self = this; this.noms.forEach(function (v) { m = Math.max(m, d[v] == null ? Infinity : d[v]); }); return m; };
  ReseauBox.prototype.dessiner = function () {
    var s = this.svg, self = this, d = this.sel ? this.bfs(this.sel) : null;
    while (s.firstChild) s.removeChild(s.firstChild);
    this.A.forEach(function (a) { var p = self.S[a[0]], q = self.S[a[1]]; sv('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], 'class': 'iti-ar' }, s); });
    this.noms.forEach(function (v) {
      var p = self.S[v], g = sv('g', { 'class': 'iti-s' + (v === self.sel ? ' iti-s--moi' : '') }, s);
      sv('circle', { cx: p[0], cy: p[1], r: 17 }, g); var t = sv('text', { x: p[0], y: p[1] + 6 }, g); t.textContent = v;
      g.style.cursor = 'pointer'; g.addEventListener('click', function () { self.depuis(v); });
      if (d && d[v] != null) { var b = sv('text', { x: p[0] + 20, y: p[1] - 14, 'class': 'rs-d' }, s); b.textContent = String(d[v]); }
    });
  };
  ReseauBox.prototype.depuis = function (v) {
    this.sel = v; this.dessiner();
    var d = this.bfs(v), self = this;
    this.out.textContent = 'Distances depuis ' + v + ' : ' + this.noms.map(function (w) { return w + ' ' + (d[w] == null ? '∞' : d[w]); }).join(' ; ') + '. Distance maximale depuis ' + v + ' : ' + this.dmax(v) + '.';
  };
  ReseauBox.prototype.montrerBilan = function () {
    var self = this, r = Infinity, D = 0;
    this.noms.forEach(function (v) { var m = self.dmax(v); r = Math.min(r, m); D = Math.max(D, m); });
    var c = this.noms.filter(function (v) { return self.dmax(v) === r; });
    this.bilan.textContent = 'Rayon : ' + r + ' ; diamètre : ' + D + ' ; centre : ' + c.join(', ') + '.';
  };

  /* ───────────── Commandes texte : table de correspondance (thème Informatique embarquée) ─────────────
     Une commande = une lettre suivie d'un nombre entier, sans espace (ex. « A70 »). Le message peut contenir
     plusieurs commandes séparées par des espaces. Rien n'est évalué comme du code : simple lecture de texte. */
  function decoder(msg, table) {
    var res = [];
    String(msg || '').trim().split(/\s+/).forEach(function (c) {
      if (!c) return;
      if (c.length > 8) { res.push({ c: c.slice(0, 8) + '…', err: 'commande trop longue : ignorée' }); return; }
      var m = /^([A-Za-z])(\d+)?$/.exec(c);
      var t = m && table[m[1].toUpperCase()];
      if (!t) { res.push({ c: c, err: 'commande inconnue : ignorée' }); return; }
      var n = m[2] == null ? null : Number(m[2]);
      if (t.vals === 'aucun') { if (n != null) { res.push({ c: c, err: 'cette commande s’écrit sans nombre : ignorée' }); return; } }
      else if (n == null) { res.push({ c: c, err: 'il manque le nombre : ignorée' }); return; }
      else if (t.vals === '01' && n !== 0 && n !== 1) { res.push({ c: c, err: 'seules les valeurs 0 et 1 sont prévues : ignorée' }); return; }
      else if (t.vals === '100' && (n < 0 || n > 100)) { res.push({ c: c, err: 'valeur hors de 0 à 100 : ignorée' }); return; }
      res.push({ c: c.toUpperCase(), k: m[1].toUpperCase(), n: n });
    });
    if (res.length > 20) res = res.slice(0, 20).concat([{ c: '…', err: 'plus de 20 commandes : la suite est ignorée' }]);
    return res;
  }

  var T_ROBOT = { A: { vals: '100', txt: function (n) { return 'moteur gauche (A) à ' + n + ' %'; } },
                  B: { vals: '100', txt: function (n) { return 'moteur droit (B) à ' + n + ' %'; } },
                  L: { vals: '01', txt: function (n) { return n ? 'phare allumé' : 'phare éteint'; } },
                  S: { vals: 'aucun', txt: function () { return 'arrêt des deux moteurs'; } } };
  function RobotBox(root) {
    var self = this;
    this.root = root; this.st = { A: 0, B: 0, L: 0 };
    this.inp = root.querySelector('[data-rb-in]'); this.journal = root.querySelector('[data-rb-journal]');
    this.etat = root.querySelector('[data-rb-etat]'); this.svg = root.querySelector('[data-rb-svg]');
    root.querySelector('[data-rb-send]').addEventListener('click', function () { self.envoyer(self.inp.value); });
    this.inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); self.envoyer(self.inp.value); } });
    root.querySelector('[data-rb-reset]').addEventListener('click', function () { self.st = { A: 0, B: 0, L: 0 }; self.journal.textContent = ''; self.show(); });
    this.show();
  }
  RobotBox.prototype.envoyer = function (msg) {
    var self = this, d = decoder(msg, T_ROBOT);
    if (!d.length) return;
    var li = el('li'); li.appendChild(el('b', null, 'Reçu « ' + String(msg).trim().slice(0, 60) + ' » : '));
    li.appendChild(doc.createTextNode(d.map(function (x) {
      if (x.err) return x.c + ' → ' + x.err;
      if (x.k === 'S') { self.st.A = 0; self.st.B = 0; } else self.st[x.k] = x.n;
      return x.c + ' → ' + T_ROBOT[x.k].txt(x.n);
    }).join(' ; ') + '.'));
    this.journal.insertBefore(li, this.journal.firstChild);
    while (this.journal.children.length > 8) this.journal.removeChild(this.journal.lastChild);
    this.show();
  };
  RobotBox.prototype.mouvement = function () {
    var a = this.st.A, b = this.st.B;
    if (a === 0 && b === 0) return 'à l’arrêt';
    if (a === b) return 'avance tout droit (' + a + ' %)';
    return a > b ? 'tourne vers la droite (roue gauche plus rapide)' : 'tourne vers la gauche (roue droite plus rapide)';
  };
  RobotBox.prototype.show = function () {
    var st = this.st, e = this.etat; e.textContent = '';
    [['Moteur gauche (A)', st.A + ' %'], ['Moteur droit (B)', st.B + ' %'], ['Phare', st.L ? 'allumé' : 'éteint'], ['Mouvement', this.mouvement()]].forEach(function (l) {
      var li = el('li'); li.appendChild(el('b', null, l[0] + ' : ')); li.appendChild(doc.createTextNode(l[1])); e.appendChild(li);
    });
    var s = this.svg; while (s.firstChild) s.removeChild(s.firstChild);
    var NS = 'http://www.w3.org/2000/svg';
    function sv(t, a, p) { var n = doc.createElementNS(NS, t); Object.keys(a).forEach(function (k) { n.setAttribute(k, a[k]); }); (p || s).appendChild(n); return n; }
    sv('rect', { x: 70, y: 40, width: 100, height: 120, rx: 14, 'class': 'rb-corps' });
    sv('circle', { cx: 120, cy: 46, r: 10, 'class': st.L ? 'rb-phare rb-on' : 'rb-phare' });
    [['A', 40], ['B', 176]].forEach(function (r) {
      sv('rect', { x: r[1], y: 60, width: 24, height: 80, rx: 5, 'class': 'rb-roue' });
      var h = 0.8 * st[r[0]]; sv('rect', { x: r[1], y: 140 - h, width: 24, height: h, rx: 5, 'class': 'rb-jauge' });
      var t = sv('text', { x: r[1] + 12, y: 158, 'class': 'rb-txt', 'text-anchor': 'middle' }); t.textContent = r[0];
    });
    var a = st.A, b = st.B, fl = '';
    if (a || b) fl = a === b ? 'M120 125 L120 70 M108 82 L120 70 L132 82' : (a > b ? 'M110 125 Q115 80 150 72 M140 64 L150 72 L140 82' : 'M130 125 Q125 80 90 72 M100 64 L90 72 L100 82');
    if (fl) sv('path', { d: fl, 'class': 'rb-fleche' });
  };

  var T_PIECE = { L: { vals: '01', txt: function (n) { return n ? 'lampe allumée' : 'lampe éteinte'; } },
                  V: { vals: '100', txt: function (n) { return 'ventilateur à ' + n + ' %'; } },
                  M: { vals: '01', txt: function (n) { return n ? 'volet ouvert' : 'volet fermé'; } } };
  function IhmBox(root) {
    var self = this;
    this.root = root; this.st = { L: 0, V: 0, M: 0 };
    this.lignes = root.querySelectorAll('[data-ihm-ligne]'); this.capt = root.querySelectorAll('[data-ihm-capt]');
    this.panneau = root.querySelector('[data-ihm-panneau]'); this.avert = root.querySelector('[data-ihm-avert]');
    this.objet = root.querySelector('[data-ihm-objet]'); this.journal = root.querySelector('[data-ihm-journal]');
    root.querySelector('[data-ihm-creer]').addEventListener('click', function () { self.creer(); });
    root.querySelector('[data-ihm-reset]').addEventListener('click', function () { self.st = { L: 0, V: 0, M: 0 }; self.journal.textContent = ''; self.show(); });
    this.show();
  }
  IhmBox.prototype.temperature = function () { return 30 - this.st.V / 10; };
  function fr(x) { return String(x).replace('.', ','); }
  IhmBox.prototype.luminosite = function () { return 10 + 50 * this.st.L + 40 * this.st.M; };
  IhmBox.prototype.creer = function () {
    var self = this, p = this.panneau, av = this.avert, nb = 0;
    p.textContent = ''; av.textContent = '';
    var bts = el('div', 'ihm-btns');
    this.lignes.forEach(function (l, i) {
      var lib = l.querySelector('[data-ihm-lib]').value.trim().slice(0, 24), cmd = l.querySelector('[data-ihm-cmd]').value.trim();
      if (!lib && !cmd) return;
      if (!lib || !cmd) { av.appendChild(el('li', null, 'Bouton ' + (i + 1) + ' : il faut un texte et une commande.')); return; }
      var d = decoder(cmd, T_PIECE), bad = d.filter(function (x) { return x.err; });
      if (bad.length) { av.appendChild(el('li', null, 'Bouton ' + (i + 1) + ' (« ' + lib + ' ») : ' + bad.map(function (x) { return x.c + ' → ' + x.err; }).join(' ; ') + '.')); return; }
      var b = el('button', 'btn btn--sm', lib); b.type = 'button';
      b.addEventListener('click', function () { self.envoyer(cmd, lib); });
      bts.appendChild(b); nb++;
    });
    var aff = el('ul', 'ihm-aff'); aff.setAttribute('aria-live', 'polite'); this.aff = aff; this.choix = [];
    this.capt.forEach(function (c) { if (c.checked) self.choix.push(c.getAttribute('data-ihm-capt')); });
    if (nb < 2) av.appendChild(el('li', null, 'Une IHM qui pilote deux ou trois actionneurs a besoin d’au moins 2 boutons valides.'));
    if (!this.choix.length) av.appendChild(el('li', null, 'Coche au moins un capteur à afficher.'));
    if (nb) { var h = el('p', 'ael-lbl', 'Mon IHM'); p.appendChild(h); p.appendChild(bts); }
    if (this.choix.length) p.appendChild(aff);
    if (!av.children.length) av.appendChild(el('li', 'cf-ok', 'IHM créée : ' + nb + ' bouton' + (nb > 1 ? 's' : '') + ', ' + this.choix.length + ' affichage' + (this.choix.length > 1 ? 's' : '') + ' de capteur. Essaie-la !'));
    this.show();
  };
  IhmBox.prototype.envoyer = function (cmd, lib) {
    var self = this, d = decoder(cmd, T_PIECE);
    var li = el('li'); li.appendChild(el('b', null, '« ' + lib + ' » envoie ' + cmd.toUpperCase().replace(/\s+/g, ' ') + ' : '));
    li.appendChild(doc.createTextNode(d.map(function (x) { self.st[x.k] = x.n; return T_PIECE[x.k].txt(x.n); }).join(' ; ') + '.'));
    this.journal.insertBefore(li, this.journal.firstChild);
    while (this.journal.children.length > 8) this.journal.removeChild(this.journal.lastChild);
    this.show();
  };
  IhmBox.prototype.show = function () {
    var st = this.st, o = this.objet, self = this; o.textContent = '';
    [['Lampe', st.L ? 'allumée' : 'éteinte'], ['Ventilateur', st.V + ' %'], ['Volet', st.M ? 'ouvert' : 'fermé'],
     ['Capteur de température', fr(this.temperature()) + ' °C'], ['Capteur de luminosité', this.luminosite() + ' %']].forEach(function (l) {
      var li = el('li'); li.appendChild(el('b', null, l[0] + ' : ')); li.appendChild(doc.createTextNode(l[1])); o.appendChild(li);
    });
    if (this.aff) {
      this.aff.textContent = '';
      (this.choix || []).forEach(function (c) {
        self.aff.appendChild(el('li', null, c === 'T' ? 'Température : ' + fr(self.temperature()) + ' °C' : 'Luminosité : ' + self.luminosite() + ' %'));
      });
    }
  };

  /* ───────────── Tables CSV : lecture, tri, filtre, calcul, croisement (thème Données) ─────────────
     Les tables viennent du site (données fabriquées) ou d'un fichier CSV choisi sur l'appareil, lu localement
     (FileReader) : rien n'est envoyé. Affichage par textContent uniquement. */
  function lireCSV(txt) {
    txt = String(txt || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    var l1 = txt.split('\n', 1)[0], sep = ';';
    [';', ',', '\t'].forEach(function (c) { if (l1.split(c).length > l1.split(sep).length) sep = c; });
    var lignes = [], champ = '', ligne = [], q = false, i, c;
    for (i = 0; i < txt.length; i++) {
      c = txt[i];
      if (q) { if (c === '"') { if (txt[i + 1] === '"') { champ += '"'; i++; } else q = false; } else champ += c; }
      else if (c === '"' && champ === '') q = true;
      else if (c === sep) { ligne.push(champ); champ = ''; }
      else if (c === '\n') { ligne.push(champ); champ = ''; if (ligne.join('') !== '') lignes.push(ligne); ligne = []; if (lignes.length > 5001) break; }
      else champ += c;
    }
    if (champ !== '' || ligne.length) { ligne.push(champ); if (ligne.join('') !== '') lignes.push(ligne); }
    if (!lignes.length) return null;
    var large = lignes[0].length > MAXCOL;
    var tete = lignes[0].slice(0, MAXCOL).map(function (h, k) { h = court(h.trim()); return h || ('colonne ' + (k + 1)); });
    var rows = lignes.slice(1, 5001).map(function (r) { var o = []; for (var k = 0; k < tete.length; k++) o.push(court((r[k] || '').trim())); return o; });
    return { tete: tete, rows: rows, sep: sep, tronque: lignes.length > 5001, large: large };
  }
  var MAXCOL = 40, MAXCAR = 120, MAXCROIX = 5000;   /* plafonds : la page ne doit jamais se figer */
  function court(v) { return v.length > MAXCAR ? v.slice(0, MAXCAR) + '…' : v; }
  function nombre(v) { var t = String(v).replace(/\s/g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; }
  function fr2(x) { return (Math.round(x * 100) / 100).toString().replace('.', ','); }
  function TableBox(root) {
    var self = this, c = cfgOf(root);
    this.root = root; this.tables = {}; this.ordre = [];
    (c.tables || []).forEach(function (t) { var d = lireCSV(t.csv); if (d) { d.nom = t.nom; d.brut = t.csv; self.tables[t.nom] = d; self.ordre.push(t.nom); } });
    this.choix = root.querySelector('[data-tb-choix]'); this.wrap = root.querySelector('[data-tb-wrap]'); this.info = root.querySelector('[data-tb-info]');
    this.fCol = root.querySelector('[data-tb-fcol]'); this.fOp = root.querySelector('[data-tb-fop]'); this.fVal = root.querySelector('[data-tb-fval]');
    this.cCol = root.querySelector('[data-tb-ccol]'); this.cFn = root.querySelector('[data-tb-cfn]'); this.cOut = root.querySelector('[data-tb-cout]');
    this.brut = root.querySelector('[data-tb-brut]'); this.xOut = root.querySelector('[data-tb-xout]'); this.fichier = root.querySelector('[data-tb-fichier]');
    this.choix.addEventListener('change', function () { self.ouvrir(self.choix.value); });
    root.querySelector('[data-tb-filtrer]').addEventListener('click', function () { self.filtre = { col: Number(self.fCol.value), op: self.fOp.value, val: self.fVal.value.trim() }; self.show(); });
    root.querySelector('[data-tb-effacer]').addEventListener('click', function () { self.filtre = null; self.fVal.value = ''; self.tri = null; self.show(); });
    root.querySelector('[data-tb-calc]').addEventListener('click', function () { self.calculer(); });
    root.querySelector('[data-tb-voir]').addEventListener('click', function () { self.brut.hidden = !self.brut.hidden; self.montrerBrut(); });
    root.querySelector('[data-tb-croiser]').addEventListener('click', function () { self.croiser(); });
    this.fichier.addEventListener('change', function () {
      var f = self.fichier.files && self.fichier.files[0]; if (!f) return;
      if (f.size > 2 * 1024 * 1024) { self.info.textContent = 'Fichier trop gros pour cet outil (2 Mo au plus).'; return; }
      var r = new FileReader(), essai = 0;
      r.onload = function () {
        var txt = String(r.result);
        if (essai === 0 && txt.indexOf('\uFFFD') >= 0) { essai = 1; r.readAsText(f, 'windows-1252'); return; }   /* fichier non UTF-8 : relu en Windows-1252 */
        var debut = txt.replace(/^\uFEFF/, '').trim().charAt(0);
        if (debut === '{' || debut === '[' || debut === '<') { self.info.textContent = 'Ce fichier n’est pas une table CSV (fichier ' + (debut === '<' ? 'HTML ou XML' : 'JSON ou GeoJSON') + ') : choisis, sur le site de données, le fichier au format CSV.'; return; }
        var d = lireCSV(txt); if (!d) { self.info.textContent = 'Fichier vide ou illisible.'; return; }
        if (!d.rows.length) { self.info.textContent = 'Ce fichier ne contient qu’une ligne : ce n’est pas une table CSV utilisable (il faut une ligne de descripteurs puis une ligne par objet).'; return; }
        d.nom = 'Mon fichier : ' + f.name.slice(0, 40); d.brut = txt.slice(0, 20000); self.ajouter(d);
      };
      r.readAsText(f); self.fichier.value = '';
    });
    this.remplirChoix(); if (this.ordre.length) this.ouvrir(this.ordre[0]);
  }
  TableBox.prototype.ajouter = function (d) { if (!this.tables[d.nom]) this.ordre.push(d.nom); this.tables[d.nom] = d; this.remplirChoix(); this.ouvrir(d.nom); };
  TableBox.prototype.remplirChoix = function () {
    var self = this; this.choix.textContent = '';
    this.ordre.forEach(function (n) { var o = el('option', null, n); o.value = n; self.choix.appendChild(o); });
  };
  TableBox.prototype.ouvrir = function (nom) {
    var self = this, t = this.tables[nom]; if (!t) return;
    this.t = t; this.choix.value = nom; this.filtre = null; this.tri = null; this.cOut.textContent = ''; this.xOut.textContent = '';
    [this.fCol, this.cCol].forEach(function (s) { s.textContent = ''; t.tete.forEach(function (h, k) { var o = el('option', null, h); o.value = String(k); s.appendChild(o); }); });
    this.show(); this.montrerBrut();
  };
  TableBox.prototype.lignes = function () {
    var t = this.t, f = this.filtre, rows = t.rows.slice();
    if (f) rows = rows.filter(function (r) {
      var v = r[f.col], a = nombre(v), b = nombre(f.val), num = !isNaN(a) && !isNaN(b);
      var cmp = num ? a - b : v.localeCompare(f.val, 'fr', { sensitivity: 'base' });
      switch (f.op) {
        case 'eq': return num ? a === b : cmp === 0;
        case 'ne': return num ? a !== b : cmp !== 0;
        case 'lt': return cmp < 0; case 'le': return cmp <= 0; case 'gt': return cmp > 0; case 'ge': return cmp >= 0;
        case 'ct': return v.toLowerCase().indexOf(f.val.toLowerCase()) >= 0;
      } return true;
    });
    if (this.tri) {
      var k = this.tri.col, sg = this.tri.sens, tousNum = rows.every(function (r) { return !isNaN(nombre(r[k])); });
      rows.sort(function (x, y) { var d = tousNum ? nombre(x[k]) - nombre(y[k]) : x[k].localeCompare(y[k], 'fr', { sensitivity: 'base', numeric: true }); return sg * d; });
    }
    return rows;
  };
  TableBox.prototype.show = function () {
    var self = this, t = this.t, rows = this.lignes(), w = this.wrap; w.textContent = '';
    var tab = el('table', 'gr-tab tb-tab'), th = el('thead'), tr = el('tr');
    t.tete.forEach(function (h, k) {
      var c = el('th'); c.scope = 'col';
      var b = el('button', 'tb-tri', h + (self.tri && self.tri.col === k ? (self.tri.sens > 0 ? ' ▲' : ' ▼') : '')); b.type = 'button';
      b.setAttribute('aria-label', 'Trier selon ' + h);
      b.addEventListener('click', function () { self.tri = (self.tri && self.tri.col === k && self.tri.sens > 0) ? { col: k, sens: -1 } : { col: k, sens: 1 }; self.show(); });
      c.appendChild(b); tr.appendChild(c);
    });
    th.appendChild(tr); tab.appendChild(th);
    var tb = el('tbody');
    rows.slice(0, 200).forEach(function (r) { var l = el('tr'); r.forEach(function (v) { l.appendChild(el('td', null, v)); }); tb.appendChild(l); });
    tab.appendChild(tb); w.appendChild(tab);
    var f = this.filtre, ops = { eq: '=', ne: '≠', lt: '<', le: '≤', gt: '>', ge: '≥', ct: 'contient' };
    this.info.textContent = rows.length + ' ligne' + (rows.length > 1 ? 's' : '') + ' sur ' + t.rows.length + (f ? ' (filtre : ' + t.tete[f.col] + ' ' + ops[f.op] + ' « ' + f.val + ' »)' : '') +
      (this.tri ? ' ; tri selon ' + t.tete[this.tri.col] + (this.tri.sens > 0 ? ' (croissant)' : ' (décroissant)') : '') + (rows.length > 200 ? ' ; seules les 200 premières lignes sont affichées' : '') + (t.tronque ? ' ; fichier limité à 5 000 lignes' : '') + (t.large ? ' ; seules les ' + MAXCOL + ' premières colonnes sont lues' : '') + '.';
  };
  TableBox.prototype.calculer = function () {
    var k = Number(this.cCol.value), fn = this.cFn.value, rows = this.lignes(), h = this.t.tete[k];
    if (fn === 'nb') { this.cOut.textContent = 'Nombre de lignes : ' + rows.length + '.'; return; }
    var v = rows.map(function (r) { return nombre(r[k]); });
    if (!v.length) { this.cOut.textContent = 'Aucune ligne : rien à calculer.'; return; }
    if (v.some(isNaN)) { this.cOut.textContent = 'La colonne « ' + h + ' » ne contient pas que des nombres : seul le nombre de lignes peut être calculé.'; return; }
    var s = v.reduce(function (a, b) { return a + b; }, 0), r;
    if (fn === 'somme') r = 'Somme de « ' + h + ' » : ' + fr2(s);
    else if (fn === 'moy') r = 'Moyenne de « ' + h + ' » : ' + fr2(s / v.length);
    else if (fn === 'min') r = 'Minimum de « ' + h + ' » : ' + fr2(Math.min.apply(null, v));
    else r = 'Maximum de « ' + h + ' » : ' + fr2(Math.max.apply(null, v));
    this.cOut.textContent = r + ' (sur ' + v.length + ' ligne' + (v.length > 1 ? 's' : '') + ').';
  };
  TableBox.prototype.montrerBrut = function () {
    if (this.brut.hidden || !this.t) return;
    var b = String(this.t.brut || '').split(/\r?\n/).slice(0, 30).map(function (l) { return l.length > 300 ? l.slice(0, 300) + '…' : l; }).join('\n');
    this.brut.textContent = b + (String(this.t.brut || '').split(/\r?\n/).length > 30 ? '\n…' : '');
  };
  TableBox.prototype.croiser = function () {
    var a = this.t, self = this, out = this.xOut; out.textContent = '';
    var autre = null, ka = -1, kb = -1;
    this.ordre.forEach(function (n) {
      var b = self.tables[n]; if (b === a || autre || n.indexOf('Croisement') === 0) return;
      a.tete.forEach(function (h, i) { var j = b.tete.indexOf(h); if (j >= 0 && ka < 0) { ka = i; kb = j; autre = b; } });
    });
    if (!autre) { out.textContent = 'Aucune autre table n’a de descripteur commun avec celle-ci.'; return; }
    var tete = a.tete.concat(autre.tete.filter(function (h, j) { return j !== kb; })), rows = [];
    var plein = false;
    a.rows.some(function (r) { return autre.rows.some(function (s) { if (r[ka] === s[kb]) { if (rows.length >= MAXCROIX) { plein = true; return true; } rows.push(r.concat(s.filter(function (v, j) { return j !== kb; }))); } return false; }); });
    var nom = 'Croisement : ' + a.nom + ' et ' + autre.nom;
    var brut = [tete.join(';')].concat(rows.map(function (r) { return r.join(';'); })).join('\n');
    this.ajouter({ nom: nom, tete: tete, rows: rows, brut: brut });
    this.xOut.textContent = 'Nouvelle table : chaque ligne de « ' + a.nom + ' » est complétée par la ligne de « ' + autre.nom + ' » qui a la même valeur du descripteur « ' + a.tete[ka] + ' » (' + rows.length + ' ligne' + (rows.length > 1 ? 's' : '') + (plein ? ' : croisement limité aux 5 000 premières' : '') + ').';
  };

  /* ───────────── Stockage dans le nuage simulé (thème Données) ───────────── */
  var APP = { ordi: 'ordinateur', tel: 'téléphone' }, DU = { ordi: 'de l’ordinateur', tel: 'du téléphone' }, LE = { ordi: 'L’ordinateur', tel: 'Le téléphone' };
  function NuageBox(root) {
    var self = this;
    this.root = root; this.n = 2; this.log = root.querySelector('[data-nu-log]');
    this.cols = { ordi: root.querySelector('[data-nu-col="ordi"]'), nuage: root.querySelector('[data-nu-col="nuage"]'), tel: root.querySelector('[data-nu-col="tel"]') };
    this.mode = { ordi: root.querySelector('[data-nu-mode="ordi"]'), tel: root.querySelector('[data-nu-mode="tel"]') };
    this.sel = { ordi: root.querySelector('[data-nu-sel="ordi"]'), tel: root.querySelector('[data-nu-sel="tel"]'), partage: root.querySelector('[data-nu-sel="partage"]') };
    this.droit = root.querySelector('[data-nu-droit]'); this.cam = root.querySelector('[data-nu-cam]');
    root.querySelectorAll('[data-nu-act]').forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-nu-act').split(':'); self[a[0]](a[1]); }); });
    ['ordi', 'tel'].forEach(function (d) { self.mode[d].addEventListener('change', function () { self.note(LE[d] + ' passe en synchronisation ' + (self.mode[d].value === 'auto' ? 'automatique.' : 'manuelle.')); if (self.mode[d].value === 'auto') self.synchro(d, true); self.show(); }); });
    this.depart();
  }
  NuageBox.prototype.depart = function () {
    this.nuage = { 'exposé.odt': { rev: 1, par: 'ordinateur' }, 'photo-sortie.jpg': { rev: 2, par: 'téléphone' } };
    this.loc = { ordi: {}, tel: {} }; this.n = 2; this.partage = null; this.cle = null;
    var self = this;
    ['ordi', 'tel'].forEach(function (d) { Object.keys(self.nuage).forEach(function (f) { var c = self.nuage[f]; self.loc[d][f] = { rev: c.rev, par: c.par, base: c.rev, sale: false }; }); });
    this.mode.ordi.value = 'auto'; this.mode.tel.value = 'manuel'; this.log.textContent = ''; this.droit.value = 'lecture';
    this.note('Départ : deux fichiers, à jour sur les deux appareils. Ordinateur : synchronisation automatique ; téléphone : manuelle.');
    this.show();
  };
  NuageBox.prototype.note = function (t) { var li = el('li', null, t); this.log.insertBefore(li, this.log.firstChild); while (this.log.children.length > 12) this.log.removeChild(this.log.lastChild); };
  NuageBox.prototype.choisi = function (d) { return this.sel[d].value; };
  NuageBox.prototype.apres = function (d) { if (this.mode[d].value === 'auto') this.synchro(d, true); this.show(); };
  NuageBox.prototype.modifier = function (d) {
    var f = this.choisi(d), c = this.loc[d][f]; if (!c || c.suppr) return;
    c.rev = ++this.n; c.par = APP[d]; c.sale = true; this.note('Sur ' + (d === 'ordi' ? 'l’ordinateur' : 'le téléphone') + ' : « ' + f + ' » modifié (version ' + c.rev + ').'); this.apres(d);
  };
  NuageBox.prototype.creer = function (d) {
    var k = 1; while (this.loc[d]['notes-' + k + '.txt'] || this.nuage['notes-' + k + '.txt']) k++;
    var f = 'notes-' + k + '.txt'; this.loc[d][f] = { rev: ++this.n, par: APP[d], base: null, sale: true };
    this.note('Sur ' + (d === 'ordi' ? 'l’ordinateur' : 'le téléphone') + ' : « ' + f + ' » créé (version ' + this.n + ').'); this.apres(d);
  };
  NuageBox.prototype.supprimer = function (d) {
    var f = this.choisi(d), c = this.loc[d][f]; if (!c || c.suppr) return;
    c.suppr = true; c.sale = true; this.note('Sur ' + (d === 'ordi' ? 'l’ordinateur' : 'le téléphone') + ' : « ' + f + ' » supprimé.'); this.apres(d);
  };
  NuageBox.prototype.sync = function (d) { this.synchro(d, false); this.show(); };
  NuageBox.prototype.synchro = function (d, auto) {
    var self = this, L = this.loc[d], N = this.nuage, msgs = [], pousse = false;
    Object.keys(L).forEach(function (f) {
      var c = L[f]; if (!c.sale) return;
      var n = N[f], baseOk = (n ? n.rev : null) === c.base;
      if (baseOk) {
        if (c.suppr) { delete N[f]; delete L[f]; pousse = true; msgs.push('« ' + f + ' » supprimé du nuage'); }
        else { N[f] = { rev: c.rev, par: c.par }; c.base = c.rev; c.sale = false; pousse = true; msgs.push('« ' + f + ' » envoyé (version ' + c.rev + ')'); }
      } else if (c.suppr) { delete L[f]; msgs.push('« ' + f + ' » avait été modifié ailleurs : il n’est pas supprimé du nuage'); }
      else {
        var g, q = 1;
        do { g = f.replace(/(\.[^.]+)$/, ' (conflit ' + APP[d] + (q > 1 ? ' ' + q : '') + ')$1'); q++; } while (N[g] || L[g]);
        N[g] = { rev: c.rev, par: c.par }; pousse = true; L[g] = { rev: c.rev, par: c.par, base: c.rev, sale: false }; delete L[f];
        msgs.push('conflit sur « ' + f + ' » : modifié aussi ailleurs, ta version est gardée sous le nom « ' + g + ' »');
      }
    });
    Object.keys(N).forEach(function (f) { var c = L[f]; if (!c || (!c.sale && c.base !== N[f].rev)) { L[f] = { rev: N[f].rev, par: N[f].par, base: N[f].rev, sale: false }; msgs.push('« ' + f + ' » reçu du nuage (version ' + N[f].rev + ')'); } });
    Object.keys(L).forEach(function (f) { if (!N[f] && !L[f].sale) { delete L[f]; msgs.push('« ' + f + ' » retiré (supprimé ailleurs)'); } });
    this.note('Synchronisation ' + (auto ? 'automatique' : 'manuelle') + ' ' + DU[d] + (msgs.length ? ' : ' + msgs.join(' ; ') + '.' : ' : tout est déjà à jour.'));
    var autre = d === 'ordi' ? 'tel' : 'ordi';
    if (pousse && this.mode[autre].value === 'auto') this.synchro(autre, true);   /* un appareil en mode automatique reçoit aussitôt les changements du nuage */
  };
  NuageBox.prototype.partager = function () {
    var f = this.sel.partage.value; if (!this.nuage[f]) return;
    this.partage = { f: f, droit: this.droit.value };
    this.note('« ' + f + ' » partagé avec un camarade, ' + (this.droit.value === 'lecture' ? 'en lecture seule.' : 'avec droit de modification.')); this.show();
  };
  NuageBox.prototype.camarade = function (act) {
    var p = this.partage;
    if (!p || !this.nuage[p.f]) { this.note('Le camarade ne voit aucun fichier partagé.'); this.show(); return; }
    if (act === 'lire') this.note('Le camarade ouvre « ' + p.f + ' » : il voit la version ' + this.nuage[p.f].rev + '.');
    else if (p.droit === 'lecture') this.note('Le camarade essaie de modifier « ' + p.f + ' » : refusé, le partage est en lecture seule.');
    else { this.nuage[p.f] = { rev: ++this.n, par: 'camarade' }; this.note('Le camarade modifie « ' + p.f + ' » dans le nuage (version ' + this.n + ').'); var self = this; ['ordi', 'tel'].forEach(function (d) { if (self.mode[d].value === 'auto') self.synchro(d, true); }); }
    this.show();
  };
  NuageBox.prototype.sauver = function () { this.cle = JSON.parse(JSON.stringify(this.nuage)); this.note('Sauvegarde : le contenu du nuage est copié sur une clé USB (' + Object.keys(this.cle).length + ' fichier' + (Object.keys(this.cle).length > 1 ? 's' : '') + ').'); this.show(); };
  NuageBox.prototype.restaurer = function () {
    if (!this.cle) { this.note('Aucune sauvegarde sur la clé USB.'); this.show(); return; }
    var self = this, k = 0; Object.keys(this.cle).forEach(function (f) { if (!self.nuage[f]) { self.nuage[f] = self.cle[f]; k++; } });
    this.note('Restauration depuis la clé USB : ' + k + ' fichier' + (k > 1 ? 's' : '') + ' remis dans le nuage.');
    ['ordi', 'tel'].forEach(function (d) { if (self.mode[d].value === 'auto') self.synchro(d, true); }); this.show();
  };
  NuageBox.prototype.show = function () {
    var self = this;
    function liste(ul, obj, local) {
      ul.textContent = '';
      var noms = Object.keys(obj).sort();
      if (!noms.length) ul.appendChild(el('li', 'cf-cache', 'aucun fichier'));
      noms.forEach(function (f) {
        var c = obj[f], li = el('li'); li.appendChild(el('b', null, f));
        li.appendChild(doc.createTextNode(c.suppr ? ' — supprimé ici, à synchroniser' : ' — version ' + c.rev + ' (' + c.par + ')' + (local && c.sale ? ', à synchroniser' : '')));
        if (local && c.sale) li.className = 'nu-sale'; ul.appendChild(li);
      });
    }
    liste(this.cols.ordi, this.loc.ordi, true); liste(this.cols.nuage, this.nuage, false); liste(this.cols.tel, this.loc.tel, true);
    function remplir(s, noms) { var v = s.value; s.textContent = ''; noms.forEach(function (f) { var o = el('option', null, f); o.value = f; s.appendChild(o); }); if (noms.indexOf(v) >= 0) s.value = v; }
    remplir(this.sel.ordi, Object.keys(this.loc.ordi).filter(function (f) { return !self.loc.ordi[f].suppr; }).sort());
    remplir(this.sel.tel, Object.keys(this.loc.tel).filter(function (f) { return !self.loc.tel[f].suppr; }).sort());
    remplir(this.sel.partage, Object.keys(this.nuage).sort());
    var p = this.partage;
    this.cam.textContent = p && this.nuage[p.f] ? '« ' + p.f + ' » (' + (p.droit === 'lecture' ? 'lecture seule' : 'modification autorisée') + ')' : 'aucun fichier partagé';
  };

  function init() {
    doc.querySelectorAll('[data-html]').forEach(function (r) { r.__h = new HtmlBox(r); });
    doc.querySelectorAll('[data-url]').forEach(function (r) { r.__u = new UrlBox(r); });
    doc.querySelectorAll('[data-gr]').forEach(function (r) { r.__g = new GrapheBox(r); });
    doc.querySelectorAll('[data-carte]').forEach(function (r) { r.__c = new CarteBox(r); });
    doc.querySelectorAll('[data-iti]').forEach(function (r) { r.__i = new ItiBox(r); });
    doc.querySelectorAll('[data-rvb]').forEach(function (r) { r.__r = new RvbBox(r); });
    doc.querySelectorAll('[data-pi]').forEach(function (r) { r.__p = new PyImgBox(r); });
    doc.querySelectorAll('[data-exif]').forEach(function (r) { r.__e = new ExifBox(r); });
    doc.querySelectorAll('[data-cf]').forEach(function (r) { r.__f = new ConfidBox(r); });
    doc.querySelectorAll('[data-rs]').forEach(function (r) { r.__s = new ReseauBox(r); });
    doc.querySelectorAll('[data-rb]').forEach(function (r) { r.__b = new RobotBox(r); });
    doc.querySelectorAll('[data-ihm]').forEach(function (r) { r.__m = new IhmBox(r); });
    doc.querySelectorAll('[data-tb]').forEach(function (r) { r.__t = new TableBox(r); });
    doc.querySelectorAll('[data-nu]').forEach(function (r) { r.__n = new NuageBox(r); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
