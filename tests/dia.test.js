import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
    MISSOES,
    corrigirAlimento,
    desfazerAgua,
    mudarModoMinimo,
    registrarAgua,
    registrarAlimentos,
    tirarAlimentos,
    virarDia,
} from '../frontend/regras/dia.js';
import { HOJE, LANCHE, novoPerfil } from './ajudantes.js';

const comer = (u, refeicao = 'cafe', dia = HOJE) => registrarAlimentos(u, [LANCHE], refeicao, dia);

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
        const u = novoPerfil(cheio);
        assert.equal(virarDia(u, HOJE), u);
    });

    test('no dia seguinte zera o diário e mantém streak e XP', () => {
        const u = virarDia(novoPerfil(cheio), '2026-12-11');
        assert.deepEqual(u.refeicoes, []);
        assert.equal(u.water, 0);
        assert.deepEqual(u.questStatus, [false, false, false, false]);
        assert.equal(u.streak, 5);
        assert.equal(u.xpTotal, 80);
        assert.equal(u.updatedAt, '2026-12-11');
    });

    test('guarda o dia que terminou no histórico, uma vez só', () => {
        const u = virarDia(virarDia(novoPerfil(cheio), '2026-12-11'), '2026-12-12');
        assert.deepEqual(u.dias, [{ dia: HOJE, refeicoes: [LANCHE], water: 2 }]);
    });

    test('depois de um dia inteiro sem registro o streak cai pela metade', () => {
        assert.equal(virarDia(novoPerfil(cheio), '2026-12-12').streak, 2);
    });

    test('abrir o app sem registrar não segura o streak', () => {
        const aberto = virarDia(novoPerfil(cheio), '2026-12-11');
        assert.equal(virarDia(aberto, '2026-12-12').streak, 2);
    });

    test('data salva no futuro não apaga as refeições', () => {
        const u = virarDia(novoPerfil({ ...cheio, updatedAt: '2026-12-11' }), HOJE);
        assert.equal(u.refeicoes.length, 1);
        assert.equal(u.updatedAt, HOJE);
    });
});

