import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { somarDias } from '../frontend/regras/datas.js';
import { migrarPerfil } from '../frontend/regras/perfil.js';
import {
    SERIES_POR_SEMANA,
    constancia,
    nivelDePorte,
    porteDoHeroi,
    regioesQueCresceram,
    tamanhoDosMusculos,
    treinosPorSemana,
} from '../frontend/regras/porte.js';
import { HOJE, novoPerfil } from './ajudantes.js';

const SEGUNDA = '2026-01-05';
const GRUPOS = { Supino: 'peito', Rosca: 'bíceps', Tríceps: 'tríceps', Agachamento: 'quadríceps', Prancha: 'abdômen' };
const grupoDe = (nome) => GRUPOS[nome];
const series = (n, queda = false) => Array.from({ length: n }, () => ({ kg: 1, reps: 1, rir: 1, ...(queda && { queda }) }));
const treino = (dia, feitas) => ({ nome: 'A', dia, inicio: 1, fim: 2, exercicios: Object.entries(feitas).map(([nome, n]) => ({ nome, series: series(n) })) });
const semanas = (de, ate, feitas = { Supino: 9 }) => Array.from({ length: ate - de }, (_, i) => treino(somarDias(SEGUNDA, (de + i) * 7), feitas));
const depoisDe = (n) => somarDias(SEGUNDA, n * 7);
const perfil = (treinos, mudancas) => novoPerfil({ porteDesde: SEGUNDA, treinos, ...mudancas });
const peito = (u, hoje) => porteDoHeroi(u, hoje, grupoDe).regioes.peito;

describe('crescimento', () => {
    test('é lento: com 9 séries por semana, 1 ano leva ao nível 4 e 5 anos ao 7', () => {
        const nivel = (n) => peito(perfil(semanas(0, n)), depoisDe(n - 1)).nivel;
        assert.deepEqual([1, 4, 13, 26, 52, 104, 156, 260].map(nivel), [1, 1, 2, 3, 4, 5, 6, 7]);
    });

    test('cada treino anda um pouco, e só na região treinada', () => {
        const antes = porteDoHeroi(perfil(semanas(0, 4)), depoisDe(3), grupoDe);
        const depois = porteDoHeroi(perfil(semanas(0, 5)), depoisDe(4), grupoDe);
        assert.ok(depois.regioes.peito.fracao > antes.regioes.peito.fracao);
        assert.deepEqual(depois.regioes.pernas, { nivel: 1, fracao: 0, faltam: 60 });
    });

    test('mais de 20 séries na mesma semana não aceleram, e queda não conta', () => {
        const exagero = perfil([treino(SEGUNDA, { Supino: 15 }), treino(somarDias(SEGUNDA, 2), { Supino: 30 })]);
        assert.equal(peito(exagero, SEGUNDA).faltam, 60 - SERIES_POR_SEMANA);
        const comQueda = perfil([{ ...treino(SEGUNDA, {}), exercicios: [{ nome: 'Supino', series: [...series(3), ...series(3, true)] }] }]);
        assert.equal(peito(comQueda, SEGUNDA).faltam, 57);
    });

    test('bíceps e tríceps somam em braços; o que não tem região é ignorado', () => {
        const { regioes } = porteDoHeroi(perfil([treino(SEGUNDA, { Rosca: 5, Tríceps: 5, Prancha: 5, 'Criado por mim': 5 })]), SEGUNDA, grupoDe);
        assert.equal(regioes.bracos.faltam, 50);
        assert.equal(Object.values(regioes).filter((r) => r.faltam < 60).length, 1);
    });

    test('o último nível não pede mais nada', () => {
        assert.deepEqual(nivelDePorte(5000), { nivel: 8, fracao: 0, faltam: null });
    });

    test('diz que regiões subiram de nível', () => {
        const [antes, depois] = [6, 7].map((n) => porteDoHeroi(perfil(semanas(0, n)), depoisDe(n - 1), grupoDe));
        assert.deepEqual(regioesQueCresceram(antes, depois), ['peito']); // 54 -> 63 séries
        assert.deepEqual(regioesQueCresceram(depois, antes), []);
    });
});

describe('constância', () => {
    const forma = (treinos, hoje) => constancia(perfil(treinos), hoje).forma;

    test('um treino por semana já mantém tudo', () => {
        assert.deepEqual(constancia(perfil(semanas(0, 30, { Supino: 1 })), depoisDe(29)), { forma: 1, paradas: 0, seguidas: 30 });
    });

    test('até 3 semanas paradas não muda nada; depois cai aos poucos e para na metade', () => {
        const parado = (n) => forma(semanas(0, 10), depoisDe(9 + n + 1)); // n semanas completas sem treino
        assert.deepEqual([1, 3, 4, 5, 13, 60].map(parado), [1, 1, 0.96, 0.92, 0.6, 0.5]);
    });

    test('a semana atual sem treino ainda não conta como parada', () => {
        assert.deepEqual(constancia(perfil(semanas(0, 10)), depoisDe(10)), { forma: 1, paradas: 0, seguidas: 10 });
    });

    test('voltar recupera mais rápido do que perdeu, e apaga a pausa', () => {
        const pausa = semanas(0, 10);
        const volta = [...pausa, ...semanas(20, 23)]; // 10 semanas fora, 3 de volta
        assert.equal(forma(pausa, depoisDe(20)), 0.72);
        assert.equal(forma(volta, depoisDe(22)), 1);
        assert.ok(peito(perfil(volta), depoisDe(22)).fracao > peito(perfil(pausa), depoisDe(9)).fracao);
    });

    test('a pausa mexe só no porte: XP, nível e rank ficam', () => {
        const u = perfil(semanas(0, 10), { xpTotal: 500, nivel: 6 });
        porteDoHeroi(u, depoisDe(60), grupoDe);
        assert.deepEqual([u.xpTotal, u.nivel, u.rankMinimo], [500, 6, 'E-Rank']);
    });

    test('conta os treinos de cada semana, com a atual no fim', () => {
        const lista = [...semanas(0, 2), treino(somarDias(SEGUNDA, 9), {}), treino(somarDias(SEGUNDA, 13), {})];
        assert.deepEqual(treinosPorSemana(lista, depoisDe(2), 4), [0, 1, 3, 0]);
    });

    test('quem nunca treinou não perde nada', () => {
        assert.equal(constancia(novoPerfil(), '2027-12-10').forma, 1);
    });
});

describe('quem já usava o app', () => {
    const antigo = (treinos) => {
        const { seriesDePorte, porteDesde, medidas, ...resto } = novoPerfil({ treinos });
        return migrarPerfil(resto, HOJE);
    };

    test('começa no herói que conhecia, sem encolher, e soma a partir dali', () => {
        const porte = porteDoHeroi(antigo([]), HOJE, grupoDe);
        assert.equal(porte.geral, 4);
        assert.ok(Object.values(tamanhoDosMusculos(porte)).every((t) => t === 0));
        assert.ok(peito(antigo([treino(HOJE, { Supino: 9 })]), HOJE).fracao > 0);
    });

    test('pausa de antes da atualização não desconta', () => {
        const u = antigo([treino('2026-06-01', { Supino: 9 })]);
        assert.equal(constancia(u, HOJE).forma, 1);
        assert.ok(constancia(u, somarDias(HOJE, 70)).forma < 1);
    });

    test('perfil novo começa magro', () => {
        const porte = porteDoHeroi(novoPerfil(), HOJE, grupoDe);
        assert.deepEqual([porte.geral, tamanhoDosMusculos(porte).peito], [1, -3]);
    });
});
