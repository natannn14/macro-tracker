import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    evolucaoDoExercicio,
    exerciciosFeitos,
    forcaEstimada,
    ganhoDeForca,
    intensidade,
    marcasDoEixo,
    recordesDoTreino,
    regiaoParaTras,
    seriesPorMusculo,
} from '../frontend/regras/evolucao.js';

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

const GRUPOS = { Supino: 'peito', Flexão: 'peito', Agachamento: 'quadríceps' };
const grupoDe = (nome) => GRUPOS[nome];

test('cor do músculo conta séries do músculo principal por semana', () => {
    assert.deepEqual(seriesPorMusculo(HISTORICO, '2026-12-15', 'semana', grupoDe), { peito: 3 });
    // 15 dias de treino = 2,1 semanas; 7 séries de peito no total
    assert.deepEqual(seriesPorMusculo(HISTORICO, '2026-12-15', 'mes', grupoDe), { peito: 3 });
    assert.deepEqual(seriesPorMusculo(HISTORICO, '2027-01-30', 'semana', grupoDe), {});
    assert.deepEqual(seriesPorMusculo([], '2026-12-15', 'tudo', grupoDe), {});
});

test('intensidade vai de 0 a 4', () => {
    assert.deepEqual([undefined, 0, 1, 4, 5, 10, 14, 15, 40].map(intensidade), [0, 0, 1, 1, 2, 3, 3, 4, 4]);
});

test('ganho de força compara os últimos 30 dias com antes', () => {
    const treinos = [treino('2026-10-01', { Supino: [serie(60, 10)] }), treino('2026-12-10', { Supino: [serie(66, 10)] })];
    assert.equal(ganhoDeForca(treinos, '2026-12-15'), 10);
    assert.equal(ganhoDeForca(HISTORICO, '2026-12-15'), null);
    const caiu = [treinos[1], treino('2027-02-01', { Supino: [serie(50, 10)] })];
    assert.equal(ganhoDeForca(caiu, '2027-02-02'), 0); // nunca mostra número negativo
});

test('sugere a região que ficou para trás só com treinos suficientes', () => {
    const muitos = (n) => Array.from({ length: n }, (_, i) => treino(`2026-12-0${i + 1}`, { Supino: [serie(60, 8), serie(60, 8), serie(60, 8)] }));
    assert.equal(regiaoParaTras(muitos(5), '2026-12-09', grupoDe), null);
    const r = regiaoParaTras(muitos(6), '2026-12-09', grupoDe);
    assert.equal(r.maior, 'peito');
    assert.equal(r.series, 0);
});
