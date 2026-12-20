/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « Le chariot » v6 : la course de Mateo en relief, sur la courbe (three.js local, aucune CDN).
   La piste est extrudée (ballast, deux rails, traverses) le long de la courbe EXACTE que le jeu échantillonne, coupée à chaque
   gouffre (les deux branches ne sont jamais reliées) ; l'escabeau juste est dessiné debout sur la droite graduée (SVG).
   La caméra regarde le plan z = 0 de face : ce plan coïncide exactement avec le dessin SVG du jeu
   (graduations, valeurs, panneaux, portes restent en SVG, nets). Le tablier a sa face avant dans ce plan
   et s'enfonce vers l'arrière : les graduations SVG tombent pile sur les lattes. La 3D apporte le relief :
   rails sur la courbe, pierres des stations, piles, escabeaux perdus, Mateo (personnage
   original, en volumes simples), particules. Le décor du fond est une image peinte une fois, déplacée en
   parallaxe par une translation composée (aucun repeint). Les trous ne s'ouvrent qu'une fois trouvés.
   API : Chariot3D.creer(o) → Promise<V> ; V.geometrie, troncon, trou, escabeau, ramasse, porte, stock,
   monde, decor, gerbe, chute, image(état), detruire.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier;
  window.Chariot3D = {
    creer: function (o) {
      var geo = o.geo, mort = false, fondDiv = null;
      return A.vue3d.creer({ hote: o.hote, svg: o.svg, fov: 30, annule: function () { return mort || (o.annule && o.annule()); }, construire: function (T, S) {
        var s = S.S, U = geo.U, XR = geo.XR, PROF = 0.8, V = {}, camY = 0;
        var X = function (u) { return u * s; }, Y = function (v) { return -v * s; };
        S.continu = false;
        /* ---------- le fond peint (parallaxe par translation composée) ---------- */
        fondDiv = document.createElement('div'); fondDiv.className = 'cr-fond3d'; fondDiv.setAttribute('aria-hidden', 'true');
        var bande = document.createElement('div'); bande.className = 'cr-fond3d-bande'; fondDiv.appendChild(bande);
        o.hote.insertBefore(fondDiv, o.hote.firstChild);
        var monde = o.monde || 0;
        function peindre() {
          var clair = S.clair(), c = document.createElement('canvas'); c.width = 1600; c.height = 560; var g = c.getContext('2d'), r = A.rng(5 + monde);
          var pal = [clair ? ['#a9d2f7', '#fde4c8'] : ['#0c1634', '#2c2f66'], clair ? ['#e9c9a6', '#fbe8d2'] : ['#120b0b', '#4a2a16'], clair ? ['#9ec3ec', '#f6d2b0'] : ['#101a46', '#5a4a86']][monde];
          var gr = g.createLinearGradient(0, 0, 0, 560); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]); g.fillStyle = gr; g.fillRect(0, 0, 1600, 560);
          if (!clair) for (var e = 0; e < 90; e++) { g.globalAlpha = r() * 0.7; g.fillStyle = '#fff'; g.fillRect(r() * 1600, r() * 260, 1.6, 1.6); }
          g.globalAlpha = 1;
          if (monde === 0) {
            for (var k = 0; k < 3; k++) { g.fillStyle = clair ? ['#e9eef8', '#f4f6fb', '#ffffff'][k] : ['#252c5e', '#2d3670', '#37417e'][k]; for (var n = 0; n < 12; n++) { g.beginPath(); g.ellipse(n * 150 + r() * 60, 430 + k * 36 + r() * 16, 120 + r() * 50, 36 + r() * 14, 0, 0, 7); g.fill(); } }
            g.fillStyle = clair ? '#b8bdd8' : '#232a56'; for (var b = 0; b < 4; b++) { var x0 = 60 + b * 400; g.fillRect(x0, 300 - b % 2 * 24, 300, 10); g.fillRect(x0 + 30, 310 - b % 2 * 24, 14, 110); g.fillRect(x0 + 250, 310 - b % 2 * 24, 14, 110); }
          } else if (monde === 1) {
            var gl = g.createRadialGradient(800, 380, 10, 800, 380, 340); gl.addColorStop(0, 'rgba(255,154,60,.5)'); gl.addColorStop(1, 'rgba(255,154,60,0)'); g.fillStyle = gl; g.fillRect(0, 0, 1600, 560);
            g.strokeStyle = clair ? 'rgba(90,60,40,.35)' : 'rgba(255,170,90,.14)'; g.lineWidth = 26; for (var a = 0; a < 7; a++) { g.beginPath(); g.moveTo(a * 240, 560); g.lineTo(a * 240, 260); g.arc(a * 240 + 120, 260, 120, Math.PI, 0); g.lineTo(a * 240 + 240, 560); g.stroke(); }
            g.fillStyle = '#ffb14a'; for (var q = 0; q < 60; q++) { g.globalAlpha = 0.25 + r() * 0.55; g.beginPath(); g.arc(r() * 1600, 120 + r() * 400, 1 + r() * 2.5, 0, 7); g.fill(); } g.globalAlpha = 1;
          } else {
            g.fillStyle = clair ? '#7fa9d6' : '#22406a'; g.fillRect(0, 430, 1600, 130);
            g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (var w = 0; w < 16; w++) { g.beginPath(); var yy = 444 + w * 8; g.moveTo(r() * 300, yy); g.lineTo(500 + r() * 1000, yy); g.stroke(); }
            g.strokeStyle = clair ? 'rgba(255,255,255,.6)' : 'rgba(232,199,102,.25)'; g.lineWidth = 12; [[260, 430, 170], [900, 430, 150], [1380, 430, 120]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], p[2], Math.PI, 0); g.stroke(); });
          }
          var url = c.toDataURL('image/jpeg', 0.85);
          bande.style.backgroundImage = 'url(' + url + ')';
        }
        /* ---------- matériaux ---------- */
        var mBois = new T.MeshLambertMaterial({ color: '#8a5c3a' }), mBoisC = new T.MeshLambertMaterial({ color: '#a8754c' }), mPierre = new T.MeshLambertMaterial({ map: A.vue3d.textures.pierre(T, ['#55597e', '#46496c', '#62668c', '#3c3f5e']) });
        var mPile = new T.MeshLambertMaterial({ color: '#3d4063' }), mOr = new T.MeshPhongMaterial({ color: '#e8c766', specular: 0xffffff, shininess: 70, emissive: '#3a2a00' }), mOrF = new T.MeshPhongMaterial({ color: '#c9963a', shininess: 40 });
        var mAmbre = new T.MeshPhongMaterial({ color: '#f0a33c', shininess: 30 }), mOmbre = new T.MeshBasicMaterial({ map: A.vue3d.textures.ombre(T), transparent: true, opacity: 0.35, depthWrite: false });
        S.scene.fog = null;
        /* ---------- le monde (décalé à chaque image) ---------- */
        var W = new T.Group(); S.scene.add(W);
        var latteGeo = new T.BoxGeometry(1, 1, 1), escGeo = { pied: new T.BoxGeometry(1, 1, 1), barreau: new T.CylinderGeometry(1, 1, 1, 6) };
        var tr = {};
        function boite(mat, x0, x1, y0, y1, z0, z1) { var m = new T.Mesh(latteGeo, mat); m.scale.set(Math.max(1e-3, X(x1 - x0)), Math.max(1e-3, (y1 - y0) * s), z1 - z0); m.position.set(X((x0 + x1) / 2), Y((y0 + y1) / 2), (z0 + z1) / 2); return m; }
        function escabeau(echelle, matP, matB) {
          var g = new T.Group(), h = 50, e = 23;
          [-1, 1].forEach(function (c) { [0, -0.42].forEach(function (z) {
            var p = new T.Mesh(escGeo.pied, matP || mOrF), l = Math.hypot(e - 5, h);
            p.scale.set(X(5), X(l), 0.05); p.position.set(X(c * (e + 5) / 2), Y(-h / 2), z - 0.04); p.rotation.z = c * Math.atan2(e - 5, h); g.add(p);
          }); });
          [14, 27, 39].forEach(function (y) { var w = (23 - 5) * (1 - y / h) + 5; [0, -0.42].forEach(function (z) { var b = new T.Mesh(escGeo.barreau, matB || mOr); b.scale.set(X(1.8), X(2 * w), X(1.8)); b.rotation.z = Math.PI / 2; b.position.set(0, Y(-y), z - 0.04); g.add(b); }); });
          var t = new T.Mesh(escGeo.pied, matB || mOr); t.scale.set(X(18), X(7), 0.5); t.position.set(0, Y(-52), -0.25); g.add(t);
          g.scale.setScalar(echelle || 1); return g;
        }
        function ruban(pts, haut, bas, z0, z1) {   /* bande entre la courbe décalée de haut/bas (unités SVG, vers le bas) et deux profondeurs */
          var pos = [], idx = [], n = pts.length;
          for (var i = 0; i < n; i++) { var x = X(pts[i][0]), y0 = Y(pts[i][1] + haut), y1 = Y(pts[i][1] + bas); pos.push(x, y0, z1, x, y0, z0, x, y1, z0, x, y1, z1); }
          for (var j = 0; j < n - 1; j++) for (var k = 0; k < 4; k++) { var a0 = j * 4 + k, a1 = j * 4 + (k + 1) % 4, b0 = a0 + 4, b1 = a1 + 4; idx.push(a0, a1, b0, a1, b1, b0); }
          var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
        }
        var mBallast = new T.MeshLambertMaterial({ color: '#3a2f2c', side: T.DoubleSide }), mRail = new T.MeshPhongMaterial({ color: '#e8c766', specular: 0xffffff, shininess: 90, emissive: '#3a2a00', side: T.DoubleSide }), mTrav = new T.MeshLambertMaterial({ color: '#6b4532' });
        function construireTroncon(e, d) {
          var G = new T.Group(), mx = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler(), v3 = new T.Vector3(), sc = new T.Vector3();
          G.add(boite(mPierre, e.S * U, e.L * U, d.Hs, d.Hs + 22, -PROF, 0));
          G.add(boite(mPile, (e.S + 0.3) * U - 8, (e.S + 0.3) * U + 8, d.Hs + 22, d.Hs + 330, -PROF * 0.8, -0.1));
          G.add(boite(mPile, (e.L - 0.3) * U - 8, (e.L - 0.3) * U + 8, d.Hs + 22, d.Hs + 330, -PROF * 0.8, -0.1));
          var trav = [];
          d.pts.forEach(function (sg) {
            if (sg.length < 2) return;
            G.add(new T.Mesh(ruban(sg, 2, 12, -PROF + 0.02, -0.04), mBallast));
            G.add(new T.Mesh(ruban(sg, -4, 2, -0.2, -0.13), mRail));
            G.add(new T.Mesh(ruban(sg, -4, 2, -PROF + 0.15, -PROF + 0.22), mRail));
            var acc = 0; for (var i = 1; i < sg.length; i++) { var dx = sg[i][0] - sg[i - 1][0], dy = sg[i][1] - sg[i - 1][1], l = Math.hypot(dx, dy); acc += l; if (acc > 22) { acc = 0; trav.push([sg[i][0], sg[i][1], Math.atan2(-dy, dx)]); } }
          });
          if (trav.length) { var ti = new T.InstancedMesh(latteGeo, mTrav, trav.length); trav.forEach(function (t, i) { eu.set(0, 0, t[2]); q.setFromEuler(eu); v3.set(X(t[0]), Y(t[1] + 3), -PROF / 2); sc.set(X(6), X(5), PROF - 0.1); mx.compose(v3, q, sc); ti.setMatrixAt(i, mx); }); G.add(ti); }
          var picks = d.ramasser.map(function (x, j2) { var p = escabeau(0.46); p.position.set(X(x * U), Y(d.Hs - 58), -0.35); if (j2 < d.pris) p.visible = false; G.add(p); return p; });
          W.add(G);
          tr[e.k] = { G: G, e: e, d: d, picks: picks, escs: [], Hs: d.Hs };
        }
        function retirer(k) { var t = tr[k]; if (!t) return; W.remove(t.G); t.G.traverse(function (m) { if (m.isInstancedMesh) m.dispose(); else if (m.geometry && m.geometry !== latteGeo && m.geometry.type === 'BufferGeometry') m.geometry.dispose(); }); delete tr[k]; }
        /* ---------- Mateo (volumes simples, même dessin que le SVG), ses escabeaux sur le dos ---------- */
        var TN = (o.tenue && o.tenue()) || { veste: '#2c6f6a', echarpe: '#e8a33c', pant: '#2b3150' };
        var mPeau = new T.MeshLambertMaterial({ color: '#7a4a2e' }), mVeste = new T.MeshLambertMaterial({ color: TN.veste }), mPant = new T.MeshLambertMaterial({ color: TN.pant }), mCheveux = new T.MeshLambertMaterial({ color: '#1d1412' });
        var mOrange = new T.MeshLambertMaterial({ color: TN.echarpe }), mChaus = new T.MeshLambertMaterial({ color: '#e8a33c' }), mVerre = new T.MeshPhongMaterial({ color: '#9fd8e8', specular: 0xffffff, shininess: 120 }), mBand = new T.MeshLambertMaterial({ color: '#3a3f4a' });
        var caps = function (r, l, mat) { var m = new T.Mesh(new T.CapsuleGeometry(X(r), X(l), 4, 10), mat); return m; };
        function membre(r1, l1, r2, l2, mat1, mat2, bout) {
          var hautG = new T.Group(), c1 = caps(r1, l1, mat1); c1.position.y = Y(l1 / 2 + r1 * 0.3); hautG.add(c1);
          var basG = new T.Group(); basG.position.y = Y(l1 + r1 * 0.2); hautG.add(basG);
          var c2 = caps(r2, l2, mat2); c2.position.y = Y(l2 / 2 + r2 * 0.3); basG.add(c2);
          if (bout) { bout.position.y += Y(l2 + r2); basG.add(bout); }
          return { haut: hautG, bas: basG };
        }
        var mateo = new T.Group(), corps = new T.Group(); mateo.add(corps);
        var ombre = new T.Mesh(new T.PlaneGeometry(1, 1), mOmbre); ombre.rotation.x = -Math.PI / 2; ombre.scale.set(X(56), X(26), 1); ombre.position.set(0, 0.004, 0); mateo.add(ombre);
        var chaus = new T.Mesh(new T.BoxGeometry(X(19), X(7), X(11)), mChaus); chaus.position.x = X(3);
        var chaus2 = chaus.clone();
        var jv = membre(5.5, 16, 5, 14, mPant, mPant, chaus), ja = membre(5.5, 16, 5, 14, mPant, mPant, chaus2);
        jv.haut.position.set(X(1), Y(-46), 0.06); ja.haut.position.set(X(-1), Y(-46), -0.06);
        var main1 = new T.Mesh(new T.SphereGeometry(X(4.8), 8, 6), mPeau), main2 = main1.clone();
        var bv = membre(4.5, 12, 4.3, 12, mVeste, mVeste, main1), ba = membre(4.5, 12, 4.3, 12, mVeste, mVeste, main2);
        bv.haut.position.set(X(3), Y(-80), 0.13); ba.haut.position.set(X(-3), Y(-80), -0.13);
        corps.add(ja.haut); corps.add(ba.haut);
        var torse = caps(14, 18, mVeste); torse.position.set(0, Y(-64), 0); torse.scale.z = 0.8; corps.add(torse);
        var ceint = new T.Mesh(new T.TorusGeometry(X(13.5), X(1.8), 6, 18), mBand); ceint.rotation.x = Math.PI / 2; ceint.position.y = Y(-50); corps.add(ceint);
        var echarpe = new T.Mesh(new T.TorusGeometry(X(10), X(4), 6, 16), mOrange); echarpe.rotation.x = Math.PI / 2; echarpe.position.y = Y(-85); corps.add(echarpe);
        var queue = new T.Mesh(new T.BoxGeometry(X(28), X(6), X(3)), mOrange); queue.geometry.translate(-X(14), 0, 0); queue.position.set(X(-6), Y(-86), -0.02); corps.add(queue);
        var tete = new T.Group(); tete.position.set(X(3), Y(-101), 0); corps.add(tete);
        tete.add(new T.Mesh(new T.SphereGeometry(X(16), 18, 14), mPeau));
        [[-12, -6, 6], [-3, -13, 6.5], [8, -13, 6.5], [-14, 2, 5], [0, -8, 9]].forEach(function (c) { var m = new T.Mesh(new T.SphereGeometry(X(c[2]), 10, 8), mCheveux); m.position.set(X(c[0]), Y(c[1]), X(c[0] < -5 ? 0 : -4)); m.scale.z = 1.6; tete.add(m); });
        var band = new T.Mesh(new T.TorusGeometry(X(16.2), X(2.6), 6, 22), mBand); band.rotation.x = Math.PI / 2 - 0.25; band.position.y = Y(-9); tete.add(band);
        [[5, 0.09], [13, 0.07]].forEach(function (p) { var v = new T.Mesh(new T.CylinderGeometry(X(4.6), X(4.6), X(3), 12), mVerre); v.rotation.x = Math.PI / 2; v.position.set(X(p[0]), Y(-9), X(13) * (p[1] > 0.08 ? 1 : 0.85)); tete.add(v); });
        var oeil = new T.Mesh(new T.SphereGeometry(X(2.2), 8, 6), mCheveux); oeil.position.set(X(11), Y(1), X(12)); tete.add(oeil);
        corps.add(jv.haut); corps.add(bv.haut);
        mateo.position.z = -0.42; S.scene.add(mateo);
        /* les escabeaux portés sur le dos (le stock) */
        var cargo = new T.Group(); cargo.position.set(X(-16), Y(-58), -0.02); corps.add(cargo);
        if (TN.acc === 'couronne' || TN.acc === 'bonnet') { var ac = new T.Mesh(TN.acc === 'couronne' ? new T.CylinderGeometry(X(10), X(12), X(9), 7, 1, true) : new T.SphereGeometry(X(15), 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), TN.acc === 'couronne' ? mOr : new T.MeshLambertMaterial({ color: '#5fb8e8', side: T.DoubleSide })); ac.position.set(X(1), Y(-18), 0); tete.add(ac); }
        function stock(n) { while (cargo.children.length) cargo.remove(cargo.children[0]); for (var i = 0; i < Math.min(5, n); i++) { var m = escabeau(0.4); m.position.set(X(-i * 4), Y(-i * 2), -0.05 - i * 0.04); m.rotation.z = 0.14 + i * 0.07; cargo.add(m); } S.demander(); }
        /* ---------- l'état de chaque image ---------- */
        var etat = { s: 0 };
        function poseMembre(m, a1, a2) { m.haut.rotation.z = -a1 * Math.PI / 180; m.bas.rotation.z = -a2 * Math.PI / 180; }
        V.image = function (p) {
          etat = p; var off = XR - p.s * U; camY = p.camY || 0;
          W.position.x = X(off); W.position.y = Y(camY);
          var hpx = o.hote.clientHeight || 1, tuile = hpx * 1600 / 560, dec = (p.s * U * 0.25 * (o.hote.clientWidth / geo.W)) % tuile;
          bande.style.transform = 'translate3d(' + (-dec).toFixed(1) + 'px,0,0)';
          var a = p.amp, s1 = Math.sin(p.ph), s2 = Math.sin(p.ph + Math.PI), c1 = Math.cos(p.ph), c2 = Math.cos(p.ph + Math.PI);
          mateo.position.x = X(p.mx); mateo.position.y = Y(p.my); mateo.rotation.z = -(p.rot || 0) * Math.PI / 180;
          corps.position.y = Y(-Math.abs(Math.cos(p.ph)) * 3 * a); corps.rotation.z = -(p.pench || 0) * Math.PI / 180;
          poseMembre(jv, -34 * s1 * a, (10 + 42 * (0.5 + 0.5 * c1)) * a); poseMembre(ja, -34 * s2 * a, (10 + 42 * (0.5 + 0.5 * c2)) * a);
          var lb = p.bras || 0;
          poseMembre(bv, 40 * s2 * a * (1 - lb) - 160 * lb + 20 * lb * Math.sin(p.ph * 3), -20 * a); poseMembre(ba, 40 * s1 * a * (1 - lb) - 150 * lb - 20 * lb * Math.sin(p.ph * 3), -20 * a);
          queue.rotation.z = 0.15 + Math.sin(p.ph * 1.3) * 0.2 * (0.4 + a);
          ombre.visible = p.etat !== 'chute' && !p.rot; mateo.visible = p.op > 0.05;
          var tt = performance.now() / 1000;
          Object.keys(tr).forEach(function (k) { var t = tr[k]; t.picks.forEach(function (q, j) { if (q.visible) { q.rotation.y = tt * 2 + j; q.position.y = Y(t.Hs - 58 + Math.sin(tt * 3 + j) * 4); } }); });
          S.demander();
        };
        function trou(k, gg) {
          var t = tr[k]; if (!t || !gg || gg.type !== 'point') return;
          var x0 = gg.a * U, x1 = gg.b * U, y = gg.ya, cr = boite(new T.MeshBasicMaterial({ color: '#070b1c' }), x0, x1, y - 10, y + 24, -PROF, 0.01); t.G.add(cr);
          S.gerbe(X(gg.a * U + (XR - etat.s * U)), Y(y + camY), -0.3, { n: 10, couleurs: ['#8a5c3a', '#f0a33c'], force: 0.8, taille: 0.05 }); S.demander();
        }
        function escabeauPose(k, inf, juste, sansAnim) {
          var t = tr[k]; if (!t) return;
          if (juste) return;   /* l'escabeau juste est dessiné debout sur la droite graduée (SVG, au-dessus de la 3D) : jamais une passerelle qui imite la piste */
          var m = escabeau(1, mAmbre, mAmbre);
          m.position.set(X(inf.x * U), Y(inf.y), -0.3);
          t.G.add(m); t.escs.push(m);
          if (sansAnim || A.reduit) { if (!juste) m.visible = false; return; }
          var y1 = m.position.y;
          S.animer(function (ms) {
            if (juste) { var u = Math.min(1, ms / 340); m.position.y = y1 + (1 - u) * (1 - u) * 0.7; return u < 1; }
            var v = ms / 1500; if (v < 0.3) m.position.y = y1 + (1 - v / 0.3) * 0.9; else if (v < 0.55) m.rotation.z = (v - 0.3) / 0.25 * 0.25; else { m.position.y = y1 - (v - 0.55) * 5; m.rotation.z = 0.25 + (v - 0.55) * 3; m.position.z = -(v - 0.55) * 1.2; }
            if (v >= 1) { m.visible = false; return false; } return true;
          });
        }
        Object.assign(V, {
          geometrie: function (gg) { U = gg.U; XR = gg.XR; geo.W = gg.W; geo.U = gg.U; geo.XR = gg.XR; Object.keys(tr).forEach(function (k) { retirer(+k); }); },
          troncon: function (e, on, d) { if (!e) return; if (on) { if (!tr[e.k] && d) construireTroncon(e, d); } else retirer(e.k); S.demander(); },
          trou: trou, escabeau: escabeauPose, stock: stock,
          ramasse: function (k, g) { var t = tr[k]; if (!t) return; var j = t.e.ramasser.indexOf(g); if (t.picks[j]) t.picks[j].visible = false; S.gerbe(X(g * U + (XR - etat.s * U)), Y(t.Hs - 58 + camY), -0.3, { n: 12, couleurs: ['#e8c766', '#fff3c4'], force: 0.9, taille: 0.05 }); },
          porte: function () { S.demander(); },
          monde: function (m) { monde = m; peindre(); S.demander(); },
          decor: function () { peindre(); S.demander(); },
          gerbe: function (g, y) { S.gerbe(X(g * U + (XR - etat.s * U)), Y(y + camY), -0.2, { n: 18, couleurs: ['#e8c766', '#fff3c4', '#86a2ff'], force: 1.1, taille: 0.06 }); },
          chute: function () { S.secouer(0.12, 380); },
          detruire: function () { mort = true; if (fondDiv) fondDiv.remove(); S.detruire(); }
        });
        peindre(); stock(0);
        S.surPalier = function () {};
        o.V = V;
      } }).then(function (S) { if (!S) { if (fondDiv) fondDiv.remove(); return null; } return o.V; });
    }
  };
})();
