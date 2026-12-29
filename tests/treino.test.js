import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { EXERCICIOS, dadosDoExercicio } from '../frontend/exercicios.js';
import { lerBackup, montarBackup, calcularMetas } from '../frontend/regras.js';
import {
    DIVISOES,
    adicionarExercicio,
    adicionarSerie,
    aplicarSugestao,
    apagarTreino,
    ajustarSerie,
    comecarTreino,
    concluirSerie,
    desfazerSerie,
    diaDaSemana,
    editarSerie,
    guardarModelo,
    montarTreino,
    mudarPerfilDeTreino,
    planejarTreino,
    mudarDescanso,
    proximoTreino,
    resumoDoTreino,
    salvarTreino,
    semana,
    sugerirDivisao,
    sugestaoDeAumento,
    FOCOS,
    tirarExercicio,
    trocarExercicio,
} from '../frontend/treino.js';

const QUINTA = '2026-12-10';
const AGORA = 1_000_000;

function novoUsuario(mudancas = {}) {
    return {
        nome: 'Teste', onboardingCompleted: true, peso: 75, ...calcularMetas(75, 4),
        nivel: 1, xp: 0, xpTotal: 0, streak: 0, ultimoDiaAtivo: null, updatedAt: QUINTA,
        water: 0, goles: [], refeicoes: [], questStatus: [false, false, false, false],
        equipamentos: ['Academia Completa'],
        plano: { dias: [0, 1, 3, 4], divisao: 'superior_inferior' },
        treinoAtual: null, treinos: [], modelos: {}, capitulos: 0, modoMinimo: false,
        ...mudancas,
    };
}

const feito = (nome, dia, exercicios = []) => ({ nome, dia, inicio: 1, fim: 2, exercicios });
const comecar = (u = novoUsuario()) => comecarTreino(u, 'Superior A', AGORA, QUINTA);
const serie = (u, i, j) => u.treinoAtual.exercicios[i].series[j];

describe('divisão e exercícios', () => {
    test('sugere a divisão pelo número de dias', () => {
        assert.deepEqual([1, 3, 4, 5, 6, 7].map(sugerirDivisao),
            ['corpo', 'corpo', 'superior_inferior', 'mista', 'ppl', 'ppl']);
    });

    test('todo treino tem exercícios, sem repetir, com qualquer equipamento', () => {
        const kits = [['Nenhum'], ['Halteres'], ['Barra'], ['Kettlebell'], ['Academia Completa'], ['Halteres', 'Barra']];
        for (const kit of kits) {
            for (const nome of Object.values(DIVISOES).flatMap((d) => d.ciclo)) {
                const lista = montarTreino(nome, kit);
                assert.ok(lista.length > 0, `${nome} com ${kit}`);
                assert.equal(new Set(lista).size, lista.length, `${nome} com ${kit}`);
            }
        }
    });

    test('só usa o equipamento que a pessoa tem', () => {
        const equips = (kit) => new Set(montarTreino('Inferior A', kit).map((n) => dadosDoExercicio(n).equip));
        assert.deepEqual([...equips(['Nenhum'])], ['corpo']);
        assert.deepEqual([...equips(['Halteres'])], ['halteres']);
    });

    test('treinos A e B são diferentes na academia', () => {
        assert.notDeepEqual(montarTreino('Superior A', ['Academia Completa']), montarTreino('Superior B', ['Academia Completa']));
    });

    test('nomes de exercícios são únicos', () => {
        assert.equal(new Set(EXERCICIOS.map((e) => e.nome)).size, EXERCICIOS.length);
    });
});

