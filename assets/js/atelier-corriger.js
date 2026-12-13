/* Σ Sigma — Atelier : page du professeur /atelier/corriger/.
   Ouvre un travail rendu (fichier .html produit par l'atelier, ou JSON de la feuille « Ateliers — rendus »)
   et l'affiche en lecture avec SigmaAtelier (consignes, code, aperçu, réponses, vérifications enregistrées).
   Carnets guidés (carnet-<clé>) : énoncé lu dans _data/carnets.yml (bloc #atl-carnets), exercices résumés par sigma-echelle.js.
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
      if (!D && /^en-ligne-/.test(String(t.atelier))) return enLigne(t);
      if (!D && /^carnet-/.test(String(t.atelier))) {
        var cle = String(t.atelier).slice(7), C = null;
        try { C = JSON.parse(doc.getElementById('atl-carnets').textContent)[cle]; } catch (e) {}
        if (!C || !window.SigmaEchelle) { dire('Carnet inconnu sur ce site : « ' + esc(t.titre || t.atelier) + ' ».'); return; }
        return montrer(t, { url: '/carnet/' + cle + '/', def: window.SigmaEchelle.definition(cle, C) });
      }
      if (!D) { dire('Atelier inconnu sur ce site : « ' + esc(t.titre || t.atelier) + ' ».'); return; }
      montrer(t, D);
    }
    /* activité en ligne (carnet) : énoncé reconstruit à partir des données du site, jamais à partir du fichier rendu */
    var donneesEL = null;
    function enLigne(t) {
      var m = /^en-ligne-(.+)-a(\d+)$/.exec(String(t.atelier));
      if (!m || !window.SigmaCarnet) { dire('Activité inconnue sur ce site : « ' + esc(t.titre || t.atelier) + ' ».'); return; }
      dire('Chargement de l\'énoncé de l\'activité…');
      (donneesEL ? Promise.resolve(donneesEL) : fetch('/en-ligne/definitions.json', { credentials: 'omit' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }))
        .then(function (dd) {
          donneesEL = dd;
          var c = dd.activites && dd.activites[m[1]], act = null;
          (c && c.activites || []).forEach(function (a) { if (String(a.n) === m[2]) act = a; });
          if (!act) { dire('Activité inconnue sur ce site : « ' + esc(t.titre || t.atelier) + ' ».'); return; }
          var meta = (dd.chapitres || {})[m[1]] || {};
          var def = window.SigmaCarnet.definition({ ch: m[1], act: act, meta: meta });
          montrer(t, { url: '/en-ligne/' + m[1] + '-a' + m[2] + '/', def: def });
        })
        .catch(function () { dire('L\'énoncé de l\'activité n\'a pas pu être chargé (connexion ?). Réessaie.'); });
    }
    function montrer(t, D) {
      msg.hidden = true;
      var e = t.eleve && typeof t.eleve === 'object' ? t.eleve : {}, b = t.bilan && typeof t.bilan === 'object' ? t.bilan : {};
      boite.hidden = false;
      boite.innerHTML = '<h2 id="corr-e" class="atl-cell-t">' + esc([e.prenom, e.nom].filter(Boolean).join(' ') || 'Élève non renseigné') + (e.classe ? ' · ' + esc(e.classe) : '') + '</h2>' +
        '<ul class="atl-corr-l"><li><b>' + (D.def.mode === 'carnet' ? 'Activité' : 'Atelier') + ' :</b> <a href="' + esc(D.url) + '" target="_blank" rel="noopener">' + esc(D.def.titre) + '<span class="sr-only"> (nouvel onglet)</span></a>' + ((t.version || 1) !== (D.def.version || 1) ? ' <small>(travail fait sur la version ' + esc(t.version) + ', version actuelle ' + esc(D.def.version) + ')</small>' : '') + '</li>' +
        '<li><b>Rendu ou enregistré le :</b> ' + esc(dateFr(t.horodatage || t.maj)) + '</li>' +
        '<li><b>' + (D.def.mode === 'carnet' ? 'Étapes terminées' : 'Étapes réussies') + ' au moment du rendu :</b> ' + (+b.reussies || 0) + ' / ' + (+b.total || 0) + (+b.aRediger ? ' · <b>réponses rédigées :</b> ' + (+b.redigees || 0) + ' / ' + (+b.aRediger) : '') + '</li></ul>' +
        '<p class="atl-note">Lecture seule : le code et les réponses de l\'élève sont affichés tels qu\'il les a rendus. Les vérifications affichées sont celles de l\'élève ; « Vérifier » ou « Exécuter » les recalcule ici, sans rien modifier ni envoyer.</p>';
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
