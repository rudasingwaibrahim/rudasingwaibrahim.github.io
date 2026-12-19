/* =====================================================================
   Σ Sigma — « MA CLASSE » (choix de la classe, mémorisé sur l'appareil)
   ---------------------------------------------------------------------
   Clé « sigma-ma-classe » = identifiant d'une classe de _data/classes.yml.
   Rangement : même règle que la mémoire locale (sigma-memoire.js) et que
   Sigma Arcade : mode « Ordinateur du lycée » (sigma-appareil = lycee)
   → sessionStorage, effacé à la fermeture du navigateur et par « Changer
   d'élève » ; sinon → localStorage. Aucun compte, aucune requête.

   Registre : <script type="application/json" id="sigma-classes"> du menu
   (_includes/ma-classe-registre.html).

   API window.SigmaMaClasse
     lire()            identifiant ou null (ancien identifiant fusionné → classe actuelle)
     choisir(id)       mémorise ; renvoie true si l'identifiant est connu
     oublier()         efface le choix
     classe(id?)       entrée du registre { id, n, s, p, t, a, g, u, x } (classe choisie par défaut)
     classes()         registre complet { id: entrée }
     deUrl(adresse)    identifiant de la classe d'une adresse du site, ou null
   Événement window « sigma-ma-classe » (detail.id) après chaque changement.
   Menu : bloc « Ma classe » en tête (#menu-mienne) et groupe de la classe ouvert.
   ===================================================================== */
(function () {
  'use strict';
  if (window.SigmaMaClasse) return;
  var CLE = 'sigma-ma-classe', d = document, REG = null;

  function registre() {
    if (REG) return REG;
    REG = {};
    try { var el = d.getElementById('sigma-classes'); if (el) REG = JSON.parse(el.textContent) || {}; } catch (e) { REG = {}; }
    return REG;
  }
  function lycee() { try { return localStorage.getItem('sigma-appareil') === 'lycee'; } catch (e) { return false; } }
  function stock() { try { return lycee() ? sessionStorage : localStorage; } catch (e) { return null; } }
  function autre() { try { return lycee() ? localStorage : sessionStorage; } catch (e) { return null; } }
  function connu(id) {
    var R = registre();
    if (!id) return null;
    if (R[id]) return id;
    for (var k in R) if (R[k].x && (' ' + R[k].x + ' ').indexOf(' /classes/' + id + '/ ') >= 0) return k;
    return null;
  }
  function lire() {
    var v = null, s = stock(), o = autre();
    try { v = s && s.getItem(CLE); } catch (e) {}
    if (!v && !lycee()) { try { v = o && o.getItem(CLE); } catch (e) {} }   // repli : choix fait avant un changement de mode
    return connu(v);
  }
  function signaler(id) { try { window.dispatchEvent(new CustomEvent('sigma-ma-classe', { detail: { id: id } })); } catch (e) {} }
  function choisir(id) {
    id = connu(id); if (!id) return false;
    try { stock().setItem(CLE, id); } catch (e) {}
    signaler(id); return true;
  }
  function oublier() {
    [stock(), autre()].forEach(function (s) { try { s && s.removeItem(CLE); } catch (e) {} });
    signaler(null);
  }
  function classe(id) {
    id = id === undefined ? lire() : connu(id);
    var c = id && registre()[id];
    if (!c) return null;
    var r = { id: id }; for (var k in c) r[k] = c[k];
    return r;
  }
  function deUrl(u) {
    var R = registre(), best = null, l = 0;
    u = String(u || '');
    for (var k in R) {
      [R[k].u].concat(R[k].x ? R[k].x.split(' ') : []).forEach(function (b) {
        if (b && u.indexOf(b) === 0 && b.length > l) { best = k; l = b.length; }
      });
    }
    return best;
  }

  /* ---------------- menu ---------------- */
  /* Page de classe : bouton « C'est ma classe » (en-tête fine, _includes/classe-entete.html). */
  function boutons() {
    var id = lire();
    [].forEach.call(d.querySelectorAll('[data-mc-choisir]'), function (b) {
      var mien = b.getAttribute('data-mc-choisir') === id;
      b.textContent = mien ? '✓ Ma classe' : 'C’est ma classe';
      b.setAttribute('aria-pressed', mien ? 'true' : 'false');
      b.title = mien ? 'Sigma ouvre cette classe à chaque visite sur cet appareil' : 'Retrouver cette classe en premier à chaque visite, sur cet appareil';
      if (!b.getAttribute('data-mc-pret')) {
        b.setAttribute('data-mc-pret', '1');
        b.addEventListener('click', function () { if (b.getAttribute('aria-pressed') !== 'true') choisir(b.getAttribute('data-mc-choisir')); });
      }
      b.hidden = false;
    });
  }
  function menu() {
    boutons();
    var box = d.getElementById('menu-mienne'), c = classe();
    var liens = [].slice.call(d.querySelectorAll('.menu-link[data-classe]'));
    liens.forEach(function (a) { a.classList.toggle('est-ma-classe', !!c && a.getAttribute('data-classe') === c.id); });
    if (!box) return;
    if (!c) { box.hidden = true; return; }
    var a = box.querySelector('.menu-mienne__lien');
    box.className = 'menu-mienne cat--' + c.g;
    a.href = c.u;
    box.querySelector('.menu-mienne__signe').innerHTML = c.s;
    box.querySelector('.menu-mienne__nom').textContent = c.n;
    if (location.pathname === c.u) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    box.hidden = false;
    /* Téléphone : le groupe de sa classe ouvert, les autres repliés (ils restent dessous). */
    var mien = liens.filter(function (x) { return x.getAttribute('data-classe') === c.id; })[0];
    var grp = mien && mien.closest('.menu-group');
    if (grp) [].forEach.call(d.querySelectorAll('.menu-group'), function (g) {
      var b = g.querySelector('.menu-group-btn'), sub = b && d.getElementById(b.getAttribute('aria-controls'));
      if (!b || !sub) return;
      var on = g === grp; b.setAttribute('aria-expanded', on ? 'true' : 'false'); sub.hidden = !on;
    });
  }

  window.SigmaMaClasse = { cle: CLE, lire: lire, choisir: choisir, oublier: oublier, classe: classe, classes: registre, deUrl: deUrl };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', menu); else menu();
  window.addEventListener('sigma-ma-classe', menu);
  window.addEventListener('sigma-appareil', menu);
  window.addEventListener('storage', function (e) { if (!e.key || e.key === CLE) menu(); });
})();