describe('foco e modo iniciante', () => {
    const ACADEMIA = ['Academia Completa'];
    const series = (lista) => lista.reduce((soma, e) => soma + e.series, 0);
    const doGrupo = (lista, ...grupos) => lista.filter((e) => grupos.includes(dadosDoExercicio(e.nome).grupo));

    test('o músculo em foco ganha séries e um exercício, e o treino cresce no máximo 2 séries', () => {
        const normal = planejarTreino('Superior A', { equipamentos: ACADEMIA });
        const foco = planejarTreino('Superior A', { equipamentos: ACADEMIA, focos: ['bracos'] });
        const bracos = (l) => doGrupo(l, 'bíceps', 'tríceps');
        assert.equal(bracos(foco).length, bracos(normal).length + 1);
        assert.ok(series(bracos(foco)) >= series(bracos(normal)) + 5);
        assert.ok(series(foco) <= series(normal) + 2, `${series(normal)} -> ${series(foco)}`);
    });

    test('foco não mexe no treino de outra região', () => {
        assert.deepEqual(
            planejarTreino('Inferior A', { equipamentos: ACADEMIA, focos: ['peito'] }),
            planejarTreino('Inferior A', { equipamentos: ACADEMIA }),
        );
    });

    test('glúteo entra nos dias de perna', () => {
        const lista = planejarTreino('Pernas A', { equipamentos: ACADEMIA, focos: ['gluteos'] });
        assert.equal(doGrupo(lista, 'glúteos').length, 1);
        assert.equal(doGrupo(planejarTreino('Empurrar A', { equipamentos: ACADEMIA, focos: ['gluteos'] }), 'glúteos').length, 0);
    });

    test('todo treino fica entre 2 e 5 séries, sem repetir, em qualquer combinação', () => {
        const kits = [['Nenhum'], ['Halteres'], ['Barra'], ['Kettlebell'], ACADEMIA];
        const chaves = Object.keys(FOCOS);
        const pares = [[], ...chaves.map((f) => [f]), ...chaves.flatMap((a, i) => chaves.slice(i + 1).map((b) => [a, b]))];
        for (const equipamentos of kits) for (const focos of pares) for (const iniciante of [true, false]) {
            for (const nome of Object.values(DIVISOES).flatMap((d) => d.ciclo)) {
                const lista = planejarTreino(nome, { equipamentos, focos, iniciante });
                const caso = [nome, equipamentos, focos, iniciante].join(' | ');
                assert.ok(lista.length > 0 && lista.length <= (iniciante ? 7 : 9), caso);
                assert.ok(lista.every((e) => e.series >= 2 && e.series <= 5), caso);
                assert.ok(series(lista) <= series(planejarTreino(nome, { equipamentos, iniciante })) + 2, caso);
                assert.equal(new Set(lista.map((e) => e.nome)).size, lista.length, caso);
            }
        }
    });

    test('iniciante recebe treino menor e sem os exercícios mais técnicos', () => {
        const lista = planejarTreino('Corpo inteiro A', { equipamentos: ACADEMIA, iniciante: true });
        assert.equal(lista.length, 5);
        assert.ok(lista.every((e) => e.series <= 3));
        assert.ok(!lista.some((e) => ['Agachamento livre', 'Remada curvada', 'Stiff'].includes(e.nome)));
    });

    test('nem dois focos deixam o treino longo demais', () => {
        const total = (iniciante, focos) => series(planejarTreino('Superior A', { equipamentos: ACADEMIA, focos, iniciante }));
        assert.ok(total(true, ['ombros', 'bracos']) <= total(true, []) + 2);
        assert.ok(total(false, ['ombros', 'bracos']) <= total(false, []) + 2);
    });

    test('mudar o foco remonta os treinos e guarda o histórico; não mudar nada não mexe', () => {
        const u = novoUsuario({ focos: [], iniciante: false, modelos: { 'Superior A': [{ nome: 'X', series: 3 }] }, treinos: [feito('Superior A', QUINTA)] });
        const novo = mudarPerfilDeTreino(u, { focos: ['peito'], iniciante: false });
        assert.deepEqual(novo.modelos, {});
        assert.equal(novo.treinos.length, 1);
        assert.equal(mudarPerfilDeTreino(u, { focos: [], iniciante: false }), u);
    });
});

