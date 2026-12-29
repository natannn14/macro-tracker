import assert from 'node:assert/strict';
import { test } from 'node:test';
import { proximoRank } from '../frontend/regras.js';

// Quando terminar a função, apague `{ todo: true }` dos três testes.

test('quem começa do zero mira o Rank D', { todo: true }, () => {
    assert.deepEqual(proximoRank(0), { rank: 'D-Rank', falta: 200 });
});

test('no limite exato já conta o rank seguinte', { todo: true }, () => {
    assert.deepEqual(proximoRank(199), { rank: 'D-Rank', falta: 1 });
    assert.deepEqual(proximoRank(200), { rank: 'C-Rank', falta: 300 });
});

test('no topo não há próximo', { todo: true }, () => {
    assert.equal(proximoRank(4200), null);
});
