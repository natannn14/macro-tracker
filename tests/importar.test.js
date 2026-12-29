import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lerTreinoColado } from '../frontend/regras/importar.js';

const ler = (linha) => {
    const { itens: [item] } = lerTreinoColado(linha);
    if (!item) return null;
    const { escrito, ...resto } = item;
    return resto;
};

test('entende os jeitos comuns de escrever', () => {
    const supino = { nome: 'Supino reto', series: 4, reps: 8 };
    for (const linha of ['Supino reto 4x8', '4x8 supino reto', '1. Supino reto - 4 x 8-12', '• SUPINO RETO: 4 séries de 8 reps', 'a) supino reto (4×8)']) {
        assert.deepEqual(ler(linha), supino, linha);
    }
    assert.deepEqual(ler('Rosca direta 3x10 a 12 @ 22,5kg'), { nome: 'Rosca direta', series: 3, reps: 10, kg: 22.5 });
    assert.deepEqual(ler('Leg press 5 séries'), { nome: 'Leg press', series: 5 });
    assert.deepEqual(ler('mesa flexora'), { nome: 'Mesa flexora', series: 3 });
});

test('acha o mais parecido no catálogo e guarda o que foi escrito', () => {
    assert.equal(ler('Supino 3x10').nome, 'Supino reto');
    assert.equal(ler('triceps na corda 3x12').nome, 'Tríceps corda');
    assert.equal(ler('Rosca direta com barra 3x10').nome, 'Rosca direta');
    assert.equal(lerTreinoColado('Supino 3x10').itens[0].escrito, 'Supino');
    assert.equal(ler('Exercício do Zé 3x10').nome, 'Exercício do Zé'); // vira um exercício seu
});

test('ignora títulos, repetidos e linhas sem exercício', () => {
    const { itens, ignoradas } = lerTreinoColado('Treino A\nPeito\nPernas\nTríceps\n\nSupino reto 4x8\nsupino reto 3x10\nBeber água');
    assert.deepEqual(itens.map((i) => i.nome), ['Supino reto']);
    assert.deepEqual(ignoradas, ['Treino A', 'Peito', 'Pernas', 'Tríceps', 'supino reto 3x10', 'Beber água']);
    assert.deepEqual(lerTreinoColado('  \n '), { itens: [], ignoradas: [] });
});

test('sinal de mais vira superset', () => {
    const { itens } = lerTreinoColado('Supino reto + Remada curvada 3x10');
    assert.deepEqual(itens.map((i) => [i.nome, i.series, i.parCom]), [['Supino reto', 3, 'Remada curvada'], ['Remada curvada', 3, undefined]]);
});

test('números absurdos ficam nos limites', () => {
    assert.deepEqual(ler('Supino reto 99x999'), { nome: 'Supino reto', series: 10, reps: 100 });
    assert.equal(lerTreinoColado(Array.from({ length: 30 }, (_, i) => `Inventado ${String.fromCharCode(65 + i)}${i} 3x10`).join('\n')).itens.length, 20);
});
