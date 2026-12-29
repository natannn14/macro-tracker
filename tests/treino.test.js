import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { guardarModelo, proximoTreino } from '../frontend/regras/planos.js';
import {
    adicionarExercicio,
    adicionarSerie,
    ajustarSerie,
    alternarSuperset,
    apagarTreino,
    aplicarSugestao,
    comecarTreino,
    concluirSerie,
    desfazerSerie,
    editarSerie,
    mudarDescanso,
    mudarPreferencias,
    resumoDoTreino,
    salvarTreino,
    sugestaoDeAumento,
    tirarExercicio,
    trocarExercicio,
} from '../frontend/regras/treino.js';
import { HOJE, PLANO, novoPerfil, treinoSalvo } from './ajudantes.js';

const AGORA = 1_000_000;

const comPlano = (mudancas) => novoPerfil({ plano: PLANO, ...mudancas });
const comecar = (u = comPlano()) => comecarTreino(u, 'Superior A', AGORA, HOJE);
const serie = (u, i, j) => u.treinoAtual.exercicios[i].series[j];

describe('registro de séries', () => {
    test('concluir guarda a série, leva a carga adiante e inicia o descanso', () => {
        let u = ajustarSerie(comecar(), { kg: 62.5, reps: 9 });
        u = concluirSerie(u, AGORA, HOJE);
        assert.equal(serie(u, 0, 0).feita, true);
        assert.equal(serie(u, 0, 1).kg, 62.5);
        assert.deepEqual(u.treinoAtual.cursor, [0, 1]);
        assert.equal(u.treinoAtual.descanso.fim, AGORA + 120_000);
        assert.equal(u.streak, 1);
    });

    test('desfazer funciona por 6 segundos', () => {
        const u = concluirSerie(comecar(), AGORA, HOJE);
        const desfeito = desfazerSerie(u, AGORA + 5999);
        assert.equal(serie(desfeito, 0, 0).feita, false);
        assert.deepEqual(desfeito.treinoAtual.cursor, [0, 0]);
        assert.equal(desfeito.treinoAtual.descanso, null);
        assert.equal(desfazerSerie(u, AGORA + 6000), u);
    });

    test('+15s estende e pular encerra o descanso', () => {
        const u = concluirSerie(comecar(), AGORA, HOJE);
        assert.equal(mudarDescanso(u, 15, AGORA).treinoAtual.descanso.fim, AGORA + 135_000);
        assert.equal(mudarDescanso(u, null, AGORA).treinoAtual.descanso, null);
    });

    test('última série do exercício passa para o próximo', () => {
        let u = comecar();
        const total = u.treinoAtual.exercicios[0].series.length;
        for (let n = 0; n < total; n++) u = concluirSerie(u, AGORA, HOJE);
        assert.deepEqual(u.treinoAtual.cursor, [1, 0]);
    });

    test('corrigir uma série feita reabre só ela', () => {
        const u = editarSerie(concluirSerie(comecar(), AGORA, HOJE), 0, 0);
        assert.equal(serie(u, 0, 0).feita, false);
        assert.deepEqual(u.treinoAtual.cursor, [0, 0]);
    });

    test('adicionar e tirar exercício e série', () => {
        let u = adicionarExercicio(comecar(), 'Meu exercício');
        const ultimo = u.treinoAtual.exercicios.length - 1;
        assert.deepEqual(u.treinoAtual.cursor, [ultimo, 0]);
        assert.equal(adicionarSerie(u, ultimo).treinoAtual.exercicios[ultimo].series.length, 4);
        assert.equal(tirarExercicio(u, ultimo).treinoAtual.exercicios.length, ultimo);
        u = concluirSerie(u, AGORA, HOJE);
        assert.equal(tirarExercicio(u, ultimo), u); // com série feita não sai
    });

    test('trocar mantém o lugar e as séries, e só antes da primeira série', () => {
        const u = trocarExercicio(comecar(), 0, 'Supino com halteres');
        assert.equal(u.treinoAtual.exercicios[0].nome, 'Supino com halteres');
        assert.equal(u.treinoAtual.exercicios[0].series.length, 4);
        assert.deepEqual(u.treinoAtual.cursor, [0, 0]);
        assert.equal(trocarExercicio(u, 0, 'remada curvada'), u); // já está no treino
        const comSerie = concluirSerie(u, AGORA, HOJE);
        assert.equal(trocarExercicio(comSerie, 0, 'Supino máquina'), comSerie);
    });

    test('a sua versão do treino vale no próximo, e dá para voltar à sugestão', () => {
        const minha = [{ nome: 'Supino com halteres', series: 3 }];
        const u = guardarModelo(comPlano(), 'Superior A', minha);
        assert.deepEqual(comecar(u).treinoAtual.exercicios.map((e) => [e.nome, e.series.length]), [['Supino com halteres', 3]]);
        assert.deepEqual(guardarModelo(u, 'Superior A', null).modelos, {});
    });

    test('tirar todos os exercícios deixa o treino sem série aberta', () => {
        let u = comecar();
        while (u.treinoAtual.exercicios.length) u = tirarExercicio(u, 0);
        assert.equal(u.treinoAtual.cursor, null);
    });
});

