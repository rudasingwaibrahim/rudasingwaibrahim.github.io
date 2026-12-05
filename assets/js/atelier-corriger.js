/* Σ Sigma — Atelier : page du professeur /atelier/corriger/.
   Ouvre un travail rendu (fichier .html produit par l'atelier, ou JSON de la feuille « Ateliers — rendus »)
   et l'affiche en lecture avec SigmaAtelier (consignes, code, aperçu, réponses, vérifications enregistrées).
   Le fichier est lu sur l'appareil ; rien n'est envoyé. */
(function () {
  'use strict';
  var doc = document;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dateFr(d) { d = new Date(d); if (isNaN(d)) return '—'; return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' à ' + ('0' + d.getHours()).slice(-2) + ' h ' + ('0' + d.getMinutes()).slice(-2); }
  function init() {
    var A = window.SigmaAtelier, defs = {};
    try { defs = JSON.parse(doc.getElementById('atl-definitions').textContent); } catch (e) {}
    var msg = doc.querySelector('[data-corr-msg]'), boite = doc.querySelector('[data-corr-eleve]'), carnet = doc.querySelector('[data-corr-carnet]');
    function dire(t) { msg.hidden = false; msg.innerHTML = t; }
    function afficher(txt, nom) {
      var t = A && A.lireFichier(txt);
      if (!t) { dire('Ce contenu n\'est pas un travail de l\'Atelier Sigma' + (nom ? ' (« ' + esc(nom) + ' »)' : '') + '.'); return; }
      var D = defs[t.atelier];
      if (!D) { dire('Atelier inconnu sur ce site : « ' + esc(t.titre || t.atelier) + ' ».'); return; }
      msg.hidden = true;
      var e = t.eleve && typeof t.eleve === 'object' ? t.eleve : {}, b = t.bilan && typeof t.bilan === 'object' ? t.bilan : {};
      boite.hidden = false;
      boite.innerHTML = '<h2 id="corr-e" class="atl-cell-t">' + esc([e.prenom, e.nom].filter(Boolean).join(' ') || 'Élève non renseigné') + (e.classe ? ' · ' + esc(e.classe) : '') + '</h2>' +
        '<ul class="atl-corr-l"><li><b>Atelier :</b> <a href="' + esc(D.url) + '">' + esc(D.def.titre) + '</a>' + ((t.version || 1) !== (D.def.version || 1) ? ' <small>(travail fait sur la version ' + esc(t.version) + ', version actuelle ' + esc(D.def.version) + ')</small>' : '') + '</li>' +
        '<li><b>Rendu ou enregistré le :</b> ' + esc(dateFr(t.horodatage || t.maj)) + '</li>' +
        '<li><b>Étapes réussies au moment du rendu :</b> ' + (+b.reussies || 0) + ' / ' + (+b.total || 0) + (+b.aRediger ? ' · <b>réponses rédigées :</b> ' + (+b.redigees || 0) + ' / ' + (+b.aRediger) : '') + '</li></ul>' +
        '<p class="atl-note">Lecture seule : le code de l\'élève est affiché tel qu\'il l\'a rendu. Les vérifications affichées sont celles de l\'élève ; « Vérifier » ou « Exécuter » les recalcule ici, sans rien modifier ni envoyer.</p>';
      carnet.innerHTML = '';
      var r = doc.createElement('div'); carnet.appendChild(r);
      A.monter(r, D.def, { lecture: true, travail: t, url: D.url });
      boite.scrollIntoView({ block: 'start' });
    }
    var f = doc.querySelector('[data-corr-fichier]');
    f.addEventListener('change', function () {
      var x = f.files && f.files[0]; if (!x) return;
      var rd = new FileReader(); rd.onload = function () { afficher(String(rd.result), x.name); f.value = ''; }; rd.readAsText(x);
    });
    doc.querySelector('[data-corr-coller]').addEventListener('click', function () { afficher(doc.querySelector('[data-corr-json]').value, null); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
