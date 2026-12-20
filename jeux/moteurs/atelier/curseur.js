/* Σ Sigma — L'atelier · module « curseur » : un nombre qu'on fait glisser (souris, doigt, clavier).
   A.curseur({ nom:'a', min, max, pas, valeur, couleur:'a'|'b'|'x'|…, change(v), format(v) })
   → { el, valeur(), fixer(v, silencieux), min(v), max(v), desactiver(bool) }
   Accessible : role="slider", flèches, Page préc./suiv., Début/Fin. */
(function () {
  'use strict';
  var A = window.Atelier;
  A.curseur = function (o) {
    var v = o.valeur, min = o.min, max = o.max, pas = o.pas || 1, off = false;
    var w = A.el('div', 'at-curseur at-cur-' + (o.couleur || o.nom));
    var et = A.el('div', 'at-cur-et');
    var rail = A.el('div', 'at-cur-rail');
    var plein = A.el('div', 'at-cur-plein');
    var poignee = A.el('div', 'at-cur-poignee', '', { role: 'slider', tabindex: '0', 'aria-label': o.aria || o.nom });
    var graduations = A.el('div', 'at-cur-grad', '', { 'aria-hidden': 'true' });
    rail.appendChild(graduations); rail.appendChild(plein); rail.appendChild(poignee);
    w.appendChild(et); w.appendChild(rail);
    function fmt(x) { return o.format ? o.format(x) : A.nb(x); }
    function grads() {
      graduations.innerHTML = '';
      var n = Math.round((max - min) / pas);
      if (n > 30) return;
      for (var k = 0; k <= n; k++) { var g = A.el('i'); g.style.left = (100 * k / n) + '%'; graduations.appendChild(g); }
    }
    function maj() {
      var p = max > min ? (v - min) / (max - min) : 0;
      poignee.style.left = (100 * p) + '%'; plein.style.width = (100 * p) + '%';
      et.innerHTML = '<span class="m"><i>' + A.esc(o.nom) + '</i>\u2009=\u2009</span><b>' + fmt(v) + '</b>';
      poignee.setAttribute('aria-valuemin', min); poignee.setAttribute('aria-valuemax', max);
      poignee.setAttribute('aria-valuenow', v); poignee.setAttribute('aria-valuetext', o.nom + ' = ' + fmt(v));
    }
    function fixer(x, silencieux) {
      x = Math.max(min, Math.min(max, Math.round((x - min) / pas) * pas + min));
      x = Math.round(x * 1e6) / 1e6;
      if (x === v) { maj(); return; }
      v = x; maj();
      if (!silencieux) { A.son.jouer('tic'); if (o.change) o.change(v); }
    }
    function depuis(cx) { var r = rail.getBoundingClientRect(); fixer(min + (cx - r.left) / r.width * (max - min)); }
    var tient = null;
    rail.addEventListener('pointerdown', function (e) {
      if (off) return;
      tient = e.pointerId; try { rail.setPointerCapture(e.pointerId); } catch (x) {}
      poignee.focus({ preventScroll: true }); w.classList.add('actif'); depuis(e.clientX); e.preventDefault();
    });
    rail.addEventListener('pointermove', function (e) { if (tient === e.pointerId) depuis(e.clientX); });
    function fin(e) { if (tient === e.pointerId) { tient = null; w.classList.remove('actif'); if (o.fin) o.fin(v); } }
    rail.addEventListener('pointerup', fin); rail.addEventListener('pointercancel', fin);
    poignee.addEventListener('keydown', function (e) {
      if (off) return;
      var d = { ArrowRight: pas, ArrowUp: pas, ArrowLeft: -pas, ArrowDown: -pas, PageUp: 5 * pas, PageDown: -5 * pas }[e.key];
      if (d) { e.preventDefault(); fixer(v + d); if (o.fin) o.fin(v); }
      else if (e.key === 'Home') { e.preventDefault(); fixer(min); if (o.fin) o.fin(v); }
      else if (e.key === 'End') { e.preventDefault(); fixer(max); if (o.fin) o.fin(v); }
    });
    rail.style.touchAction = 'none';
    grads(); maj();
    return {
      el: w, valeur: function () { return v; }, fixer: fixer,
      bornes: function (a, b) { min = a; max = b; grads(); fixer(v, true); maj(); },
      desactiver: function (b) { off = b; w.classList.toggle('off', b); poignee.setAttribute('aria-disabled', b ? 'true' : 'false'); }
    };
  };
})();
