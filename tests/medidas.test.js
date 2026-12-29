import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registrarMedida, registrosDe, tirarMedida } from '../frontend/regras/medidas.js';
import { HOJE, novoPerfil } from './ajudantes.js';

test('guarda em ordem de data, e o mesmo dia corrige', () => {
    let u = registrarMedida(novoPerfil(), 'braco', 34, HOJE);
    u = registrarMedida(u, 'braco', 33, '2026-11-10');
    u = registrarMedida(u, 'braco', 34.5, HOJE);
    assert.deepEqual(registrosDe(u, 'braco'), [{ dia: '2026-11-10', valor: 33 }, { dia: HOJE, valor: 34.5 }]);
    assert.deepEqual(registrosDe(u, 'coxa'), []);
});

test('não mexe em XP, metas nem no peso do perfil', () => {
    const antes = novoPerfil();
    const { medidas, ...resto } = registrarMedida(antes, 'peso', 90, HOJE);
    const { medidas: _, ...igual } = antes;
    assert.deepEqual(resto, igual);
});

test('valor fora do possível vai para o limite, sem sobra decimal', () => {
    const valor = (v) => registrosDe(registrarMedida(novoPerfil(), 'peso', v, HOJE), 'peso')[0].valor;
    assert.deepEqual([5, 75.1 + 0.1, 999].map(valor), [30, 75.2, 300]);
});

test('tirar apaga só aquele dia', () => {
    const u = registrarMedida(registrarMedida(novoPerfil(), 'peso', 75, '2026-12-01'), 'peso', 76, HOJE);
    assert.deepEqual(registrosDe(tirarMedida(u, 'peso', HOJE), 'peso'), [{ dia: '2026-12-01', valor: 75 }]);
});
