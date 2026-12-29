import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    evolucaoDoExercicio,
    exerciciosFeitos,
    forcaEstimada,
    marcasDoEixo,
    recordesDoTreino,
} from '../frontend/evolucao.js';

const serie = (kg, reps) => ({ kg, reps, rir: 2 });
const treino = (dia, exercicios) => ({
    nome: 'Superior A', dia, inicio: 1, fim: 2,
    exercicios: Object.entries(exercicios).map(([nome, series]) => ({ nome, series })),
});

const HISTORICO = [
    treino('2026-12-01', { Supino: [serie(60, 8), serie(60, 10)], Flexão: [serie(0, 12)] }),
    treino('2026-12-08', { Supino: [serie(62.5, 6)] }),
    treino('2026-12-15', { Supino: [serie(62.5, 10)], Flexão: [serie(0, 15), serie(0, 11)] }),
];

test('força estimada compara carga e repetições', () => {
    assert.equal(forcaEstimada(serie(100, 1)), 100);
    assert.equal(forcaEstimada(serie(60, 10)), 80);
    assert.ok(forcaEstimada(serie(60, 10)) > forcaEstimada(serie(62.5, 6)));
});

test('um ponto por treino, com a melhor série do dia', () => {
    const { modo, pontos, recorde } = evolucaoDoExercicio(HISTORICO, 'Supino');
    assert.equal(modo, 'forca');
    assert.deepEqual(pontos.map((p) => p.valor), [80, 75, 83.3]);
    assert.equal(recorde.dia, '2026-12-15');
});

test('peso do corpo evolui por repetições', () => {
    const { modo, pontos } = evolucaoDoExercicio(HISTORICO, 'Flexão');
    assert.equal(modo, 'reps');
    assert.deepEqual(pontos.map((p) => p.valor), [12, 15]);
});

test('dia sem carga não vira ponto zero quando o exercício já teve carga', () => {
    const treinos = [treino('2026-12-01', { 'Barra fixa': [serie(0, 8)] }), treino('2026-12-08', { 'Barra fixa': [serie(5, 6)] })];
    assert.equal(evolucaoDoExercicio(treinos, 'Barra fixa').pontos.length, 1);
});

test('recorde só quando supera o anterior', () => {
    const novo = (s) => recordesDoTreino(HISTORICO, treino('2026-12-22', { Supino: [s] })).map((r) => r.nome);
    assert.deepEqual(novo(serie(65, 10)), ['Supino']);
    assert.deepEqual(novo(serie(62.5, 10)), []); // empate
    assert.deepEqual(novo(serie(40, 10)), []);
});

test('primeira vez de um exercício não é recorde', () => {
    assert.deepEqual(recordesDoTreino(HISTORICO, treino('2026-12-22', { Agachamento: [serie(100, 5)] })), []);
});

test('exercícios do mais recente ao mais antigo, com quantas vezes', () => {
    assert.deepEqual(exerciciosFeitos(HISTORICO), [{ nome: 'Supino', quantas: 3 }, { nome: 'Flexão', quantas: 2 }]);
    assert.deepEqual(exerciciosFeitos([]), []);
});

test('eixo do gráfico cobre os valores com marcas redondas', () => {
    assert.deepEqual(marcasDoEixo(75, 83.3), [75, 80, 85]);
    for (const [min, max] of [[80, 80], [12, 15], [0.5, 0.7], [20, 180], [7, 8]]) {
        const marcas = marcasDoEixo(min, max);
        assert.ok(marcas[0] <= min && marcas.at(-1) >= max && marcas.length >= 2 && marcas.length <= 5, `${min}-${max}: ${marcas}`);
    }
});
