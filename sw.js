// Il gioco resta sul dispositivo e funziona anche senza internet.
// Una versione nuova si scarica intera in disparte: se manca anche un solo file, resta quella di prima.
// I salvataggi non stanno qui: un aggiornamento non li tocca.
const N = 'mattonia-afd5e5045c', F = ["album.js", "atmosfera.js", "cantiere.js", "catalogo.js", "citta.js", "comune.js", "corpi.js", "dati.js", "deposito.js", "edifici.js", "edifici10.js", "edifici2.js", "edifici3.js", "edifici4.js", "edifici5.js", "edifici6.js", "edifici7.js", "edifici8.js", "edifici9.js", "esempio.js", "eventi.js", "fredoka.woff2", "gioco.js", "icona-180.png", "icona-192.png", "icona-512.png", "index.html", "interni.js", "manifest.webmanifest", "mezzi.js", "mondo.js", "motore.js", "pezzi.json", "precisione.js", "quartieri.js", "richieste.js", "salite.js", "sblocchi.js", "spettacoli.js", "strade.js", "suono.js", "three.js", "vita.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(c => c.addAll(['./', ...F].map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('message', e => { if (e.data === 'entra') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mattonia-') && x !== N).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return; e.respondWith(caches.open(N).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
