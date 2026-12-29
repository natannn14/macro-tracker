import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alternarPar, parDe, podeJuntar, trocarNaLista } from '../frontend/regras/pares.js';

const lista = (...nomes) => nomes.map((nome) => ({ nome, series: 3 }));
const pares = (l) => l.map((_, i) => parDe(l, i));

test('junta e separa por qualquer um dos dois', () => {
    const l = alternarPar(lista('A', 'B', 'C'), 0);
    assert.deepEqual(pares(l), [1, 0, null]);
    assert.deepEqual(alternarPar(l, 0), lista('A', 'B', 'C'));
    assert.deepEqual(alternarPar(l, 1), lista('A', 'B', 'C'));
});

test('só pares: não emenda um terceiro, nem o último com ninguém', () => {
    const l = alternarPar(lista('A', 'B', 'C', 'D'), 0);
    assert.deepEqual([0, 1, 2, 3].map((i) => podeJuntar(l, i)), [false, false, true, false]);
    assert.equal(alternarPar(lista('A'), 0).length, 1);
});

test('mudar a ordem ou tirar desfaz o par; trocar o exercício mantém', () => {
    const l = alternarPar(lista('A', 'B', 'C'), 0);
    assert.deepEqual(pares([l[1], l[0], l[2]]), [null, null, null]);
    assert.deepEqual(pares([l[0], l[2]]), [null, null]);
    assert.deepEqual(pares(trocarNaLista(l, 0, { nome: 'X' })), [1, 0, null]);
    assert.deepEqual(pares(trocarNaLista(l, 1, { nome: 'X' })), [1, 0, null]);
    assert.deepEqual(pares(trocarNaLista(l, 2, { nome: 'X' })), [1, 0, null]);
});