describe('hora de aumentar', () => {
    const com = (nome, ...series) => [treinoSalvo('Superior A', '2026-12-01', [{ nome, series: series.map(([kg, reps, rir]) => ({ kg, reps, rir })) }])];

    test('sobe quando todas as séries bateram a meta com folga', () => {
        assert.deepEqual(sugestaoDeAumento(com('Supino reto', [60, 8, 2], [60, 9, 3]), 'Supino reto'), { kg: 62.5 });
    });

    test('mantém se faltou repetição ou folga em alguma série', () => {
        assert.equal(sugestaoDeAumento(com('Supino reto', [60, 8, 2], [60, 7, 2]), 'Supino reto'), null);
        assert.equal(sugestaoDeAumento(com('Supino reto', [60, 8, 2], [60, 8, 1]), 'Supino reto'), null);
        assert.equal(sugestaoDeAumento([], 'Supino reto'), null);
    });

    test('peso do corpo sobe em repetições', () => {
        assert.deepEqual(sugestaoDeAumento(com('Flexão de braço', [0, 12, 2]), 'Flexão de braço'), { reps: 13 });
    });

    test('aplicar muda só as séries abertas', () => {
        let u = ajustarSerie(comecar(), { kg: 60 });
        u = aplicarSugestao(concluirSerie(u, AGORA, HOJE), 0, { kg: 65 });
        assert.deepEqual(u.treinoAtual.exercicios[0].series.map((s) => s.kg), [60, 65, 65, 65]);
    });
});