describe('hora de aumentar', () => {
    const com = (nome, ...series) => [feito('Superior A', '2026-12-01', [{ nome, series: series.map(([kg, reps, rir]) => ({ kg, reps, rir })) }])];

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
        u = aplicarSugestao(concluirSerie(u, AGORA, QUINTA), 0, { kg: 65 });
        assert.deepEqual(u.treinoAtual.exercicios[0].series.map((s) => s.kg), [60, 65, 65, 65]);
    });
});

describe('próximo treino e semana', () => {
    test('semana começa na segunda', () => {
        assert.equal(diaDaSemana('2026-12-07'), 0);
        assert.equal(diaDaSemana('2026-12-13'), 6);
    });

    test('quem nunca treinou começa pelo primeiro, hoje', () => {
        assert.deepEqual(proximoTreino(novoUsuario(), QUINTA), { nome: 'Superior A', dia: QUINTA, emDias: 0 });
    });

    test('segue a ordem e volta ao começo do ciclo', () => {
        const u = novoUsuario({ treinos: [feito('Inferior B', '2026-12-08')] });
        assert.equal(proximoTreino(u, QUINTA).nome, 'Superior A');
    });

    test('faltar não pula treino', () => {
        const u = novoUsuario({ treinos: [feito('Superior A', '2026-12-01')] });
        assert.equal(proximoTreino(u, QUINTA).nome, 'Inferior A');
    });

    test('depois de treinar hoje, aponta para o próximo dia de treino', () => {
        const u = novoUsuario({ treinos: [feito('Superior A', '2026-12-11')] });
        assert.deepEqual(proximoTreino(u, '2026-12-11'), { nome: 'Inferior A', dia: '2026-12-14', emDias: 3 });
    });

    test('quem treina um dia por semana e já treinou vê a semana seguinte', () => {
        const u = novoUsuario({ plano: { dias: [3], divisao: 'corpo' }, treinos: [feito('Corpo inteiro A', QUINTA)] });
        assert.equal(proximoTreino(u, QUINTA).emDias, 7);
    });

    test('estado de cada dia', () => {
        const u = novoUsuario({ treinos: [feito('Superior A', '2026-12-08')] });
        assert.deepEqual(semana(u, QUINTA).map((d) => d.estado),
            ['passou', 'feito', 'descanso', 'hoje', 'treino', 'descanso', 'descanso']);
    });
});

