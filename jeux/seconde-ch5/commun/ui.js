/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — Seconde, chapitre 5 · module « ui » : pièces d'interface communes aux deux jeux.
   Barre du haut (accueil, 3D/2D, son coupé par défaut, thème), écrans, annonces (aria-live), toasts,
   bulles des personnages, saisie de coordonnées en colonne et de nombres avec pavé tactile (le signe −
   et la barre de fraction sont toujours là, même sur téléphone), treuil (k avec − / +).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier, V = window.SigmaVecteurs, doc = document;
  var UI = window.SigmaUI = {};

  UI.cadre = function (o) {
    var racine = doc.getElementById('jeu');
    var bar = A.el('header', 'at-bar'), titre = A.el('div', 'at-bar-titre'), outils = A.el('div', 'at-bar-outils');
    var retour = A.el('a', 'at-retour', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span>' + A.esc(o.retour.texte) + '</span>', { href: o.retour.href });
    var ICO = A.ICO, ICM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/></svg>';
    var bAcc = A.bouton(ICM + '<span class="at-vh">Accueil du jeu</span>', 'at-icone', function () { o.accueil(); }, { title: 'Accueil du jeu' });
    var b3d = A.bouton('<span class="v4-3d-txt"></span>', 'at-icone v4-bascule3d', function () { A.vue3d.basculer(); maj3d(); if (o.sur3d) o.sur3d(); });
    function maj3d() { var on = A.vue3d.actif(); b3d.querySelector('.v4-3d-txt').textContent = on ? '3D' : '2D'; b3d.setAttribute('aria-pressed', on ? 'true' : 'false'); b3d.title = on ? 'Vue en relief (3D) : passer à la vue à plat (2D)' : 'Vue à plat (2D) : passer en relief (3D)'; b3d.setAttribute('aria-label', on ? 'Vue en relief activée : passer en 2D' : 'Vue à plat : passer en 3D'); b3d.hidden = !A.vue3d.possible(); }
    var bSon = A.bouton(ICO.son + '<span class="at-vh">Son</span>', 'at-icone', function () { A.son.basculer(); majSon(); });
    function majSon() { bSon.setAttribute('aria-pressed', A.son.actif() ? 'true' : 'false'); bSon.title = A.son.actif() ? 'Couper le son' : 'Activer le son'; bSon.classList.toggle('coupe', !A.son.actif()); }
    var bTh = A.bouton(ICO.theme + '<span class="at-vh">Thème clair ou sombre</span>', 'at-icone', function () { A.theme.basculer(); }, { title: 'Thème clair ou sombre' });
    maj3d(); majSon();
    outils.appendChild(bAcc); outils.appendChild(b3d); outils.appendChild(bSon); outils.appendChild(bTh);
    bar.appendChild(retour); bar.appendChild(titre); bar.appendChild(outils);
    var main = A.el('main', 'at-main v3-main');
    racine.innerHTML = ''; racine.className = 'v3 vx ' + (o.cls || ''); racine.appendChild(bar); racine.appendChild(main);
    var annonce = A.el('div', 'at-vh', '', { 'aria-live': 'polite' }); racine.appendChild(annonce);
    A.annoncer = function (t) { annonce.textContent = ''; setTimeout(function () { annonce.textContent = V.dire(String(t)).replace(/<[^>]+>/g, ''); }, 30); };
    var nettoyage = null;
    var E = {
      main: main, titre: titre,
      nettoyer: function () { if (nettoyage) try { nettoyage(); } catch (e) { if (window.console) console.error(e); } nettoyage = null; [].forEach.call(doc.querySelectorAll('.v3-voile, .vx-voile'), function (x) { x.remove(); }); },
      ecran: function (cls, t) { E.nettoyer(); main.innerHTML = ''; main.className = 'at-main v3-main ' + cls; titre.innerHTML = t || ''; window.scrollTo(0, 0); bAcc.style.visibility = cls === 'v3-accueil' ? 'hidden' : ''; },
      quandQuitter: function (f) { nettoyage = f; },
      maj3d: maj3d
    };
    return E;
  };
  UI.toast = function (t) { var e = A.el('div', 'v3-toast', V.fmt(t), { role: 'status' }); doc.body.appendChild(e); setTimeout(function () { e.classList.add('part'); }, 2600); setTimeout(function () { e.remove(); }, 3200); };

  /* bulle d'un personnage (Leilani, Mei, Nia, Mateo ; Brouillon : réplique fausse marquée « à vérifier ») */
  UI.bulle = function (parent) {
    var b = A.el('div', 'vx-bulle', '', { 'aria-live': 'polite' }), av = A.el('div', 'vx-bulle-av'), t = A.el('div', 'vx-bulle-t');
    b.appendChild(av); b.appendChild(t); parent.appendChild(b);
    var dernier = null;
    return {
      el: b,
      dire: function (qui, texte, humeur, faux) {
        if (dernier !== qui + humeur) { av.innerHTML = A.perso(qui, humeur || 'calme'); dernier = qui + humeur; }
        b.className = 'vx-bulle' + (qui === 'Brouillon' ? ' brouillon' : '') + (humeur === 'revoir' ? ' revoir' : '');
        t.innerHTML = '<b class="vx-qui">' + A.esc(qui) + (faux ? ' <span class="v4-averifier">à vérifier</span>' : '') + '</b><span>' + V.fmt(texte) + '</span>';
      },
      cacher: function (on) { b.hidden = !!on; }
    };
  };

  /* ---- saisies ---- */
  /* champ texte « mathématique » : accepte 3, −3, 1,5, 3/2 ; affichage propre */
  function champ(lab, o) {
    var w = A.el('label', 'vx-champ-l'), inp = A.el('input', 'vx-champ', null, { type: 'text', inputmode: 'none', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': lab, placeholder: o && o.ph || '' });
    w.appendChild(inp);
    inp.addEventListener('input', function () { inp.value = inp.value.replace(/-/g, '\u2212').replace(/\./g, ','); inp.classList.remove('faux'); });
    return { w: w, inp: inp };
  }
  /* colonne (x ; y) — ou point (x ; y) — avec pavé */
  UI.saisieVecteur = function (parent, o) {
    o = o || {};
    var z = A.el('div', 'vx-saisie');
    var ligne = A.el('div', 'vx-saisie-ligne');
    ligne.innerHTML = '<span class="vx-saisie-nom">' + V.m(o.nom || '\\vec{s}') + '</span>';
    var col = A.el('div', o.point ? 'vx-saisie-pt' : 'vx-saisie-col');
    var cx = champ(o.labX || 'première coordonnée', o), cy = champ(o.labY || 'seconde coordonnée', o);
    if (o.point) { col.appendChild(A.el('span', 'vx-par-pt', '(')); col.appendChild(cx.w); col.appendChild(A.el('span', 'vx-pv', ';')); col.appendChild(cy.w); col.appendChild(A.el('span', 'vx-par-pt', ')')); }
    else { col.appendChild(A.el('span', 'vx-par-g', '', { 'aria-hidden': 'true' })); var pile = A.el('span', 'vx-pile'); pile.appendChild(cx.w); pile.appendChild(cy.w); col.appendChild(pile); col.appendChild(A.el('span', 'vx-par-d', '', { 'aria-hidden': 'true' })); }
    ligne.appendChild(col); z.appendChild(ligne); parent.appendChild(z);
    var champs = [cx.inp, cy.inp], actif = 0;
    champs.forEach(function (c, i) { c.addEventListener('focus', function () { actif = i; maj(); }); c.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (i === 0 && !champs[1].value) champs[1].focus(); else if (o.valider) o.valider(); } }); });
    function maj() { champs.forEach(function (c, i) { c.classList.toggle('actif', i === actif); }); }
    var pave = UI.pave(z, { champ: function () { return champs[actif]; }, suivant: function () { actif = (actif + 1) % 2; champs[actif].focus({ preventScroll: true }); maj(); }, valider: o.valider });
    maj();
    return {
      el: z,
      valeur: function () { return [V.lire(cx.inp.value), V.lire(cy.inp.value)]; },
      vider: function () { cx.inp.value = ''; cy.inp.value = ''; actif = 0; maj(); },
      focus: function () { try { champs[actif].focus({ preventScroll: true }); } catch (e) {} },
      reprendre: function () { actif = 0; maj(); if (!matchMedia('(pointer: coarse)').matches) try { champs[0].focus({ preventScroll: true }); champs[0].select(); } catch (e) {} },
      marquer: function (v) { champs.forEach(function (c, i) { c.classList.toggle('faux', !!v && !v[i]); }); },
      ecrire: function (v) { cx.inp.value = V.txt(v[0]); cy.inp.value = V.txt(v[1]); },
      bloquer: function (on) { champs.forEach(function (c) { c.disabled = !!on; }); pave.bloquer(on); }
    };
  };
  UI.saisieNombre = function (parent, o) {
    o = o || {};
    var z = A.el('div', 'vx-saisie'), ligne = A.el('div', 'vx-saisie-ligne');
    ligne.innerHTML = '<span class="vx-saisie-nom">' + V.m(o.nom || 'k') + '<span class="vx-egal">=</span></span>';
    var c = champ(o.lab || 'valeur', o); ligne.appendChild(c.w); z.appendChild(ligne); parent.appendChild(z);
    c.inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (o.valider) o.valider(); } });
    var pave = UI.pave(z, { champ: function () { return c.inp; }, valider: o.valider });
    return { el: z, valeur: function () { return V.lire(c.inp.value); }, vider: function () { c.inp.value = ''; }, focus: function () { try { c.inp.focus({ preventScroll: true }); } catch (e) {} }, marquer: function (f) { c.inp.classList.toggle('faux', !!f); }, ecrire: function (v) { c.inp.value = V.txt(v); }, bloquer: function (on) { c.inp.disabled = !!on; pave.bloquer(on); } };
  };
  /* pavé : chiffres, −, /, virgule, effacer, (case suivante) */
  UI.pave = function (parent, o) {
    var p = A.el('div', 'vx-pave' + (o.suivant ? ' deux' : ''), '', { role: 'group', 'aria-label': 'Pavé de saisie' });
    var touches = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '\u2212', '/', ',', '⌫'];
    if (o.suivant) touches.push('⇥');
    var bs = [];
    touches.forEach(function (t) {
      var b = A.bouton(t === '⌫' ? '<span aria-hidden="true">⌫</span><span class="at-vh">Effacer</span>' : t === '⇥' ? '<span aria-hidden="true">⇅</span><span class="at-vh">Case suivante</span>' : t, 'vx-touche' + (t === '⌫' || t === '⇥' ? ' eff' : ''), function () {
        var c = o.champ(); if (!c || c.disabled) return;
        if (t === '⇥') { o.suivant(); return; }
        if (t === '⌫') c.value = c.value.slice(0, -1); else c.value += t;
        c.classList.remove('faux'); A.son.jouer('clic');
      }, { tabindex: '-1' });
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
      bs.push(b); p.appendChild(b);
    });
    parent.appendChild(p);
    return { el: p, bloquer: function (on) { bs.forEach(function (b) { b.disabled = !!on; }); } };
  };
  /* treuil : un réel k réglé par pas (− / +), au clavier par les flèches */
  UI.treuil = function (parent, o) {
    var z = A.el('div', 'vx-treuil ' + (o.cls || '')), k = o.valeur || 0;
    var nom = A.el('span', 'vx-treuil-nom', V.m(o.nom)), moins = A.bouton('<span aria-hidden="true">−</span><span class="at-vh">Diminuer ' + A.esc(o.lab) + '</span>', 'vx-tr-b', function () { regler(k - o.pas); });
    var val = A.el('output', 'vx-treuil-val', '', { 'aria-live': 'polite' }), plus = A.bouton('<span aria-hidden="true">+</span><span class="at-vh">Augmenter ' + A.esc(o.lab) + '</span>', 'vx-tr-b', function () { regler(k + o.pas); });
    var roue = A.el('span', 'vx-treuil-roue', '<svg viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10"/><path d="M0 -10V10M-10 0H10M-7 -7L7 7M7 -7L-7 7"/></svg>');
    z.appendChild(nom); z.appendChild(moins); z.appendChild(val); z.appendChild(plus); z.appendChild(roue);
    if (o.extra) z.appendChild(o.extra);
    z.tabIndex = -1;
    function aff() { val.innerHTML = V.m(V.tx(k)); roue.style.setProperty('--r', (k * 90) + 'deg'); }
    function regler(v) {
      if (o.bloque && o.bloque()) return;
      v = Math.round(v / o.pas) * o.pas; v = Math.max(o.min, Math.min(o.max, v));
      if (V.eq(v, k)) { A.son.jouer('refus'); return; }
      k = v; aff(); A.son.jouer('tic'); if (o.change) o.change(k);
    }
    [moins, plus].forEach(function (b) { b.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); regler(k + o.pas); } if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); regler(k - o.pas); } }); });
    aff(); parent.appendChild(z);
    return { el: z, pas: o.pas, valeur: function () { return k; }, regler: function (v) { k = v; aff(); }, bloquer: function (on) { moins.disabled = plus.disabled = !!on; } };
  };
})();