describe('salvar treino', () => {
    const treinar = (u, series = 2) => {
        u = ajustarSerie(comecar(u), { kg: 60, reps: 8 });
        for (let n = 0; n < series; n++) u = concluirSerie(u, AGORA, HOJE);
        return u;
    };

    test('guarda só as séries feitas e paga XP uma vez por dia', () => {
        const r = salvarTreino(treinar(comPlano()), AGORA + 5, HOJE);
        assert.equal(r.ganho, 30); // só um exercício: treino mínimo
        assert.equal(r.usuario.treinoAtual, null);
        assert.deepEqual(r.usuario.treinos[0].exercicios.map((e) => [e.nome, e.series.length]), [['Supino reto', 2]]);
        assert.deepEqual(r.concluidas.map((m) => m.nome), ['Treinar']);
        assert.equal(r.usuario.xpTotal, 30);
        assert.equal(salvarTreino(treinar(r.usuario), AGORA, HOJE).ganho, 0);
    });

    test('apagar o treino do dia não deixa ganhar o XP de novo', () => {
        const { usuario } = salvarTreino(treinar(comPlano()), AGORA, HOJE);
        const semTreino = apagarTreino(usuario, usuario.treinos[0]);
        assert.equal(semTreino.treinos.length, 0);
        assert.equal(semTreino.xpTotal, usuario.xpTotal);
        assert.equal(salvarTreino(treinar(semTreino), AGORA, HOJE).ganho, 0);
    });

    test('hoje tô cansado: abre com 1 exercício, sem encurtar nem pular o próximo treino', () => {
        const cansado = comecar(comPlano({ modoMinimo: true }));
        assert.equal(cansado.treinoAtual.exercicios.length, 1);
        const { usuario } = salvarTreino(concluirSerie(cansado, AGORA, HOJE), AGORA, HOJE);
        assert.deepEqual(usuario.modelos, {});
        assert.equal(usuario.questStatus[0], true);
        assert.equal(proximoTreino(usuario, '2026-12-11').nome, 'Superior A');
    });

    test('na próxima vez mostra a última carga e mantém a lista inteira', () => {
        const antes = comecar().treinoAtual.exercicios.length;
        const { usuario } = salvarTreino(treinar(comPlano()), AGORA, HOJE);
        const u = comecar(usuario);
        assert.deepEqual(serie(u, 0, 0).antes, { kg: 60, reps: 8, rir: 2 });
        assert.equal(serie(u, 0, 0).kg, 60);
        assert.equal(serie(u, 0, 3).antes, null);
        assert.equal(serie(u, 0, 3).kg, 60);
        assert.equal(u.treinoAtual.exercicios.length, antes);
    });

    test('treino que passa da meia-noite fica no dia em que começou, sem quebrar o streak', () => {
        const r = salvarTreino(treinar(comPlano()), AGORA, '2026-12-11');
        assert.equal(r.usuario.treinos[0].dia, HOJE);
        assert.equal(r.usuario.streak, 1);
    });

    test('recorde soma 10 XP, até 3 por treino', () => {
        const nomes = ['A', 'B', 'C', 'D'];
        const antigo = treinoSalvo('Superior A', '2026-12-01', nomes.map((nome) => ({ nome, series: [{ kg: 20, reps: 10, rir: 2 }] })));
        const ganhoCom = (quantos) => {
            const exercicios = nomes.map((nome, i) => ({
                nome, series: [{ kg: i < quantos ? 25 : 20, reps: 10, rir: 2, feita: true }],
            }));
            const u = comPlano({ treinos: [antigo], treinoAtual: { nome: 'Superior A', dia: HOJE, inicio: 1, fim: 2, exercicios } });
            return salvarTreino(u, AGORA, HOJE).ganho;
        };
        assert.deepEqual([0, 1, 3, 4].map(ganhoCom), [60, 70, 90, 90]);
    });

    test('resumo soma séries e volume', () => {
        const { feitas, volume } = resumoDoTreino(treinar(comPlano()).treinoAtual);
        assert.equal(feitas, 2);
        assert.equal(volume, 960); // 60 x 8 em duas séries
    });
});

