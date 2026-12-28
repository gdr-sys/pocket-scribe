/* Pocket Scribe, copia locale per l'uso senza internet. Cambia VERSIONE a ogni rilascio. */
const VERSIONE = 'ps-2';
const FILE = ["./","css/base.css","css/caratteri.css","css/famiglia.css","css/scribe.css","js/app.js","js/blocchi.js","js/dati.js","js/drive.js","js/markdown.js","js/pagine.js","js/qrcode.js","js/raccolta.js","js/scene.js","js/stile.js","assets/fonts/alegreya-500-latin-67aff4.woff2","assets/fonts/alegreya-500-latin-ext-1cb89f.woff2","assets/fonts/alegreya-sans-400-latin-634389.woff2","assets/fonts/alegreya-sans-400-latin-ext-a10220.woff2","assets/fonts/alegreya-sans-400i-latin-034fe9.woff2","assets/fonts/alegreya-sans-700-latin-ext-59dba5.woff2","assets/fonts/alegreya-sans-700-latin-f8d8d1.woff2","assets/fonts/caveat-latin-600-normal.woff2","assets/fonts/chakra-petch-latin-600-normal.woff2","assets/fonts/cinzel-latin-700-normal.woff2","assets/fonts/cormorant-garamond-latin-600-normal.woff2","assets/fonts/figtree-400-latin-3c512d.woff2","assets/fonts/figtree-400-latin-ext-467cc9.woff2","assets/fonts/figtree-400i-latin-e8e776.woff2","assets/fonts/figtree-400i-latin-ext-6bec9b.woff2","assets/fonts/gloock-400-latin-d8b731.woff2","assets/fonts/gloock-400-latin-ext-2fbf99.woff2","assets/fonts/grenze-gotisch-latin-600-normal.woff2","assets/fonts/im-fell-english-latin-400-normal.woff2","assets/fonts/michroma-latin-400-normal.woff2","assets/fonts/rye-latin-400-normal.woff2","assets/fonts/special-elite-latin-400-normal.woff2","assets/fonts/uncial-antiqua-latin-400-normal.woff2","icons/famiglia/bestiary.svg","icons/famiglia/gm.svg","icons/famiglia/grimoire.svg","icons/famiglia/hero.svg","icons/famiglia/inventory.svg","icons/favicon.svg","manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSIONE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Prima la rete, così gli aggiornamenti arrivano subito; la copia locale solo senza connessione
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && !r.redirected) { const copia = r.clone(); caches.open(VERSIONE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
