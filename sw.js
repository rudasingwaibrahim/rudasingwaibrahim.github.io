---
layout: null
sitemap: false
---
/* Σ Sigma — service worker (site et application Android). Révision 4 (lot F6 « Hors connexion maîtrisé » ; lot C6 : versions alignées, ressources.css).
   - pages HTML : réseau d'abord (délai court), puis copie locale, puis page hors connexion (/offline/) ;
   - CSS, JS, images, index de recherche : copie locale immédiate, mise à jour en arrière-plan ;
   - PDF : réseau d'abord (un PDF corrigé est donc toujours récupéré), copie gardée pour la relecture
     hors connexion si sa taille reste raisonnable (plafond par fichier et en nombre de fichiers) ;
   - chapitres gardés par l'élève (bouton « Garder ce chapitre hors connexion », assets/js/sigma-horsligne.js) :
     un cache par chapitre, « sigma-garde:<adresse> », jamais supprimé par une mise à jour ; ses copies sont
     rafraîchies quand l'élève rouvre ces fichiers avec le réseau ; les téléchargements de ce bouton portent
     l'en-tête « X-Sigma-Garde » et ne sont pas rangés une seconde fois ici ;
   - jamais interceptés : les requêtes vers d'autres sites (GeoGebra, Basthon, polices, statistiques…),
     Python dans le navigateur (/assets/pyodide/, laissé au cache du navigateur), les requêtes partielles.
   Caches : « sigma-static-r4-<date> » (pré-chargement, propre à chaque publication) ; « sigma-res-v1 »
   (vignettes, polices KaTeX, quiz… rangés au fil des visites : conservés d'une version à l'autre, défaut m4) ;
   « sigma-pages-v2 » et « sigma-pdf-v2 » (conservés) ; « sigma-garde:… » (choix de l'élève, conservés).
   À l'activation d'une nouvelle version, les fichiers non pré-chargés de l'ancien cache de pré-chargement
   sont d'abord recopiés dans « sigma-res-v1 », puis l'ancien cache est supprimé : une page gardée par
   l'ancienne version garde ses vignettes et ses polices. La nouvelle version ne s'active que lorsque
   l'élève touche « Actualiser ». */
const REVISION = 'r4';
const VERSION = '{{ site.time | date: "%Y%m%d%H%M%S" }}';
const STATIC = 'sigma-static-' + REVISION + '-' + VERSION;
const RES = 'sigma-res-v1';              // ressources rangées au fil des visites : conservées d'une version à l'autre
const PAGES = 'sigma-pages-v2';          // pages déjà vues : conservées d'une version à l'autre (réseau d'abord)
const PDFS = 'sigma-pdf-v2';
const GARDE = 'sigma-garde:';            // un cache par chapitre gardé par l'élève
const PAGES_MAX = 150;
const RES_MAX = 400;
const PDF_MAX_FILES = 40;
const PDF_MAX_BYTES = 8 * 1024 * 1024;   // un PDF plus lourd n'est pas gardé automatiquement
// Versions ?v= identiques à celles de _layouts/default.html et des gabarits de chapitre et de classe (à modifier ensemble).
const PRECACHE = ['/', '/offline/', '/assets/css/fonts.css?v=2', '/assets/css/jetons.css?v=3', '/assets/css/style.css?v=13',
  '/assets/css/composants.css?v=1', '/assets/css/affichage.css?v=1', '/assets/js/sigma-affichage.js?v=1', '/assets/js/sigma-memoire.js?v=4', '/assets/js/sigma-memoire.js?v=2', '/assets/js/sigma.js?v=7', '/assets/js/sigma-assistant.js?v=5', '/assets/css/assistant.css?v=3', '/assets/js/sigma-recherche.js?v=1',
  '/assets/css/chapitre.css?v=3', '/assets/js/sigma-parcours.js?v=2', '/assets/js/sigma-horsligne.js?v=3', '/assets/css/guide.css?v=2', '/assets/js/sigma-guide.js?v=2', '/assets/css/echelle.css?v=2',
  '/assets/css/classe.css?v=5', '/assets/js/sigma-classe.js?v=3',
  '/assets/css/accueil.css?v=4', '/assets/css/ma-classe.css?v=1', '/assets/js/accueil-ciel.js?v=2', '/assets/js/quiz.js?v=12',
  '/assets/js/encouragements.js?v=3', '/assets/css/encouragements.css?v=3', '/assets/css/ressources.css?v=1',
  '/assets/css/en-ligne.css?v=2', '/assets/js/en-ligne.js?v=3',
  '/assets/js/atelier.js?v=6', '/assets/js/carnet.js?v=1', '/assets/css/atelier.css?v=4', '/assets/css/carnet.css?v=2',
  '/reviser/', '/assets/js/sigma-revision.js?v=1', '/assets/js/sigma-qr.js?v=1',
  '/assets/fonts/outfit/outfit-latin-400-normal.woff2', '/assets/fonts/outfit/outfit-latin-500-normal.woff2',
  '/assets/fonts/outfit/outfit-latin-600-normal.woff2', '/assets/fonts/outfit/outfit-latin-700-normal.woff2',
  '/assets/fonts/outfit/outfit-latin-800-normal.woff2',
  '/assets/images/favicon.svg', '/assets/images/icon-192.png', '/manifest.webmanifest'];
