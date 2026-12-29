// Estratégia: rede primeiro, cache como reserva.
// Com internet, o app abre sempre na versão publicada mais nova.
// Sem internet (ou com sinal muito lento), abre a última versão guardada.
const PREFIXO = 'shape-hero-';
const CACHE_NAME = `${PREFIXO}v7`;
// Desenhos não mudam: ficam num cache próprio e saem dele sem consultar a rede.
const CACHE_DESENHOS = `${PREFIXO}desenhos-v1`;
const ESPERA_MAXIMA_MS = 3000;
// tests/publicacao.test.js confere se nenhum arquivo ficou de fora.
const ASSETS = [
  './',
  'index.html',
  'style.css',
  'manifest.json',
  'app.js',
  'dados/armazenamento.js',
  'dados/estado.js',
  'regras/agua.js',
  'regras/alimentos.js',
  'regras/backup.js',
  'regras/datas.js',
  'regras/dia.js',
  'regras/evolucao.js',
  'regras/exercicios.js',
  'regras/importar.js',
  'regras/limitacoes.js',
  'regras/medidas.js',
  'regras/numeros.js',
  'regras/nutricao.js',
  'regras/pares.js',
  'regras/perfil.js',
  'regras/planos.js',
  'regras/porte.js',
  'regras/progresso.js',
  'regras/tabela-de-alimentos.js',
  'regras/treino.js',
  'telas/agua.js',
  'telas/ajustes.js',
  'telas/base.js',
  'telas/biblioteca.js',
  'telas/cadastro.js',
  'telas/comemoracao.js',
  'telas/comida.js',
  'telas/desenho-do-heroi.js',
  'telas/desenhos-de-comida.js',
  'telas/editor.js',
  'telas/evolucao.js',
  'telas/formatos.js',
  'telas/grafico.js',
  'telas/heroi.js',
  'telas/inicio.js',
  'telas/medidas.js',
  'telas/metas.js',
  'telas/navegacao.js',
  'telas/nutricao.js',
  'telas/plano.js',
  'telas/termos.js',
  'telas/treino.js',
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
          .filter((key) => key.startsWith(PREFIXO) && ![CACHE_NAME, CACHE_DESENHOS].includes(key))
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

async function buscarDesenho(request) {
  const cache = await caches.open(CACHE_DESENHOS);
  const guardado = await cache.match(request);
  if (guardado) return guardado;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

/** Baixa os que faltam, poucos por vez. Se a internet cair, continua na próxima abertura. */
async function guardarDesenhos(caminhos) {
  const cache = await caches.open(CACHE_DESENHOS);
  const guardados = new Set((await cache.keys()).map((r) => r.url));
  const faltam = caminhos.map((c) => new URL(c, self.registration.scope).href).filter((url) => !guardados.has(url));
  while (faltam.length) await cache.addAll(faltam.splice(0, 8));
}

self.addEventListener('message', (event) => {
  if (event.data?.tipo === 'guardar-desenhos') {
    event.waitUntil(guardarDesenhos(event.data.caminhos).catch(() => undefined));
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  if (request.url.startsWith(`${self.registration.scope}desenhos/`)) {
    event.respondWith(buscarDesenho(request));
    return;
  }

  const rede = buscarNaRede(request);
  event.respondWith(responder(request, rede));
  // Se o cache respondeu antes, ainda assim termina de baixar a versão nova.
  event.waitUntil(rede.catch(() => undefined));
});
