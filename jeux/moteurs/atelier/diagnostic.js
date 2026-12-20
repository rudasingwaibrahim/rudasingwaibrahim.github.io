/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — L'atelier v4 · module « diagnostic » : repérer l'erreur précise et récurrente.
   Modèle simple et transparent, lisible par l'élève (écran « Mes points à travailler ») :
   pour chaque type d'erreur, un compteur total n, un score récent r (+1 à chaque erreur,
   −0,5 à chaque réponse juste là où cette erreur était possible, jamais négatif) et le nombre de
   séances ciblées faites. Quand r atteint le seuil (2), l'erreur est « récurrente » : le jeu
   l'explique et propose une séance ciblée (2 ou 3 niveaux générés). Une séance réussie remet r à 0.
   Stockage local « sigma-jeux-v4-diag » (try/catch : le jeu marche sans stockage). Logique pure
   utilisable dans Node (robots). Aucune donnée ne quitte l'appareil.
   ═══════════════════════════════════════════════════════════════════ */
(function (racine) {
  'use strict';
  var CLE = 'sigma-jeux-v4-diag', SEUIL = 2;
  function lire() { try { return JSON.parse(racine.localStorage.getItem(CLE) || '{}') || {}; } catch (e) { return {}; } }
  function ecrire(s) { try { racine.localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} }
  function jour() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* creer({ id, types:{ cle:{ nom, explication } }, memoire? }) : memoire = objet en mémoire (tests) au lieu du stockage */
  function creer(o) {
    var enMemoire = !!o.memoire, M = o.memoire || null;
    function etat() { var S = enMemoire ? M : lire(); S[o.id] = S[o.id] || {}; return S; }
    function sauver(S) { if (!enMemoire) ecrire(S); }
    function compteur(S, t) { var c = S[o.id][t] = S[o.id][t] || { n: 0, r: 0, s: 0, d: null }; return c; }
    var D = {
      types: o.types,
      /* une erreur de type t */
      noter: function (t) {
        if (!o.types[t]) return { recurrente: false };
        var S = etat(), c = compteur(S, t); c.n++; c.r = Math.round((c.r + 1) * 2) / 2; c.d = jour(); sauver(S);
        return { recurrente: c.r >= SEUIL, type: t, n: c.n, r: c.r };
      },
      /* une réponse juste là où l'erreur t était possible */
      reussir: function (t) { if (!o.types[t]) return; var S = etat(), c = compteur(S, t); if (c.r > 0) { c.r = Math.max(0, c.r - 0.5); sauver(S); } },
      /* séance ciblée terminée (réussie) */
      seance: function (t) { var S = etat(), c = compteur(S, t); c.s++; c.r = 0; sauver(S); },
      /* l'erreur la plus pressante (r ≥ seuil), sinon null */
      prioritaire: function () {
        var S = etat(), best = null;
        Object.keys(o.types).forEach(function (t) { var c = S[o.id][t]; if (c && c.r >= SEUIL && (!best || c.r > best.r || (c.r === best.r && c.n > best.n))) best = { t: t, r: c.r, n: c.n }; });
        return best ? best.t : null;
      },
      liste: function () {
        var S = etat();
        return Object.keys(o.types).map(function (t) { var c = S[o.id][t] || { n: 0, r: 0, s: 0, d: null }; return { type: t, nom: o.types[t].nom, explication: o.types[t].explication, n: c.n, r: c.r, s: c.s, d: c.d, recurrente: c.r >= SEUIL }; });
      },
      effacer: function () { var S = etat(); S[o.id] = {}; sauver(S); },
      SEUIL: SEUIL
    };
    return D;
  }
  var Diagnostic = { creer: creer, SEUIL: SEUIL, CLE: CLE };
  if (typeof module !== 'undefined' && module.exports) module.exports = Diagnostic;
  else racine.SigmaDiagnostic = Diagnostic;

  /* ═════ écran « Mes points à travailler » (navigateur) ═════ */
  if (typeof document === 'undefined') return;
  var A = racine.Atelier; if (!A) return;
  A.ecranPoints = function (main, D, o) {
    /* o = { titreJeu, lancerSeance(type), retour() } */
    var s = A.el('section', 'v4-points');
    var L = D.liste(), tot = L.reduce(function (a, x) { return a + x.n; }, 0);
    s.innerHTML = '<div class="v3-carte-tete"><h1 class="v3-h1">Mes points à travailler</h1></div>' +
      '<p class="v4-points-intro">Le jeu compte tes erreurs par type, sur cet appareil seulement. Une erreur devient <b>récurrente</b> quand elle revient deux fois sans réponse juste entre les deux : Nia te propose alors une séance ciblée. Chaque réponse juste fait baisser le compteur récent.</p>';
    if (!tot) s.appendChild(A.el('p', 'v4-points-vide', 'Aucune erreur repérée pour l’instant. Joue quelques niveaux : ce tableau se remplira tout seul.'));
    var ul = A.el('ul', 'v4-points-liste');
    L.sort(function (a, b) { return (b.r - a.r) || (b.n - a.n); }).forEach(function (x) {
      var li = A.el('li', 'v4-point' + (x.recurrente ? ' recurrente' : '') + (x.n ? '' : ' jamais'));
      var jauge = '<span class="v4-jauge" role="img" aria-label="Score récent ' + String(x.r).replace('.', ',') + ' sur ' + D.SEUIL + '"><i style="width:' + Math.min(100, x.r / D.SEUIL * 100) + '%"></i></span>';
      li.innerHTML = '<div class="v4-point-tete"><b>' + A.fmt(x.nom) + '</b>' + (x.recurrente ? '<span class="v4-etiq">récurrente</span>' : '') + '</div>' +
        '<p class="v4-point-expl">' + A.fmt(x.explication) + '</p>' +
        '<p class="v4-point-chiffres">' + jauge + '<span>' + x.n + ' erreur' + (x.n > 1 ? 's' : '') + ' en tout</span><span>récent : ' + String(x.r).replace('.', ',') + '</span><span>' + x.s + ' séance' + (x.s > 1 ? 's' : '') + ' ciblée' + (x.s > 1 ? 's' : '') + '</span>' + (x.d ? '<span>dernière : ' + x.d.split('-').reverse().join('/') + '</span>' : '') + '</p>';
      var b = A.bouton(x.recurrente ? 'Séance ciblée' : 'M’entraîner sur ce point', x.recurrente ? 'pri' : '', function () { o.lancerSeance(x.type); });
      li.appendChild(b); ul.appendChild(li);
    });
    s.appendChild(ul);
    var act = A.el('div', 'v4-points-act');
    act.appendChild(A.bouton('Remettre les compteurs à zéro', 'discret', function () { D.effacer(); A.ecranPoints.rafraichir && A.ecranPoints.rafraichir(); }));
    s.appendChild(act);
    main.appendChild(s);
    return s;
  };
})(typeof window !== 'undefined' ? window : globalThis);
