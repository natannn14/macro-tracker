import assert from 'node:assert/strict';
import { test } from 'node:test';
import { precisaDeBackup } from '../frontend/regras.js';

// Quando terminar a função, apague `{ todo: true }` dos três testes.
// Ela depende de diasEntre(), o exercício da Fase 1.

test('quem nunca fez backup precisa fazer', { todo: true }, () => {
    assert.equal(precisaDeBackup(null, '2026-12-10'), true);
});

test('com 7 dias ou mais está na hora', { todo: true }, () => {
    assert.equal(precisaDeBackup('2026-12-03', '2026-12-10'), true);
    assert.equal(precisaDeBackup('2026-11-01', '2026-12-10'), true);
});

test('com menos de 7 dias ainda não', { todo: true }, () => {
    assert.equal(precisaDeBackup('2026-12-04', '2026-12-10'), false);
    assert.equal(precisaDeBackup('2026-12-10', '2026-12-10'), false);
});
