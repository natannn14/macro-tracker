import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { EXERCICIOS, dadosDoExercicio } from '../frontend/regras/exercicios.js';
import { EXIGENCIAS, regioesExigidas } from '../frontend/regras/limitacoes.js';
import {
    DIVISOES,
    FOCOS,
    guardarModelo,
    montarTreino,
    motivosDoTreino,
    mudarPerfilDeTreino,
    alternarEquipamento,
    planejarTreino,
    proximoTreino,
    semana,
    sugerirDivisao,
} from '../frontend/regras/planos.js';
import { HOJE, PLANO, novoPerfil, treinoSalvo } from './ajudantes.js';

const comPlano = (mudancas) => novoPerfil({ plano: PLANO, ...mudancas });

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
        const u = comPlano({ focos: [], iniciante: false, modelos: { 'Superior A': [{ nome: 'X', series: 3 }] }, treinos: [treinoSalvo('Superior A', HOJE)] });
        const novo = mudarPerfilDeTreino(u, { focos: ['peito'], iniciante: false });
        assert.deepEqual(novo.modelos, {});
        assert.equal(novo.treinos.length, 1);
        assert.equal(mudarPerfilDeTreino(u, { focos: [], iniciante: false }), u);
    });
});

describe('próximo treino e semana', () => {
    test('quem nunca treinou começa pelo primeiro, hoje', () => {
        assert.deepEqual(proximoTreino(comPlano(), HOJE), { nome: 'Superior A', dia: HOJE, emDias: 0 });
    });

    test('segue a ordem e volta ao começo do ciclo', () => {
        const u = comPlano({ treinos: [treinoSalvo('Inferior B', '2026-12-08')] });
        assert.equal(proximoTreino(u, HOJE).nome, 'Superior A');
    });

    test('faltar não pula treino', () => {
        const u = comPlano({ treinos: [treinoSalvo('Superior A', '2026-12-01')] });
        assert.equal(proximoTreino(u, HOJE).nome, 'Inferior A');
    });

    test('depois de treinar hoje, aponta para o próximo dia de treino', () => {
        const u = comPlano({ treinos: [treinoSalvo('Superior A', '2026-12-11')] });
        assert.deepEqual(proximoTreino(u, '2026-12-11'), { nome: 'Inferior A', dia: '2026-12-14', emDias: 3 });
    });

    test('quem treina um dia por semana e já treinou vê a semana seguinte', () => {
        const u = comPlano({ plano: { dias: [3], divisao: 'corpo' }, treinos: [treinoSalvo('Corpo inteiro A', HOJE)] });
        assert.equal(proximoTreino(u, HOJE).emDias, 7);
    });

    test('estado de cada dia', () => {
        const u = comPlano({ treinos: [treinoSalvo('Superior A', '2026-12-08')] });
        assert.deepEqual(semana(u, HOJE).map((d) => d.estado),
            ['passou', 'feito', 'descanso', 'hoje', 'treino', 'descanso', 'descanso']);
    });
});

