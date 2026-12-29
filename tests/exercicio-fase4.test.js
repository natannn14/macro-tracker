import assert from 'node:assert/strict';
import { test } from 'node:test';
import { melhorSerie } from '../frontend/treino.js';

// Quando terminar a função, apague `{ todo: true }` dos três testes.

test('ganha a maior carga', { todo: true }, () => {
    assert.deepEqual(melhorSerie([{ kg: 60, reps: 10 }, { kg: 65, reps: 6 }, { kg: 50, reps: 15 }]), { kg: 65, reps: 6 });
});

test('no empate de carga, ganha quem fez mais repetições', { todo: true }, () => {
    assert.deepEqual(melhorSerie([{ kg: 60, reps: 8 }, { kg: 60, reps: 10 }]), { kg: 60, reps: 10 });
});

test('sem séries não há melhor', { todo: true }, () => {
    assert.equal(melhorSerie([]), null);
});