describe('registro de séries', () => {
    test('concluir guarda a série, leva a carga adiante e inicia o descanso', () => {
        let u = ajustarSerie(comecar(), { kg: 62.5, reps: 9 });
        u = concluirSerie(u, AGORA, QUINTA);
        assert.equal(serie(u, 0, 0).feita, true);
        assert.equal(serie(u, 0, 1).kg, 62.5);
        assert.deepEqual(u.treinoAtual.cursor, [0, 1]);
        assert.equal(u.treinoAtual.descanso.fim, AGORA + 120_000);
        assert.equal(u.streak, 1);
    });

    test('desfazer funciona por 6 segundos', () => {
        const u = concluirSerie(comecar(), AGORA, QUINTA);
        const desfeito = desfazerSerie(u, AGORA + 5999);
        assert.equal(serie(desfeito, 0, 0).feita, false);
        assert.deepEqual(desfeito.treinoAtual.cursor, [0, 0]);
        assert.equal(desfeito.treinoAtual.descanso, null);
        assert.equal(desfazerSerie(u, AGORA + 6000), u);
    });

    test('+15s estende e pular encerra o descanso', () => {
        const u = concluirSerie(comecar(), AGORA, QUINTA);
        assert.equal(mudarDescanso(u, 15, AGORA).treinoAtual.descanso.fim, AGORA + 135_000);
        assert.equal(mudarDescanso(u, null, AGORA).treinoAtual.descanso, null);
    });

    test('última série do exercício passa para o próximo', () => {
        let u = comecar();
        const total = u.treinoAtual.exercicios[0].series.length;
        for (let n = 0; n < total; n++) u = concluirSerie(u, AGORA, QUINTA);
        assert.deepEqual(u.treinoAtual.cursor, [1, 0]);
    });

    test('corrigir uma série feita reabre só ela', () => {
        const u = editarSerie(concluirSerie(comecar(), AGORA, QUINTA), 0, 0);
        assert.equal(serie(u, 0, 0).feita, false);
        assert.deepEqual(u.treinoAtual.cursor, [0, 0]);
    });

    test('adicionar e tirar exercício e série', () => {
        let u = adicionarExercicio(comecar(), 'Meu exercício');
        const ultimo = u.treinoAtual.exercicios.length - 1;
        assert.deepEqual(u.treinoAtual.cursor, [ultimo, 0]);
        assert.equal(adicionarSerie(u, ultimo).treinoAtual.exercicios[ultimo].series.length, 4);
        assert.equal(tirarExercicio(u, ultimo).treinoAtual.exercicios.length, ultimo);
        u = concluirSerie(u, AGORA, QUINTA);
        assert.equal(tirarExercicio(u, ultimo), u); // com série feita não sai
    });

    test('trocar mantém o lugar e as séries, e só antes da primeira série', () => {
        const u = trocarExercicio(comecar(), 0, 'Supino com halteres');
        assert.equal(u.treinoAtual.exercicios[0].nome, 'Supino com halteres');
        assert.equal(u.treinoAtual.exercicios[0].series.length, 4);
        assert.deepEqual(u.treinoAtual.cursor, [0, 0]);
        assert.equal(trocarExercicio(u, 0, 'remada curvada'), u); // já está no treino
        const comSerie = concluirSerie(u, AGORA, QUINTA);
        assert.equal(trocarExercicio(comSerie, 0, 'Supino máquina'), comSerie);
    });

    test('a sua versão do treino vale no próximo, e dá para voltar à sugestão', () => {
        const minha = [{ nome: 'Supino com halteres', series: 3 }];
        const u = guardarModelo(novoUsuario(), 'Superior A', minha);
        assert.deepEqual(comecar(u).treinoAtual.exercicios.map((e) => [e.nome, e.series.length]), [['Supino com halteres', 3]]);
        assert.deepEqual(guardarModelo(u, 'Superior A', null).modelos, {});
    });

    test('tirar todos os exercícios deixa o treino sem série aberta', () => {
        let u = comecar();
        while (u.treinoAtual.exercicios.length) u = tirarExercicio(u, 0);
        assert.equal(u.treinoAtual.cursor, null);
    });
});

