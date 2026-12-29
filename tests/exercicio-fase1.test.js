import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diasEntre } from '../frontend/regras.js';

// Enquanto diasEntre() não existe, "todo" deixa estes testes pendentes sem quebrar o resto.
// Quando terminar a função, apague `{ todo: true }` dos três.

test('diasEntre conta os dias de A até B', { todo: true }, () => {
    assert.equal(diasEntre('2026-12-10', '2026-12-13'), 3);
    assert.equal(diasEntre('2026-12-10', '2026-12-10'), 0);
});

test('diasEntre fica negativo quando B vem antes de A', { todo: true }, () => {
    assert.equal(diasEntre('2026-12-13', '2026-12-10'), -3);
});

test('diasEntre atravessa mês e ano', { todo: true }, () => {
    assert.equal(diasEntre('2026-12-31', '2027-01-01'), 1);
    assert.equal(diasEntre('2028-02-28', '2028-03-01'), 2); // 2028 é bissexto
});
