/* Σ Sigma — Atelier : page du professeur /atelier/corriger/.
   Ouvre un travail rendu (fichier .html produit par l'atelier, ou JSON de la feuille « Ateliers — rendus »)
   et l'affiche en lecture avec SigmaAtelier (consignes, code, aperçu, réponses, vérifications enregistrées).
   Carnets guidés (carnet-<clé>) : énoncé lu dans _data/carnets.yml (bloc #atl-carnets), exercices résumés par sigma-echelle.js.

   Correction (vue du professeur) :
   - sous chaque exercice, zone « Appréciation » : statut (réussi sans aide, avec aide, à consolider, non fait ;
     rédigée pour une réponse à rédiger), points proposés selon le barème (modifiables), appréciation pour l'élève ;
   - appréciation générale et note sur 20 calculée (modifiable) ; brouillon gardé sur cet appareil (localStorage) ;
   - « Envoyer le retour à l'élève » : POST { action: "atelier-retour", idRendu, cleProf, … } vers l'adresse /exec du
     professeur (_config.yml devoirs_url), seule destination ; la clé professeur est demandée une fois et gardée sur
     cet appareil ; l'élève lit le retour dans son carnet (« Voir le retour du professeur ») ;
   - « Afficher le corrigé » (carnets guidés) : solution rédigée, formules du tableur cellule par cellule, programme
     Python complet commenté, exercice jumeau ; tiré de _data/carnets.yml, affiché seulement sur cette page.
   Le fichier est lu sur l'appareil ; rien n'est envoyé sans clic sur « Envoyer le retour à l'élève ». */
