import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
    MISSOES,
    arredondar,
    bateuMeta,
    calcularMetas,
    contarStreak,
    desfazerAgua,
    diaAnterior,
    diaLocal,
    formatarNumero,
    getForma,
    getRank,
    getTitulo,
    migrarUsuario,
    mudarModoMinimo,
    rankDoUsuario,
    registrarAgua,
    registrarRefeicao,
    somarMacro,
    somarXp,
    validarRefeicao,
    virarDia,
} from '../frontend/regras.js';

// O bug das 21h só aparece no fuso do Brasil, então os testes rodam nele em qualquer computador.
process.env.TZ = 'America/Sao_Paulo';

const HOJE = '2026-12-10';
const LANCHE = { nome: 'Lanche', prot: 10, carbo: 10, gordura: 5 };

function novoUsuario(mudancas = {}) {
    return {
        nome: 'Teste',
        ...calcularMetas(75, 4), // 135g prot, 262.5g carbo, 3L
        nivel: 1,
        xp: 0,
        xpTotal: 0,
        streak: 0,
        ultimoDiaAtivo: null,
        water: 0,
        goles: [],
        plano: null,
        treinoAtual: null,
        treinos: [],
        modelos: {},
        dias: [],
        capitulos: 0,
        modoMinimo: false,
        refeicoes: [],
        questStatus: [false, false, false, false],
        updatedAt: HOJE,
        ...mudancas,
    };
}

describe('datas', () => {
    test('o dia vira à meia-noite do Brasil, não às 21h', () => {
        assert.equal(diaLocal(new Date('2026-12-10T20:59:00-03:00')), '2026-12-10');
        assert.equal(diaLocal(new Date('2026-12-10T21:01:00-03:00')), '2026-12-10');
        assert.equal(diaLocal(new Date('2026-12-10T23:59:59-03:00')), '2026-12-10');
        assert.equal(diaLocal(new Date('2026-12-11T00:00:00-03:00')), '2026-12-11');
    });

    test('dia anterior atravessa mês, ano e ano bissexto', () => {
        assert.equal(diaAnterior('2026-12-10'), '2026-12-09');
        assert.equal(diaAnterior('2027-01-01'), '2026-12-31');
        assert.equal(diaAnterior('2028-03-01'), '2028-02-29');
    });
});

describe('streak', () => {
    test('primeiro registro começa em 1 e repetir no dia não soma', () => {
        let u = contarStreak(novoUsuario(), HOJE);
        assert.equal(u.streak, 1);
        u = contarStreak(u, HOJE);
        assert.equal(u.streak, 1);
    });

    test('dias seguidos somam, inclusive na virada do ano', () => {
        let u = novoUsuario();
        for (const dia of ['2026-12-30', '2026-12-31', '2027-01-01']) u = contarStreak(virarDia(u, dia), dia);
        assert.equal(u.streak, 3);
    });

    // 10/12/2026 é quinta. Plano: segunda, terça, quinta e sexta.
    const PLANO = { dias: [0, 1, 3, 4], divisao: 'superior_inferior' };
    const comStreak = (ultimo, plano = PLANO) => novoUsuario({ plano, streak: 8, ultimoDiaAtivo: ultimo, updatedAt: ultimo });

    test('descanso planejado conta, mesmo sem abrir o app', () => {
        const u = virarDia(comStreak('2026-12-11'), '2026-12-14'); // sexta -> segunda
        assert.equal(u.streak, 10);
        assert.equal(contarStreak(u, '2026-12-14').streak, 11);
    });

    test('faltar em dia de treino corta pela metade, sem zerar', () => {
        assert.equal(virarDia(comStreak('2026-12-10'), '2026-12-12').streak, 4); // faltou sexta
    });

    test('depois da falta, o descanso só volta a contar com um registro', () => {
        assert.equal(virarDia(comStreak('2026-12-10'), '2026-12-14').streak, 4);
    });

    test('sumir por semanas zera', () => {
        assert.equal(virarDia(comStreak('2026-12-10'), '2027-01-10').streak, 0);
    });

    test('abrir o app todo dia ou só no fim dá o mesmo resultado', () => {
        let diario = comStreak('2026-12-10');
        for (const dia of ['2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14']) diario = virarDia(diario, dia);
        assert.equal(diario.streak, virarDia(comStreak('2026-12-10'), '2026-12-14').streak);
    });

    test('sem plano de treino, dia sem registro é falta', () => {
        assert.equal(virarDia(comStreak('2026-12-10', null), '2026-12-12').streak, 4);
    });

    test('relógio que voltou não apaga o streak', () => {
        const u = contarStreak(novoUsuario({ streak: 9, ultimoDiaAtivo: '2026-12-11' }), HOJE);
        assert.equal(u.streak, 9);
    });
});

