/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — Seconde, chapitre 5 · la carte en relief (three.js local, aucune CDN) : l'eau du port, les
   bateaux-moulins (coque, cabine, deux roues à aubes qui tournent quand le bateau avance, mât et voile),
   quais de bois, bouées, lanternes, récifs. La caméra regarde le plan z = 0 de face : ce plan coïncide
   exactement avec la carte SVG, si bien que la grille, les axes, les flèches (vecteurs exacts) et les
   étiquettes restent en SVG, nets et à leur place ; le mât de chaque bateau est exactement sur son point.
   Rendu à la demande (rien n'est calculé quand rien ne bouge), qualité adaptative du module « trois ».
   Mouvement réduit : pas de houle ni de roulis. Les objets cachés par la Brume ne sont jamais dessinés.
   API : Mer3D.creer({ hote, carte, monde, annule }) → Promise<S3> ; S3.synchroniser(C, bateaux), gerbe(p), detruire().
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier, doc = document;
  window.Mer3D = {
    creer: function (o) {
      var C = o.carte, mort = false, S3 = {};
      return A.vue3d.creer({ hote: o.hote, svg: C.svg, fov: 40, annule: function () { return mort || (o.annule && o.annule()); }, construire: function (T, S) {
        var s = S.S, vb = C.vb, U = C.U, X = function (ux) { return ux * s; }, Y = function (uy) { return -uy * s; };
        var clair = S.clair();
        /* ---------- l'eau : un plan sous la carte, reflets doux, houle de texture ---------- */
        function texVagues() {
          var c = doc.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d');
          g.fillStyle = '#8080ff'; g.fillRect(0, 0, 256, 256);
          var r = A.rng(17);
          for (var i = 0; i < 46; i++) { var y = r() * 256, x = r() * 256, l = 30 + r() * 70; var gr = g.createLinearGradient(0, y - 3, 0, y + 3); gr.addColorStop(0, '#7a70ff'); gr.addColorStop(0.5, '#9a90ff'); gr.addColorStop(1, '#8080ff'); g.strokeStyle = gr; g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 5, x + l, y); g.stroke(); }
          var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(vb.w * 3 / 220, vb.h * 3 / 220); return t;
        }
        var nTex = texVagues();
        var mEau = new T.MeshPhongMaterial({ color: clair ? '#bfe0ea' : '#0e3550', shininess: 60, specular: clair ? '#ffffff' : '#6f8fb0', normalMap: nTex, normalScale: new T.Vector2(0.5, 0.5) }); /* Phong : reflets à moindre coût (2 cœurs) */
        var eau = new T.Mesh(new T.PlaneGeometry(X(vb.w) * 3, X(vb.h) * 3), mEau);
        eau.position.set(X(vb.x + vb.w / 2), Y(vb.y + vb.h / 2), -0.02); S.scene.add(eau);
        doc.addEventListener('atelier-theme', surTheme);
        function surTheme() { clair = S.clair(); mEau.color.set(clair ? '#a9d3e2' : '#0e3550'); S.hemi.intensity = clair ? 1.05 : 1.3; S.soleil.intensity = clair ? 0.85 : 1.05; S.demander(); }
        surTheme();
        /* ---------- matériaux ---------- */
        var M = {
          coque: new T.MeshLambertMaterial({ color: '#f3ead8' }), pont: new T.MeshLambertMaterial({ color: '#c9ad7c' }),
          cabine: new T.MeshLambertMaterial({ color: getComputedStyle(doc.documentElement).getPropertyValue('--vx-cabine').trim() || '#3b6e9a' }),
          cabine2: new T.MeshLambertMaterial({ color: '#7a3f6a' }), toit: new T.MeshLambertMaterial({ color: '#7a3f2c' }),
          roue: new T.MeshLambertMaterial({ color: '#7a4f30' }), voile: new T.MeshLambertMaterial({ color: getComputedStyle(doc.documentElement).getPropertyValue('--vx-voile').trim() || '#fff7e3', side: T.DoubleSide }),
          mat: new T.MeshLambertMaterial({ color: '#5a3a24' }), or: new T.MeshPhongMaterial({ color: '#e8c766', shininess: 80, specular: '#ffffff', emissive: '#3a2a00' }),
          bois: new T.MeshLambertMaterial({ map: A.vue3d.textures.bois(T, clair) }), boisF: new T.MeshLambertMaterial({ color: '#5a3a24' }),
          bouee: new T.MeshLambertMaterial({ color: '#e8c766' }), blanc: new T.MeshLambertMaterial({ color: '#fff7e3' }),
          lanterne: new T.MeshLambertMaterial({ color: '#ffe9a8', emissive: '#ffcf5a', emissiveIntensity: 0.9 }),
          roc: new T.MeshPhongMaterial({ color: '#5c6178', shininess: 5, flatShading: true }), fantome: new T.MeshLambertMaterial({ color: '#ffb86b', transparent: true, opacity: 0.55 }),
          ombre: new T.MeshBasicMaterial({ map: A.vue3d.textures.ombre(T), transparent: true, opacity: 0.32, depthWrite: false })
        };
        var monde = new T.Group(); S.scene.add(monde);
        /* ---------- un bateau-moulin (longueur ≈ 46 px de la carte) ---------- */
        function forme() {
          var sh = new T.Shape(); sh.moveTo(-19, -8); sh.quadraticCurveTo(-21, 0, -19, 8); sh.lineTo(10, 8); sh.quadraticCurveTo(22, 6, 25, 0); sh.quadraticCurveTo(22, -6, 10, -8); sh.lineTo(-19, -8); return sh;
        }
        var gCoque = new T.ExtrudeGeometry(forme(), { depth: 6, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.4, bevelSegments: 2, curveSegments: 10 });
        gCoque.scale(s, s, s);
        var gPont = new T.ExtrudeGeometry(forme(), { depth: 1, bevelEnabled: false, curveSegments: 10 }); gPont.scale(s * 0.82, s * 0.62, s);
        var gBoite = new T.BoxGeometry(1, 1, 1), gCyl = new T.CylinderGeometry(1, 1, 1, 16), gCone = new T.ConeGeometry(1, 1, 16);
        function bateau3d(second) {
          var g = new T.Group(), corps = new T.Group(); g.add(corps); corps.scale.set(1.3, 1.3, 1.3);
          var om = new T.Mesh(new T.PlaneGeometry(X(74), X(40)), M.ombre); om.position.set(X(9), Y(9), 0.001); g.add(om);
          var c = new T.Mesh(gCoque, M.coque); corps.add(c);
          var p = new T.Mesh(gPont, M.pont); p.position.set(X(-2), 0, X(8.2)); corps.add(p);
          var cab = new T.Mesh(gBoite, second ? M.cabine2 : M.cabine); cab.scale.set(X(11), X(8), X(8)); cab.position.set(X(-7.5), 0, X(13)); corps.add(cab);
          var toit = new T.Mesh(gBoite, M.toit); toit.scale.set(X(13), X(10), X(1.6)); toit.position.set(X(-7.5), 0, X(17.5)); corps.add(toit);
          var roues = [];
          [-1, 1].forEach(function (sd) {
            var r = new T.Group(); r.position.set(X(-1), sd * X(10.5), X(6)); corps.add(r);
            var moy = new T.Mesh(gCyl, M.roue); moy.scale.set(X(7), X(3), X(7)); r.add(moy);
            for (var k = 0; k < 6; k++) { var a = new T.Mesh(gBoite, M.roue); a.scale.set(X(1.6), X(3.6), X(9)); a.rotation.y = k * Math.PI / 6; r.add(a); }
            roues.push(r);
          });
          var mat = new T.Mesh(gCyl, M.mat); mat.scale.set(X(1.3), X(30), X(1.3)); mat.rotation.x = Math.PI / 2; mat.position.set(0, 0, X(22)); corps.add(mat);
          var fanion = new T.Mesh(gBoite, M.or); fanion.scale.set(X(6), X(0.6), X(3.4)); fanion.position.set(X(-3), 0, X(35)); corps.add(fanion);
          var vg = new T.PlaneGeometry(X(14), X(20), 6, 1); var pos = vg.attributes.position;
          for (var i = 0; i < pos.count; i++) { var xx = pos.getX(i); pos.setZ(i, Math.sin((xx / X(14) + 0.5) * Math.PI) * X(3)); }
          vg.computeVertexNormals();
          var v = new T.Mesh(vg, M.voile); v.rotation.x = Math.PI / 2; v.position.set(X(7), 0, X(23)); corps.add(v);
          g.userData = { roues: roues, corps: corps };
          return g;
        }
        function quai3d() {
          var g = new T.Group();
          var b = new T.Mesh(gBoite, M.bois); b.scale.set(X(34), X(34), X(7)); b.position.set(0, 0, X(3.5)); g.add(b);
          [[-14, -14], [14, -14], [-14, 14], [14, 14]].forEach(function (q) { var pi = new T.Mesh(gCyl, M.boisF); pi.scale.set(X(3), X(16), X(3)); pi.rotation.x = Math.PI / 2; pi.position.set(X(q[0]), X(q[1]), X(5)); g.add(pi); });
          var bit = new T.Mesh(gCyl, M.or); bit.scale.set(X(5.5), X(9), X(5.5)); bit.rotation.x = Math.PI / 2; bit.position.set(0, 0, X(11)); g.add(bit);
          return g;
        }
        function bouee3d(lant) {
          var g = new T.Group();
          var c = new T.Mesh(gCyl, lant ? M.lanterne : M.bouee); c.scale.set(X(8), X(8), X(8)); c.rotation.x = Math.PI / 2; c.position.z = X(3); g.add(c);
          var bd = new T.Mesh(gCyl, M.blanc); bd.scale.set(X(8.3), X(2.4), X(8.3)); bd.rotation.x = Math.PI / 2; bd.position.z = X(5); g.add(bd);
          var co = new T.Mesh(gCone, lant ? M.lanterne : M.bouee); co.scale.set(X(5), X(9), X(5)); co.rotation.x = Math.PI / 2; co.position.z = X(11); g.add(co);
          return g;
        }
        function roc3d(seed) {
          var g = new T.Group(), r = A.rng(seed);
          for (var k = 0; k < 3; k++) { var m = new T.Mesh(new T.DodecahedronGeometry(X(7 + r() * 5), 0), M.roc); m.position.set(X((r() - 0.5) * 12), X((r() - 0.5) * 10), X(2 + r() * 3)); m.rotation.set(r() * 3, r() * 3, r() * 3); g.add(m); }
          return g;
        }
        /* ---------- synchronisation avec la carte SVG ---------- */
        var objs = new Map(), bats = [], obs = null;
        function lirePos(el) { var m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(el.getAttribute('transform') || ''); return m ? [+m[1], +m[2]] : null; }
        function placerObj(o3, el) { var p = lirePos(el); if (!p) return; var w = S.monde(p[0], p[1]); o3.position.set(w.x, w.y, 0); }
        function visible(el) { if (el.closest('.tr-cache')) return false; return !C.svg.classList.contains('vx-masque') || !(el.classList.contains('vx-bouee') || el.classList.contains('vx-point')); }
        function balayer() {
          [].forEach.call(C.couches.obj.querySelectorAll('.vx-quai, .vx-bouee, .vx-recif'), function (el) {
            var o3 = objs.get(el);
            if (!o3) {
              if (el.classList.contains('vx-quai')) o3 = quai3d();
              else if (el.classList.contains('vx-bouee')) o3 = bouee3d(el.classList.contains('lanterne'));
              else if (el.classList.contains('vx-recif')) o3 = roc3d(objs.size + 3);
              else return;
              objs.set(el, o3); monde.add(o3);
            }
            o3.visible = visible(el); placerObj(o3, el);
          });
          objs.forEach(function (o3, el) { if (!el.isConnected) { monde.remove(o3); objs.delete(el); } });
          S.demander();
        }
        S3.synchroniser = function (Ct, bateaux) {
          bateaux.forEach(function (B) {
            var b3 = bateau3d(B.g.classList.contains('second')); monde.add(b3); var ent = { B: B, o: b3, der: B.p.slice(), tour: 0 }; bats.push(ent);
            var maj = function () {
              var w = S.monde(Ct.X(B.p[0]), Ct.Y(B.p[1])); b3.position.set(w.x, w.y, 0); b3.rotation.z = B.a;
              var d = Math.hypot(B.p[0] - ent.der[0], B.p[1] - ent.der[1]); ent.der = B.p.slice();
              if (d > 0) { ent.tour += d * 2.2; b3.userData.roues.forEach(function (r) { r.rotation.y = ent.tour; }); ent.ecume = (ent.ecume || 0) + d;
                if (ent.ecume > 0.35 && !A.reduit) { ent.ecume = 0; var ar = S.monde(Ct.X(B.p[0] - Math.cos(B.a) * 0.55), Ct.Y(B.p[1] - Math.sin(B.a) * 0.55)); S.gerbe(ar.x, ar.y, 0.01, { n: 4, couleurs: ['#ffffff', '#cfe6f5'], force: 0.12, taille: 0.035, duree: 900, gravite: 0, vers: 0.02 }); } }
              b3.visible = !B.g.classList.contains('cache');
              b3.userData.corps.traverse(function (m) { if (m.isMesh && m.material !== M.ombre) { if (B.g.classList.contains('fantome')) { if (!m.userData.mat0) m.userData.mat0 = m.material; m.material = M.fantome; } else if (m.userData.mat0) { m.material = m.userData.mat0; } } });
              if (!A.reduit) b3.userData.corps.rotation.x = Math.sin(performance.now() / 260) * 0.05 * Math.min(1, d * 30);
              S.demander();
            };
            B.surPlacer = maj; maj();
          });
          balayer();
          obs = new MutationObserver(balayer); obs.observe(Ct.couches.obj, { childList: true, subtree: true, attributes: true, attributeFilter: ['transform', 'class'] }); obs.observe(Ct.svg, { attributes: true, attributeFilter: ['class'] });
        };
        /* houle : la texture glisse seulement pendant les animations */
        var t0 = performance.now();
        S.avantRendu = function (t) { if (A.reduit) return; var k = (t - t0) / 1000; nTex.offset.set(k * 0.012, k * 0.008); };
        S3.gerbe = function (p) { var w = S.monde(C.X(p[0]), C.Y(p[1])); S.gerbe(w.x, w.y, 0.05, { n: 30, couleurs: ['#e8c766', '#fff7e3', '#5fd3a0', '#9fd0e8'], force: 0.9, taille: 0.05 }); };
        var detruire0 = S.detruire;
        S3.detruire = function () { mort = true; if (obs) obs.disconnect(); doc.removeEventListener('atelier-theme', surTheme); bats.forEach(function (e) { if (e.B.surPlacer) e.B.surPlacer = null; }); detruire0(); };
        S3.S = S;
      } }).then(function (S) { return S ? S3 : null; });
      var S3 = {};
    }
  };
})();