(function () {
  'use strict';
  var doc = document, NB = ' ';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dateFr(d) { d = new Date(d); if (isNaN(d)) return '—'; return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' à ' + ('0' + d.getHours()).slice(-2) + ' h ' + ('0' + d.getMinutes()).slice(-2); }
  function fr(n, dec) { if (n == null || !isFinite(n)) return '—'; var p = Math.pow(10, dec == null ? 2 : dec); return String(Math.round(n * p) / p).replace('.', ',').replace('-', '−'); }
  function nb(s) { var t = String(s == null ? '' : s).replace(/\s/g, '').replace(',', '.'); return t !== '' && isFinite(+t) ? +t : null; }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ── Stockage sur l'appareil du professeur (jamais obligatoire) ── */
  var LS = null; try { LS = window.localStorage; } catch (e) {}
  function lire(k) { try { return LS ? JSON.parse(LS.getItem(k)) : null; } catch (e) { return null; } }
  function ecrire(k, v) { try { if (LS) { LS.setItem(k, JSON.stringify(v)); return true; } } catch (e) {} return false; }
  function effacer(k) { try { if (LS) LS.removeItem(k); } catch (e) {} }
  var K_CLE = 'sigma-corriger-cle', K_BAREME = 'sigma-corriger-bareme', K_BROUILLON = 'sigma-corriger-v1:';

  var STATUTS = { seul: 'Réussi sans aide', aide: 'Réussi avec aide', consolider: 'À consolider', non: 'Non fait', redige: 'Rédigée (à lire)' };
  var BAREME = { seul: 100, aide: 75, consolider: 50, non: 0, redige: 100, sur: 2 };
  var PHRASES = {
    seul: 'Très bien : exercice réussi sans aide, du premier coup. Bravo !',
    aide: 'Bien : tu as su t\'appuyer sur l\'aide pour réussir. Continue ainsi.',
    consolider: 'Bon travail avec l\'aide. Refais l\'exercice jumeau sans aide pour bien fixer la méthode.',
    non: 'Cet exercice n\'est pas encore fait : reprends-le avec l\'aide, palier par palier. Tu peux y arriver.',
    redige: 'Merci pour ta réponse rédigée.'
  };
  function bareme() { var b = lire(K_BAREME) || {}, o = {}; Object.keys(BAREME).forEach(function (k) { var v = +b[k]; o[k] = isFinite(v) && b[k] !== '' && b[k] != null ? v : BAREME[k]; }); return o; }

  /* ── KaTeX (chargé à la demande) ── */
  function maths(R) {
    function rendre() { if (window.renderMathInElement) try { window.renderMathInElement(R, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'], throwOnError: false }); } catch (e) {} }
    if (!/\$[^$]+\$/.test(R.textContent)) return;
    if (window.renderMathInElement) return rendre();
    if (!doc.querySelector('link[href*="katex.min.css"]')) { var l = el('link'); l.rel = 'stylesheet'; l.href = '/assets/lib/katex/katex.min.css'; doc.head.appendChild(l); }
    function s(src, cb) { var x = el('script'); x.src = src; x.onload = cb; doc.head.appendChild(x); }
    if (window.katex) s('/assets/lib/katex/contrib/auto-render.min.js', rendre); else s('/assets/lib/katex/katex.min.js', function () { s('/assets/lib/katex/contrib/auto-render.min.js', rendre); });
  }

  /* ═══ Corrigé d'un carnet guidé (données de _data/carnets.yml) ═══ */
  function solutionHTML(S, titre) {
    if (!S) return '';
    var h = ['<p class="corr-sol-st">' + esc(titre || 'Solution rédigée') + '</p>'];
    if (S.intro) h.push('<p>' + S.intro + '</p>');
    if (S.lignes && S.lignes.length) h.push('<div class="corr-sol-l">' + S.lignes.filter(function (l) { return l && (l[0] || l[1]); }).map(function (l) { return '<code>' + esc(l[0]) + '</code><span>' + (l[1] || '') + '</span>'; }).join('') + '</div>');
    if (S.pas && S.pas.entetes) h.push('<div class="corr-tab-w"><table class="corr-tab">' + (S.pas.titre ? '<caption>' + S.pas.titre + '</caption>' : '') + '<thead><tr>' + S.pas.entetes.map(function (x) { return '<th scope="col">' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + (S.pas.lignes || []).map(function (l) { return '<tr>' + l.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>');
    if (S.conclusion) h.push('<p>' + S.conclusion + '</p>');
    return h.join('');
  }
  function reponseHTML(R) {
    if (!R || R.valeur == null) return '';
    var v = +R.valeur, tol = +R.tolerance || 0, txt;
    if (tol > 0 && tol < 0.5) { var dec = Math.max(0, Math.ceil(-Math.log10(2 * tol) - 1e-9)); txt = (Math.abs(v * Math.pow(10, dec) - Math.round(v * Math.pow(10, dec))) > 1e-9 ? '≈' + NB : '') + fr(v, Math.min(dec, 6)) + (R.arrondi ? ' (' + esc(R.arrondi) + ')' : ''); }
    else txt = fr(v, 6);
    return '<p class="corr-sol-rep"><b>Réponse attendue' + NB + ':</b> ' + (R.libelle ? R.libelle + ' ' : '') + '<b>' + txt + '</b></p>';
  }
  /* programme complet de la solution, avec le commentaire de chaque ligne (palier 5) au-dessus de la ligne */
  function programmeCommente(src, S) {
    var com = {};
    ((S && S.lignes) || []).forEach(function (l) { if (l && l[0] && l[1]) com[String(l[0]).replace(/\s+$/, '')] = String(l[1]); });
    var lignes = String(src || '').replace(/\s+$/, '').split('\n'), out = [];
    lignes.forEach(function (l) {
      var k = l.replace(/\s+$/, ''), c = com[k];
      if (c) { var ind = (/^\s*/.exec(l) || [''])[0]; out.push(ind + '# ' + c.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); delete com[k]; }
      out.push(l);
    });
    return out.join('\n');
  }
  function pythonHTML(V, S, outil) {
    var src = (V && V.solution) || (S && S.lignes ? S.lignes.map(function (l) { return l[0]; }).join('\n') : '');
    if (!src) return '';
    var h = '<p class="corr-sol-st">Programme Python complet, commenté</p><pre class="corr-pre"><code>' + esc(programmeCommente(src, S)) + '</code></pre>';
    if (V && V.mode === 'fonction' && V.appels && V.appels.length) h += '<p class="corr-note">Appels comparés à cette solution lors de la vérification' + NB + ': <code>' + V.appels.map(esc).join('</code>, <code>') + '</code>.</p>';
    if (V && V.mode === 'sortie') h += '<p class="corr-note">Vérification' + NB + ': l\'affichage du programme de l\'élève est comparé à celui de cette solution.</p>';
    if (outil && outil.code) h += '<details class="corr-det"><summary>Programme de départ donné à l\'élève</summary><pre class="corr-pre"><code>' + esc(outil.code) + '</code></pre></details>';
    return h;
  }
  /* formules du tableur, cellule par cellule, avec la valeur calculée par le tableur Sigma */
  function cellulesTableur(base, V) {
    var c = {}, cols = {};
    Object.keys(base || {}).forEach(function (k) { c[k] = String(base[k]); cols[k.replace(/\d+/g, '')] = 1; });
    ((V && V.suites) || []).forEach(function (S) {
      cols[S.col] = 1;
      for (var r = S.de; r <= S.a; r++) c[S.col + r] = r === S.de ? (c[S.col + r] != null ? c[S.col + r] : String(S.debut)) : '=' + S.col + (r - 1) + '+' + S.pas;
    });
    ((V && V.fonctions) || []).forEach(function (F) {
      cols[F.col] = 1; cols[F.x] = 1;
      if (F.nom && c[F.col + (F.de - 1)] == null) c[F.col + (F.de - 1)] = F.nom;
      var re = new RegExp('\\b' + (F.param || 'x') + '\\b', 'g');
      for (var r = F.de; r <= F.a; r++) c[F.col + r] = '=' + String(F.expr).replace(re, F.x + r);
    });
    return { cellules: c, colonnes: Object.keys(cols).sort() };
  }
  function tableurHTML(base, V, montrer) {
    var T = window.SigmaTableur, x = cellulesTableur(base, V), vals = {};
    try { vals = T ? T.calculer(x.cellules) : {}; } catch (e) { vals = {}; }
    var cols = montrer || x.colonnes, max = 0;
    Object.keys(x.cellules).forEach(function (k) { var m = /^([A-Z]+)(\d+)$/.exec(k); if (m && cols.indexOf(m[1]) >= 0) max = Math.max(max, +m[2]); });
    var h = '<div class="corr-tab-w"><table class="corr-tab corr-tab--tb"><caption>Formules saisies, cellule par cellule, et valeur affichée par le tableur</caption><thead><tr><th scope="col">Ligne</th>' +
      cols.map(function (k) { return '<th scope="col">' + k + '</th>'; }).join('') + '</tr></thead><tbody>';
    for (var r = 1; r <= max; r++) {
      h += '<tr><th scope="row">' + r + '</th>' + cols.map(function (k) {
        var f = x.cellules[k + r]; if (f == null) return '<td></td>';
        var v = vals[k + r], vt = typeof v === 'string' && /^#/.test(v) ? v : (T && T.format ? T.format(v) : String(v));
        return '<td>' + (/^=/.test(f) ? '<code>' + esc(f) + '</code><span class="corr-val">' + esc(vt) + '</span>' : '<span class="corr-cst">' + esc(f) + '</span>') + '</td>';
      }).join('') + '</tr>';
    }
    return h + '</tbody></table></div>';
  }
  function pieges(P) {
    var l = (P || []).filter(function (p) { return p && p.msg; });
    if (!l.length) return '';
    return '<details class="corr-det"><summary>Erreurs fréquentes reconnues par le carnet (' + l.length + ')</summary><ul>' + l.map(function (p) { return '<li>' + p.msg + '</li>'; }).join('') + '</ul></details>';
  }
  function corrigeEtape(s, C) {
    var ou = s.outil || { type: 'nombre' }, h = [];
    if (s.type === 'redaction') return '<p class="corr-note">Réponse rédigée par l\'élève : à lire (pas de corrigé automatique).</p>' + (s.consigne ? '<div class="corr-cons">' + s.consigne + '</div>' : '');
    h.push(reponseHTML(s.reponse));
    if (ou.type === 'tableur') h.push('<p class="corr-sol-st">Feuille de calcul attendue</p>' + tableurHTML(ou.cellules, s.verif));
    if (ou.type === 'python') h.push(pythonHTML(s.verif, s.solution, ou));
    h.push(solutionHTML(s.solution, ou.type === 'python' ? 'Explication ligne par ligne (palier 5)' : 'Solution rédigée (palier 5)'));
    h.push(pieges(s.pieges));
    var J = s.jumeau;
    if (J) {
      var j = ['<div class="corr-jum"><p class="corr-sol-st">Exercice jumeau (palier 6)</p>'];
      if (J.consigne) j.push('<div class="corr-cons">' + J.consigne + '</div>');
      j.push(reponseHTML(J.reponse));
      if (ou.type === 'tableur' && J.verif) {
        var tout = cellulesTableur(ou.cellules, s.verif).cellules, cJ = (J.verif.fonctions || []).map(function (F) { return F.col; }).concat((J.verif.suites || []).map(function (S) { return S.col; }));
        var X = (J.verif.fonctions || [])[0];
        j.push('<details class="corr-det"><summary>Formules du jumeau, cellule par cellule</summary>' + tableurHTML(tout, J.verif, (X ? [X.x] : []).concat(cJ)) + '</details>');
      }
      if (ou.type === 'python') j.push(pythonHTML(J.verif, J.solution, null));
      j.push(solutionHTML(J.solution, 'Solution du jumeau'));
      j.push('</div>');
      h.push(j.join(''));
    }
    return h.join('');
  }
  function corrigeCarnet(C) {
    return (C.etapes || []).map(function (s, i) {
      return '<section class="corr-sol corr-sol--seul" aria-labelledby="corr-s-' + esc(s.id) + '"><h4 id="corr-s-' + esc(s.id) + '">' + (i + 1) + '. ' + esc(s.titre || s.id) + '</h4>' + (s.ligne ? '<p class="corr-note">' + s.ligne + '</p>' : '') + corrigeEtape(s, C) + '</section>';
    }).join('');
  }

  /* ═══ Statut proposé pour chaque cellule notée ═══ */
  function notable(c) { var t = c.def.type; return t === 'exo' || t === 'etape' || t === 'reponse' || t === 'question' || (t !== 'texte' && c.total() > 0); }
  function statutAuto(c) {
    var d = c.def, e = c.etat() || {};
    if (d.type === 'exo') { if (!e.ok) return 'non'; if (window.SigmaEchelle && window.SigmaEchelle.aConsolider(d, e)) return 'consolider'; return e.statut === 'seul' ? 'seul' : 'aide'; }
    if (d.type === 'etape' || d.type === 'reponse') return String(e.texte || '').trim() ? 'redige' : 'non';
    if (d.type === 'question') return e.ok ? (+e.essais > 1 ? 'aide' : 'seul') : 'non';
    var t = c.total(), r = c.reussies();
    return t && r === t ? 'seul' : r > 0 ? 'consolider' : 'non';
  }

  /* ═══ Panneau de correction d'un travail ouvert ═══ */
  function Correction(at, t, D, C, envoi, haut, bas) {
    var self = this;
    this.at = at; this.t = t; this.C = C; this.envoi = envoi; this.bar = bareme();
    var e = t.eleve || {};
    /* t.idRendu : écrit dans le travail au moment de l'envoi (version 6 du carnet). t.rendu.id seul (fichier téléchargé, ou
       rendu antérieur à la mise à jour) peut désigner un envoi PRÉCÉDENT de l'élève : proposé, mais à vérifier dans la feuille. */
    this.idInitial = String(t.idRendu || '');
    this.idAncien = !this.idInitial && t.rendu && t.rendu.id ? String(t.rendu.id) : '';
    this.cle = K_BROUILLON + (this.idInitial || [t.atelier, e.nom, e.prenom, e.classe, t.horodatage || t.maj].join('|'));
    var br = lire(this.cle);
    this.br = br && br.exos ? br : { exos: {}, generale: '', note: null, noteMain: false };
    this.exos = [];
    /* en haut : corrigé, barème */
    var tete = el('div', 'corr-outils');
    if (C) {
      var bC = el('button', 'btn btn--sm btn--gold', '<span aria-hidden="true">✓</span> Afficher le corrigé'); bC.type = 'button'; bC.setAttribute('aria-pressed', 'false'); bC.setAttribute('data-corr-corrige', '');
      bC.addEventListener('click', function () { self.basculerCorrige(bC); });
      tete.appendChild(bC);
    }
    var det = el('details', 'corr-det corr-bareme');
    det.innerHTML = '<summary>Barème proposé (modifiable)</summary><p class="corr-note">Points proposés pour chaque exercice, en pourcentage des points de l\'exercice, selon son statut. Les points restent modifiables exercice par exercice.</p><div class="corr-bar-g">' +
      ['seul', 'aide', 'consolider', 'non', 'redige'].map(function (k) { return '<label>' + esc(STATUTS[k]) + ' <span><input type="number" min="0" max="100" step="5" inputmode="decimal" data-bar="' + k + '" value="' + self.bar[k] + '"> %</span></label>'; }).join('') +
      '<label>Points par exercice (par défaut) <span><input type="number" min="0.5" max="20" step="0.5" inputmode="decimal" data-bar="sur" value="' + self.bar.sur + '"></span></label></div>';
    det.addEventListener('change', function (ev) {
      var k = ev.target.getAttribute('data-bar'); if (!k) return;
      var v = nb(ev.target.value); if (v == null || v < 0) { ev.target.value = self.bar[k]; return; }
      self.bar[k] = v; ecrire(K_BAREME, self.bar); self.reproposer(k === 'sur');
    });
    tete.appendChild(det);
    haut.appendChild(tete);
    /* sous chaque exercice */
    at.cellules.forEach(function (c) { if (c.sec && notable(c)) self.exos.push(self.zoneExo(c)); });
    /* en bas : appréciation générale, note, envoi */
    this.monterBas(bas);
    if (br && br.exos) this.dire('Brouillon repris : enregistré sur cet appareil le ' + dateFr(br.maj) + '.' + (br.envoye ? ' Retour déjà envoyé le ' + dateFr(br.envoye) + '.' : ''), 'info');
    this.calculer();
  }
  Correction.prototype.zoneExo = function (c) {
    var self = this, id = c.id, auto = statutAuto(c), b = this.br.exos[id] || {}, redac = c.def.type === 'etape' || c.def.type === 'reponse';
    var x = { c: c, id: id, auto: auto, statut: b.statut || auto, sur: b.sur != null ? b.sur : this.bar.sur, points: b.points, main: !!b.main, surMain: !!b.surMain, texte: b.texte || '' };
    if (x.points == null) x.points = this.propose(x);
    var z = el('div', 'corr-ap'), pre = 'corr-' + this.at.pre + id;
    var opts = (redac ? ['redige', 'non'] : ['seul', 'aide', 'consolider', 'non']).map(function (k) { return '<option value="' + k + '"' + (k === x.statut ? ' selected' : '') + '>' + esc(STATUTS[k]) + (k === auto ? ' (constaté)' : '') + '</option>'; }).join('');
    z.innerHTML = '<p class="corr-ap-h"><span aria-hidden="true">✎</span> <b>Appréciation</b> <span class="corr-ap-auto">Constaté' + NB + ': ' + esc(STATUTS[auto]) + '</span></p>' +
      '<div class="corr-ap-l"><label for="' + pre + '-st">Statut</label><select id="' + pre + '-st" data-st>' + opts + '</select>' +
      '<span class="corr-ap-pts"><label for="' + pre + '-p">Points</label><input id="' + pre + '-p" type="number" min="0" step="0.25" inputmode="decimal" data-p value="' + x.points + '"><span aria-hidden="true">/</span><label class="sr-only" for="' + pre + '-s">sur</label><input id="' + pre + '-s" type="number" min="0" step="0.5" inputmode="decimal" data-s value="' + x.sur + '"></span>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-phrase>Phrase type</button></div>' +
      '<label class="sr-only" for="' + pre + '-t">Appréciation pour l\'élève : ' + esc(c.def.titre || id) + '</label><textarea id="' + pre + '-t" class="atl-rep" rows="2" data-t placeholder="Appréciation pour l\'élève (ton positif, tutoiement)…">' + esc(x.texte) + '</textarea>';
    c.sec.appendChild(z); x.z = z;
    var st = z.querySelector('[data-st]'), p = z.querySelector('[data-p]'), s = z.querySelector('[data-s]'), ta = z.querySelector('[data-t]');
    st.addEventListener('change', function () { x.statut = st.value; x.main = false; x.points = self.propose(x); p.value = x.points; self.changer(); });
    p.addEventListener('input', function () { var v = nb(p.value); x.points = v == null ? 0 : v; x.main = true; self.changer(); });
    s.addEventListener('input', function () { var v = nb(s.value); x.sur = v == null ? 0 : v; x.surMain = true; if (!x.main) { x.points = self.propose(x); p.value = x.points; } self.changer(); });
    ta.addEventListener('input', function () { x.texte = ta.value; self.changer(); });
    z.querySelector('[data-phrase]').addEventListener('click', function () { var ph = PHRASES[x.statut] || ''; ta.value = ta.value.trim() ? ta.value.replace(/\s+$/, '') + ' ' + ph : ph; x.texte = ta.value; ta.focus(); self.changer(); });
    x.inP = p; x.inS = s;
    return x;
  };
  Correction.prototype.propose = function (x) { var r = this.bar[x.statut]; return Math.round((+x.sur || 0) * (isFinite(r) ? r : 0) / 100 * 4) / 4; };
  Correction.prototype.reproposer = function (sur) {
    var self = this;
    this.exos.forEach(function (x) { if (sur && !x.surMain) { x.sur = self.bar.sur; x.inS.value = x.sur; } if (!x.main) { x.points = self.propose(x); x.inP.value = x.points; } });
    this.changer();
  };
  Correction.prototype.totaux = function () { var p = 0, s = 0; this.exos.forEach(function (x) { if (+x.sur > 0) { s += +x.sur; p += Math.min(+x.points || 0, +x.sur); } }); return { p: p, s: s }; };
  Correction.prototype.calculer = function () {
    var T = this.totaux(), auto = T.s ? Math.round(40 * T.p / T.s) / 2 : null;
    this.noteAuto = auto;
    this.totalP.textContent = 'Total des exercices' + NB + ': ' + fr(T.p) + NB + '/' + NB + fr(T.s) + ' point' + (T.s > 1 ? 's' : '') + (auto != null ? ', soit ' + fr(auto) + NB + '/' + NB + '20' : '') + '.';
    if (!this.br.noteMain) this.inNote.value = auto == null ? '' : auto;
    this.noteEtat.textContent = this.br.noteMain ? 'Note modifiée à la main.' : 'Note calculée à partir des points.';
    this.bRecalc.hidden = !this.br.noteMain;
  };
  Correction.prototype.changer = function () { this.calculer(); this.sauverPlusTard(); };
  Correction.prototype.sauverPlusTard = function () { var self = this; clearTimeout(this.tS); this.tS = setTimeout(function () { self.sauver(); }, 400); };
  Correction.prototype.sauver = function () {
    var ex = {};
    this.exos.forEach(function (x) { ex[x.id] = { statut: x.statut, points: x.points, sur: x.sur, main: x.main, surMain: x.surMain, texte: x.texte }; });
    this.br.exos = ex; this.br.generale = this.taG.value; this.br.maj = new Date().toISOString();
    if (this.br.noteMain) this.br.note = nb(this.inNote.value);
    this.br.idRendu = this.inId.value.trim();
    var ok = ecrire(this.cle, this.br);
    this.brEtat.textContent = ok ? 'Brouillon enregistré sur cet appareil à ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '.' : 'Brouillon impossible à enregistrer sur ce navigateur : envoyez le retour avant de fermer la page.';
  };
  Correction.prototype.monterBas = function (bas) {
    var self = this, p = 'corr-' + this.at.pre, cleProf = lire(K_CLE);
    var s = el('section', 'atl-cell corr-fin'); s.setAttribute('aria-labelledby', p + 'fin-t');
    s.innerHTML = '<h2 class="atl-cell-t" id="' + p + 'fin-t"><span class="atl-cell-ico" aria-hidden="true">★</span> Retour à l\'élève</h2>' +
      '<label class="atl-lbl" for="' + p + 'gen">Appréciation générale</label><textarea id="' + p + 'gen" class="atl-rep" rows="4" data-gen placeholder="Ce que l\'élève a bien réussi, puis ce qui reste à reprendre (ton positif, tutoiement)…"></textarea>' +
      '<div class="corr-note-l"><label for="' + p + 'note"><b>Note</b></label><input id="' + p + 'note" type="number" min="0" max="20" step="0.25" inputmode="decimal" data-note><span>/' + NB + '20</span><button class="btn btn--ghost btn--sm" type="button" data-recalc>Recalculer</button><span class="corr-note" data-note-etat></span></div>' +
      '<p class="corr-note" data-total></p>' +
      '<details class="corr-det"><summary>Identifiant du rendu</summary><label class="atl-lbl" for="' + p + 'id">Identifiant (colonne « Identifiant du rendu » de la feuille « Ateliers — rendus »)</label><input id="' + p + 'id" class="corr-id" type="text" spellcheck="false" autocomplete="off" data-id><p class="corr-note corr-etat--ko" data-id-avert hidden></p></details>' +
      '<div class="corr-cle" data-cle-zone></div>' +
      '<div class="atl-btns"><button class="btn btn--gold btn--sm" type="button" data-envoyer-retour><span aria-hidden="true">✉</span> Envoyer le retour à l\'élève</button><button class="btn btn--ghost btn--sm" type="button" data-effacer>Effacer le brouillon</button></div>' +
      '<p class="atl-envoi" data-retour-etat role="status"></p><p class="corr-note" data-br-etat></p>' +
      '<p class="corr-note">L\'élève lit ce retour dans son carnet (« Voir le retour du professeur »), seulement avec son nom, son prénom et sa classe. Vous pouvez aussi écrire ou corriger l\'appréciation et la note directement dans les colonnes « Appréciation » et « Note /20 » de la feuille : c\'est la feuille qui fait foi.</p>';
    bas.appendChild(s);
    this.taG = s.querySelector('[data-gen]'); this.inNote = s.querySelector('[data-note]'); this.bRecalc = s.querySelector('[data-recalc]');
    this.noteEtat = s.querySelector('[data-note-etat]'); this.totalP = s.querySelector('[data-total]'); this.inId = s.querySelector('[data-id]');
    this.etat = s.querySelector('[data-retour-etat]'); this.brEtat = s.querySelector('[data-br-etat]'); this.zCle = s.querySelector('[data-cle-zone]'); this.bEnv = s.querySelector('[data-envoyer-retour]');
    this.taG.value = this.br.generale || '';
    if (this.br.noteMain && this.br.note != null) this.inNote.value = this.br.note;
    this.inId.value = this.br.idRendu || this.idInitial;
    if (!this.inId.value && this.idAncien && /^[A-Za-z0-9][A-Za-z0-9-]{0,59}$/.test(this.idAncien)) {
      this.inId.value = this.idAncien;
      var av = s.querySelector('[data-id-avert]'); av.hidden = false;
      av.textContent = 'Identifiant repris d\'un envoi mentionné dans le fichier (' + dateFr(this.t.rendu.le) + ') : ce fichier n\'a peut-être pas été envoyé tel quel. Vérifiez dans la feuille « Ateliers — rendus » que la ligne de cet identifiant correspond bien à ce travail (même élève, même date).';
    }
    if (!this.inId.value || this.idAncien) s.querySelector('details').open = true;
    this.taG.addEventListener('input', function () { self.sauverPlusTard(); });
    this.inNote.addEventListener('input', function () { self.br.noteMain = true; self.calculer(); self.sauverPlusTard(); });
    this.bRecalc.addEventListener('click', function () { self.br.noteMain = false; self.br.note = null; self.calculer(); self.sauverPlusTard(); self.inNote.focus(); });
    this.inId.addEventListener('input', function () { self.sauverPlusTard(); });
    var bEff = s.querySelector('[data-effacer]'), arme = false, tA;
    bEff.addEventListener('click', function () {
      if (!arme) { arme = true; bEff.textContent = 'Confirmer : effacer le brouillon ?'; tA = setTimeout(function () { arme = false; bEff.textContent = 'Effacer le brouillon'; }, 5000); return; }
      clearTimeout(tA); arme = false; bEff.textContent = 'Effacer le brouillon'; effacer(self.cle); self.brEtat.textContent = 'Brouillon effacé : rouvrez le travail pour repartir des propositions.';
    });
    this.majCle(cleProf);
    if (!this.envoi) { this.bEnv.disabled = true; this.etat.textContent = 'L\'adresse du script Google n\'est pas renseignée sur le site (_config.yml : devoirs_url) : envoi impossible.'; }
    this.bEnv.addEventListener('click', function () { self.envoyer(); });
  };
  Correction.prototype.majCle = function (cle) {
    var self = this, z = this.zCle, p = 'corr-' + this.at.pre;
    if (cle) {
      z.innerHTML = '<p class="corr-note"><span aria-hidden="true">🔑</span> Clé professeur gardée sur cet appareil. <button class="btn btn--ghost btn--sm" type="button" data-oublier>Oublier la clé</button></p>';
      z.querySelector('[data-oublier]').addEventListener('click', function () { effacer(K_CLE); self.majCle(null); self.zCle.querySelector('input').focus(); });
    } else {
      z.innerHTML = '<label class="atl-lbl" for="' + p + 'cle">Clé professeur <small>(celle choisie dans la feuille Google : menu Sigma › « Ateliers : définir la clé professeur » ; demandée une seule fois sur cet appareil)</small></label><input id="' + p + 'cle" class="corr-id" type="password" autocomplete="off" spellcheck="false" data-cle>';
    }
  };
  Correction.prototype.dire = function (h, cls) { this.etat.innerHTML = h; this.etat.className = 'atl-envoi' + (cls ? ' corr-etat--' + cls : ''); };
  Correction.prototype.envoyer = function () {
    var self = this, inCle = this.zCle.querySelector('[data-cle]'), cle = inCle ? inCle.value.trim() : lire(K_CLE), id = this.inId.value.trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9-]{0,59}$/.test(id)) { this.inId.closest('details').open = true; this.dire('Identifiant du rendu manquant : copiez-le depuis la colonne « Identifiant du rendu » de la feuille « Ateliers — rendus ».', 'ko'); this.inId.focus(); return; }
    if (!cle) { this.dire('Saisissez la clé professeur.', 'ko'); if (inCle) inCle.focus(); return; }
    var note = nb(this.inNote.value);
    if (this.inNote.value.trim() !== '' && (note == null || note < 0 || note > 20)) { this.dire('La note doit être un nombre entre 0 et 20.', 'ko'); this.inNote.focus(); return; }
    var app = {};
    this.exos.forEach(function (x) { app[x.id] = { titre: x.c.def.titre || x.id, statut: x.statut, points: Math.min(+x.points || 0, +x.sur || 0), sur: +x.sur || 0, texte: x.texte.trim() }; });
    var charge = { action: 'atelier-retour', idRendu: id, cleProf: cle, atelier: this.t.atelier, appreciations: app, appreciation: this.taG.value.trim(), note: note };
    this.sauver();
    this.bEnv.disabled = true; this.dire('Envoi du retour…');
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null, to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
    fetch(this.envoi, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(charge), redirect: 'follow', credentials: 'omit', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(to); if (!r.ok) throw { reseau: true }; return r.json(); })
      .then(function (r) {
        self.bEnv.disabled = false;
        if (r && r.ok) {
          if (inCle) { ecrire(K_CLE, cle); self.majCle(cle); }
          self.br.envoye = r.date || new Date().toISOString(); self.sauver();
          return self.dire('<b>Retour envoyé</b> le ' + esc(dateFr(self.br.envoye)) + ' : il est écrit dans la feuille « Ateliers — rendus » (colonnes Appréciation, Note, Date du retour), et l\'élève peut le lire dans son carnet.', 'ok');
        }
        var c = r && r.code, m = esc((r && r.message) || 'réponse inattendue');
        if (c === 'CLE') { effacer(K_CLE); self.majCle(null); self.dire('<b>Clé professeur incorrecte.</b> Saisissez-la de nouveau (celle définie dans la feuille Google, menu Sigma).', 'ko'); var i2 = self.zCle.querySelector('[data-cle]'); if (i2) i2.focus(); return; }
        if (c === 'CLE_ABSENTE') return self.dire('<b>La clé professeur n\'est pas encore définie.</b> Dans la feuille Google : menu Sigma › « Ateliers : définir la clé professeur », puis renvoyez.', 'ko');
        if (c === 'INTROUVABLE') { self.inId.closest('details').open = true; return self.dire('<b>Ce rendu n\'est pas dans la feuille.</b> Vérifiez l\'identifiant (colonne « Identifiant du rendu » de « Ateliers — rendus »). ' + m, 'ko'); }
        if (c === 'REQUETE' && /Action inconnue/.test(r.message || '')) return self.dire('<b>Le script Google n\'est pas à jour.</b> Collez la nouvelle version de Atelier.gs et de Code.gs, puis Déployer › Gérer les déploiements › crayon › Version : « Nouvelle version » › Déployer (l\'adresse /exec ne change pas). Le brouillon est conservé sur cet appareil.', 'ko');
        self.dire('Le retour n\'a pas été enregistré (' + m + '). Le brouillon est conservé sur cet appareil.', 'ko');
      })
      .catch(function () { clearTimeout(to); self.bEnv.disabled = false; self.dire('Envoi impossible (réseau indisponible ?). Le brouillon est conservé sur cet appareil : réessayez plus tard.', 'ko'); });
  };
  Correction.prototype.basculerCorrige = function (b) {
    var self = this, on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.innerHTML = on ? '<span aria-hidden="true">✕</span> Masquer le corrigé' : '<span aria-hidden="true">✓</span> Afficher le corrigé';
    if (on && !this.solMonte) {
      this.solMonte = true;
      var et = {}; (this.C.etapes || []).forEach(function (s) { et[s.id] = s; });
      this.at.cellules.forEach(function (c) {
        var s = et[c.id]; if (!s || !c.sec) return;
        var d = el('div', 'corr-sol', '<p class="corr-sol-h"><span aria-hidden="true">✓</span> <b>Corrigé (professeur)</b></p>' + corrigeEtape(s, self.C));
        var ap = c.sec.querySelector('.corr-ap'); c.sec.insertBefore(d, ap || null);
      });
      maths(this.at.racine);
    }
    Array.prototype.forEach.call(this.at.racine.querySelectorAll('.corr-sol'), function (n) { n.hidden = !on; });
  };

  /* ═══ Page ═══ */
  function init() {
    var A = window.SigmaAtelier, defs = {}, carnets = {};
    try { defs = JSON.parse(doc.getElementById('atl-definitions').textContent); } catch (e) {}
    try { carnets = JSON.parse(doc.getElementById('atl-carnets').textContent) || {}; } catch (e) {}
    var racinePage = doc.querySelector('.atl-corr'), envoi = ((racinePage && racinePage.getAttribute('data-envoi')) || '').trim();
    var msg = doc.querySelector('[data-corr-msg]'), boite = doc.querySelector('[data-corr-eleve]'), carnet = doc.querySelector('[data-corr-carnet]');
    function dire(t) { msg.hidden = false; msg.innerHTML = t; }
    function afficher(txt, nom) {
      var t = A && A.lireFichier(txt);
      if (!t) { dire('Ce contenu n\'est pas un travail de l\'Atelier Sigma' + (nom ? ' (« ' + esc(nom) + ' »)' : '') + '.'); return; }
      var D = defs[t.atelier];
      if (!D && /^en-ligne-/.test(String(t.atelier))) return enLigne(t);
      if (!D && /^carnet-/.test(String(t.atelier))) {
        var cle = String(t.atelier).slice(7), C = carnets[cle];
        if (!C || !window.SigmaEchelle) { dire('Carnet inconnu sur ce site : « ' + esc(t.titre || t.atelier) + ' ».'); return; }
        return montrer(t, { url: '/carnet/' + cle + '/', def: window.SigmaEchelle.definition(cle, C) }, C);
      }
      if (!D) { dire('Atelier inconnu sur ce site : « ' + esc(t.titre || t.atelier) + ' ».'); return; }
      montrer(t, D, null);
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
          montrer(t, { url: '/en-ligne/' + m[1] + '-a' + m[2] + '/', def: def }, null);
        })
        .catch(function () { dire('L\'énoncé de l\'activité n\'a pas pu être chargé (connexion ?). Réessaie.'); });
    }
    function montrer(t, D, C) {
      msg.hidden = true;
      var e = t.eleve && typeof t.eleve === 'object' ? t.eleve : {}, b = t.bilan && typeof t.bilan === 'object' ? t.bilan : {};
      boite.hidden = false;
      boite.innerHTML = '<h2 id="corr-e" class="atl-cell-t">' + esc([e.prenom, e.nom].filter(Boolean).join(' ') || 'Élève non renseigné') + (e.classe ? ' · ' + esc(e.classe) : '') + '</h2>' +
        '<ul class="atl-corr-l"><li><b>' + (D.def.mode === 'carnet' ? 'Activité' : 'Atelier') + ' :</b> <a href="' + esc(D.url) + '" target="_blank" rel="noopener">' + esc(D.def.titre) + '<span class="sr-only"> (nouvel onglet)</span></a>' + ((t.version || 1) !== (D.def.version || 1) ? ' <small>(travail fait sur la version ' + esc(t.version) + ', version actuelle ' + esc(D.def.version) + ')</small>' : '') + '</li>' +
        '<li><b>Rendu ou enregistré le :</b> ' + esc(dateFr(t.horodatage || t.maj)) + '</li>' +
        '<li><b>' + (D.def.mode === 'carnet' ? 'Étapes terminées' : 'Étapes réussies') + ' au moment du rendu :</b> ' + (+b.reussies || 0) + ' / ' + (+b.total || 0) + (+b.aRediger ? ' · <b>réponses rédigées :</b> ' + (+b.redigees || 0) + ' / ' + (+b.aRediger) : '') + '</li></ul>' +
        '<p class="atl-note">Lecture seule : le code et les réponses de l\'élève sont affichés tels qu\'il les a rendus. Les vérifications affichées sont celles de l\'élève ; « Vérifier » ou « Exécuter » les recalcule ici, sans rien modifier ni envoyer. Sous chaque exercice, la zone « Appréciation » propose des points selon le statut constaté ; le retour à l\'élève se rédige en bas de page.</p>';
      carnet.innerHTML = '';
      var r = doc.createElement('div'); carnet.appendChild(r);
      var at = A.monter(r, D.def, { lecture: true, travail: t, url: D.url });
      var bas = doc.createElement('div'); carnet.appendChild(bas);
      try { new Correction(at, t, D, C, envoi, boite, bas); } catch (err) { if (window.console) console.error(err); }
      boite.scrollIntoView({ block: 'start' });
    }
    var f = doc.querySelector('[data-corr-fichier]');
    f.addEventListener('change', function () {
      var x = f.files && f.files[0]; if (!x) return;
      var rd = new FileReader(); rd.onload = function () { afficher(String(rd.result), x.name); f.value = ''; }; rd.readAsText(x);
    });
    doc.querySelector('[data-corr-coller]').addEventListener('click', function () { afficher(doc.querySelector('[data-corr-json]').value, null); });
    /* corrigés des carnets guidés, sans travail ouvert */
    var zc = doc.querySelector('[data-corr-carnets]');
    if (zc) Object.keys(carnets).forEach(function (k) {
      var C = carnets[k], w = el('div', 'corr-carnet');
      var bt = el('button', 'btn btn--sm btn--ghost', '<span aria-hidden="true">✓</span> Afficher le corrigé — ' + esc(C.titre) + ' <small>(' + esc(C.classe || '') + ')</small>'); bt.type = 'button'; bt.setAttribute('aria-expanded', 'false');
      var cont = el('div', 'corr-carnet-c'); cont.hidden = true; cont.id = 'corr-carnet-' + k; bt.setAttribute('aria-controls', cont.id);
      bt.addEventListener('click', function () {
        var on = cont.hidden; cont.hidden = !on; bt.setAttribute('aria-expanded', on ? 'true' : 'false');
        if (on && !cont.firstChild) { cont.innerHTML = corrigeCarnet(C); maths(cont); }
      });
      w.appendChild(bt); w.appendChild(cont); zc.appendChild(w);
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
  window.SigmaCorriger = { corrigeCarnet: corrigeCarnet, programmeCommente: programmeCommente, cellulesTableur: cellulesTableur };
})();