describe('registros', () => {
    const registrarTres = (u) => ['cafe', 'almoco', 'jantar'].reduce((x, refeicao) => comer(x, refeicao).usuario, u);

    test('refeição paga 5 XP e a terceira cumpre a missão de comer', () => {
        let r = comer(novoPerfil());
        assert.equal(r.ganho, 5);
        assert.deepEqual(r.concluidas, []);
        r = comer(comer(r.usuario, 'almoco').usuario, 'jantar');
        assert.deepEqual(r.concluidas, [{ id: 'comer', nome: 'Comer', ganho: 15 }]);
        assert.equal(r.usuario.xpTotal, 30);
        assert.equal(r.usuario.streak, 1);
    });

    test('todo XP anunciado é somado, já com o bônus de hoje', () => {
        const u = novoPerfil({ streak: 6, ultimoDiaAtivo: '2026-12-09', modoMinimo: true });
        const r = comer(u);
        const anunciado = r.ganho + r.concluidas.reduce((soma, m) => soma + m.ganho, 0);
        assert.equal(r.usuario.xpTotal, anunciado);
        assert.equal(r.usuario.streak, 7);
        assert.equal(r.ganho, 6); // 5 x 1.25: o bônus do 7º dia já vale hoje
    });

    test('o XP é da refeição: outro alimento na mesma não paga de novo', () => {
        const u = comer(novoPerfil(), 'almoco').usuario;
        const r = registrarAlimentos(u, [LANCHE, LANCHE], 'almoco', HOJE);
        assert.equal(r.ganho, 0);
        assert.equal(r.usuario.refeicoes.length, 3);
        assert.deepEqual(r.concluidas, []); // três alimentos, uma refeição só
        assert.equal(comer(r.usuario, 'jantar').ganho, 5);
        assert.equal(comer(r.usuario, 'almoco', '2026-12-11').ganho, 5);
    });

    test('apagar e registrar outra vez não paga de novo, nem tira o que já foi ganho', () => {
        const u = registrarTres(novoPerfil());
        const vazio = tirarAlimentos(u, u.refeicoes);
        assert.deepEqual(vazio.refeicoes, []);
        assert.equal(vazio.xpTotal, u.xpTotal);
        assert.equal(registrarTres(vazio).xpTotal, u.xpTotal);
    });

    test('corrigir troca só aquele registro e mantém a refeição', () => {
        const u = registrarTres(novoPerfil());
        const novo = corrigirAlimento(u, u.refeicoes[1], { ...LANCHE, nome: 'Arroz' });
        assert.deepEqual(novo.refeicoes.map((r) => [r.nome, r.refeicao]), [['Lanche', 'cafe'], ['Arroz', 'almoco'], ['Lanche', 'jantar']]);
    });

    test('passar da meta de comida paga igual', () => {
        const exagero = { nome: 'Rodízio', prot: 300, carbo: 900, gordura: 200 };
        assert.equal(registrarAlimentos(novoPerfil(), [exagero], 'almoco', HOJE).ganho, 5);
    });

    test('as missões de um dia completo somam 55', () => {
        assert.equal(MISSOES.reduce((soma, m) => soma + m.xp, 0), 55);
    });

    test('chegar perto da água já cumpre a missão, uma única vez', () => {
        let r = registrarAgua(novoPerfil({ water: 2 }), 0.25, HOJE); // meta 3 L
        assert.deepEqual(r.concluidas, []);
        r = registrarAgua(r.usuario, 0.25, HOJE);
        assert.deepEqual(r.concluidas, [{ id: 'hidratar', nome: 'Hidratar', ganho: 15 }]);
        r = registrarAgua(r.usuario, 0.5, HOJE);
        assert.deepEqual(r.concluidas, []);
        assert.equal(r.usuario.xpTotal, 15);
    });

    test('as três missões fecham o capítulo, em qualquer ordem', () => {
        const treino = { nome: 'Superior A', dia: HOJE, inicio: 1, fim: 2, exercicios: [] };
        const u = registrarTres(novoPerfil({ treinos: [treino] }));
        assert.equal(u.capitulos, 0);
        const r = registrarAgua(u, 3, HOJE);
        assert.deepEqual(r.concluidas.map((m) => m.id), ['hidratar', 'capitulo']);
        assert.equal(r.usuario.capitulos, 1);
        assert.equal(registrarAgua(r.usuario, 1, HOJE).usuario.capitulos, 1);
    });

    test('descanso planejado cumpre a missão de treinar', () => {
        const plano = { dias: [0, 1], divisao: 'corpo' }; // 10/12/2026 é quinta
        const u = registrarTres(novoPerfil({ plano }));
        assert.equal(u.questStatus[0], true);
        assert.equal(registrarAgua(u, 3, HOJE).usuario.capitulos, 1);
    });

    test('hoje tô cansado: pede menos, paga o mesmo e volta ao normal amanhã', () => {
        const u = registrarAgua(comer(novoPerfil()).usuario, 0.5, HOJE).usuario;
        const r = mudarModoMinimo(u, true, HOJE);
        assert.deepEqual(r.concluidas.map((m) => [m.id, m.ganho]), [['comer', 15], ['hidratar', 15]]);
        assert.deepEqual(mudarModoMinimo(r.usuario, false, HOJE).usuario.questStatus, r.usuario.questStatus);
        assert.equal(virarDia(r.usuario, '2026-12-11').modoMinimo, false);
    });

    test('água guarda cada registro, sem arredondar 250 ml', () => {
        let u = registrarAgua(novoPerfil(), 0.25, HOJE, '08:00').usuario;
        u = registrarAgua(u, 0.5, HOJE, '09:00').usuario;
        assert.equal(u.water, 0.75);
        assert.deepEqual(u.goles, [{ hora: '08:00', litros: 0.25 }, { hora: '09:00', litros: 0.5 }]);
    });

    test('desfazer água não tira XP nem deixa a missão pagar de novo', () => {
        const cheia = registrarAgua(novoPerfil({ water: 2.5 }), 0.5, HOJE).usuario;
        const desfeita = desfazerAgua(cheia);
        assert.equal(desfeita.water, 2.5);
        assert.equal(desfeita.xpTotal, 15);
        assert.equal(registrarAgua(desfeita, 0.5, HOJE).usuario.xpTotal, 15);
        assert.equal(desfazerAgua(desfeita), desfeita); // nada mais para desfazer
    });

    test('só água não conta para o streak', () => {
        assert.equal(registrarAgua(novoPerfil(), 0.5, HOJE).usuario.streak, 0);
    });

    test('registrar com o app aberto desde ontem cai no dia novo', () => {
        const ontem = comer(novoPerfil()).usuario;
        const { usuario } = registrarAlimentos(ontem, [{ ...LANCHE, nome: 'Café' }], 'cafe', '2026-12-11');
        assert.deepEqual(usuario.refeicoes.map((r) => r.nome), ['Café']);
        assert.equal(usuario.streak, 2);
    });

    test('não altera o usuário recebido', () => {
        const u = novoPerfil();
        comer(u);
        assert.deepEqual(u, novoPerfil());
    });
});
