/* Σ Sigma — L'atelier · module « éclat » (v3) : le plaisir de manipulation.
   Particules légères (un seul canvas, ≤ 160 particules, boucle arrêtée dès qu'il n'y a plus rien),
   textes flottants (+150, « Combo ×3 »), secousse douce, compteur qui défile.
   A.eclat.gerbe(x, y, { n, couleurs, force, gravite, forme:'tuile'|'rond'|'etoile', duree })  (coordonnées écran)
   A.eclat.depuis(el, opts)   gerbe au centre d'un élément
   A.eclat.texte(x, y, html, cls)   A.eclat.secouer(el, force)   A.eclat.compter(el, de, a, ms)
   Mouvement réduit : aucune particule, aucun déplacement ; les textes restent (sans animation). */
(function () {
  'use strict';
  var A = window.Atelier;
  var cv = null, c = null, P = [], boucle = false, W = 0, H = 0, R = 1;
  function toile() {
    if (cv && cv.isConnected) return;
    cv = A.el('canvas', 'at-eclat'); cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv); c = cv.getContext('2d'); taille();
  }
  function taille() { if (!cv) return; R = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * R; cv.height = H * R; c.setTransform(R, 0, 0, R, 0, 0); }
  addEventListener('resize', taille);
  var MAX = 160;
  function gerbe(x, y, o) {
    if (A.reduit) return;
    o = o || {}; toile();
    var n = Math.min(o.n || 18, MAX), cols = o.couleurs || ['#e8c766', '#f08bd3', '#5fd3a0', '#a7b2d4'];
    var f = o.force || 5, g = o.gravite == null ? 0.22 : o.gravite, d = o.duree || 900;
    while (P.length + n > MAX) P.shift();
    for (var i = 0; i < n; i++) {
      var ang = o.angle != null ? o.angle + (Math.random() - 0.5) * (o.cone || 1.2) : Math.random() * Math.PI * 2, v = f * (0.4 + Math.random() * 0.8);
      P.push({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - (o.monte || 1.5), s: (o.taille || 6) * (0.6 + Math.random() * 0.7),
        a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, col: cols[i % cols.length], t0: performance.now(), d: d * (0.7 + Math.random() * 0.5), g: g, forme: o.forme || 'tuile' });
    }
    if (!boucle) { boucle = true; requestAnimationFrame(pas); }
  }
  function etoile(r) { c.beginPath(); for (var k = 0; k < 10; k++) { var q = k % 2 ? r * 0.45 : r, an = k * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(an) * q, Math.sin(an) * q); } c.closePath(); c.fill(); }
  function pas(t) {
    c.clearRect(0, 0, W, H);
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i], e = (t - p.t0) / p.d;
      if (e >= 1) { P.splice(i, 1); continue; }
      p.vy += p.g; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va;
      c.save(); c.globalAlpha = Math.max(0, 1 - e * e); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.col;
      if (p.forme === 'rond') { c.beginPath(); c.arc(0, 0, p.s / 2, 0, 6.283); c.fill(); }
      else if (p.forme === 'etoile') etoile(p.s * 0.7);
      else { c.fillRect(-p.s / 2, -p.s * 0.4, p.s, p.s * 0.8); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-p.s / 2, -p.s * 0.4, p.s, p.s * 0.18); }
      c.restore();
    }
    if (P.length) requestAnimationFrame(pas); else { boucle = false; c.clearRect(0, 0, W, H); }
  }
  function centre(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function texte(x, y, html, cls) {
    var t = A.el('div', 'at-flotte ' + (cls || ''), html, { 'aria-hidden': 'true' });
    t.style.left = x + 'px'; t.style.top = y + 'px';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, A.reduit ? 900 : 1200);
  }
  function secouer(el, force) {
    if (A.reduit || !el || !el.animate) return;
    var f = force || 6, k = [];
    for (var i = 0; i <= 6; i++) { var a = f * (1 - i / 6); k.push({ transform: 'translate(' + ((i % 2 ? -1 : 1) * a).toFixed(1) + 'px,' + ((i % 3 - 1) * a * 0.4).toFixed(1) + 'px)' }); }
    el.animate(k, { duration: 360, easing: 'ease-out' });
  }
  function compter(el, de, a, ms) {
    if (A.reduit || de === a) { el.textContent = A.nb(a); return; }
    A.tween(ms || 600, function (t) { el.textContent = A.nb(Math.round(de + (a - de) * t)); }, null, A.ease.sortie);
  }
  A.eclat = {
    gerbe: gerbe, texte: texte, secouer: secouer, compter: compter, centre: centre,
    depuis: function (el, o) { if (!el) return; var p = centre(el); gerbe(p.x, p.y, o); }
  };
})();