const PRECACHE_PATHS = new Set(PRECACHE.map((u) => new URL(u, self.location.origin).pathname));
const OPTS = { ignoreSearch: true, ignoreVary: true };

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(STATIC).then((c) => Promise.all(PRECACHE.map((u) => c.add(u).catch(() => null)))));
});

/* Recopie dans RES les fichiers rangés au fil des visites par une ancienne version (vignettes, polices KaTeX…). */
async function recopier(oldName, res) {
  const old = await caches.open(oldName);
  for (const req of await old.keys()) {
    if (PRECACHE_PATHS.has(new URL(req.url).pathname)) continue;
    if (await res.match(req)) continue;
    const r = await old.match(req);
    if (r) await res.put(req, r).catch(() => {});
  }
}
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    const res = await caches.open(RES);
    for (const k of keys) {
      if (!k.startsWith('sigma-') || k === STATIC || k === RES || k === PAGES || k === PDFS) continue;
      if (k.startsWith(GARDE) && !k.includes('#')) continue;      // choix de l'élève : jamais supprimé ici
      if (k.startsWith('sigma-static-')) await recopier(k, res).catch(() => {});
      await caches.delete(k);
    }
    await trim(RES, RES_MAX);
    await self.clients.claim();
  })());
});
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }

async function trim(name, max) {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

/* Copie fraîche d'un fichier dans les chapitres gardés qui le contiennent (clé : chemin sans ?v=). */
async function majGarde(url, res) {
  const path = new URL(url).pathname;
  const noms = (await caches.keys()).filter((k) => k.startsWith(GARDE) && !k.includes('#'));
  for (const k of noms) {
    const c = await caches.open(k);
    if (await c.match(path, { ignoreVary: true })) await c.put(path, res.clone());
  }
}

async function keepPdf(c, url, res) {
  const len = Number(res.headers.get('content-length') || 0);
  if (len > PDF_MAX_BYTES) return;
  const blob = await res.blob();
  if (blob.size > PDF_MAX_BYTES) return;
  const key = new URL(url).origin + new URL(url).pathname;   // sans ?v= : une seule copie par document
  await c.put(key, new Response(blob, { headers: { 'Content-Type': 'application/pdf' } }));
  await trim(PDFS, PDF_MAX_FILES);
}

async function pdf(e) {
  const req = e.request;
  const c = await caches.open(PDFS);
  try {
    const res = await Promise.race([fetch(req), timeout(8000)]);
    if (res && res.ok && res.status === 200) {
      e.waitUntil(keepPdf(c, req.url, res.clone()).catch(() => {}));
      e.waitUntil(majGarde(req.url, res.clone()).catch(() => {}));
    }
    return res;
  } catch (err) {
    return (await c.match(req.url, OPTS)) || (await caches.match(req.url, OPTS)) || (await caches.match('/offline/')) || Response.error();
  }
}

async function page(e) {
  const req = e.request;
  const c = await caches.open(PAGES);
  try {
    const res = await Promise.race([fetch(req), timeout(4000)]);
    if (res && res.ok && res.status === 200 && !res.redirected) {
      e.waitUntil(c.put(req, res.clone()).then(() => trim(PAGES, PAGES_MAX)).catch(() => {}));
      e.waitUntil(majGarde(req.url, res.clone()).catch(() => {}));
    }
    return res;
  } catch (err) {
    return (await c.match(req, { ignoreVary: true })) || (await caches.match(req, { ignoreVary: true })) || (await caches.match(req, OPTS))
      || (await caches.match('/offline/')) || Response.error();
  }
}

let puts = 0;
async function swr(e, url) {
  const req = e.request;
  const name = PRECACHE_PATHS.has(url.pathname) ? STATIC : RES;
  const hit = (await caches.match(req, { ignoreVary: true }));
  const net = fetch(req).then((res) => {
    if (res && res.ok && res.status === 200) {
      const a = res.clone(), b = res.clone();
      caches.open(name).then((c) => c.put(req, a)).then(() => { if (name === RES && ++puts % 25 === 0) return trim(RES, RES_MAX); }).catch(() => {});
      majGarde(req.url, b).catch(() => {});
    }
    return res;
  }).catch(() => null);
  if (hit) { e.waitUntil(net); return hit; }
  // Hors connexion, une page gardée d'une version précédente demande encore ses anciens ?v= : on sert la copie courante du même fichier.
  return (await net) || (await caches.match(req, OPTS)) || Response.error();
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;                 // GeoGebra, Basthon, GoatCounter…
  if (req.headers.has('range')) return;
  if (req.headers.has('x-sigma-garde')) return;               // téléchargement d'un chapitre gardé : rangé par la page elle-même
  if (url.pathname.startsWith('/assets/pyodide/')) return;    // Python : gros fichiers, cache du navigateur
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/.well-known/')) return;
  if (url.pathname.endsWith('.pdf')) { e.respondWith(pdf(e)); return; }
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) { e.respondWith(page(e)); return; }
  if (/\.(css|js|mjs|json|svg|png|webp|jpg|jpeg|gif|ico|woff2?|webmanifest)$/.test(url.pathname)) { e.respondWith(swr(e, url)); return; }
});
