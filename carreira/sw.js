// Funciona sem internet depois da primeira visita. Escudos e bandeiras entram no cache quando aparecem.
const VERSAO = 'estrelato-v18';
const ESSENCIAIS = ['./', 'index.html', 'estilo.css', 'ui.js', 'motor.js', 'dados.js', 'eventos.js', 'manifest.webmanifest',
  'escudos/indice.json', 'escudos/cores.json', 'trofeus/indice.json', 'fontes/archivo.woff2', 'icones/icone.svg', 'icones/icone-192.png'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ESSENCIAIS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const ehCodigo = /\.(js|css|html|json|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (ehCodigo) {
    // Código: rede primeiro, para receber atualizações; cache se estiver offline.
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSAO).then((k) => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
  } else {
    e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSAO).then((k) => k.put(e.request, c)); } return r; })));
  }
});
