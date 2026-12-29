import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const FRONTEND = new URL('../frontend/', import.meta.url);
const texto = (caminho) => readFileSync(new URL(caminho, FRONTEND), 'utf8');
const arquivos = readdirSync(FRONTEND, { recursive: true }).map((c) => c.replaceAll('\\', '/'));

test('o service worker guarda tudo o que o app precisa para abrir sem internet', () => {
    const lista = texto('service-worker.js').match(/const ASSETS = \[([^\]]+)\]/)[1];
    const guardados = [...lista.matchAll(/'([^']+)'/g)].map(([, caminho]) => caminho);
    const necessarios = arquivos.filter((c) => /\.(js|css|html|woff2)$/.test(c) && c !== 'service-worker.js');
    assert.deepEqual(necessarios.filter((c) => !guardados.includes(c)), [], 'faltam na lista ASSETS');
    assert.deepEqual(guardados.filter((c) => !existsSync(new URL(c, FRONTEND))), [], 'não existem mais');
});

test('regras não conhecem dados nem telas, e dados não conhecem telas', () => {
    const importa = (pasta, proibida) => arquivos
        .filter((c) => c.startsWith(`${pasta}/`) && c.endsWith('.js') && texto(c).includes(`'../${proibida}/`));
    assert.deepEqual([...importa('regras', 'dados'), ...importa('regras', 'telas'), ...importa('dados', 'telas')], []);
});

test('o deploy carimba a versão do service worker, para cada publicação ser um pacote novo', () => {
    const fluxo = readFileSync(new URL('../.github/workflows/publicar.yml', import.meta.url), 'utf8');
    assert.match(texto('service-worker.js'), /const VERSAO = '__VERSAO__';/);
    assert.match(fluxo, /sed -i "s\/'__VERSAO__'\//);
});
