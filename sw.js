/*
 * Cache do mascote 3D (pedido de Agnaldo, 06/12/2026).
 * O GitHub Pages não deixa configurar cabeçalhos de cache, então o navegador guarda o modelo
 * e o decodificador Draco aqui (Cache Storage) e nas próximas visitas não baixa de novo.
 * Cache primeiro, só para /models/ e /draco/. Ao trocar o modelo, aumente VERSAO.
 */
const VERSAO = 'goatfy-3d-v5';
const BASE = new URL('./', self.location).pathname; // pasta onde o sw.js está (respeita o prefixo /goatfy-site/)
const ARQUIVOS = [
  'models/goatfy-animado.glb',
  'draco/draco_wasm_wrapper.js',
  'draco/draco_decoder.wasm',
  'brand/goatfy-mascote.webp',
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches
      .open(VERSAO)
      .then((cache) => cache.addAll(ARQUIVOS.map((a) => BASE + a)))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('goatfy-3d-') && n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  const req = evento.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(BASE + 'models/') && !url.pathname.startsWith(BASE + 'draco/')) return;
  evento.respondWith(
    caches.open(VERSAO).then((cache) =>
      cache.match(req).then(
        (guardado) =>
          guardado ||
          fetch(req).then((resp) => {
            if (resp.ok) cache.put(req, resp.clone());
            return resp;
          }),
      ),
    ),
  );
});
