import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import {
    EXERCICIOS,
    TIPOS,
    buscarExercicios,
    dadosDoExercicio,
    desenhoDoExercicio,
    fichaDoExercicio,
    mesmoNome,
} from '../frontend/regras/exercicios.js';

test('todo exercício tem ficha completa e tipo conhecido', () => {
    for (const { nome, tipo } of EXERCICIOS) {
        const ficha = fichaDoExercicio(nome);
        assert.equal(ficha.passos.length, 3, nome);
        assert.ok([...ficha.passos, ficha.verbo, ficha.erro, ficha.correcao].every(Boolean), nome);
        assert.ok(TIPOS[tipo], nome);
    }
});

test('todo desenho citado existe, nos dois quadros', () => {
    for (const { nome, desenho } of EXERCICIOS) {
        if (!desenho) continue;
        for (const quadro of [1, 2]) {
            const caminho = desenhoDoExercicio(nome, quadro);
            assert.ok(existsSync(new URL(`../frontend/${caminho}`, import.meta.url)), `${nome}: ${caminho}`);
        }
    }
});

test('exercício criado por você não tem ficha nem desenho', () => {
    assert.equal(fichaDoExercicio('Puxada do Zé'), null);
    assert.equal(desenhoDoExercicio('Puxada do Zé'), null);
    assert.equal(dadosDoExercicio('Puxada do Zé').series, 3);
});

test('busca ignora acento e ordem, e combina com os filtros', () => {
    const nomes = (filtro) => buscarExercicios(EXERCICIOS, filtro).map((e) => e.nome);
    assert.ok(nomes({ texto: 'triceps' }).includes('Tríceps corda'));
    assert.ok(nomes({ texto: 'halteres supino' }).includes('Supino com halteres'));
    assert.deepEqual(nomes({ texto: 'rosca alt' }), ['Rosca alternada']);
    assert.ok(buscarExercicios(EXERCICIOS, { grupo: 'peito', tipo: 'smith' }).every((e) => e.grupo === 'peito' && e.tipo === 'smith'));
    assert.equal(nomes({}).length, EXERCICIOS.length);
    assert.ok(mesmoNome(' Tríceps Corda', 'triceps corda'));
});