describe('virada do dia', () => {
    const cheio = {
        refeicoes: [LANCHE],
        water: 2,
        questStatus: [true, true, true, true],
        streak: 5,
        ultimoDiaAtivo: HOJE,
        xpTotal: 80,
    };

    test('no mesmo dia nada muda', () => {
        const u = novoUsuario(cheio);
        assert.equal(virarDia(u, HOJE), u);
    });

    test('no dia seguinte zera o diário e mantém streak e XP', () => {
        const u = virarDia(novoUsuario(cheio), '2026-12-11');
        assert.deepEqual(u.refeicoes, []);
        assert.equal(u.water, 0);
        assert.deepEqual(u.questStatus, [false, false, false, false]);
        assert.equal(u.streak, 5);
        assert.equal(u.xpTotal, 80);
        assert.equal(u.updatedAt, '2026-12-11');
    });

    test('guarda o dia que terminou no histórico, uma vez só', () => {
        const u = virarDia(virarDia(novoUsuario(cheio), '2026-12-11'), '2026-12-12');
        assert.deepEqual(u.dias, [{ dia: HOJE, refeicoes: [LANCHE], water: 2 }]);
    });

    test('depois de um dia inteiro sem registro o streak cai pela metade', () => {
        assert.equal(virarDia(novoUsuario(cheio), '2026-12-12').streak, 2);
    });

    test('abrir o app sem registrar não segura o streak', () => {
        const aberto = virarDia(novoUsuario(cheio), '2026-12-11');
        assert.equal(virarDia(aberto, '2026-12-12').streak, 2);
    });

    test('data salva no futuro não apaga as refeições', () => {
        const u = virarDia(novoUsuario({ ...cheio, updatedAt: '2026-12-11' }), HOJE);
        assert.equal(u.refeicoes.length, 1);
        assert.equal(u.updatedAt, HOJE);
    });
});

describe('XP', () => {
    test('soma, sobe de nível e guarda a sobra', () => {
        const { usuario, ganho } = somarXp(novoUsuario({ xp: 95, xpTotal: 95 }), 10);
        assert.equal(ganho, 10);
        assert.equal(usuario.nivel, 2);
        assert.equal(usuario.xp, 5);
        assert.equal(usuario.xpTotal, 105);
    });

    test('bônus de streak entra a partir de 3, 7 e 14 dias', () => {
        const ganhos = [2, 3, 7, 14].map((streak) => somarXp(novoUsuario({ streak }), 20).ganho);
        assert.deepEqual(ganhos, [20, 22, 25, 30]);
    });
});

