/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — L'atelier v4 · module « histoire » : l'atelier de Nia à Tessel, sur toute l'année.
   - A.perso(qui, humeur) : portraits originaux (Nia, Mateo, Mei, Leilani, Brouillon), SVG.
   - A.scene(def, fin) : scène courte en « théâtre de papier » (décor en couches, personnages
     découpés, sous-titres), sans voix, passable (Échap ou « Passer »), Entrée/Espace pour avancer.
   - A.carteAtelier(el, etat, rejouer) : la carte de l'atelier qui s'agrandit à chaque monde terminé
     et le Grand Cadran aux dix-huit éclats (un par chapitre de Seconde).
   Mouvement réduit respecté : décors fixes, aucune animation.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier, doc = document;

  /* ---------- portraits (même facture que Nia) ---------- */
  var PEAU = { Mateo: '#7a4a2e', Mei: '#e8c39e', Leilani: '#b77a52' };
  function bouche(h, c) {
    return {
      calme: '<path d="M41 61 q7 5 14 0" fill="none" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>',
      joie: '<path d="M39 59 q9 11 18 0 z" fill="' + c + '"/>',
      surprise: '<ellipse cx="48" cy="62" rx="4" ry="5" fill="' + c + '"/>',
      reflexion: '<path d="M42 63 q6 -3 12 1" fill="none" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>',
      fierte: '<path d="M40 59 q8 8 16 0" fill="none" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"/>'
    }[h] || '';
  }
  function yeux(h, c) {
    return h === 'joie' || h === 'fierte' ? '<path d="M33 48 q4 -4 8 0 M55 48 q4 -4 8 0" fill="none" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"/>'
      : '<ellipse cx="37" cy="47" rx="3" ry="3.6" fill="' + c + '"/><ellipse cx="59" cy="47" rx="3" ry="3.6" fill="' + c + '"/><circle cx="38" cy="45.6" r="1" fill="#fff"/><circle cx="60" cy="45.6" r="1" fill="#fff"/>';
  }
  var PERSOS = {
    Mateo: function (h) {
      return '<path d="M14 96 q4 -20 34 -22 q30 2 34 22 z" fill="#2c6f6a"/><path d="M30 76 q18 10 36 0 l-4 8 q-14 6 -28 0z" fill="#e8a33c"/>' +
        '<rect x="42" y="64" width="12" height="12" fill="' + PEAU.Mateo + '"/><ellipse cx="48" cy="47" rx="22" ry="24" fill="' + PEAU.Mateo + '"/>' +
        '<path d="M26 42 q-4 -22 22 -24 q26 2 22 24 q-6 -10 -22 -10 q-16 0 -22 10z" fill="#1d1412"/><circle cx="30" cy="30" r="6" fill="#1d1412"/><circle cx="42" cy="22" r="7" fill="#1d1412"/><circle cx="56" cy="22" r="7" fill="#1d1412"/><circle cx="66" cy="31" r="6" fill="#1d1412"/>' +
        '<rect x="27" y="27" width="42" height="9" rx="4.5" fill="#3a3f4a"/><circle cx="38" cy="31.5" r="5.5" fill="#9fd8e8" stroke="#3a3f4a" stroke-width="2.4"/><circle cx="58" cy="31.5" r="5.5" fill="#9fd8e8" stroke="#3a3f4a" stroke-width="2.4"/>' +
        yeux(h, '#1d1412') + '<circle cx="31" cy="56" r="3.5" fill="#a65a3e" opacity=".45"/><circle cx="65" cy="56" r="3.5" fill="#a65a3e" opacity=".45"/>' + bouche(h, '#2a120a');
    },
    Mei: function (h) {
      return '<path d="M14 96 q4 -20 34 -22 q30 2 34 22 z" fill="#6b4fb8"/><circle cx="48" cy="86" r="5" fill="#e8c766" stroke="#9c7a1c" stroke-width="1.6"/><path d="M48 74 v7" stroke="#9c7a1c" stroke-width="1.6"/>' +
        '<rect x="42" y="64" width="12" height="12" fill="' + PEAU.Mei + '"/><path d="M22 50 q-2 -30 26 -30 q28 0 26 30 l0 18 l-8 0 l0 -24 l-36 0 l0 24 l-8 0z" fill="#16121c"/>' +
        '<ellipse cx="48" cy="47" rx="21" ry="23" fill="' + PEAU.Mei + '"/><path d="M27 42 q2 -18 21 -18 q19 0 21 18 q-10 -6 -21 -6 q-11 0 -21 6z" fill="#16121c"/>' +
        '<circle cx="37" cy="47" r="7" fill="none" stroke="#3a2f52" stroke-width="2"/><circle cx="59" cy="47" r="7" fill="none" stroke="#3a2f52" stroke-width="2"/><path d="M44 47 h8" stroke="#3a2f52" stroke-width="2"/>' +
        yeux(h, '#1d1412') + '<circle cx="31" cy="57" r="3.5" fill="#e08a7a" opacity=".45"/><circle cx="65" cy="57" r="3.5" fill="#e08a7a" opacity=".45"/>' + bouche(h, '#3a1d12');
    },
    Leilani: function (h) {
      return '<path d="M14 96 q4 -20 34 -22 q30 2 34 22 z" fill="#e07b2e"/><path d="M28 80 h40 M26 88 h44" stroke="#f4d35e" stroke-width="3"/>' +
        '<path d="M20 70 q-6 -34 28 -46 q34 12 28 46 q-6 8 -10 2 l-2 -20 l-32 0 l-2 20 q-4 6 -10 -2z" fill="#2a1a14"/>' +
        '<rect x="42" y="64" width="12" height="12" fill="' + PEAU.Leilani + '"/><ellipse cx="48" cy="47" rx="21" ry="23" fill="' + PEAU.Leilani + '"/>' +
        '<path d="M27 40 q4 -16 21 -16 q17 0 21 16 q-8 -8 -21 -7 q-13 -1 -21 7z" fill="#2a1a14"/><path d="M24 30 q24 -14 48 0 l-2 6 q-22 -10 -44 0z" fill="#f4d35e"/>' +
        yeux(h, '#1d1412') + '<circle cx="31" cy="57" r="3.5" fill="#a8583e" opacity=".45"/><circle cx="65" cy="57" r="3.5" fill="#a8583e" opacity=".45"/>' + bouche(h, '#2a120a');
    },
    Brouillon: function (h) {
      var b = { joie: '<path d="M38 62 q10 8 20 0" fill="none" stroke="#2b3a67" stroke-width="2.6" stroke-linecap="round"/>', fierte: '<path d="M38 62 q10 6 20 0" fill="none" stroke="#2b3a67" stroke-width="2.6" stroke-linecap="round"/>', surprise: '<circle cx="48" cy="63" r="4" fill="#2b3a67"/>', reflexion: '<path d="M38 64 q5 -4 10 0 q5 4 10 0" fill="none" stroke="#2b3a67" stroke-width="2.4" stroke-linecap="round"/>' }[h] || '<path d="M38 63 q5 3 10 0 q5 -3 10 0" fill="none" stroke="#2b3a67" stroke-width="2.4" stroke-linecap="round"/>';
      return '<rect x="0" y="0" width="96" height="96" fill="#cfe0f7"/><path d="M48 20 l-4 -12 l3 -1 z" fill="#e8c766"/><path d="M47 8 l-2 -5" stroke="#2b3a67" stroke-width="2"/>' +
        '<path d="M24 24 l50 -3 l3 52 l-52 4 z" fill="#fbfaf4" stroke="#9aa6c8" stroke-width="1.4"/><path d="M30 34 h38 M30 42 h36 M30 70 h30" stroke="#c9d6ee" stroke-width="1.2"/><path d="M60 24 l12 10" stroke="#e1e6f2" stroke-width="2"/>' +
        '<path d="M22 84 h52 l-4 12 h-44z" fill="#9aa6c8"/>' +
        (h === 'joie' || h === 'fierte' ? '<path d="M34 50 q4 -4 8 0 M54 50 q4 -4 8 0" fill="none" stroke="#2b3a67" stroke-width="2.6" stroke-linecap="round"/>' : '<circle cx="38" cy="50" r="3.6" fill="#2b3a67"/><circle cx="58" cy="49" r="3.6" fill="#2b3a67"/>') + b;
    }
  };
  A.perso = function (qui, humeur) {
    if (!PERSOS[qui]) return A.nia(humeur);
    return '<svg class="at-nia at-perso perso-' + qui.toLowerCase() + '" viewBox="0 0 96 96" aria-hidden="true"><clipPath id="pc-' + qui + '"><circle cx="48" cy="48" r="47"/></clipPath>' +
      '<circle cx="48" cy="48" r="47" class="at-nia-fond"/><g clip-path="url(#pc-' + qui + ')">' + PERSOS[qui](humeur || 'calme') + '</g></svg>';
  };
  A.PERSOS = ['Nia', 'Mateo', 'Mei', 'Leilani', 'Brouillon'];

  /* ---------- décors du théâtre de papier (couches : fond, lointain, proche) ---------- */
  var DECORS = {
    cadran: { ciel: ['#1b2550', '#3b4f8f'], loin: '<circle cx="800" cy="170" r="120" fill="#e8c766" opacity=".18"/><g transform="translate(800 250)"><circle r="150" fill="#283766"/><circle r="128" fill="#202d58"/>' + rosace() + '</g>', proche: nuages('#d9e1f5', .55) },
    atelier: { ciel: ['#2a1f3a', '#5a3f5a'], loin: '<rect x="80" y="70" width="260" height="190" rx="8" fill="#3d2d4f"/><path d="M80 165 h260 M210 70 v190" stroke="#e8c766" stroke-width="5" opacity=".5"/><rect x="420" y="120" width="560" height="40" fill="#5b3a2a"/><rect x="460" y="160" width="24" height="200" fill="#4a2f22"/><rect x="920" y="160" width="24" height="200" fill="#4a2f22"/>' + carreauxEtageres(), proche: '<rect x="0" y="470" width="1200" height="205" fill="#6b4532"/><path d="M0 470 h1200" stroke="#8a5a40" stroke-width="10"/>' },
    porte: { ciel: ['#24304f', '#6e6f9a'], loin: '<path d="M380 470 v-260 q220 -170 440 0 v260 z" fill="#3b4a78"/><path d="M430 470 v-230 q170 -130 340 0 v230 z" fill="#1c2546"/>' + fresque(), proche: nuages('#c8cfe6', .7) },
    marche: { ciel: ['#20365a', '#5f8fb4'], loin: '<path d="M0 420 h1200 v255 h-1200z" fill="#1e4e6e"/><path d="M0 430 q150 -14 300 0 t300 0 t300 0 t300 0" fill="none" stroke="#9fd0e8" stroke-width="4" opacity=".5"/>' + etals(), proche: '<path d="M0 560 h1200 v115 h-1200z" fill="#7a5236"/>' },
    pont: { ciel: ['#18284e', '#e3a86b'], loin: '<path d="M0 520 q300 -40 600 0 t600 0 v155 h-1200z" fill="#e9eef8" opacity=".55"/><path d="M60 430 h1080" stroke="#5a4635" stroke-width="16"/><path d="M60 430 h330 M470 430 h300 M850 430 h290" stroke="#e8c766" stroke-width="5"/><rect x="380" y="426" width="90" height="40" fill="#18284e"/><rect x="770" y="426" width="80" height="40" fill="#18284e"/>' + piliers(), proche: nuages('#f2f4fa', .8) },
    forge: { ciel: ['#120c0a', '#3d2614'], loin: '<path d="M0 0 h1200 v120 q-600 -60 -1200 0z" fill="#0d080c"/><ellipse cx="600" cy="420" rx="210" ry="90" fill="#ff9a3c" opacity=".22"/><rect x="520" y="330" width="160" height="110" rx="12" fill="#2a1a1a"/><rect x="560" y="360" width="80" height="50" rx="8" fill="#ffb14a"/>' + braises(), proche: '<path d="M0 520 h1200 v155 h-1200z" fill="#1d1414"/>' },
    canaux: { ciel: ['#2a2f5a', '#f0b98d'], loin: '<path d="M0 420 h1200 v255 h-1200z" fill="#3f6f9a"/><path d="M0 470 h1200 M0 560 h1200" stroke="#cfe6f5" stroke-width="3" opacity=".5"/><path d="M0 440 q600 -120 1200 0" fill="none" stroke="#e8c766" stroke-width="6"/><path d="M0 520 q600 -120 1200 0" fill="none" stroke="#86a2ff" stroke-width="6"/>', proche: nuages('#fde7d6', .5) }
  };
  function rosace() { var s = ''; for (var i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2, x = Math.cos(a) * 92, y = Math.sin(a) * 92; s += '<rect x="' + (x - 13).toFixed(1) + '" y="' + (y - 13).toFixed(1) + '" width="26" height="26" rx="3" transform="rotate(' + (i * 20) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="' + ['#f08bd3', '#a7b2d4', '#5fd3a0'][i % 3] + '" opacity="' + (i === 0 ? 1 : .28) + '"/>'; } return s + '<circle r="36" fill="#e8c766" opacity=".85"/><path d="M0 0 L0 -30 M0 0 L22 10" stroke="#1b2550" stroke-width="5" stroke-linecap="round"/>'; }
  function carreauxEtageres() { var s = ''; for (var i = 0; i < 14; i++) s += '<rect x="' + (440 + i * 36) + '" y="' + (94 - (i % 3) * 6) + '" width="28" height="' + (24 + (i % 3) * 6) + '" rx="3" fill="' + ['#f08bd3', '#a7b2d4', '#5fd3a0'][i % 3] + '"/>'; return s; }
  function fresque() { var s = ''; for (var i = 0; i < 9; i++) for (var j = 0; j < 4; j++) s += '<rect x="' + (470 + i * 30) + '" y="' + (300 + j * 30) + '" width="26" height="26" rx="2" fill="' + ['#f08bd3', '#a7b2d4', '#5fd3a0', '#e8c766'][(i + j) % 4] + '" opacity="' + ((i + j) % 5 === 0 ? .25 : .9) + '"/>'; return s; }
  function etals() { var s = ''; for (var i = 0; i < 5; i++) { var x = 60 + i * 230; s += '<rect x="' + x + '" y="330" width="170" height="80" fill="#2a3a5a"/><path d="M' + (x - 10) + ' 330 l95 -60 l95 60z" fill="' + ['#f08bd3', '#5fd3a0', '#a7b2d4', '#e8c766', '#86a2ff'][i] + '"/>'; } return s; }
  function piliers() { return '<rect x="150" y="430" width="26" height="140" fill="#4a3a2c"/><rect x="600" y="430" width="26" height="140" fill="#4a3a2c"/><rect x="1020" y="430" width="26" height="140" fill="#4a3a2c"/>'; }
  function braises() { var s = ''; for (var i = 0; i < 16; i++) s += '<circle class="hi-braise" style="--d:' + (i * 0.37 % 3).toFixed(2) + 's" cx="' + (540 + (i * 53) % 140) + '" cy="' + (320 - (i * 37) % 120) + '" r="' + (2 + i % 3) + '" fill="#ffb14a"/>'; return s; }
  function nuages(c, o) { return '<g opacity="' + o + '"><ellipse cx="160" cy="610" rx="260" ry="70" fill="' + c + '"/><ellipse cx="560" cy="640" rx="320" ry="70" fill="' + c + '"/><ellipse cx="1000" cy="615" rx="280" ry="76" fill="' + c + '"/></g>'; }

  /* ---------- une scène ---------- */
  A.scene = function (def, fin) {
    var voile = A.el('div', 'hi-scene', '', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Scène : ' + def.titre });
    var plans = def.plans, k = 0, fini = false, ancien = doc.activeElement;
    var scene = A.el('div', 'hi-theatre');
    var svg = A.svg('svg', { class: 'hi-decor', viewBox: '0 0 1200 675', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' });
    scene.appendChild(svg);
    var acteurs = A.el('div', 'hi-acteurs', '', { 'aria-hidden': 'true' });
    scene.appendChild(acteurs);
    var titre = A.el('p', 'hi-titre', A.esc(def.titre));
    var st = A.el('div', 'hi-soustitre', '', { 'aria-live': 'polite' });
    var points = A.el('div', 'hi-points', '', { 'aria-hidden': 'true' });
    plans.forEach(function () { points.appendChild(A.el('i')); });
    var bas = A.el('div', 'hi-bas');
    var bPasser = A.bouton('Passer la scène', 'discret hi-passer', function () { fermer(); }, { 'aria-keyshortcuts': 'Escape' });
    var bSuiv = A.bouton('Suivant', 'pri hi-suivant', function () { suivant(); }, { 'aria-keyshortcuts': 'Enter' });
    bas.appendChild(points); bas.appendChild(bPasser); bas.appendChild(bSuiv);
    voile.appendChild(scene); voile.appendChild(titre); voile.appendChild(st); voile.appendChild(bas);
    doc.body.appendChild(voile);
    var decorCourant = null;
    function decor(nom) {
      if (nom === decorCourant) return; decorCourant = nom;
      var D = DECORS[nom] || (A.decorsSup && A.decorsSup[nom]) || DECORS.atelier, id = 'hi-g-' + nom; /* A.decorsSup : décors ajoutés par un chapitre */
      svg.innerHTML = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + D.ciel[0] + '"/><stop offset="1" stop-color="' + D.ciel[1] + '"/></linearGradient>' +
        '<filter id="hi-papier" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".35"/></filter></defs>' +
        '<rect width="1200" height="675" fill="url(#' + id + ')"/><g class="hi-couche loin" filter="url(#hi-papier)">' + D.loin + '</g><g class="hi-couche proche" filter="url(#hi-papier)">' + D.proche + '</g>';
      if (!A.reduit) { svg.classList.remove('entre'); void svg.getBoundingClientRect(); svg.classList.add('entre'); }
    }
    function montrer() {
      var p = plans[k];
      decor(p.decor || def.decor);
      acteurs.innerHTML = '';
      (p.persos || [p.qui]).forEach(function (q, i, l) {
        var a = A.el('div', 'hi-acteur' + (q === p.qui ? ' parle' : ''), A.perso(q, q === p.qui ? (p.humeur || 'calme') : 'calme'));
        a.style.setProperty('--x', ((i + 1) / (l.length + 1) * 100).toFixed(1) + '%');
        acteurs.appendChild(a);
      });
      st.innerHTML = '<b class="hi-qui">' + A.esc(p.qui) + (p.faux ? ' <span class="v4-averifier">à vérifier</span>' : '') + '</b><span class="hi-texte">' + A.fmt(p.t) + '</span>';
      [].forEach.call(points.children, function (e, i) { e.className = i === k ? 'on' : i < k ? 'vu' : ''; });
      bSuiv.textContent = k === plans.length - 1 ? (def.dernier || 'Jouer') : 'Suivant';
    }
    function suivant() { if (k < plans.length - 1) { k++; montrer(); } else fermer(); }
    function fermer() {
      if (fini) return; fini = true; doc.removeEventListener('keydown', clavier, true);
      voile.classList.add('part'); setTimeout(function () { voile.remove(); }, A.reduit ? 0 : 220);
      try { if (ancien && ancien.focus) ancien.focus({ preventScroll: true }); } catch (e) {}
      if (fin) fin();
    }
    function clavier(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermer(); }
      else if ((e.key === 'Enter' || e.key === ' ') && doc.activeElement !== bPasser) { e.preventDefault(); e.stopPropagation(); suivant(); }
      else if (e.key === 'Tab') { e.preventDefault(); (doc.activeElement === bSuiv ? bPasser : bSuiv).focus(); }
    }
    doc.addEventListener('keydown', clavier, true);
    scene.addEventListener('click', suivant);
    montrer();
    setTimeout(function () { try { bSuiv.focus({ preventScroll: true }); } catch (e) {} }, 30);
    A.annoncer && A.annoncer('Scène : ' + def.titre + '. Entrée pour avancer, Échap pour passer.');
    return { fermer: fermer };
  };

  /* ---------- la carte de l'atelier (s'agrandit avec les mondes terminés) ---------- */
  /* etat = { lieux:[{ id, nom, jeu, monde, x, y, ouvert, scenes:[def…] }], eclats:[{ num, titre, fait }] } */
  A.carteAtelier = function (el, etat, rejouer) {
    var s = A.el('section', 'hi-carte');
    var faits = etat.lieux.filter(function (l) { return l.ouvert; }).length;
    s.innerHTML = '<div class="v3-carte-tete"><h1 class="v3-h1">L’atelier de Nia</h1><span class="at-total"><b>' + faits + '</b>&thinsp;/&thinsp;' + etat.lieux.length + ' lieux</span></div>' +
      '<p class="hi-carte-intro">Tessel, ville de ponts au-dessus des nuages. Chaque monde terminé, dans l’un ou l’autre jeu du chapitre, ouvre un lieu de la carte. Touche un lieu ouvert pour revoir ses scènes.</p>';
    var plan = A.el('div', 'hi-plan');
    var svg = A.svg('svg', { viewBox: '0 0 1000 560', class: 'hi-plan-svg', 'aria-hidden': 'true' }, plan);
    var d = '<defs><radialGradient id="hi-brume"><stop offset="0" stop-color="#cfd8ee" stop-opacity=".55"/><stop offset="1" stop-color="#cfd8ee" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="1000" height="560" class="hi-plan-mer"/>';
    /* passerelles entre les lieux ouverts */
    etat.lieux.forEach(function (l, i) { var c = etat.lieux[(i + 1) % etat.lieux.length]; if (i < etat.lieux.length - 1) d += '<path d="M' + l.x + ' ' + l.y + ' Q ' + ((l.x + c.x) / 2) + ' ' + ((l.y + c.y) / 2 - 40) + ' ' + c.x + ' ' + c.y + '" class="hi-passerelle' + (l.ouvert && c.ouvert ? ' ouverte' : '') + '"/>'; });
    etat.lieux.forEach(function (l) { d += '<path d="M' + l.x + ' ' + l.y + ' L 500 280" class="hi-passerelle' + (l.ouvert ? ' ouverte' : '') + '"/>'; });
    /* îles de papier sous chaque lieu */
    etat.lieux.forEach(function (l, i) { d += '<g class="hi-ile' + (l.ouvert ? ' ouverte' : '') + ' jeu-' + l.jeu + '"><ellipse cx="' + (l.x + 6) + '" cy="' + (l.y + 22) + '" rx="104" ry="50" class="ombre"/><path d="M' + (l.x - 100) + ' ' + (l.y + 6) + ' q 20 -42 100 -44 q 90 2 104 40 q -6 40 -100 44 q -96 -2 -104 -40 z" class="terre"/></g>'; });
    /* le Grand Cadran : dix-huit éclats */
    d += '<g transform="translate(500 280)"><circle r="96" class="hi-cadran-fond"/>';
    etat.eclats.forEach(function (e, i) { var a = (i / 18) * Math.PI * 2 - Math.PI / 2, x = Math.cos(a) * 74, y = Math.sin(a) * 74; d += '<rect x="' + (x - 10).toFixed(1) + '" y="' + (y - 10).toFixed(1) + '" width="20" height="20" rx="3" transform="rotate(' + (i * 20) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" class="hi-eclat' + (e.fait ? ' fait' : e.partiel ? ' partiel' : '') + '"/>'; });
    d += '<circle r="30" class="hi-cadran-coeur"/></g>';
    etat.lieux.forEach(function (l) { if (!l.ouvert) d += '<circle cx="' + l.x + '" cy="' + l.y + '" r="70" fill="url(#hi-brume)"/>'; });
    svg.innerHTML = d;
    etat.lieux.forEach(function (l) {
      var b = A.el('button', 'hi-lieu' + (l.ouvert ? ' ouvert' : '') + ' jeu-' + l.jeu, '<span class="hi-lieu-ico" aria-hidden="true">' + (l.ouvert ? (l.jeu === 'mosaique' ? '◆' : '●') : '?') + '</span><span class="hi-lieu-nom">' + A.esc(l.ouvert ? l.nom : 'Dans la brume') + '</span>', { type: 'button' });
      b.style.left = (l.x / 10) + '%'; b.style.top = (l.y / 5.6) + '%';
      b.setAttribute('aria-label', l.ouvert ? l.nom + ' : revoir les scènes' : 'Lieu encore dans la brume : termine le monde ' + (l.monde + 1) + ' de ' + (l.nomJeu || (l.jeu === 'mosaique' ? 'Mosaïque' : 'La course de Mateo')));
      if (!l.ouvert) b.setAttribute('aria-disabled', 'true');
      b.addEventListener('click', function () { if (!l.ouvert) { A.secouer(b); return; } rejouer(l); });
      plan.appendChild(b);
    });
    s.appendChild(plan);
    var ol = A.el('ol', 'hi-eclats', '', { 'aria-label': 'Les dix-huit éclats du Grand Cadran' });
    etat.eclats.forEach(function (e) { ol.appendChild(A.el('li', e.fait ? 'fait' : e.partiel ? 'partiel' : '', '<b>' + e.num + '.</b> ' + A.esc(e.titre) + (e.fait ? ' — réparé' : e.partiel ? ' — en cours' : ''))); });
    var det = A.el('details', 'hi-annee'); det.innerHTML = '<summary>L’année à Tessel : les dix-huit éclats</summary>'; det.appendChild(ol);
    s.appendChild(det);
    el.appendChild(s);
    return s;
  };
})();
