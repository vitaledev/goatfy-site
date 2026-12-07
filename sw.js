/*
 * Cache do mascote 3D (pedido de Agnaldo, 06/12/2026).
 * O GitHub Pages não deixa configurar cabeçalhos de cache, então o navegador guarda o modelo
 * e o decodificador Draco aqui (Cache Storage) e nas próximas visitas não baixa de novo.
 * Cache primeiro para /models/, /draco/ e, desde 07/12/2026, /tunel/ (miniaturas da capa da História) e as logos de
 * /portfolio/marcas/: a home baixa tudo isso no carregamento inicial e a capa da História abre sem rede.
 * Ao trocar o modelo ou as miniaturas, aumente VERSAO.
 */
const VERSAO = 'goatfy-3d-v6';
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
  const guardar = ['models/', 'draco/', 'tunel/', 'portfolio/marcas/'].some((p) => url.pathname.startsWith(BASE + p));
  if (!guardar) return;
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