describe('limitações', () => {
    const chaves = Object.keys(EXIGENCIAS);
    const todas = [[], ...chaves.map((l) => [l]), ...chaves.flatMap((a, i) => chaves.slice(i + 1).map((b) => [a, b])), chaves];

    test('nenhum treino traz exercício que exige a região marcada, e nenhum fica vazio', () => {
        const kits = [['Nenhum'], ['Halteres'], ['Barra'], ['Kettlebell'], ['Academia Completa']];
        for (const equipamentos of kits) for (const limitacoes of todas) for (const iniciante of [true, false]) for (const focos of [[], ['pernas', 'ombros']]) {
            for (const nome of Object.values(DIVISOES).flatMap((d) => d.ciclo)) {
                const lista = planejarTreino(nome, { equipamentos, limitacoes, iniciante, focos }).map((e) => e.nome);
                const caso = [nome, equipamentos, limitacoes, iniciante, focos].join(' | ');
                assert.ok(lista.length >= (limitacoes.length ? 3 : 1), caso);
                assert.ok(lista.every((n) => !regioesExigidas(n, limitacoes).length), `${caso}: ${lista}`);
                assert.equal(new Set(lista).size, lista.length, caso);
            }
        }
    });

    test('na academia, o treino continua com os mesmos músculos', () => {
        const grupos = (limitacoes) => new Set(planejarTreino('Corpo inteiro A', { equipamentos: ['Academia Completa'], limitacoes }).map((e) => dadosDoExercicio(e.nome).grupo));
        for (const limitacoes of todas) assert.deepEqual(grupos(limitacoes), grupos([]), limitacoes.join());
    });

    test('todo exercício e movimento citado nas listas existe', () => {
        for (const { nomes, familias } of Object.values(EXIGENCIAS)) {
            assert.deepEqual(nomes.filter((n) => !EXERCICIOS.some((e) => e.nome === n)), []);
            assert.deepEqual(familias.filter((f) => !EXERCICIOS.some((e) => e.familia === f)), []);
        }
        assert.deepEqual(regioesExigidas('Agachamento livre', chaves), ['joelho', 'lombar']);
        assert.deepEqual(regioesExigidas('Leg press', chaves), []);
        assert.deepEqual(regioesExigidas('Meu exercício', chaves), []);
    });

    test('o motivo diz o que saiu e por quê, e some quando a pessoa muda a lista', () => {
        const u = comPlano({ limitacoes: ['lombar'], iniciante: false });
        assert.deepEqual(motivosDoTreino('Inferior A', u), ['Para poupar a lombar, saíram: Agachamento livre e Stiff.']);
        assert.deepEqual(motivosDoTreino('Inferior A', comPlano()), []);
        assert.equal(motivosDoTreino('Superior A', comPlano({ focos: ['bracos'], iniciante: true })).length, 2);
        assert.deepEqual(motivosDoTreino('Inferior A', guardarModelo(u, 'Inferior A', [{ nome: 'Leg press', series: 3 }])), []);
    });

    test('mudar a limitação remonta os treinos e mantém o resto', () => {
        const u = comPlano({ focos: ['peito'], modelos: { 'Superior A': [{ nome: 'X', series: 3 }] } });
        const novo = mudarPerfilDeTreino(u, { limitacoes: ['ombro'] });
        assert.deepEqual([novo.limitacoes, novo.focos, novo.modelos], [['ombro'], ['peito'], {}]);
        assert.equal(mudarPerfilDeTreino(u, { limitacoes: [] }), u);
    });

    test('mudar o equipamento remonta os treinos e guarda o histórico; a mesma escolha não mexe', () => {
        const u = comPlano({ equipamentos: ['Halteres', 'Barra'], modelos: { 'Superior A': [{ nome: 'X', series: 3 }] }, treinos: [treinoSalvo('Superior A', HOJE)] });
        const novo = mudarPerfilDeTreino(u, { equipamentos: ['Nenhum'] });
        assert.deepEqual([novo.equipamentos, novo.modelos, novo.treinos.length], [['Nenhum'], {}, 1]);
        assert.ok(planejarTreino('Superior A', novo).every((e) => dadosDoExercicio(e.nome).equip === 'corpo'));
        assert.equal(mudarPerfilDeTreino(u, { equipamentos: ['Barra', 'Halteres'] }), u);
    });

    test('perfil antigo sem equipamento salvo não é remontado à toa', () => {
        const u = comPlano({ equipamentos: undefined });
        assert.equal(mudarPerfilDeTreino(u, {}), u);
    });

    test('"Nenhum" não combina com outros equipamentos', () => {
        assert.deepEqual(alternarEquipamento(['Halteres'], 'Barra'), ['Halteres', 'Barra']);
        assert.deepEqual(alternarEquipamento(['Halteres', 'Barra'], 'Barra'), ['Halteres']);
        assert.deepEqual(alternarEquipamento(['Halteres'], 'Nenhum'), ['Nenhum']);
        assert.deepEqual(alternarEquipamento(['Nenhum'], 'Barra'), ['Barra']);
    });
});