describe('modo avançado', () => {
    const avancado = (mudancas) => comPlano({ comTecnicas: true, ...mudancas });
    const passo = (u) => concluirSerie(u, AGORA, HOJE);
    const onde = (u) => u.treinoAtual.cursor;

    test('superset alterna os dois exercícios e só descansa depois do segundo', () => {
        let u = alternarSuperset(comecar(avancado()), 0);
        u = passo(u);
        assert.deepEqual([onde(u), u.treinoAtual.descanso], [[1, 0], null]);
        u = passo(u);
        assert.deepEqual(onde(u), [0, 1]);
        assert.equal(u.treinoAtual.descanso.total, 120_000);
        const { series } = u.treinoAtual.exercicios[0];
        for (let n = 0; n < 2 * series.length - 2; n++) u = passo(u);
        assert.deepEqual(onde(u), [2, 0]); // terminou o par: segue para o próximo exercício
    });

    test('superset com números de séries diferentes não trava', () => {
        let u = alternarSuperset(comecar(avancado()), 1); // 4 séries e 3 séries
        u = editarSerie(u, 1, 0);
        for (let n = 0; n < 7; n++) u = passo(u);
        assert.ok(u.treinoAtual.exercicios.slice(1, 3).every((e) => e.series.every((s) => s.feita)));
        assert.deepEqual(onde(u), [0, 0]);
    });

    test('o par é lembrado no próximo treino e ignorado por quem desliga as técnicas', () => {
        const { usuario } = salvarTreino(passo(alternarSuperset(comecar(avancado()), 0)), AGORA, HOJE);
        assert.equal(comecar(usuario).treinoAtual.exercicios[0].parCom, usuario.modelos['Superior A'][1].nome);
        assert.equal(comecar({ ...usuario, comTecnicas: false }).treinoAtual.exercicios[0].parCom, undefined);
        assert.equal(comecar({ ...usuario, iniciante: true }).treinoAtual.exercicios[0].parCom, undefined);
    });

    test('drop-set emenda uma queda mais leve, sem descanso, e a próxima série volta à carga cheia', () => {
        let u = passo(ajustarSerie(comecar(avancado()), { kg: 60, emendar: true }));
        assert.deepEqual([onde(u), u.treinoAtual.descanso, serie(u, 0, 1).kg, serie(u, 0, 1).queda], [[0, 1], null, 47.5, true]);
        u = passo(ajustarSerie(u, { emendar: true })); // mais uma queda
        assert.deepEqual([onde(u), serie(u, 0, 2).kg], [[0, 2], 37.5]);
        u = passo(u);
        assert.deepEqual([onde(u), serie(u, 0, 3).kg], [[0, 3], 60]);
        assert.ok(u.treinoAtual.descanso);
        const { usuario } = salvarTreino(u, AGORA, HOJE);
        assert.deepEqual(usuario.treinos[0].exercicios[0].series.map((s) => [s.kg, Boolean(s.queda)]), [[60, false], [47.5, true], [37.5, true]]);
        assert.equal(usuario.modelos['Superior A'][0].series, 4); // quedas não viram séries no próximo treino
        assert.deepEqual(comecar(usuario).treinoAtual.exercicios[0].series.map((s) => s.kg), [60, 60, 60, 60]);
    });

    test('mudar de ideia tira a queda que não foi feita, sem duplicar', () => {
        const u = passo(ajustarSerie(comecar(avancado()), { kg: 60, emendar: true }));
        const quantas = (x) => x.treinoAtual.exercicios[0].series.length;
        assert.equal(quantas(u), 5);
        assert.equal(quantas(passo(editarSerie(u, 0, 0))), 5);
        assert.equal(quantas(passo(ajustarSerie(editarSerie(u, 0, 0), { emendar: false }))), 4);
    });

    test('sem RIR a série é salva sem número, e aumentar pede 2 repetições a mais', () => {
        const u = comecar(mudarPreferencias(comPlano(), { semRir: true }));
        assert.equal(serie(u, 0, 0).rir, null);
        const { usuario } = salvarTreino(passo(ajustarSerie(u, { kg: 60 })), AGORA, HOJE);
        assert.equal(usuario.treinos[0].exercicios[0].series[0].rir, null);
        const com = (reps) => [treinoSalvo('Superior A', '2026-12-01', [{ nome: 'Supino reto', series: [{ kg: 60, reps, rir: null }] }])];
        assert.equal(sugestaoDeAumento(com(9), 'Supino reto'), null);
        assert.deepEqual(sugestaoDeAumento(com(10), 'Supino reto'), { kg: 62.5 });
        assert.equal(serie(comecar({ ...usuario, semRir: false }), 0, 0).rir, 2); // ligou de novo
    });

    test('ligar ou desligar o RIR no meio do treino muda só o que falta', () => {
        const u = mudarPreferencias(passo(comecar()), { semRir: true });
        assert.deepEqual([serie(u, 0, 0).rir, serie(u, 0, 1).rir], [2, null]);
        assert.equal(serie(mudarPreferencias(u, { semRir: false }), 0, 1).rir, 2);
    });
});