describe('registros', () => {
    const registrarTres = (u) => [1, 2, 3].reduce((x) => registrarRefeicao(x, LANCHE, HOJE).usuario, u);

    test('refeição paga 5 XP e a terceira cumpre a missão de comer', () => {
        let r = registrarRefeicao(novoUsuario(), LANCHE, HOJE);
        assert.equal(r.ganho, 5);
        assert.deepEqual(r.concluidas, []);
        r = registrarRefeicao(registrarRefeicao(r.usuario, LANCHE, HOJE).usuario, LANCHE, HOJE);
        assert.deepEqual(r.concluidas, [{ id: 'comer', nome: 'Comer', ganho: 15 }]);
        assert.equal(r.usuario.xpTotal, 30);
        assert.equal(r.usuario.streak, 1);
    });

    test('todo XP anunciado é somado, já com o bônus de hoje', () => {
        const u = novoUsuario({ streak: 6, ultimoDiaAtivo: '2026-12-09', modoMinimo: true });
        const r = registrarRefeicao(u, LANCHE, HOJE);
        const anunciado = r.ganho + r.concluidas.reduce((soma, m) => soma + m.ganho, 0);
        assert.equal(r.usuario.xpTotal, anunciado);
        assert.equal(r.usuario.streak, 7);
        assert.equal(r.ganho, 6); // 5 x 1.25: o bônus do 7º dia já vale hoje
    });

    test('só as 4 primeiras refeições do dia pagam, mas todas ficam registradas', () => {
        let u = novoUsuario();
        const ganhos = [];
        for (let n = 0; n < 5; n++) {
            const r = registrarRefeicao(u, LANCHE, HOJE);
            ganhos.push(r.ganho);
            u = r.usuario;
        }
        assert.deepEqual(ganhos, [5, 5, 5, 5, 0]);
        assert.equal(u.refeicoes.length, 5);
        assert.equal(registrarRefeicao(u, LANCHE, '2026-12-11').ganho, 5);
    });

    test('passar da meta de comida paga igual', () => {
        const exagero = { nome: 'Rodízio', prot: 300, carbo: 900, gordura: 200 };
        assert.equal(registrarRefeicao(novoUsuario(), exagero, HOJE).ganho, 5);
    });

    test('as missões de um dia completo somam 55', () => {
        assert.equal(MISSOES.reduce((soma, m) => soma + m.xp, 0), 55);
    });

    test('chegar perto da água já cumpre a missão, uma única vez', () => {
        let r = registrarAgua(novoUsuario({ water: 2 }), 0.25, HOJE); // meta 3 L
        assert.deepEqual(r.concluidas, []);
        r = registrarAgua(r.usuario, 0.25, HOJE);
        assert.deepEqual(r.concluidas, [{ id: 'hidratar', nome: 'Hidratar', ganho: 15 }]);
        r = registrarAgua(r.usuario, 0.5, HOJE);
        assert.deepEqual(r.concluidas, []);
        assert.equal(r.usuario.xpTotal, 15);
    });

    test('as três missões fecham o capítulo, em qualquer ordem', () => {
        const treino = { nome: 'Superior A', dia: HOJE, inicio: 1, fim: 2, exercicios: [] };
        const u = registrarTres(novoUsuario({ treinos: [treino] }));
        assert.equal(u.capitulos, 0);
        const r = registrarAgua(u, 3, HOJE);
        assert.deepEqual(r.concluidas.map((m) => m.id), ['hidratar', 'capitulo']);
        assert.equal(r.usuario.capitulos, 1);
        assert.equal(registrarAgua(r.usuario, 1, HOJE).usuario.capitulos, 1);
    });

    test('descanso planejado cumpre a missão de treinar', () => {
        const plano = { dias: [0, 1], divisao: 'corpo' }; // 10/12/2026 é quinta
        const u = registrarTres(novoUsuario({ plano }));
        assert.equal(u.questStatus[0], true);
        assert.equal(registrarAgua(u, 3, HOJE).usuario.capitulos, 1);
    });

    test('hoje tô cansado: pede menos, paga o mesmo e volta ao normal amanhã', () => {
        const u = registrarAgua(registrarRefeicao(novoUsuario(), LANCHE, HOJE).usuario, 0.5, HOJE).usuario;
        const r = mudarModoMinimo(u, true, HOJE);
        assert.deepEqual(r.concluidas.map((m) => [m.id, m.ganho]), [['comer', 15], ['hidratar', 15]]);
        assert.deepEqual(mudarModoMinimo(r.usuario, false, HOJE).usuario.questStatus, r.usuario.questStatus);
        assert.equal(virarDia(r.usuario, '2026-12-11').modoMinimo, false);
    });

    test('água guarda cada registro, sem arredondar 250 ml', () => {
        let u = registrarAgua(novoUsuario(), 0.25, HOJE, '08:00').usuario;
        u = registrarAgua(u, 0.5, HOJE, '09:00').usuario;
        assert.equal(u.water, 0.75);
        assert.deepEqual(u.goles, [{ hora: '08:00', litros: 0.25 }, { hora: '09:00', litros: 0.5 }]);
    });

    test('desfazer água não tira XP nem deixa a missão pagar de novo', () => {
        const cheia = registrarAgua(novoUsuario({ water: 2.5 }), 0.5, HOJE).usuario;
        const desfeita = desfazerAgua(cheia);
        assert.equal(desfeita.water, 2.5);
        assert.equal(desfeita.xpTotal, 15);
        assert.equal(registrarAgua(desfeita, 0.5, HOJE).usuario.xpTotal, 15);
        assert.equal(desfazerAgua(desfeita), desfeita); // nada mais para desfazer
    });

    test('só água não conta para o streak', () => {
        assert.equal(registrarAgua(novoUsuario(), 0.5, HOJE).usuario.streak, 0);
    });

    test('registrar com o app aberto desde ontem cai no dia novo', () => {
        const ontem = registrarRefeicao(novoUsuario(), LANCHE, HOJE).usuario;
        const { usuario } = registrarRefeicao(ontem, { ...LANCHE, nome: 'Café' }, '2026-12-11');
        assert.deepEqual(usuario.refeicoes.map((r) => r.nome), ['Café']);
        assert.equal(usuario.streak, 2);
    });

    test('não altera o usuário recebido', () => {
        const u = novoUsuario();
        registrarRefeicao(u, LANCHE, HOJE);
        assert.deepEqual(u, novoUsuario());
    });
});

