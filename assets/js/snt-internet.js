/* Σ Sigma — outils SNT du thème Internet (/en-ligne/snt-ch2-…/), blocs de _data/activites_en_ligne.yml :
   - routage : réseau de routeurs simulé (paquets, cartes locales, liaison coupée, routeur en panne,
               nombre maximal de routeurs, répartition de charge, congestion, TCP).
   - dns     : résolution DNS simulée (résolveur, serveur racine, serveur de l'extension, serveur du domaine,
               cache, recherche inverse) sur des noms réservés aux exemples (.example, .test)
               et des adresses réservées à la documentation (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).
   Aucune requête réseau : tout est calculé sur l'appareil. Affichage par textContent uniquement. */
(function () {
  'use strict';
  var doc = document;
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var NS = 'http://www.w3.org/2000/svg';
  function sv(p, t, a) { var n = doc.createElementNS(NS, t); Object.keys(a).forEach(function (k) { n.setAttribute(k, a[k]); }); p.appendChild(n); return n; }

  /* ───────────── Routage de paquets ───────────── */
  var NOEUDS = { E: [40, 150], R1: [130, 150], R2: [250, 60], R3: [250, 240], R4: [380, 240], R5: [460, 150], S: [550, 150] };
  var LIENS = [['E', 'R1', 2], ['R1', 'R2', 10], ['R1', 'R3', 4], ['R2', 'R5', 12], ['R2', 'R4', 6], ['R3', 'R4', 4], ['R4', 'R5', 4], ['R5', 'S', 2]];
  function cle(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
  function RoutageBox(root) {
    var self = this;
    this.root = root;
    this.q = function (s) { return root.querySelector(s); };
    this.svg = this.q('[data-rt-svg]'); this.out = this.q('[data-rt-out]'); this.bilan = this.q('[data-rt-bilan]'); this.cartes = this.q('[data-rt-cartes]');
    root.querySelector('[data-rt-envoyer]').addEventListener('click', function () { self.envoyer(); });
    root.querySelectorAll('select, input[type=checkbox]').forEach(function (c) { c.addEventListener('change', function () { self.dessiner(); self.montrerCartes(); }); });
    this.dessiner(); this.montrerCartes();
  }
  RoutageBox.prototype.etat = function () {
    var q = this.q;
    return { coupe: q('[data-rt-coupe]').value, panne: q('[data-rt-panne]').value, ajour: q('[data-rt-ajour]').checked,
      max: Number(q('[data-rt-max]').value), charge: q('[data-rt-charge]').checked, congestion: q('[data-rt-cong]').checked, tcp: q('[data-rt-tcp]').checked,
      msg: Array.from(q('[data-rt-msg]').value || '').slice(0, 40) };
  };
  RoutageBox.prototype.voisins = function (n, st, reel) {
    var r = [];
    LIENS.forEach(function (l) {
      if (reel && (cle(l[0], l[1]) === st.coupe || l[0] === st.panne || l[1] === st.panne)) return;
      if (l[0] === n) r.push([l[1], l[2]]); else if (l[1] === n) r.push([l[0], l[2]]);
    });
    return r;
  };
  /* carte locale : nombre de routeurs jusqu'au serveur, calculé sur le réseau connu (intact si les cartes ne sont pas à jour) */
  RoutageBox.prototype.distances = function (st, connu) {
    var d = { S: 0 }, file = ['S'], self = this;
    while (file.length) { var u = file.shift(); self.voisins(u, st, connu).forEach(function (v) { if (d[v[0]] == null && v[0] !== 'E') { d[v[0]] = d[u] + 1; file.push(v[0]); } }); }
    return d;
  };
  RoutageBox.prototype.suivant = function (r, st, d, impose) {
    var self = this, best = null;
    this.voisins(r, st, st.ajour).forEach(function (v) {
      if (v[0] === 'E' || d[v[0]] == null) return;
      if (impose && v[0] !== impose) return;
      if (!best || d[v[0]] < d[best[0]] || (d[v[0]] === d[best[0]] && v[1] < best[1])) best = v;
    });
    return best ? best[0] : null;
  };
  RoutageBox.prototype.trajet = function (k, st, d, compteur) {
    var ch = ['E'], t = 2, r = 'R1', nb = 0, self = this;
    while (true) {
      ch.push(r);
      if (r === 'S') return { ok: true, ch: ch, t: t };
      if (r === st.panne) return { ok: false, ch: ch, pourquoi: 'perdu : le routeur ' + r + ' est en panne' };
      nb++;
      if (nb > st.max) return { ok: false, ch: ch, pourquoi: 'détruit par ' + r + ' : nombre maximal de routeurs (' + st.max + ') atteint' };
      if (r === 'R5' && st.congestion) { compteur.n++; if (compteur.n % 3 === 0) return { ok: false, ch: ch, pourquoi: 'détruit par R5, surchargé (congestion)' }; }
      var impose = (r === 'R1' && st.charge) ? (k % 2 ? 'R2' : 'R3') : null;
      if (impose && st.ajour && (d[impose] == null || d[impose] > d[r])) impose = null;
      var nh = this.suivant(r, st, d, impose) || (impose ? this.suivant(r, st, d, null) : null);
      if (!nh) return { ok: false, ch: ch, pourquoi: 'détruit par ' + r + ' : aucune route connue vers le serveur' };
      var lien = LIENS.filter(function (l) { return cle(l[0], l[1]) === cle(r, nh); })[0];
      if (cle(r, nh) === st.coupe) return { ok: false, ch: ch, pourquoi: 'perdu : la liaison ' + r + '–' + nh + ' est coupée' };
      t += lien[2]; r = nh;
      if (ch.length > 12) return { ok: false, ch: ch, pourquoi: 'détruit : boucle' };
    }
  };
  RoutageBox.prototype.envoyer = function () {
    var st = this.etat(), self = this, d = this.distances(st, st.ajour), compteur = { n: 0 };
    var msg = st.msg.length ? st.msg : Array.from('BONJOUR'), pq = [];
    for (var i = 0; i < msg.length; i += 4) pq.push(msg.slice(i, i + 4).join(''));
    var out = this.out; out.textContent = '';
    var tab = el('table', 'gr-tab rt-tab'), tr = el('tr');
    ['Paquet', 'Contenu', 'Chemin', 'Résultat'].forEach(function (h) { var c = el('th', null, h); c.scope = 'col'; tr.appendChild(c); });
    var th = el('thead'); th.appendChild(tr); tab.appendChild(th);
    var tb = el('tbody'), recus = [];
    pq.forEach(function (c, k) {
      var r = self.trajet(k + 1, st, d, compteur), l = el('tr');
      [String(k + 1), '« ' + c + ' »', r.ch.join(' → '), r.ok ? 'arrivé à ' + (k + r.t) + ' ms' : r.pourquoi].forEach(function (v) { l.appendChild(el('td', null, v)); });
      if (!r.ok) l.className = 'rt-perdu';
      tb.appendChild(l);
      if (r.ok) recus.push({ k: k + 1, c: c, t: k + r.t });
    });
    tab.appendChild(tb); out.appendChild(tab);
    recus.sort(function (a, b) { return a.t - b.t || a.k - b.k; });
    var b = this.bilan; b.textContent = '';
    var ordre = recus.map(function (x) { return x.k; }).join(', ');
    b.appendChild(el('li', null, 'Paquets reçus, dans l’ordre d’arrivée : ' + (ordre || 'aucun') + '.'));
    b.appendChild(el('li', null, 'Message lu dans l’ordre d’arrivée, sans TCP : « ' + recus.map(function (x) { return x.c; }).join('') + ' »' + (recus.length < pq.length ? ' (' + (pq.length - recus.length) + ' paquet' + (pq.length - recus.length > 1 ? 's' : '') + ' manquant' + (pq.length - recus.length > 1 ? 's' : '') + ')' : '') + '.'));
    if (st.tcp) {
      var manque = pq.map(function (c, k) { return k + 1; }).filter(function (k) { return !recus.some(function (x) { return x.k === k; }); });
      var renvois = 0, tours = 0, fin = recus.length ? Math.max.apply(null, recus.map(function (x) { return x.t; })) : 0, echec = [];
      while (manque.length && tours < 5) {
        tours++; var encore = [], depart = fin + 30;
        manque.forEach(function (k, j) {
          renvois++; var r = self.trajet(k, st, d, compteur);
          if (r.ok) { recus.push({ k: k, c: pq[k - 1], t: depart + j + r.t }); fin = Math.max(fin, depart + j + r.t); } else { encore.push(k); echec = [r.pourquoi]; }
        });
        manque = encore;
      }
      b.appendChild(el('li', null, 'Avec TCP : le destinataire accuse réception ; ' + (renvois ? renvois + ' renvoi' + (renvois > 1 ? 's' : '') + ' demandé' + (renvois > 1 ? 's' : '') + ' (un paquet perdu plusieurs fois est renvoyé plusieurs fois)' : 'aucun paquet à redemander') + '.'));
      if (manque.length) b.appendChild(el('li', 'rt-perdu', 'Échec : ' + (manque.length > 1 ? 'les paquets ' : 'le paquet ') + manque.join(', ') + ' n’arrive' + (manque.length > 1 ? 'nt' : '') + ' jamais (' + echec[0] + ') : TCP ' + (manque.length > 1 ? 'les' : 'le') + ' redemande, mais chaque renvoi subit le même sort.'));
      else { recus.sort(function (a, b) { return a.k - b.k; }); b.appendChild(el('li', 'rt-ok', 'Message remis dans l’ordre par TCP : « ' + recus.map(function (x) { return x.c; }).join('') + ' », complet à ' + fin + ' ms.')); }
    } else b.appendChild(el('li', null, 'Sans TCP, personne ne redemande les paquets perdus et personne ne les remet dans l’ordre.'));
  };
  RoutageBox.prototype.montrerCartes = function () {
    var st = this.etat(), d = this.distances(st, st.ajour), c = this.cartes, self = this; c.textContent = '';
    ['R1', 'R2', 'R3', 'R4', 'R5'].forEach(function (r) {
      var nh = self.suivant(r, st, d, null);
      c.appendChild(el('li', null, r + ' : ' + (d[r] == null ? 'ne connaît aucune route vers le serveur' : 'serveur à ' + d[r] + ' routeur' + (d[r] > 1 ? 's' : '') + ' de lui (lui compris) ; envoie vers ' + (nh === 'S' ? 'le serveur' : nh))));
    });
  };
  RoutageBox.prototype.dessiner = function () {
    var st = this.etat(), s = this.svg; while (s.firstChild) s.removeChild(s.firstChild);
    LIENS.forEach(function (l) {
      var a = NOEUDS[l[0]], b = NOEUDS[l[1]], coupe = cle(l[0], l[1]) === st.coupe;
      sv(s, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': coupe ? 'rt-lien rt-coupe' : 'rt-lien' });
      var t = sv(s, 'text', { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - 6, 'class': 'rt-ms', 'text-anchor': 'middle' }); t.textContent = l[2] + ' ms';
    });
    Object.keys(NOEUDS).forEach(function (n) {
      var p = NOEUDS[n], machine = n === 'E' || n === 'S';
      if (machine) sv(s, 'rect', { x: p[0] - 22, y: p[1] - 16, width: 44, height: 32, rx: 6, 'class': 'rt-machine' });
      else sv(s, 'circle', { cx: p[0], cy: p[1], r: 20, 'class': n === st.panne ? 'rt-routeur rt-panne' : 'rt-routeur' });
      var t = sv(s, 'text', { x: p[0], y: p[1] + 5, 'class': 'rt-nom', 'text-anchor': 'middle' }); t.textContent = n;
    });
    var a = sv(s, 'text', { x: 40, y: 190, 'class': 'rt-ms', 'text-anchor': 'middle' }); a.textContent = 'émetteur';
    var z = sv(s, 'text', { x: 550, y: 190, 'class': 'rt-ms', 'text-anchor': 'middle' }); z.textContent = 'serveur';
  };

  /* ───────────── Résolution DNS simulée ───────────── */
  var ZONES = {
    __proto__: null,
    'example': { srv: '192.0.2.53', domaines: { 'mediatheque.example': { srv: '203.0.113.53', noms: { 'www.mediatheque.example': '203.0.113.10', 'videos.mediatheque.example': '203.0.113.25' } } } },
    'test': { srv: '192.0.2.54', domaines: { 'cours-sigma.test': { srv: '198.51.100.53', noms: { 'www.cours-sigma.test': '198.51.100.7', 'mail.cours-sigma.test': '198.51.100.8' } } } }
  };
  function DnsBox(root) {
    var self = this;
    this.root = root; this.cache = Object.create(null);
    this.inp = root.querySelector('[data-dns-in]'); this.out = root.querySelector('[data-dns-out]'); this.res = root.querySelector('[data-dns-res]');
    root.querySelector('[data-dns-go]').addEventListener('click', function () { self.resoudre(self.inp.value); });
    this.inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); self.resoudre(self.inp.value); } });
    root.querySelector('[data-dns-vider]').addEventListener('click', function () { self.cache = Object.create(null); self.out.textContent = ''; self.res.textContent = 'Cache du résolveur vidé.'; });
  }
  DnsBox.prototype.etape = function (txt) { this.out.appendChild(el('li', null, txt)); };
  DnsBox.prototype.resoudre = function (v) {
    var self = this, n = String(v || '').trim().toLowerCase().replace(/\.$/, '').slice(0, 80);
    this.out.textContent = ''; this.res.textContent = '';
    if (!n) return;
    var ip = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(n);
    if (ip) {
      if (ip.slice(1).some(function (x) { return Number(x) > 255; })) { this.res.textContent = 'Adresse IP invalide : chacun des quatre nombres va de 0 à 255.'; return; }
      n = ip.slice(1).map(Number).join('.'); var trouve = null;
      Object.keys(ZONES).forEach(function (t) { Object.keys(ZONES[t].domaines).forEach(function (d) { var z = ZONES[t].domaines[d].noms; Object.keys(z).forEach(function (m) { if (z[m] === n) trouve = m; }); }); });
      this.etape('Recherche inverse : le résolveur demande quel nom correspond à l’adresse ' + n + '.');
      this.res.textContent = trouve ? n + ' correspond au nom ' + trouve + '.' : 'Aucun nom connu pour l’adresse ' + n + ' dans ce réseau simulé.';
      return;
    }
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(n)) { this.res.textContent = 'Nom invalide : écris un nom comme www.mediatheque.example (lettres sans accents, chiffres, tirets, séparés par des points).'; return; }
    this.etape('Ton ordinateur demande l’adresse de « ' + n + ' » au résolveur DNS de son réseau (192.0.2.1).');
    if (this.cache[n]) { this.etape('Le résolveur connaît déjà la réponse : elle est dans son cache (question récente).'); this.res.textContent = n + ' → ' + this.cache[n] + ' (1 question, réponse du cache).'; return; }
    var parts = n.split('.'), tld = parts[parts.length - 1], dom = parts.slice(-2).join('.'), q = 1;
    q++; var T = ZONES[tld];
    this.etape('Le résolveur interroge un serveur racine : ' + (T ? '« je ne connais pas ce nom, mais le serveur de l’extension .' + tld + ' est à l’adresse ' + T.srv + ' ».' : '« l’extension .' + tld + ' n’existe pas dans ce réseau simulé ».'));
    if (!T) { this.res.textContent = 'Nom inconnu (' + q + ' questions).'; return; }
    q++; var D = Object.prototype.hasOwnProperty.call(T.domaines, dom) ? T.domaines[dom] : null;
    this.etape('Le résolveur interroge le serveur de .' + tld + ' (' + T.srv + ') : ' + (D ? '« le serveur du domaine ' + dom + ' est à l’adresse ' + D.srv + ' ».' : '« le domaine ' + dom + ' n’existe pas ».'));
    if (!D) { this.res.textContent = 'Nom inconnu (' + q + ' questions).'; return; }
    q++; var a = Object.prototype.hasOwnProperty.call(D.noms, n) ? D.noms[n] : null;
    this.etape('Le résolveur interroge le serveur du domaine ' + dom + ' (' + D.srv + ') : ' + (a ? '« ' + n + ' a l’adresse ' + a + ' ».' : '« le nom ' + n + ' n’existe pas dans ce domaine ».'));
    if (!a) { this.res.textContent = 'Nom inconnu (' + q + ' questions).'; return; }
    this.cache[n] = a;
    this.etape('Le résolveur répond à ton ordinateur et garde la réponse dans son cache.');
    this.res.textContent = n + ' → ' + a + ' (' + q + ' questions).';
  };

  function init() {
    doc.querySelectorAll('[data-rt]').forEach(function (r) { r.__rt = new RoutageBox(r); });
    doc.querySelectorAll('[data-dns]').forEach(function (r) { r.__dns = new DnsBox(r); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
