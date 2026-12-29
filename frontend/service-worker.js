// Estratégia: rede primeiro, cache como reserva.
// Com internet, o app abre sempre na versão publicada mais nova.
// Sem internet (ou com sinal muito lento), abre a última versão guardada.
const PREFIXO = 'shape-hero-';
const CACHE_NAME = `${PREFIXO}v1`;
const ESPERA_MAXIMA_MS = 3000;
const ASSETS = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'regras.js',
  'treino.js',
  'tela.js',
  'tela-treino.js',
  'evolucao.js',
  'tela-evolucao.js',
  'manifest.json',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'fonts/archivo-400.woff2',
  'fonts/archivo-700.woff2',
  'fonts/archivo-900.woff2',
  'fonts/space-mono-400.woff2',
  'fonts/space-mono-700.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' })))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        // Só os caches deste app: outro site no mesmo domínio pode ter os dele.
        keys
          .filter((key) => key.startsWith(PREFIXO) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

async function buscarNaRede(request) {
  // 'no-cache' faz o navegador confirmar com o servidor se o arquivo mudou.
  const response = await fetch(request, { cache: 'no-cache' });
  if (response.ok) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }
  return response;
}

async function buscarNoCache(request) {
  const cache = await caches.open(CACHE_NAME);
  const guardado = await cache.match(request, { ignoreSearch: true });
  if (guardado) return guardado;
  return request.mode === 'navigate' ? cache.match('index.html') : undefined;
}

async function responder(request, rede) {
  const espera = new Promise((resolve) => setTimeout(resolve, ESPERA_MAXIMA_MS));
  // Falha de rede ou demora demais: os dois casos caem no cache.
  const response = await Promise.race([rede.catch(() => undefined), espera]);
  return response || (await buscarNoCache(request)) || rede;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  const rede = buscarNaRede(request);
  event.respondWith(responder(request, rede));
  // Se o cache respondeu antes, ainda assim termina de baixar a versão nova.
  event.waitUntil(rede.catch(() => undefined));
});