describe('salvar treino', () => {
    const treinar = (u, series = 2) => {
        u = ajustarSerie(comecar(u), { kg: 60, reps: 8 });
        for (let n = 0; n < series; n++) u = concluirSerie(u, AGORA, QUINTA);
        return u;
    };

    test('guarda só as séries feitas e paga XP uma vez por dia', () => {
        const r = salvarTreino(treinar(novoUsuario()), AGORA + 5, QUINTA);
        assert.equal(r.ganho, 30); // só um exercício: treino mínimo
        assert.equal(r.usuario.treinoAtual, null);
        assert.deepEqual(r.usuario.treinos[0].exercicios.map((e) => [e.nome, e.series.length]), [['Supino reto', 2]]);
        assert.deepEqual(r.concluidas.map((m) => m.nome), ['Treinar']);
        assert.equal(r.usuario.xpTotal, 30);
        assert.equal(salvarTreino(treinar(r.usuario), AGORA, QUINTA).ganho, 0);
    });

    test('apagar o treino do dia não deixa ganhar o XP de novo', () => {
        const { usuario } = salvarTreino(treinar(novoUsuario()), AGORA, QUINTA);
        const semTreino = apagarTreino(usuario, usuario.treinos[0]);
        assert.equal(semTreino.treinos.length, 0);
        assert.equal(semTreino.xpTotal, usuario.xpTotal);
        assert.equal(salvarTreino(treinar(semTreino), AGORA, QUINTA).ganho, 0);
    });

    test('hoje tô cansado: abre com 1 exercício, sem encurtar nem pular o próximo treino', () => {
        const cansado = comecar(novoUsuario({ modoMinimo: true }));
        assert.equal(cansado.treinoAtual.exercicios.length, 1);
        const { usuario } = salvarTreino(concluirSerie(cansado, AGORA, QUINTA), AGORA, QUINTA);
        assert.deepEqual(usuario.modelos, {});
        assert.equal(usuario.questStatus[0], true);
        assert.equal(proximoTreino(usuario, '2026-12-11').nome, 'Superior A');
    });

    test('na próxima vez mostra a última carga e mantém a lista inteira', () => {
        const antes = comecar().treinoAtual.exercicios.length;
        const { usuario } = salvarTreino(treinar(novoUsuario()), AGORA, QUINTA);
        const u = comecar(usuario);
        assert.deepEqual(serie(u, 0, 0).antes, { kg: 60, reps: 8, rir: 2 });
        assert.equal(serie(u, 0, 0).kg, 60);
        assert.equal(serie(u, 0, 3).antes, null);
        assert.equal(serie(u, 0, 3).kg, 60);
        assert.equal(u.treinoAtual.exercicios.length, antes);
    });

    test('treino que passa da meia-noite fica no dia em que começou, sem quebrar o streak', () => {
        const r = salvarTreino(treinar(novoUsuario()), AGORA, '2026-12-11');
        assert.equal(r.usuario.treinos[0].dia, QUINTA);
        assert.equal(r.usuario.streak, 1);
    });

    test('recorde soma 10 XP, até 3 por treino', () => {
        const nomes = ['A', 'B', 'C', 'D'];
        const antigo = feito('Superior A', '2026-12-01', nomes.map((nome) => ({ nome, series: [{ kg: 20, reps: 10, rir: 2 }] })));
        const ganhoCom = (quantos) => {
            const exercicios = nomes.map((nome, i) => ({
                nome, series: [{ kg: i < quantos ? 25 : 20, reps: 10, rir: 2, feita: true }],
            }));
            const u = novoUsuario({ treinos: [antigo], treinoAtual: { nome: 'Superior A', dia: QUINTA, inicio: 1, fim: 2, exercicios } });
            return salvarTreino(u, AGORA, QUINTA).ganho;
        };
        assert.deepEqual([0, 1, 3, 4].map(ganhoCom), [60, 70, 90, 90]);
    });

    test('resumo soma séries e volume', () => {
        const { feitas, volume } = resumoDoTreino(treinar(novoUsuario()).treinoAtual);
        assert.equal(feitas, 2);
        assert.equal(volume, 960); // 60 x 8 em duas séries
    });
});

describe('backup com treino', () => {
    const ler = (u) => lerBackup(JSON.stringify(montarBackup({ Teste: u }, QUINTA)));

    test('leva histórico e treino em andamento', () => {
        const { usuario } = salvarTreino(concluirSerie(comecar(), AGORA, QUINTA), AGORA, QUINTA);
        const u = concluirSerie(comecar(usuario), AGORA, QUINTA);
        assert.deepEqual(ler(u).usuarios.Teste, u);
    });

    test('recusa plano ou séries danificados', () => {
        assert.ok(ler(novoUsuario({ plano: { dias: [9], divisao: 'corpo' } })).erro);
        assert.ok(ler(novoUsuario({ plano: { dias: [1], divisao: 'xyz' } })).erro);
        assert.ok(ler(novoUsuario({ treinos: [feito('A', QUINTA, [{ nome: 'X', series: [{ kg: 'a' }] }])] })).erro);
    });
});
