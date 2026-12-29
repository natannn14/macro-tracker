import assert from 'node:assert/strict';
import { test } from 'node:test';
import { proximoRank } from '../frontend/regras.js';

// Quando terminar a função, apague `{ todo: true }` dos três testes.

test('quem começa do zero mira o Rank D', { todo: true }, () => {
    assert.deepEqual(proximoRank(0), { rank: 'D-Rank', falta: 700 });
});

test('no limite exato já conta o rank seguinte', { todo: true }, () => {
    assert.deepEqual(proximoRank(699), { rank: 'D-Rank', falta: 1 });
    assert.deepEqual(proximoRank(700), { rank: 'C-Rank', falta: 1300 });
});

test('no topo não há próximo', { todo: true }, () => {
    assert.equal(proximoRank(30000), null);
});
