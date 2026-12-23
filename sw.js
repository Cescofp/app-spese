// App spese: apertura senza internet. Conserva solo i file dell'app, mai i dati.
// Con internet prende sempre la versione nuova; senza internet usa l'ultima vista.
const CASSETTO = 'app-spese', FILE = ['./', 'manifest.webmanifest', 'icona-180.png', 'icona-192.png', 'icona-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CASSETTO).then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method !== 'GET' || new URL(q.url).origin !== self.location.origin) return; // GitHub non passa da qui
  const chiave = q.mode === 'navigate' ? './' : q;
  e.respondWith((async () => {
    const c = await caches.open(CASSETTO), vecchia = await c.match(chiave);
    const rete = fetch(q, { cache: 'no-cache' }).then((r) => { if (r.ok && !r.redirected) e.waitUntil(c.put(chiave, r.clone())); return r; });
    if (!vecchia) return rete;
    const tardi = new Promise((ok) => setTimeout(() => ok(vecchia), 4000));
    return Promise.race([rete.then((r) => (r.ok ? r : vecchia), () => vecchia), tardi]);
  })());
});
