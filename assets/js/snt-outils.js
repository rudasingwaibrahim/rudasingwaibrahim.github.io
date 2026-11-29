/* Σ Sigma — outils SNT des activités en ligne (/en-ligne/snt-…/), blocs de _data/activites_en_ligne.yml :
   - html   : éditeur HTML/CSS à aperçu immédiat. L'aperçu est un cadre isolé (iframe sandbox sans aucune
              permission, contenu passé par srcdoc, politique de sécurité qui interdit toute requête externe) :
              aucun script n'y est exécuté, aucun lien ne s'y ouvre, rien n'est envoyé au site.
              Le travail est gardé sur l'appareil (localStorage) et peut être téléchargé en fichier .html.
   - url    : simulateur d'URL et de requête HTTP (décomposition, domaine réel, paramètres, requête GET ou POST).
   - graphe : mini-graphe de pages pour la popularité (liens entrants, méthode du partage, surfeur aléatoire).
   Aucun cookie, aucun compte, aucune requête réseau. */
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
        if (e.hasAttribute('href')) e.setAttribute('href', '#');
        if (e.hasAttribute('xlink:href')) e.setAttribute('xlink:href', '#');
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
      'Host: ' + u.host, 'User-Agent: Mozilla/5.0 (navigateur de l’élève)', 'Accept: text/html', 'Accept-Language: fr'];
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

  function init() {
    doc.querySelectorAll('[data-html]').forEach(function (r) { r.__h = new HtmlBox(r); });
    doc.querySelectorAll('[data-url]').forEach(function (r) { r.__u = new UrlBox(r); });
    doc.querySelectorAll('[data-gr]').forEach(function (r) { r.__g = new GrapheBox(r); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
