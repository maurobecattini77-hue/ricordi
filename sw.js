// La pagina di Ricordi resta nel telefono, cosi' si apre subito; appena c'e' una versione nuova la prende.
const NOME = 'ricordi-pagina-17';
const PEZZI = ['./', 'app.js', 'stile.css', 'manifest.webmanifest', 'ricordi-192.png', 'font/fraunces.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(NOME).then(c => c.addAll(PEZZI.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('ricordi-pagina-') && k !== NOME) await caches.delete(k);
  await self.clients.claim();
})()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  const chiave = e.request.mode === 'navigate' ? new URL('./', location).href : u.origin + u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(NOME), vecchia = await c.match(chiave);
    const rete = fetch(e.request.mode === 'navigate' ? chiave : e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(chiave, r.clone()); return r; });
    if (!vecchia) return rete;
    rete.catch(() => {});
    return Promise.race([rete.catch(() => vecchia.clone()), new Promise(ok => setTimeout(() => ok(vecchia.clone()), 2500))]);
  })());
});
