// Cada versão publicada é um pacote fechado: o app abre inteiro do cache, sem misturar arquivos de duas versões.
// A versão nova é baixada em segundo plano e entra na próxima abertura (veja app.js).
// No computador, sem o número do deploy, vale a rede primeiro, para ver as mudanças na hora.
const PREFIXO = 'shape-hero-';
const VERSAO = '__VERSAO__'; // o deploy troca pelo número do commit (.github/workflows/publicar.yml)
const PUBLICADO = !VERSAO.startsWith('__');
const CACHE_NAME = `${PREFIXO}${VERSAO}`;
// Desenhos não mudam: ficam num cache próprio e saem dele sem consultar a rede.
const CACHE_DESENHOS = `${PREFIXO}desenhos-v1`;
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
  'telas/resgate.js',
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

async function buscarNoCache(request) {
  const cache = await caches.open(CACHE_NAME);
  const guardado = await cache.match(request, { ignoreSearch: true });
  if (guardado) return guardado;
  return request.mode === 'navigate' ? cache.match('index.html') : undefined;
}

const doPacote = async (request) => (await buscarNoCache(request)) || fetch(request);

// 'no-cache' faz o navegador confirmar com o servidor se o arquivo mudou.
const daRede = (request) => fetch(request, { cache: 'no-cache' }).catch(() => buscarNoCache(request));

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
  if (event.data?.tipo === 'atualizar') self.skipWaiting();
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

  event.respondWith(PUBLICADO ? doPacote(request) : daRede(request));
});
