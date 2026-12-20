/* ═══════════════════════════════════════════════════════════════════
   Σ Sigma — L'atelier v4 · module « trois » : la vue en relief (three.js local, aucune CDN).
   Principe de lisibilité : la scène 3D est dessinée SOUS le dessin SVG du jeu, avec une caméra
   perspective qui regarde le plan z = 0 de face : ce plan se projette exactement sur le SVG.
   Les étiquettes mathématiques (a², ab, expressions, graduations) restent donc en SVG, nettes,
   à leur place ; la 3D apporte le relief, la lumière, les matériaux et les mouvements.
   Qualité adaptative : on mesure la durée des images pendant les animations et l'on descend
   d'un palier (densité de pixels, particules, anticrénelage) tant qu'on est sous 58 images/s.
   Rendu à la demande : rien n'est calculé quand rien ne bouge. Bascule 2D gardée (« sigma-jeux-3d »).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var A = window.Atelier, doc = document;
  var CLE = 'sigma-jeux-3d', URL3 = window.SIGMA_THREE_URL || '/sigma-arcade/rally/lib/three.module.min.js';
  var possibleMemo = null, promesse = null;
  function pref() { try { return localStorage.getItem(CLE); } catch (e) { return null; } }
  A.vue3d = {
    possible: function () {
      if (possibleMemo !== null) return possibleMemo;
      try { var c = doc.createElement('canvas'); possibleMemo = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { possibleMemo = false; }
      return possibleMemo;
    },
    actif: function () { return A.vue3d.possible() && pref() !== '2d'; },
    basculer: function () {
      var on = !A.vue3d.actif(); try { localStorage.setItem(CLE, on ? '3d' : '2d'); } catch (e) {}
      doc.documentElement.classList.toggle('v4-en-2d', !on);
      doc.dispatchEvent(new CustomEvent('atelier-3d', { detail: { actif: on } }));
      A.annoncer && A.annoncer(on ? 'Vue en relief activée.' : 'Vue à plat activée.');
      return on;
    },
    charger: function () {
      if (!promesse) promesse = import(URL3).then(function (T) { return T; });
      return promesse;
    },
    /* palier de qualité commun à la page (une scène qui a dû descendre ne remonte pas) */
    palier: null,
    mesures: []
  };
  doc.documentElement.classList.toggle('v4-en-2d', !A.vue3d.actif());

  /* paliers : densité de pixels, anticrénelage, particules */
  function paliers() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    return [
      { nom: 'haute', pr: dpr, aa: true, part: 1 },
      { nom: 'bonne', pr: Math.min(dpr, 1.25), aa: true, part: 0.8 },
      { nom: 'moyenne', pr: 1, aa: false, part: 0.6 },
      { nom: 'econome', pr: 0.8, aa: false, part: 0.4 },
      { nom: 'basse', pr: 0.66, aa: false, part: 0.25 },
      { nom: 'minimale', pr: 0.5, aa: false, part: 0.15 }
    ];
  }
  function palierDepart() {
    if (A.vue3d.palier == null) try { var m = sessionStorage.getItem('sigma-jeux-3d-palier'); if (m !== null) A.vue3d.palier = +m; } catch (e) {}
    if (A.vue3d.palier != null) return A.vue3d.palier;
    var c = navigator.hardwareConcurrency || 4, mobile = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 600;
    return c <= 2 ? 3 : (mobile || c <= 4) ? 2 : 1;
  }

  /* ---------- textures procédurales (canvas) ---------- */
  function texBois(T, clair) {
    var c = doc.createElement('canvas'); c.width = 512; c.height = 512; var g = c.getContext('2d');
    var base = clair ? ['#c99a6b', '#b8875a', '#d8ad80'] : ['#5a3a28', '#4a2f20', '#6a4632'];
    g.fillStyle = base[0]; g.fillRect(0, 0, 512, 512);
    var r = A.rng(7);
    for (var i = 0; i < 70; i++) { var y = r() * 512, h = 2 + r() * 10; g.fillStyle = r() < 0.5 ? base[1] : base[2]; g.globalAlpha = 0.25 + r() * 0.35; g.beginPath(); g.moveTo(0, y); var ph = r() * 6.283, k = 1 + Math.floor(r() * 3); for (var x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x / 512 * 6.2832 * k + ph) * 4); g.lineTo(512, y + h); g.lineTo(0, y + h); g.fill(); }
    g.globalAlpha = 0.18; g.fillStyle = '#000'; for (var k = 0; k < 6; k++) { var yy = k * 86 + 20; g.fillRect(0, yy, 512, 2); }
    g.globalAlpha = 1;
    var t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.wrapT = T.MirroredRepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function texPierre(T, couleurs) {
    var c = doc.createElement('canvas'); c.width = 256; c.height = 256; var g = c.getContext('2d');
    g.fillStyle = couleurs[0]; g.fillRect(0, 0, 256, 256); var r = A.rng(11);
    for (var i = 0; i < 380; i++) { g.fillStyle = couleurs[1 + (i % (couleurs.length - 1))]; g.globalAlpha = 0.25 + r() * 0.5; var s = 1 + r() * 4; g.beginPath(); g.arc(r() * 256, r() * 256, s, 0, 7); g.fill(); }
    g.globalAlpha = 1; var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t;
  }
  function texHachures(T) {
    var c = doc.createElement('canvas'); c.width = 64; c.height = 64; var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 5;
    for (var k = -64; k < 128; k += 16) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 64, 64); g.stroke(); }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  function texOmbre(T) {
    var c = doc.createElement('canvas'); c.width = 64; c.height = 64; var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c);
  }
  /* ombre douce rectangulaire : bords flous sur les quatre côtés (9 tranches étirées) */
  function texOmbreRect(T) {
    var c = doc.createElement('canvas'); c.width = 128; c.height = 128; var g = c.getContext('2d');
    g.filter = 'blur(10px)'; g.fillStyle = '#000'; g.fillRect(24, 24, 80, 80);
    return new T.CanvasTexture(c);
  }
  A.vue3d.textures = { bois: texBois, pierre: texPierre, hachures: texHachures, ombre: texOmbre, ombreRect: texOmbreRect };
  /* étiquette en texture (pour la 3D seule, ex. graduations vues en caméra de course) */
  A.vue3d.texteTexture = function (T, txt, o) {
    o = o || {}; var c = doc.createElement('canvas'), h = o.h || 96, g = c.getContext('2d');
    g.font = (o.poids || 700) + ' ' + Math.round(h * 0.7) + 'px Outfit, system-ui, sans-serif';
    var w = Math.ceil(g.measureText(txt).width + h * 0.5); c.width = w; c.height = h;
    g = c.getContext('2d'); g.font = (o.poids || 700) + ' ' + Math.round(h * 0.7) + 'px Outfit, system-ui, sans-serif';
    if (o.fond) { g.fillStyle = o.fond; g.beginPath(); if (g.roundRect) g.roundRect(0, 0, w, h, h * 0.25); else g.rect(0, 0, w, h); g.fill(); }
    g.fillStyle = o.couleur || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h * 0.54);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { w: w, h: h }; return t;
  };

  /* ═════ une scène alignée sur un SVG ═════ */
  /* A.vue3d.creer({ hote, svg, construire(T, S), cadre?: 'viewBox' }) → Promise<S>
     S = { T, scene, camera, renderer, S (échelle : 1 unité SVG = S unités 3D), demander(), animer(fn), ... } */
  A.vue3d.creer = function (o) {
    return A.vue3d.charger().then(function (T) {
      if (o.annule && o.annule()) return null;
      var P = paliers(), ip = palierDepart(), Q = P[ip];
      var canvas = doc.createElement('canvas'); canvas.className = 'v4-canvas3d'; canvas.setAttribute('aria-hidden', 'true');
      o.hote.insertBefore(canvas, o.hote.firstChild); o.hote.classList.add('v4-hote3d');
      var renderer;
      try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: Q.aa, alpha: true, powerPreference: 'high-performance' }); }
      catch (e) { canvas.remove(); possibleMemo = false; return null; }
      renderer.setPixelRatio(Q.pr); renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.NoToneMapping;
      var scene = new T.Scene();
      var camera = new T.PerspectiveCamera(o.fov || 32, 1, 0.05, 400);
      var Sx = 0.01;
      /* environnement doux (reflets de l'émail et du métal), calculé une fois */
      var pm = new T.PMREMGenerator(renderer), envS = new T.Scene();
      var cielG = new T.SphereGeometry(10, 16, 12), cielM = new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true });
      var col = []; var pos = cielG.attributes.position; for (var i = 0; i < pos.count; i++) { var y = pos.getY(i) / 10, cc = new T.Color().setHSL(0.6, 0.18, 0.5 + 0.45 * Math.max(0, y)); col.push(cc.r, cc.g, cc.b); }
      cielG.setAttribute('color', new T.Float32BufferAttribute(col, 3)); envS.add(new T.Mesh(cielG, cielM));
      var pan = new T.Mesh(new T.PlaneGeometry(6, 3), new T.MeshBasicMaterial({ color: 0xffffff })); pan.position.set(-4, 6, 4); pan.lookAt(0, 0, 0); envS.add(pan);
      var pan2 = new T.Mesh(new T.PlaneGeometry(4, 2), new T.MeshBasicMaterial({ color: 0xffe2b0 })); pan2.position.set(6, 2, 3); pan2.lookAt(0, 0, 0); envS.add(pan2);
      scene.environment = pm.fromScene(envS, 0.03).texture; pm.dispose(); cielG.dispose();
      var hemi = new T.HemisphereLight(0xffffff, 0x6a5a4e, 1.6); hemi.position.set(0, 0.35, 1); scene.add(hemi);
      var soleil = new T.DirectionalLight(0xfff1dc, 1.1); soleil.position.set(-4, 5, 6); scene.add(soleil); scene.add(soleil.target);
      var S = { T: T, scene: scene, camera: camera, renderer: renderer, canvas: canvas, S: Sx, hemi: hemi, soleil: soleil, palier: function () { return P[ip].nom; }, particulesMax: function () { return Math.round(160 * P[ip].part); } };
      var vivant = true, sale = true, raf = 0, dansBoucle = false, tRendu = 0, anims = [], tDer = 0, durees = [], cooldown = 0, vue = { cx: 0, cy: 0, D: 10, l: 1, h: 1 };
      S.vue = vue;
      /* caméra alignée : le plan z = 0 coïncide avec le dessin SVG */
      S.aligner = function () {
        var r = o.svg.getBoundingClientRect(), m = o.svg.getScreenCTM(); if (!m || r.width < 2 || r.height < 2) return false;
        var hr = o.hote.getBoundingClientRect();
        canvas.style.left = (r.left - hr.left + o.hote.scrollLeft) + 'px'; canvas.style.top = (r.top - hr.top + o.hote.scrollTop) + 'px';
        canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
        var w = Math.round(r.width), h = Math.round(r.height);
        if (canvas.__w !== w || canvas.__h !== h) { renderer.setSize(w, h, false); canvas.__w = w; canvas.__h = h; }
        var a = m.a, ux0 = (r.left - m.e) / a, uy0 = (r.top - m.f) / m.d, uw = r.width / a, uh = r.height / m.d;
        vue.cx = (ux0 + uw / 2) * Sx; vue.cy = -(uy0 + uh / 2) * Sx; vue.l = uw * Sx; vue.h = uh * Sx; vue.ux0 = ux0; vue.uy0 = uy0; vue.uw = uw; vue.uh = uh;
        camera.aspect = r.width / r.height; camera.fov = o.fov || 32;
        vue.D = (vue.h / 2) / Math.tan(camera.fov * Math.PI / 360);
        camera.updateProjectionMatrix();
        if (!S.cameraLibre) { camera.position.set(vue.cx, vue.cy, vue.D); camera.up.set(0, 1, 0); camera.lookAt(vue.cx, vue.cy, 0); }
        sale = true; return true;
      };
      /* projection d'un point 3D (hauteur z) sur le SVG : facteur d'échelle autour du centre de vue */
      S.facteur = function (z) { return vue.D / Math.max(0.01, vue.D - z); };
      S.monde = function (ux, uy) { return { x: ux * Sx, y: -uy * Sx }; };
      S.demander = function () { sale = true; if (!raf && vivant && !dansBoucle) raf = requestAnimationFrame(boucle); };
      /* fn(t ms depuis le début, dt) → true tant que l'animation continue */
      S.animer = function (fn) { anims.push({ fn: fn, t0: null }); S.demander(); };
      S.animations = function () { return anims.length; };
      function boucle(t) {
        raf = 0; if (!vivant) return; dansBoucle = true;
        var dt = tDer ? Math.min(50, t - tDer) : 16.7; tDer = t;
        var continu = anims.length || (sale && tRendu && t - tRendu < 60);
        if (continu) {
          durees.push(anims.length ? dt : t - tRendu); if (durees.length > 12) durees.shift();
          if (durees.length >= 12 && t > cooldown) {
            var moy = durees.reduce(function (x, y) { return x + y; }, 0) / durees.length;
            if (moy > 17.6 && ip < P.length - 1) { ip = Math.min(P.length - 1, ip + (moy > 45 ? 2 : 1)); A.vue3d.palier = ip; try { sessionStorage.setItem('sigma-jeux-3d-palier', ip); } catch (e) {} renderer.setPixelRatio(P[ip].pr); canvas.__w = 0; S.aligner(); durees = []; cooldown = t + 700; if (S.surPalier) S.surPalier(P[ip]); }
          }
        }
        if (anims.length) {
          var encore = [];
          anims.forEach(function (a) { if (a.t0 === null) a.t0 = t; var r2; try { r2 = a.fn(t - a.t0, dt); } catch (e) { r2 = false; } if (r2) encore.push(a); });
          anims = encore; sale = true;
        } else { tDer = 0; if (!continu) durees = []; }
        try { if (S.avantRendu) S.avantRendu(t, dt); } catch (e) {}
        if (sale) { renderer.render(scene, camera); sale = false; tRendu = t; A.vue3d.images = (A.vue3d.images || 0) + 1; }
        dansBoucle = false;
        if (anims.length || S.continu || sale) raf = requestAnimationFrame(boucle);
      }
      var ro = window.ResizeObserver ? new ResizeObserver(function () { S.aligner(); S.demander(); }) : null;
      if (ro) ro.observe(o.svg);
      function surResize() { S.aligner(); S.demander(); }
      window.addEventListener('resize', surResize);
      window.addEventListener('scroll', surResize, { passive: true });
      S.detruire = function () {
        vivant = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); window.removeEventListener('resize', surResize); window.removeEventListener('scroll', surResize);
        scene.traverse(function (x) { if (x.geometry) x.geometry.dispose(); if (x.material) [].concat(x.material).forEach(function (m) { for (var k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); });
        renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} canvas.remove(); o.hote.classList.remove('v4-hote3d');
      };
      S.vivant = function () { return vivant; };
      /* particules (instanciées) : gerbe(x, y, z, { n, couleurs, force, duree, gravite, taille, vers }) */
      var NP = 220, pGeo = new T.BoxGeometry(1, 1, 0.25), pMat = new T.MeshLambertMaterial(), pIm = new T.InstancedMesh(pGeo, pMat, NP);
      pIm.instanceMatrix.setUsage(T.DynamicDrawUsage); pIm.count = 0; pIm.frustumCulled = false; scene.add(pIm);
      var parts = [], mtx = new T.Matrix4(), q = new T.Quaternion(), e3 = new T.Euler(), v3 = new T.Vector3(), sc3 = new T.Vector3(), coul = new T.Color();
      pIm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(NP * 3), 3);
      var actifP = false;
      S.gerbe = function (x, y, z, opt) {
        if (A.reduit) return;
        opt = opt || {}; var n = Math.min(Math.round((opt.n || 24) * P[ip].part) + 2, NP), cs = opt.couleurs || ['#e8c766'], f = opt.force || 1;
        for (var i = 0; i < n; i++) {
          if (parts.length >= NP) parts.shift();
          var a = Math.random() * Math.PI * 2, el = (opt.vers || 0.6) + Math.random() * 0.8;
          parts.push({ x: x, y: y, z: z, vx: Math.cos(a) * f * (0.4 + Math.random()) * 1.2, vy: Math.sin(a) * f * (0.4 + Math.random()) * 1.2, vz: el * f * 2.2, rx: Math.random() * 6, ry: Math.random() * 6, vr: (Math.random() - 0.5) * 12,
            s: (opt.taille || 0.06) * (0.6 + Math.random() * 0.8), c: cs[i % cs.length], t: 0, d: (opt.duree || 900) * (0.7 + Math.random() * 0.6), g: opt.gravite == null ? 9 : opt.gravite });
        }
        if (!actifP) { actifP = true; S.animer(pasParticules); }
      };
      function pasParticules(t, dt) {
        var s = dt / 1000, k = 0;
        parts = parts.filter(function (p) { p.t += dt; return p.t < p.d; });
        parts.forEach(function (p) {
          p.vz -= p.g * s; p.x += p.vx * s; p.y += p.vy * s; p.z += p.vz * s; p.rx += p.vr * s; p.ry += p.vr * 0.7 * s;
          if (p.z < 0.01 && p.g > 0) { p.z = 0.01; p.vz *= -0.35; p.vx *= 0.6; p.vy *= 0.6; }
          var f = 1 - Math.pow(p.t / p.d, 3);
          e3.set(p.rx, p.ry, 0); q.setFromEuler(e3); v3.set(p.x, p.y, p.z); sc3.set(p.s * f, p.s * f, p.s * f);
          mtx.compose(v3, q, sc3); pIm.setMatrixAt(k, mtx); coul.set(p.c); pIm.setColorAt(k, coul); k++;
        });
        pIm.count = k; pIm.instanceMatrix.needsUpdate = true; if (pIm.instanceColor) pIm.instanceColor.needsUpdate = true;
        if (!k) { actifP = false; return false; }
        return true;
      }
      /* secousse de caméra */
      S.secouer = function (amp, ms) {
        if (A.reduit) return; var c0 = null;
        S.animer(function (t) { if (S.cameraLibre) return t < ms; if (!c0) c0 = camera.position.clone(); var f = 1 - t / ms; if (f <= 0) { camera.position.copy(c0); return false; }
          camera.position.set(c0.x + (Math.random() - 0.5) * amp * f, c0.y + (Math.random() - 0.5) * amp * f, c0.z); return true; });
      };
      S.couleurCSS = function (nom, defaut) { var v = getComputedStyle(o.svg).getPropertyValue(nom).trim(); return v || defaut; };
      S.clair = function () { return doc.documentElement.getAttribute('data-theme') === 'light'; };
      o.construire(T, S);
      S.aligner();
      /* compilation des shaders dès la création : pas d'à-coup au premier mouvement */
      try { if (S.avantCompiler) S.avantCompiler(true); renderer.compile(scene, camera); if (S.avantCompiler) S.avantCompiler(false); } catch (e) {}
      S.demander();
      A.vue3d.derniere = S;
      return S;
    }).catch(function (e) { if (window.console) console.warn('Vue 3D indisponible, vue 2D gardée :', e && e.message); return null; });
  };
})();
