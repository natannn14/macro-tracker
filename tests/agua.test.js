import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GOLE, META_DE_AGUA, corrigirGole, encaixar, mudarMetaDeAgua, registrarAgua, tirarGole } from '../frontend/regras/agua.js';
import { metaDeAgua } from '../frontend/regras/nutricao.js';
import { HOJE, novoPerfil } from './ajudantes.js';

const beber = (u, litros, hora) => registrarAgua(u, litros, HOJE, hora).usuario;

test('guarda cada registro, sem arredondar 250 ml', () => {
    const u = beber(beber(novoPerfil(), 0.25, '08:00'), 0.5, '09:00');
    assert.equal(u.water, 0.75);
    assert.deepEqual(u.goles, [{ hora: '08:00', litros: 0.25 }, { hora: '09:00', litros: 0.5 }]);
});

test('tirar não mexe no XP nem deixa a missão pagar de novo', () => {
    const cheia = beber(novoPerfil({ water: 2.5 }), 0.5);
    const menos = tirarGole(cheia, cheia.goles[0]);
    assert.deepEqual([menos.water, menos.goles.length, menos.xpTotal], [2.5, 0, 15]);
    assert.equal(beber(menos, 0.5).xpTotal, 15);
    assert.equal(tirarGole(menos, cheia.goles[0]), menos); // já saiu
});

test('corrigir muda só aquele registro, mantém a hora e pode cumprir a missão', () => {
    const u = beber(beber(novoPerfil(), 0.2, '08:00'), 0.2, '09:00');
    const { usuario, concluidas } = corrigirGole(u, u.goles[0], 1.5);
    assert.deepEqual(usuario.goles, [{ hora: '08:00', litros: 1.5 }, { hora: '09:00', litros: 0.2 }]);
    assert.equal(usuario.water, 1.7);
    assert.deepEqual(concluidas, []);
    const perto = beber(usuario, 0.5); // 2,2 L de 3 L: falta pouco para os 80%
    assert.deepEqual(corrigirGole(perto, perto.goles[2], 0.75).concluidas.map((m) => m.id), ['hidratar']);
    assert.equal(corrigirGole(u, { hora: '08:00', litros: 0.2 }, 1).usuario, u); // registro de outro dia
});

test('a meta ajustada vale para a missão e fica dentro dos limites', () => {
    const u = beber(novoPerfil(), 1);
    const { usuario, concluidas } = mudarMetaDeAgua(u, 1.25);
    assert.equal(usuario.metaAgua, 1.25);
    assert.deepEqual(concluidas.map((m) => m.id), ['hidratar']);
    assert.deepEqual([0, 2.6, 99].map((litros) => mudarMetaDeAgua(u, litros).usuario.metaAgua), [1, 2.5, 6]);
});

test('sugestão pelo peso tem teto', () => {
    assert.deepEqual([50, 75, 300].map(metaDeAgua), [2, 3, 6]);
});

test('encaixar cai sempre num passo válido, sem sobra de casas decimais', () => {
    assert.deepEqual([0, 0.33, 0.7, 9].map((litros) => encaixar(litros, GOLE)), [0.05, 0.35, 0.7, 1.5]);
    let litros = GOLE.min;
    for (let i = 0; i < 40; i++) litros = encaixar(litros + GOLE.passo, GOLE);
    assert.equal(litros, GOLE.max);
    assert.equal(encaixar(2.72, META_DE_AGUA), 2.75);
});
