/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « Mosaïque » v4 : la vue en relief (three.js local).
   Les carreaux émaillés ont une épaisseur, un biseau, des reflets ; ils tombent sur l'établi avec
   leur poids et rebondissent, projettent une ombre douce ; le cadre de la commande est en laiton,
   enchâssé dans l'établi (bois, pierre du marché ou marbre de la Rosace selon le monde).
   La face supérieure des carreaux est dans le plan z = 0, qui coïncide exactement avec le dessin SVG :
   les étiquettes (a², ab, b², cotes) restent en SVG, nettes. Pendant une chute, l'étiquette SVG suit
   la projection exacte du carreau (même facteur d'échelle).
   API : Mosaique3D.creer({ hote, svg, monde, etabli }) → Promise<V> ;
   V.sync({ cadres, tuiles, bornes }) ; V.poser(id) ; V.retirer(id) ; V.celebrer() ; V.envol() ; V.couleurs() ; V.detruire()
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier;
  var TH = 10;                      /* épaisseur d'un carreau, en unités SVG */
  window.Mosaique3D = {
    creer: function (o) {
      var V = null, mort = false;
      return A.vue3d.creer({ hote: o.hote, svg: o.svg, fov: 34, annule: function () { return mort || (o.annule && o.annule()); }, construire: function (T, S) {
        var s = S.S, th = TH * s, Z0 = -th;
        var groupeTuiles = new T.Group(), groupeCadres = new T.Group(); S.scene.add(groupeCadres); S.scene.add(groupeTuiles);
        var texOmbre = A.vue3d.textures.ombreRect(T), texHach = A.vue3d.textures.hachures(T);
        /* ---------- établi ---------- */
        var etabli = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial());
        etabli.position.z = Z0; S.scene.add(etabli);
        function materiauEtabli() {
          var clair = S.clair(), m = etabli.material, ch = o.etabli && o.etabli(), monde = o.monde || 0;
          if (m.map) m.map.dispose();
          if (ch === 'ardoise') { m.map = A.vue3d.textures.pierre(T, ['#2b3446', '#344058', '#232b3a', '#3d4a63']); m.color.set('#ffffff'); }
          else if (ch === 'terrazzo') { m.map = A.vue3d.textures.pierre(T, ['#e9e6ee', '#f08bd3', '#5fd3a0', '#a7b2d4', '#e8c766', '#d6d1dc']); m.color.set('#ffffff'); }
          else if (ch === 'millimetre') { m.map = null; m.color.set('#f2f7fc'); }
          else if (monde === 1) { m.map = A.vue3d.textures.pierre(T, clair ? ['#d9d2c4', '#c7bfae', '#e8e2d6', '#b8af9c'] : ['#3a3632', '#47423c', '#2f2b27', '#544d45']); m.color.set('#ffffff'); }
          else if (monde === 2) { m.map = A.vue3d.textures.pierre(T, clair ? ['#efeef2', '#dcdce6', '#f7f6fa', '#e8c766'] : ['#1f2440', '#272d50', '#191d36', '#8a7432']); m.color.set('#ffffff'); }
          else { m.map = A.vue3d.textures.bois(T, clair); m.color.set('#ffffff'); }
          if (m.map) m.map.repeat.set(3, 3);
          m.needsUpdate = true; S.hemi.intensity = clair ? 2.3 : 2.1; S.soleil.intensity = clair ? 1.1 : 0.9;
          S.scene.background = null; S.demander();
        }
        materiauEtabli();
        /* ---------- couleurs des émaux (lues dans le CSS : thème et émaux choisis) ---------- */
        var C = {};
        function couleurs() {
          ['a2', 'ab', 'b2'].forEach(function (f) { C[f] = new T.Color(S.couleurCSS('--at-' + f, '#a7b2d4')); C[f + 'b'] = new T.Color(S.couleurCSS('--at-' + f + '-bord', '#66749e')); });
          tuiles.forEach(function (t) { matsTuile(t); }); S.demander();
        }
        /* ---------- géométrie d'un carreau (rectangle arrondi extrudé, biseauté) ---------- */
        function geoTuile(w, h) {
          var r = Math.min(0.05, w * 0.16, h * 0.16), sh = new T.Shape(), x0 = -w / 2, y0 = -h / 2;
          sh.moveTo(x0 + r, y0); sh.lineTo(x0 + w - r, y0); sh.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); sh.lineTo(x0 + w, y0 + h - r); sh.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
          sh.lineTo(x0 + r, y0 + h); sh.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); sh.lineTo(x0, y0 + r); sh.quadraticCurveTo(x0, y0, x0 + r, y0);
          var b = Math.min(0.03, w * 0.1, h * 0.1), g = new T.ExtrudeGeometry(sh, { depth: Math.max(0.001, th - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.9, bevelOffset: -b * 0.9, bevelSegments: 2, curveSegments: 3 });
          g.translate(0, 0, -th + b); return g;
        }
        var tuiles = new Map();
        function matsTuile(t) {
          var f = t.fam, mats = t.mesh.material;
          if (t.fantome) { mats[0].color.copy(C[f]); mats[1].color.copy(C[f + 'b']); }
          else { mats[0].color.copy(C[f]); mats[1].color.copy(C[f + 'b']).lerp(C[f], 0.35); }
        }
        function creerTuile(d) {
          var mats = d.fantome
            ? [new T.MeshPhongMaterial({ transparent: true, opacity: 0.5, shininess: 80, specular: 0x666666, map: texHach, depthWrite: false }), new T.MeshLambertMaterial({ transparent: true, opacity: 0.6, depthWrite: false })]
            : [new T.MeshPhongMaterial({ shininess: 70, specular: 0x3a3a3a }), new T.MeshLambertMaterial()];
          var mesh = new T.Mesh(geoTuile(d.w * s, d.h * s), mats);
          var om = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: texOmbre, transparent: true, opacity: 0.5, depthWrite: false, color: 0x000000 }));
          om.renderOrder = -1; om.position.z = Z0 + 0.002;
          var t = { id: d.id, mesh: mesh, ombre: om, fam: d.fam, fantome: d.fantome, el: d.el, bw: d.w, bh: d.h, z: 0, vz: 0, rot: 0, anime: false, part: false };
          groupeTuiles.add(om); groupeTuiles.add(mesh); matsTuile(t); tuiles.set(d.id, t);
          return t;
        }
        function placer(t, d) {
          if (d) { t.x = d.x; t.y = d.y; t.w = d.w; t.h = d.h; t.el = d.el || t.el; }
          /* pendant que les lettres varient, on étire le carreau ; on ne reconstruit son biseau qu'une fois la taille stable */
          if ((Math.abs(t.w - t.bw) > 0.5 || Math.abs(t.h - t.bh) > 0.5) && d && t.pw === t.w && t.ph === t.h) { t.mesh.geometry.dispose(); t.mesh.geometry = geoTuile(t.w * s, t.h * s); t.bw = t.w; t.bh = t.h; }
          if (d) { t.pw = t.w; t.ph = t.h; }
          var cx = (t.x + t.w / 2) * s, cy = -(t.y + t.h / 2) * s, zz = t.z + (t.fantome ? th * 0.95 : 0);
          t.mesh.position.set(cx, cy, zz); t.mesh.scale.set(t.w / t.bw, t.h / t.bh, 1); t.mesh.rotation.z = t.rot;
          var hauteur = Math.max(0, t.z) + (t.fantome ? th : 0);
          t.ombre.position.set(cx + 0.05 + hauteur * 0.3, cy - 0.08 - hauteur * 0.36, Z0 + 0.002);
          t.ombre.scale.set((t.w * s + 0.26) * (1 + hauteur * 0.45), (t.h * s + 0.26) * (1 + hauteur * 0.45), 1);
          t.ombre.rotation.z = t.rot;
          t.ombre.material.opacity = Math.max(0.1, (t.fantome ? 0.3 : 0.75) - hauteur * 0.22);
          majSVG(t);
        }
        /* l'étiquette SVG suit la projection exacte de la face supérieure du carreau */
        function majSVG(t) {
          if (!t.el) return;
          if (Math.abs(t.z) < 1e-4 && Math.abs(t.rot) < 1e-4) { if (t.el.__tr) { t.el.removeAttribute('transform'); t.el.__tr = false; } return; }
          var k = S.facteur(t.z), cu = S.vue.cx / s, cv = -S.vue.cy / s, mx = t.x + t.w / 2, my = t.y + t.h / 2;
          t.el.setAttribute('transform', 'translate(' + cu.toFixed(2) + ' ' + cv.toFixed(2) + ') scale(' + k.toFixed(4) + ') translate(' + (-cu).toFixed(2) + ' ' + (-cv).toFixed(2) + ') rotate(' + (-t.rot * 57.2958).toFixed(2) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ')');
          t.el.__tr = true;
        }
        function supprimer(t) { groupeTuiles.remove(t.mesh); groupeTuiles.remove(t.ombre); t.mesh.geometry.dispose(); t.mesh.material.forEach(function (m) { m.dispose(); }); t.ombre.geometry.dispose(); t.ombre.material.dispose(); tuiles.delete(t.id); if (t.el && t.el.__tr) { t.el.removeAttribute('transform'); t.el.__tr = false; } }
        /* ---------- cadres en laiton enchâssés ---------- */
        var laiton = new T.MeshStandardMaterial({ color: '#e2bb5e', metalness: 0.7, roughness: 0.34, emissive: '#000000' });
        var laitonRendre = new T.MeshStandardMaterial({ color: '#7f93c9', metalness: 0.8, roughness: 0.35 });
        var lit = new T.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.22, depthWrite: false });
        var barreG = new T.BoxGeometry(1, 1, 1), litG = new T.PlaneGeometry(1, 1), cadres = [];
        function syncCadres(list) {
          while (cadres.length > list.length) { var c0 = cadres.pop(); c0.forEach(function (m) { groupeCadres.remove(m); }); }
          list.forEach(function (d, i) {
            var c = cadres[i]; if (!c) { c = [new T.Mesh(litG, lit)]; for (var k = 0; k < 4; k++) c.push(new T.Mesh(barreG, laiton)); c.forEach(function (m) { groupeCadres.add(m); }); cadres[i] = c; }
            var x = d.x * s, y = -d.y * s, w = d.w * s, h = d.h * s, e = 0.07, hz = th * 1.15;
            c[0].position.set(x + w / 2, y - h / 2, Z0 + 0.001); c[0].scale.set(Math.max(1e-3, w), Math.max(1e-3, h), 1);
            var mat = d.s < 0 ? laitonRendre : laiton;
            [[x + w / 2, y + e / 2, w + 2 * e, e], [x + w / 2, y - h - e / 2, w + 2 * e, e], [x - e / 2, y - h / 2, e, h], [x + w + e / 2, y - h / 2, e, h]].forEach(function (b, k) {
              var m = c[k + 1]; m.material = mat; m.position.set(b[0], b[1], Z0 + hz / 2); m.scale.set(Math.max(1e-3, b[2]), Math.max(1e-3, b[3]), hz);
            });
          });
        }
        /* ---------- synchronisation avec l'état du jeu ---------- */
        var bornes = null;
        V = {
          S: S,
          sync: function (d) {
            if (d.bornes && (!bornes || bornes.x0 !== d.bornes.x0 || bornes.w !== d.bornes.w || bornes.h !== d.bornes.h)) {
              bornes = d.bornes; var bw = d.bornes.w * s, bh = d.bornes.h * s;
              etabli.position.set((d.bornes.x0 + d.bornes.w / 2) * s, -(d.bornes.y0 + d.bornes.h / 2) * s, Z0); etabli.scale.set(bw * 3, bh * 3, 1);
              if (etabli.material.map) etabli.material.map.repeat.set(Math.max(1, bw * 0.6), Math.max(1, bh * 0.6));
              S.soleil.position.set(etabli.position.x - bw, etabli.position.y + bh * 1.2, 6); S.soleil.target.position.set(etabli.position.x, etabli.position.y, 0);
            }
            syncCadres(d.cadres || []);
            var vus = {};
            (d.tuiles || []).forEach(function (q) { vus[q.id] = 1; var t = tuiles.get(q.id); if (!t) { t = creerTuile(q); } if (t.part) return; placer(t, q); });
            tuiles.forEach(function (t) { if (!vus[t.id] && !t.part) supprimer(t); });
            S.demander();
          },
          /* un carreau posé tombe sur l'établi, avec son poids, et rebondit */
          poser: function (id) {
            var t = tuiles.get(id); if (!t) return;
            if (A.reduit) { t.z = 0; placer(t); S.demander(); return; }
            var grand = t.w * t.h > 6000;
            t.z = 1.25 + Math.random() * 0.25; t.vz = 0; t.rot = (Math.random() - 0.5) * 0.35; t.anime = true; var rebonds = 0;
            placer(t);
            S.animer(function (ms, dt) {
              if (!tuiles.has(id) || t.part) return false;
              var s2 = dt / 1000; t.vz -= 26 * s2; t.z += t.vz * s2; t.rot *= Math.pow(0.02, s2);
              if (t.z <= 0) {
                t.z = 0;
                if (rebonds === 0) { S.gerbe((t.x + t.w / 2) * s, -(t.y + t.h / 2) * s, 0.01, { n: grand ? 26 : 14, couleurs: ['#' + C[t.fam].getHexString(), '#ffffff', '#d8c9a8'], force: 0.55, taille: 0.035, duree: 650, vers: 0.25 }); if (grand) S.secouer(0.02, 180); }
                rebonds++; t.vz = -t.vz * 0.32; if (t.vz < 0.5 || rebonds > 3) { t.z = 0; t.vz = 0; t.rot = 0; placer(t); t.anime = false; return false; }
              }
              placer(t); return true;
            });
          },
          retirer: function (id) {
            var t = tuiles.get(id); if (!t) return; t.part = true;
            if (A.reduit) { supprimer(t); S.demander(); return; }
            S.animer(function (ms) { var f = ms / 220; t.z = f * 0.6; t.mesh.material.forEach(function (m) { m.transparent = true; m.opacity = Math.max(0, 1 - f); }); placer(t); if (f >= 1) { supprimer(t); return false; } return true; });
          },
          /* commande livrée : la mosaïque ondule, le laiton s'illumine, une gerbe d'or */
          celebrer: function () {
            if (A.reduit) return;
            var liste = Array.from(tuiles.values()), cx = 0, cy = 0;
            liste.forEach(function (t) { cx += (t.x + t.w / 2) * s; cy -= (t.y + t.h / 2) * s; }); if (liste.length) { cx /= liste.length; cy /= liste.length; }
            S.animer(function (ms) {
              var fin = true;
              liste.forEach(function (t, i) { if (t.part || !tuiles.has(t.id)) return; var u = (ms - i * 55) / 520; if (u < 0) { fin = false; return; } if (u < 1) { fin = false; t.z = Math.sin(u * Math.PI) * 0.32; } else t.z = 0; placer(t); });
              laiton.emissive.setRGB(0.55, 0.42, 0.1).multiplyScalar(Math.max(0, Math.sin(Math.min(1, ms / 1400) * Math.PI)));
              if (fin && ms > 1400) { laiton.emissive.setRGB(0, 0, 0); return false; }
              return true;
            });
            S.gerbe(cx, cy, 0.3, { n: 60, couleurs: ['#e8c766', '#fff3c4', '#f08bd3', '#5fd3a0'], force: 1.4, taille: 0.05, duree: 1300, vers: 1 });
          },
          /* le chrono a sonné : les carreaux s'envolent vers toi en tournoyant */
          envol: function () {
            var liste = Array.from(tuiles.values());
            liste.forEach(function (t) { if (t.el) t.el.style.opacity = '0'; });
            if (A.reduit) return;
            liste.forEach(function (t) { t.vz = 3 + Math.random() * 3; t.vx = (Math.random() - 0.5) * 3; t.vy = (Math.random() - 0.2) * 2.5; t.vr = (Math.random() - 0.5) * 9; t.part = true; t.rx = 0; });
            S.secouer(0.06, 400);
            S.animer(function (ms, dt) {
              var s2 = dt / 1000;
              liste.forEach(function (t) { if (!tuiles.has(t.id)) return; t.vz -= 2.5 * s2; t.z += t.vz * s2; t.x += t.vx * s2 / s; t.y -= t.vy * s2 / s; t.rot += t.vr * s2; t.rx += t.vr * 0.6 * s2; placer(t); t.mesh.rotation.x = t.rx; });
              if (ms > 1500) { liste.forEach(function (t) { if (tuiles.has(t.id)) supprimer(t); }); return false; }
              return true;
            });
          },
          couleurs: couleurs,
          etabli: materiauEtabli,
          detruire: function () { mort = true; S.detruire(); }
        };
        couleurs();
      } }).then(function (S) { if (!S) return null; return V; });
    }
  };
})();