describe('macros e validação', () => {
    test('soma sem sobra de casas decimais', () => {
        assert.equal(somarMacro([{ prot: 0.1 }, { prot: 0.2 }], 'prot'), 0.3);
        assert.equal(arredondar(2.349), 2.3);
    });

    test('número na tela usa vírgula', () => {
        assert.deepEqual([62.5, 3, 0.25, 0.1 + 0.2].map(formatarNumero), ['62,5', '3', '0,25', '0,3']);
    });

    test('a meta é batida quando a tela mostra valores iguais', () => {
        assert.equal(bateuMeta(3, 3.04), true);
        assert.equal(bateuMeta(2.9, 3.04), false);
    });

    test('recusa nome vazio, negativo, não número e tudo zero', () => {
        const base = { nome: 'Almoço', prot: 1, carbo: 0, gordura: 0 };
        assert.ok(validarRefeicao({ ...base, nome: '  ' }).erro);
        assert.ok(validarRefeicao({ ...base, prot: -1 }).erro);
        assert.ok(validarRefeicao({ ...base, carbo: NaN }).erro);
        assert.ok(validarRefeicao({ ...base, prot: 0 }).erro);
        assert.deepEqual(validarRefeicao({ ...base, nome: ' Almoço ' }), { refeicao: base });
    });
});

describe('migração de perfis antigos', () => {
    test('tira o premium e aproveita o dia com refeição', () => {
        const { ultimoDiaAtivo, ...antigo } = novoUsuario({
            premium: true, proteinUnlocked: true, waterUnlocked: false, streak: 1, refeicoes: [LANCHE],
        });
        const u = migrarUsuario(antigo, HOJE);
        assert.equal('premium' in u, false);
        assert.equal('proteinUnlocked' in u, false);
        assert.equal(u.ultimoDiaAtivo, HOJE);
        assert.equal(registrarRefeicao(u, LANCHE, '2026-12-11').usuario.streak, 2);
    });

    test('perfil da fase 7 ganha capítulos e recomeça as missões do dia', () => {
        const { capitulos, modoMinimo, ...antigo } = novoUsuario({ questStatus: [true, true, false, true], xpTotal: 90 });
        const u = migrarUsuario(antigo, HOJE);
        assert.deepEqual(u.questStatus, [false, false, false, false]);
        assert.equal(u.capitulos, 0);
        assert.equal(u.xpTotal, 90);
        assert.deepEqual(migrarUsuario({ ...u, questStatus: [true, false, false, false] }, HOJE).questStatus, [true, false, false, false]);
    });

    test('perfil sem registros de água ganha a lista vazia', () => {
        const { goles, ...antigo } = novoUsuario({ water: 1.5 });
        const u = migrarUsuario(antigo, HOJE);
        assert.deepEqual(u.goles, []);
        assert.equal(u.water, 1.5);
    });

    test('rank conquistado com os limites antigos não cai', () => {
        const u = migrarUsuario(novoUsuario({ xpTotal: 1100, rank: 'B-Rank' }), HOJE);
        assert.equal(rankDoUsuario(u), 'B-Rank');
        assert.equal(rankDoUsuario({ ...u, xpTotal: 9000 }), 'A-Rank');
        assert.equal(rankDoUsuario(migrarUsuario(novoUsuario({ rank: 'inventado' }), HOJE)), 'E-Rank');
    });

    test('dia salvo em UTC à frente é trazido para hoje', () => {
        const { ultimoDiaAtivo, ...antigo } = novoUsuario({ updatedAt: '2026-12-11', refeicoes: [LANCHE] });
        assert.equal(migrarUsuario(antigo, HOJE).ultimoDiaAtivo, HOJE);
    });
});

test('rank, forma e título nos limites', () => {
    assert.deepEqual([0, 699, 700, 15000, 29999, 30000].map(getRank), ['E-Rank', 'E-Rank', 'D-Rank', 'S-Rank', 'S-Rank', 'SS-Rank']);
    assert.deepEqual([3, 4, 21].map(getForma), ['Iniciante', 'Avançado', 'Deus']);
    assert.equal(getTitulo('S-Rank', 'Elite'), 'Senhor da Rotina');
});
