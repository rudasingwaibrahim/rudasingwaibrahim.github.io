/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — « Mosaïque » : la vue en relief (three.js local).
   L'établi est vu en perspective, sous l'angle choisi (glisser ou pincer sur l'établi vide, ou boutons) ;
   « Vue de face » le remet à plat, exactement comme la 2D. Les carreaux émaillés ont une épaisseur, un biseau,
   des reflets ; ils tombent avec leur poids et rebondissent, projettent une ombre douce. Les fantômes sont des
   plateaux de verre en creux (rebord et fond hachuré) ; posés par-dessus un carreau, ils l'effacent.
   Lisibilité : tout le dessin SVG du jeu (étiquettes des carreaux, cadre, repères des côtés) est plaqué sur le
   plan des faces des carreaux par une transformation CSS calculée à partir de la même caméra (homographie
   exacte) : lettres et signes restent nets, à leur place, et le navigateur sait sur quoi tombe le pointeur.
   V.pt(x, y) donne le point de l'établi visé par le pointeur (coordonnées du SVG), aussi précis qu'en 2D.
   API : Mosaique3D.creer({ hote, svg, monde, etabli, perdu }) → Promise<V> ;
   V.sync({ cadres, tuiles, bornes }) ; V.poser(id) ; V.retirer(id) ; V.celebrer() ; V.envol() ; V.couleurs() ;
   V.etabli() ; V.vue() ; V.regler({ incl, rot, zoom }, anime) ; V.face(bool) ; V.pt(x, y) ; V.gestes(accepte) ; V.detruire()
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier;
  var TH = 12;                      /* épaisseur d'un carreau, en unités SVG */
  var DEG = Math.PI / 180, CLE = 'sigma-mosaique-vue';
  var LIM = { incl: [0, 56], rot: [-45, 45], zoom: [0.7, 1] };   /* zoom ≤ 1 : tout l'établi reste visible (il n'y a pas de défilement) */
  var DEFAUT = { incl: 38, rot: -12, zoom: 1 };
  function borne(x, l) { return Math.max(l[0], Math.min(l[1], x)); }
  function nette(v) { return { incl: borne(+v.incl || 0, LIM.incl), rot: borne(+v.rot || 0, LIM.rot), zoom: borne(+v.zoom || 1, LIM.zoom) }; }
  function estFace(v) { return v.incl < 0.05 && Math.abs(v.rot) < 0.05 && Math.abs(v.zoom - 1) < 0.002; }
  /* angle mémorisé pour la session suivante ; « persp » : la dernière vue en perspective (pour revenir de la vue de face) */
  function lire() {
    try { var o = JSON.parse(localStorage.getItem(CLE) || 'null'); if (o && o.v) return { v: nette(o.v), persp: nette(o.persp || DEFAUT) }; } catch (e) {}
    return { v: nette(DEFAUT), persp: nette(DEFAUT) };
  }
  function ecrire(m) { try { localStorage.setItem(CLE, JSON.stringify(m)); } catch (e) {} }

  window.Mosaique3D = {
    possible: function () { return !!(A.vue3d && A.vue3d.possible()); },
    creer: function (o) {
      var V = null, mort = false;
      return A.vue3d.creer({ hote: o.hote, svg: o.svg, fov: 34, annule: function () { return mort || (o.annule && o.annule()); }, construire: function (T, S) {
        var s = S.S, th = TH * s, Z0 = -th, svg = o.svg;
        /* tout l'établi est dans « monde », lui-même porté par « pivot » qui l'incline et le tourne */
        var pivot = new T.Group(), monde = new T.Group(); pivot.add(monde); S.scene.add(pivot);
        var groupeTuiles = new T.Group(), groupeCadres = new T.Group(); monde.add(groupeCadres); monde.add(groupeTuiles);
        S.scene.children.slice().forEach(function (x) { if (x.isInstancedMesh) monde.add(x); });   /* les éclats suivent l'établi */
        var texOmbre = A.vue3d.textures.ombreRect(T), texHach = A.vue3d.textures.hachures(T);
        /* trame de points de la zone à couvrir */
        /* trame de la zone à couvrir : un voile et des points, contrastés sur l'établi choisi
           (établi clair : voile clair et points foncés ; établi sombre : voile et points dorés, bleus pour une commande à rendre) */
        var texZones = {};
        function texZone(clair, rendre) {
          var cle = (clair ? 'c' : 's') + (rendre ? 'r' : 'o'); if (texZones[cle]) return texZones[cle];
          var c = document.createElement('canvas'); c.width = c.height = 32; var g = c.getContext('2d');
          var fond = clair ? (rendre ? 'rgba(232,238,255,.5)' : 'rgba(255,247,222,.5)') : (rendre ? 'rgba(134,162,255,.16)' : 'rgba(232,199,102,.16)');
          var pt = clair ? (rendre ? 'rgba(40,70,200,.85)' : 'rgba(110,72,0,.8)') : (rendre ? 'rgba(160,184,255,.9)' : 'rgba(240,206,110,.85)');
          g.fillStyle = fond; g.fillRect(0, 0, 32, 32); g.fillStyle = pt; g.beginPath(); g.arc(16, 16, 4, 0, 7); g.fill();
          var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; texZones[cle] = t; return t;
        }
        function etabliClair() { var ch = o.etabli && o.etabli(); return ch === 'terrazzo' || ch === 'millimetre' || (ch !== 'ardoise' && S.clair()); }
        /* ---------- établi ---------- */
        var etabli = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial());
        etabli.position.z = Z0; monde.add(etabli);
        var brouillard = new T.Fog(0x000000, 1, 2); S.scene.fog = brouillard;
        function materiauEtabli() {
          var clair = S.clair(), m = etabli.material, ch = o.etabli && o.etabli(), mo = o.monde || 0;
          if (m.map) m.map.dispose();
          if (ch === 'ardoise') { m.map = A.vue3d.textures.pierre(T, ['#2b3446', '#344058', '#232b3a', '#3d4a63']); }
          else if (ch === 'terrazzo') { m.map = A.vue3d.textures.pierre(T, ['#e9e6ee', '#f08bd3', '#5fd3a0', '#a7b2d4', '#e8c766', '#d6d1dc']); }
          else if (ch === 'millimetre') { m.map = null; }
          else if (mo === 1) { m.map = A.vue3d.textures.pierre(T, clair ? ['#d9d2c4', '#c7bfae', '#e8e2d6', '#b8af9c'] : ['#3a3632', '#47423c', '#2f2b27', '#544d45']); }
          else if (mo === 2) { m.map = A.vue3d.textures.pierre(T, clair ? ['#efeef2', '#dcdce6', '#f7f6fa', '#e8c766'] : ['#1f2440', '#272d50', '#191d36', '#8a7432']); }
          else { m.map = A.vue3d.textures.bois(T, clair); }
          m.color.set(ch === 'millimetre' ? '#f2f7fc' : '#ffffff');
          if (m.map && bornes) m.map.repeat.set(Math.max(1, bornes.w * s * 0.6) * 4, Math.max(1, bornes.h * s * 0.6) * 4);
          m.needsUpdate = true; S.hemi.intensity = clair ? 2.3 : 2.1; S.soleil.intensity = clair ? 1.1 : 0.9;
          brouillard.color.set(S.couleurCSS('--s-fond', clair ? '#f5f7fc' : '#060d1a'));
          S.scene.background = null; cadres.forEach(function (c) { majZone(c); }); S.demander();
        }
        /* ---------- couleurs des émaux (lues dans le CSS : thème et émaux choisis) ---------- */
        var C = {}, BLEU = new T.Color('#86a2ff');
        function couleurs() {
          ['a2', 'ab', 'b2'].forEach(function (f) { C[f] = new T.Color(S.couleurCSS('--at-' + f, '#a7b2d4')); C[f + 'b'] = new T.Color(S.couleurCSS('--at-' + f + '-bord', '#66749e')); });
          BLEU.set(S.couleurCSS('--at-x', '#86a2ff'));
          tuiles.forEach(function (t) { matsTuile(t); });
          cadres.forEach(function (c) { majZone(c); }); S.demander();
        }
        /* ---------- géométries : carreau émaillé (biseauté) et plateau fantôme (en creux) ---------- */
        function forme(w, h, r) {
          var sh = new T.Shape(), x0 = -w / 2, y0 = -h / 2;
          sh.moveTo(x0 + r, y0); sh.lineTo(x0 + w - r, y0); sh.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); sh.lineTo(x0 + w, y0 + h - r); sh.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
          sh.lineTo(x0 + r, y0 + h); sh.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); sh.lineTo(x0, y0 + r); sh.quadraticCurveTo(x0, y0, x0 + r, y0);
          return sh;
        }
        function geoTuile(w, h) {
          var r = Math.min(0.05, w * 0.16, h * 0.16), b = Math.min(0.03, w * 0.1, h * 0.1);
          var g = new T.ExtrudeGeometry(forme(w, h, r), { depth: Math.max(0.001, th - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.9, bevelOffset: -b * 0.9, bevelSegments: 2, curveSegments: 3 });
          g.translate(0, 0, -th + b); return g;
        }
        function geoCreux(w, h) {
          var e = Math.min(0.06, w * 0.22, h * 0.22), r = Math.min(0.05, w * 0.16, h * 0.16), sh = forme(w, h, r);
          var tr = new T.Path(), x0 = -w / 2 + e, y0 = -h / 2 + e, wi = w - 2 * e, hi = h - 2 * e;
          tr.moveTo(x0, y0); tr.lineTo(x0, y0 + hi); tr.lineTo(x0 + wi, y0 + hi); tr.lineTo(x0 + wi, y0); tr.lineTo(x0, y0);
          sh.holes.push(tr);
          var g = new T.ExtrudeGeometry(sh, { depth: th * 0.75, bevelEnabled: false, curveSegments: 3 });
          g.translate(0, 0, -th * 0.75); return { g: g, e: e };
        }
        var tuiles = new Map();
        function matsTuile(t) {
          var f = t.fam, mats = t.mesh.material;
          if (t.fantome) { mats[0].color.copy(BLEU).lerp(new T.Color('#ffffff'), 0.35); mats[1].color.copy(BLEU); t.fond.material.color.copy(C[f]).lerp(BLEU, 0.5); }
          else { mats[0].color.copy(C[f]); mats[1].color.copy(C[f + 'b']).lerp(C[f], 0.35); }
        }
        function creerTuile(d) {
          var t = { id: d.id, fam: d.fam, fantome: d.fantome, el: d.el, bw: d.w, bh: d.h, z: 0, vz: 0, rot: 0, anime: false, part: false, dessus: false };
          if (d.fantome) {
            var gc = geoCreux(d.w * s, d.h * s);
            t.mesh = new T.Mesh(gc.g, [new T.MeshPhongMaterial({ transparent: true, opacity: 0.85, shininess: 110, specular: 0xbfd0ff, depthWrite: false }), new T.MeshLambertMaterial({ transparent: true, opacity: 0.6, depthWrite: false })]);
            t.fond = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshPhongMaterial({ transparent: true, opacity: 0.42, map: texHach, shininess: 100, specular: 0xaabbdd, depthWrite: false }));
            t.fond.scale.set(Math.max(1e-3, d.w * s - 2 * gc.e), Math.max(1e-3, d.h * s - 2 * gc.e), 1); t.fond.position.z = -th * 0.62;
            t.mesh.add(t.fond); t.mesh.renderOrder = 2; t.fond.renderOrder = 1;
          } else t.mesh = new T.Mesh(geoTuile(d.w * s, d.h * s), [new T.MeshPhongMaterial({ shininess: 70, specular: 0x3a3a3a }), new T.MeshLambertMaterial()]);
          t.ombre = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: texOmbre, transparent: true, opacity: 0.5, depthWrite: false, color: 0x000000 }));
          t.ombre.renderOrder = -1; t.ombre.position.z = Z0 + 0.002;
          groupeTuiles.add(t.ombre); groupeTuiles.add(t.mesh); matsTuile(t); tuiles.set(d.id, t);
          return t;
        }
        function reconstruire(t) {
          t.mesh.geometry.dispose();
          if (t.fantome) { var gc = geoCreux(t.w * s, t.h * s); t.mesh.geometry = gc.g; t.fond.scale.set(Math.max(1e-3, t.w * s - 2 * gc.e), Math.max(1e-3, t.h * s - 2 * gc.e), 1); }
          else t.mesh.geometry = geoTuile(t.w * s, t.h * s);
          t.bw = t.w; t.bh = t.h;
        }
        function placer(t, d) {
          if (d) { t.x = d.x; t.y = d.y; t.w = d.w; t.h = d.h; t.el = d.el || t.el; }
          /* pendant que les lettres varient, on étire le carreau ; on ne reconstruit son biseau qu'une fois la taille stable */
          if ((Math.abs(t.w - t.bw) > 0.5 || Math.abs(t.h - t.bh) > 0.5) && d && t.pw === t.w && t.ph === t.h) reconstruire(t);
          if (d) { t.pw = t.w; t.ph = t.h; }
          var cx = (t.x + t.w / 2) * s, cy = -(t.y + t.h / 2) * s, zz = t.z + (t.fantome && t.dessus ? th * 0.98 : 0);
          t.mesh.position.set(cx, cy, zz); t.mesh.scale.set(t.w / t.bw, t.h / t.bh, 1); t.mesh.rotation.z = t.rot;
          var hauteur = Math.max(0, t.z) + (t.fantome && t.dessus ? th : 0);
          t.ombre.position.set(cx + 0.05 + hauteur * 0.3, cy - 0.08 - hauteur * 0.36, Z0 + 0.002);
          t.ombre.scale.set((t.w * s + 0.26) * (1 + hauteur * 0.45), (t.h * s + 0.26) * (1 + hauteur * 0.45), 1);
          t.ombre.rotation.z = t.rot;
          t.ombre.material.opacity = Math.max(0.1, (t.fantome ? 0.28 : 0.75) - hauteur * 0.22);
          majSVG(t);
        }
        /* l'étiquette SVG suit la face supérieure du carreau quand il quitte le plan (chute, vague, envol) */
        var q1 = new T.Vector3();
        function majSVG(t) {
          if (!t.el) return;
          var zTop = t.z + (t.fantome && t.dessus ? th : 0);
          if (Math.abs(zTop) < 1e-4 && Math.abs(t.rot) < 1e-4) { if (t.el.__tr) { t.el.removeAttribute('transform'); t.el.__tr = false; } return; }
          var mx = t.x + t.w / 2, my = t.y + t.h / 2, tr;
          if (H) {
            /* vue inclinée : on projette le centre de la face supérieure, puis on revient dans le plan du SVG */
            q1.set(mx * s, -my * s, zTop).applyMatrix4(monde.matrixWorld).project(S.camera);
            var p = versSVG((q1.x + 1) / 2 * G.bw, (1 - q1.y) / 2 * G.bh);
            if (!p) return;
            tr = 'translate(' + (p.x - mx).toFixed(2) + ' ' + (p.y - my).toFixed(2) + ') rotate(' + (-t.rot * 57.2958).toFixed(2) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ')';
          } else {
            var k = S.facteur(zTop), cu = S.vue.cx / s, cv = -S.vue.cy / s;
            tr = 'translate(' + cu.toFixed(2) + ' ' + cv.toFixed(2) + ') scale(' + k.toFixed(4) + ') translate(' + (-cu).toFixed(2) + ' ' + (-cv).toFixed(2) + ') rotate(' + (-t.rot * 57.2958).toFixed(2) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ')';
          }
          t.el.setAttribute('transform', tr); t.el.__tr = true;
        }
        function supprimer(t) {
          groupeTuiles.remove(t.mesh); groupeTuiles.remove(t.ombre); t.mesh.geometry.dispose(); t.mesh.material.forEach(function (m) { m.dispose(); });
          if (t.fond) { t.fond.geometry.dispose(); t.fond.material.dispose(); }
          t.ombre.geometry.dispose(); t.ombre.material.dispose(); tuiles.delete(t.id); if (t.el && t.el.__tr) { t.el.removeAttribute('transform'); t.el.__tr = false; }
        }
        function mats(t) { return t.fond ? t.mesh.material.concat([t.fond.material]) : t.mesh.material; }
        /* ---------- cadres en laiton enchâssés, zone à couvrir teintée et tramée ---------- */
        var laiton = new T.MeshStandardMaterial({ color: '#e2bb5e', metalness: 0.7, roughness: 0.34, emissive: '#000000' });
        var laitonRendre = new T.MeshStandardMaterial({ color: '#7f93c9', metalness: 0.8, roughness: 0.35 });
        var barreG = new T.BoxGeometry(1, 1, 1), zoneG = new T.PlaneGeometry(1, 1), cadres = [];
        function majZone(c) {
          var m = c.zone.material, base = texZone(etabliClair(), c.s < 0);
          if (c.base !== base) { if (m.map) m.map.dispose(); m.map = base.clone(); m.map.needsUpdate = true; c.base = base; m.needsUpdate = true; }
          m.color.set('#ffffff'); m.opacity = 1;
          m.map.repeat.set(Math.max(1, c.w / 18), Math.max(1, c.h / 18)); m.map.offset.set(0, 0);
        }
        function syncCadres(list) {
          while (cadres.length > list.length) { var c0 = cadres.pop(); c0.m.forEach(function (m) { groupeCadres.remove(m); }); c0.zone.material.map.dispose(); c0.zone.material.dispose(); }
          list.forEach(function (d, i) {
            var c = cadres[i];
            if (!c) {
              c = { zone: new T.Mesh(zoneG, new T.MeshBasicMaterial({ transparent: true, depthWrite: false })), m: [] };
              c.zone.renderOrder = -2; c.m.push(c.zone);
              for (var k = 0; k < 4; k++) c.m.push(new T.Mesh(barreG, laiton));
              c.m.forEach(function (m) { groupeCadres.add(m); }); cadres[i] = c;
            }
            c.s = d.s; c.w = d.w; c.h = d.h;
            var x = d.x * s, y = -d.y * s, w = d.w * s, h = d.h * s, e = 0.06, hz = th * 1.12;
            c.zone.position.set(x + w / 2, y - h / 2, Z0 + 0.003); c.zone.scale.set(Math.max(1e-3, w), Math.max(1e-3, h), 1); majZone(c);
            c.zone.visible = !d.fait;   /* commande livrée : plus rien à couvrir */
            var mat = d.s < 0 ? laitonRendre : laiton;
            [[x + w / 2, y + e / 2, w + 2 * e, e], [x + w / 2, y - h - e / 2, w + 2 * e, e], [x - e / 2, y - h / 2, e, h], [x + w + e / 2, y - h / 2, e, h]].forEach(function (b, k) {
              var m = c.m[k + 1]; m.material = mat; m.position.set(b[0], b[1], Z0 + hz / 2); m.scale.set(Math.max(1e-3, b[2]), Math.max(1e-3, b[3]), hz);
            });
          });
        }

        /* ═════ la vue : inclinaison, rotation, recul ; homographie CSS du SVG ═════ */
        var memo = lire(), etat = memo.v, H = null, Hi = null, G = { bw: 1, bh: 1, a: 1, ux0: 0, uy0: 0 }, bornes = null;
        var mL = new T.Matrix4(), mV = new T.Matrix4(), mT = new T.Matrix4(), m3 = new T.Matrix3(), qv = new T.Vector3();
        var alignerBase = S.aligner;
        S.aligner = function () {
          /* on mesure le SVG sans sa transformation (le canevas se cale sur sa boîte non transformée) */
          var tr = svg.style.transform; if (tr) svg.style.transform = 'none';
          var r = alignerBase.apply(S, arguments);
          if (tr) svg.style.transform = tr;
          majVue(); return r;
        };
        function majVue() {
          var v = S.vue, cam = S.camera; if (!v.uw) return;
          var bw = parseFloat(S.canvas.style.width) || 1, bh = parseFloat(S.canvas.style.height) || 1;
          G.bw = bw; G.bh = bh; G.a = bw / v.uw; G.ux0 = v.ux0; G.uy0 = v.uy0;
          var b = bornes || { x0: v.ux0, y0: v.uy0, w: v.uw, h: v.uh };
          var cx = (b.x0 + b.w / 2) * s, cy = -(b.y0 + b.h / 2) * s;
          monde.position.set(-cx, -cy, 0);
          pivot.rotation.set(-etat.incl * DEG, 0, etat.rot * DEG, 'XYZ');
          pivot.position.set(cx, cy, 0);
          var face = estFace(etat);
          cam.updateMatrixWorld();
          if (!face) {
            /* recadrage : l'établi incliné tient dans la boîte, centré (quelques itérations suffisent) */
            var coins = [[b.x0, b.y0], [b.x0 + b.w, b.y0], [b.x0, b.y0 + b.h], [b.x0 + b.w, b.y0 + b.h]];
            var lim = etat.zoom, tan = Math.tan(cam.fov * DEG / 2), asp = cam.aspect;
            for (var it = 0; it < 8; it++) {
              pivot.updateMatrixWorld(true);
              var mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9;
              coins.forEach(function (p) { qv.set(p[0] * s, -p[1] * s, 0).applyMatrix4(monde.matrixWorld).project(cam); mnx = Math.min(mnx, qv.x); mxx = Math.max(mxx, qv.x); mny = Math.min(mny, qv.y); mxy = Math.max(mxy, qv.y); });
              var d = cam.position.z - pivot.position.z, sc = Math.max((mxx - mnx) / 2, (mxy - mny) / 2) / lim;
              pivot.position.x -= (mnx + mxx) / 2 * d * tan * asp; pivot.position.y -= (mny + mxy) / 2 * d * tan; pivot.position.z -= d * (sc - 1);
            }
          }
          pivot.updateMatrixWorld(true);
          brouillard.near = v.D * 1.12; brouillard.far = v.D * (face ? 40 : 3.2);
          if (face) { H = null; Hi = null; svg.style.transform = ''; svg.style.transformOrigin = ''; document.documentElement.classList.remove('mo-incline'); }
          else {
            /* point du SVG (px dans sa boîte) → monde → caméra → pixels : une homographie du plan */
            mL.set(s / G.a, 0, 0, s * v.ux0, 0, -s / G.a, 0, -s * v.uy0, 0, 0, 0, 0, 0, 0, 0, 1);
            mV.set(bw / 2, 0, 0, bw / 2, 0, -bh / 2, 0, bh / 2, 0, 0, 1, 0, 0, 0, 0, 1);
            mT.copy(mV).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(monde.matrixWorld).multiply(mL);
            var e = mT.elements, g = function (r, c) { return e[c * 4 + r]; }, n = g(3, 3);
            H = [g(0, 0) / n, g(0, 1) / n, g(0, 3) / n, g(1, 0) / n, g(1, 1) / n, g(1, 3) / n, g(3, 0) / n, g(3, 1) / n, 1];
            m3.set(H[0], H[1], H[2], H[3], H[4], H[5], H[6], H[7], H[8]).invert(); Hi = m3.elements.slice();
            svg.style.transformOrigin = '0 0';
            svg.style.transform = 'matrix3d(' + [H[0], H[3], 0, H[6], H[1], H[4], 0, H[7], 0, 0, 1, 0, H[2], H[5], 0, H[8]].map(function (x) { return +x.toPrecision(9); }).join(',') + ')';
            document.documentElement.classList.add('mo-incline');
          }
          tuiles.forEach(function (t) { majSVG(t); });
          S.demander();
          /* échelle apparente de l'établi (racine du rapport des aires, vue inclinée / vue de face) : les étiquettes s'agrandissent d'autant */
          var k = 1;
          if (!face) {
            var P2 = [[b.x0, b.y0], [b.x0 + b.w, b.y0], [b.x0 + b.w, b.y0 + b.h], [b.x0, b.y0 + b.h]].map(function (p) { qv.set(p[0] * s, -p[1] * s, 0).applyMatrix4(monde.matrixWorld).project(cam); return [(qv.x + 1) / 2 * bw, (1 - qv.y) / 2 * bh]; }), ar = 0;
            for (var i = 0; i < 4; i++) { var p1 = P2[i], p2 = P2[(i + 1) % 4]; ar += p1[0] * p2[1] - p2[0] * p1[1]; }
            k = Math.sqrt(Math.abs(ar / 2) / Math.max(1, b.w * G.a * b.h * G.a));
          }
          if (o.surVue) o.surVue(etat, k);
        }
        /* pixels de la boîte → coordonnées du SVG (inverse de l'homographie ; Hi est en colonnes) */
        function versSVG(X, Y) {
          if (!Hi) return null;
          var w = Hi[2] * X + Hi[5] * Y + Hi[8]; if (Math.abs(w) < 1e-9) return null;
          var x = (Hi[0] * X + Hi[3] * Y + Hi[6]) / w, y = (Hi[1] * X + Hi[4] * Y + Hi[7]) / w;
          return { x: G.ux0 + x / G.a, y: G.uy0 + y / G.a };
        }
        var anim = null;
        function regler(nv, anime) {
          nv = nette(Object.assign({}, etat, nv));
          if (!estFace(nv)) memo.persp = nv;
          memo.v = nv; ecrire(memo);
          if (anim) anim.stop = true;
          if (!anime || A.reduit) { etat = nv; majVue(); return; }
          var de = etat, a0 = { stop: false }; anim = a0;
          S.animer(function (ms) {
            if (a0.stop || !S.vivant()) return false;
            var u = Math.min(1, ms / 420), k = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
            etat = { incl: de.incl + (nv.incl - de.incl) * k, rot: de.rot + (nv.rot - de.rot) * k, zoom: de.zoom + (nv.zoom - de.zoom) * k };
            if (u >= 1) etat = nv;
            majVue(); return u < 1;
          });
        }
        /* glisser sur l'établi vide : incliner (haut / bas) et tourner (gauche / droite) ; pincer : rapprocher */
        var doigts = new Map(), g0 = null;
        function gestes(accepte) {
          function base() {
            var l = Array.from(doigts.values()), m = { x: 0, y: 0 }; l.forEach(function (p) { m.x += p.x / l.length; m.y += p.y / l.length; });
            g0 = { v: Object.assign({}, etat), x: m.x, y: m.y, d: l.length > 1 ? Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) : 0, n: l.length, bouge: g0 && g0.bouge };
          }
          function bas(ev) {
            if (mort || (ev.pointerType === 'mouse' && ev.button !== 0) || !accepte(ev)) return;
            doigts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); g0 = null; base();
            try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
          }
          function bouge(ev) {
            if (!doigts.has(ev.pointerId)) return;
            doigts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
            var l = Array.from(doigts.values()), m = { x: 0, y: 0 }; l.forEach(function (p) { m.x += p.x / l.length; m.y += p.y / l.length; });
            var dx = m.x - g0.x, dy = m.y - g0.y;
            if (!g0.bouge && Math.hypot(dx, dy) < 6 && l.length < 2) return;
            g0.bouge = true; ev.preventDefault();
            var nv = { incl: g0.v.incl - dy * 0.28, rot: g0.v.rot + dx * 0.22, zoom: g0.v.zoom };
            if (l.length > 1 && g0.d > 10) nv.zoom = g0.v.zoom * Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) / g0.d;
            regler(nv, false);
          }
          function haut(ev) {
            if (!doigts.has(ev.pointerId)) return;
            doigts.delete(ev.pointerId); try { svg.releasePointerCapture(ev.pointerId); } catch (e) {}
            if (doigts.size) base(); else { if (g0 && g0.bouge && o.surGeste) o.surGeste(etat); g0 = null; }
          }
          function roue(ev) {
            if (!ev.ctrlKey || mort) return;   /* pincer sur un pavé tactile (Ctrl + molette) */
            ev.preventDefault(); regler({ zoom: etat.zoom * Math.exp(-ev.deltaY * 0.01) }, false);
          }
          svg.addEventListener('pointerdown', bas); svg.addEventListener('pointermove', bouge); svg.addEventListener('pointerup', haut); svg.addEventListener('pointercancel', haut);
          svg.addEventListener('wheel', roue, { passive: false });
          gestes.net = function () { svg.removeEventListener('pointerdown', bas); svg.removeEventListener('pointermove', bouge); svg.removeEventListener('pointerup', haut); svg.removeEventListener('pointercancel', haut); svg.removeEventListener('wheel', roue); };
        }
        S.canvas.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); if (o.perdu) setTimeout(o.perdu, 0); });

        /* ---------- synchronisation avec l'état du jeu ---------- */
        V = {
          S: S,
          sync: function (d) {
            if (d.bornes && (!bornes || bornes.x0 !== d.bornes.x0 || bornes.y0 !== d.bornes.y0 || bornes.w !== d.bornes.w || bornes.h !== d.bornes.h)) {
              bornes = d.bornes; var bw = d.bornes.w * s, bh = d.bornes.h * s, cx = (d.bornes.x0 + d.bornes.w / 2) * s, cy = -(d.bornes.y0 + d.bornes.h / 2) * s;
              etabli.position.set(cx, cy, Z0); etabli.scale.set(bw * 12, bh * 12, 1);
              if (etabli.material.map) etabli.material.map.repeat.set(Math.max(1, bw * 0.6) * 4, Math.max(1, bh * 0.6) * 4);
              S.soleil.position.set(cx - bw, cy + bh * 1.2, 6); S.soleil.target.position.set(cx, cy, 0);
              majVue();
            }
            syncCadres(d.cadres || []);
            var vus = {}, list = d.tuiles || [];
            list.forEach(function (q) { vus[q.id] = 1; var t = tuiles.get(q.id); if (!t) t = creerTuile(q); });
            /* un fantôme posé sur un carreau émaillé repose sur lui (par-dessus) ; seul, il repose sur l'établi */
            list.forEach(function (q) {
              var t = tuiles.get(q.id); if (!t || t.part) return;
              if (q.fantome) t.dessus = list.some(function (r) { return !r.fantome && Math.min(q.x + q.w, r.x + r.w) - Math.max(q.x, r.x) > 3 && Math.min(q.y + q.h, r.y + r.h) - Math.max(q.y, r.y) > 3; });
              placer(t, q);
            });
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
                if (rebonds === 0) { S.gerbe((t.x + t.w / 2) * s, -(t.y + t.h / 2) * s, 0.01 + (t.fantome && t.dessus ? th : 0), { n: grand ? 26 : 14, couleurs: ['#' + (t.fantome ? BLEU : C[t.fam]).getHexString(), '#ffffff', '#d8c9a8'], force: 0.55, taille: 0.035, duree: 650, vers: 0.25 }); if (grand) S.secouer(0.02, 180); }
                rebonds++; t.vz = -t.vz * 0.32; if (t.vz < 0.5 || rebonds > 3) { t.z = 0; t.vz = 0; t.rot = 0; placer(t); t.anime = false; return false; }
              }
              placer(t); return true;
            });
          },
          retirer: function (id) {
            var t = tuiles.get(id); if (!t) return; t.part = true;
            if (A.reduit) { supprimer(t); S.demander(); return; }
            S.animer(function (ms) { var f = ms / 220; t.z = f * 0.6; mats(t).forEach(function (m) { m.transparent = true; m.opacity = Math.max(0, (m.__op0 == null ? (m.__op0 = m.opacity) : m.__op0) * (1 - f)); }); placer(t); if (f >= 1) { supprimer(t); return false; } return true; });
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
          /* le chrono a sonné : les carreaux s'envolent en tournoyant */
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
          vue: function () { return Object.assign({ face: estFace(etat) }, etat); },
          regler: regler,
          /* vue de face (true) ou retour à la dernière perspective (false) */
          face: function (oui, anime) { regler(oui ? { incl: 0, rot: 0, zoom: 1 } : (estFace(memo.persp) ? DEFAUT : memo.persp), anime); },
          pt: function (cx, cy) { if (!Hi) return null; var r = S.canvas.getBoundingClientRect(); return versSVG(cx - r.left, cy - r.top); },
          incline: function () { return !!H; },
          /* dérivée de la projection en (u, v) : pixels d'écran par unité du SVG ([[j0, j1], [j2, j3]]) et échelle de la vue de face */
          jac: function (u, v) {
            if (!H) return null;
            var x = (u - G.ux0) * G.a, y = (v - G.uy0) * G.a, w = H[6] * x + H[7] * y + H[8];
            var X = (H[0] * x + H[1] * y + H[2]) / w, Y = (H[3] * x + H[4] * y + H[5]) / w;
            return [G.a * (H[0] - X * H[6]) / w, G.a * (H[1] - X * H[7]) / w, G.a * (H[3] - Y * H[6]) / w, G.a * (H[4] - Y * H[7]) / w, G.a];
          },
          gestes: gestes,
          detruire: function () {
            mort = true; if (gestes.net) gestes.net();
            svg.style.transform = ''; svg.style.transformOrigin = ''; document.documentElement.classList.remove('mo-incline');
            for (var kz in texZones) texZones[kz].dispose();
            tuiles.forEach(function (t) { if (t.el) { t.el.removeAttribute('transform'); t.el.__tr = false; } });
            S.detruire();
          }
        };
        materiauEtabli();
        couleurs();
      } }).then(function (S) { if (!S) return null; window.Mosaique3D.derniere = V; return V; });
    }
  };
})();
