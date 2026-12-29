import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { virarDia } from '../frontend/regras/dia.js';
import { contarStreak, formaDaSequencia, rankPorXp, somarXp, tituloDoHeroi } from '../frontend/regras/progresso.js';
import { HOJE, PLANO, novoPerfil } from './ajudantes.js';

describe('sequência', () => {
    test('primeiro registro começa em 1 e repetir no dia não soma', () => {
        let u = contarStreak(novoPerfil(), HOJE);
        assert.equal(u.streak, 1);
        u = contarStreak(u, HOJE);
        assert.equal(u.streak, 1);
    });

    test('dias seguidos somam, inclusive na virada do ano', () => {
        let u = novoPerfil();
        for (const dia of ['2026-12-30', '2026-12-31', '2027-01-01']) u = contarStreak(virarDia(u, dia), dia);
        assert.equal(u.streak, 3);
    });

    const comStreak = (ultimo, plano = PLANO) => novoPerfil({ plano, streak: 8, ultimoDiaAtivo: ultimo, updatedAt: ultimo });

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

    test('ganha 1 escudo a cada 7 dias seguidos e guarda até 2', () => {
        const depois = (streak, escudos) => contarStreak(novoPerfil({ streak, escudos }), HOJE).escudos;
        assert.deepEqual([depois(5, 0), depois(6, 0), depois(7, 1), depois(13, 1), depois(20, 2)], [0, 1, 1, 2, 2]);
    });

    test('o escudo segura a sequência numa falta, e o descanso seguinte continua contando', () => {
        const u = virarDia({ ...comStreak('2026-12-10'), escudos: 1 }, '2026-12-14'); // faltou sexta, descansou sábado e domingo
        assert.deepEqual([u.streak, u.escudos, u.escudoUsadoEm, u.faltou], [10, 0, '2026-12-11', false]);
    });

    test('sem escudo a falta corta pela metade, como antes', () => {
        const u = virarDia({ ...comStreak('2026-12-10'), escudos: 1 }, '2026-12-16'); // faltou sexta, segunda e terça
        assert.deepEqual([u.streak, u.escudos], [2, 0]); // 8 -> 10 com o descanso -> 5 -> 2
    });

    test('descanso planejado também completa os 7 dias do escudo', () => {
        const u = virarDia({ ...comStreak('2026-12-11'), streak: 5 }, '2026-12-14');
        assert.deepEqual([u.streak, u.escudos], [7, 1]);
    });

    test('relógio que voltou não apaga o streak', () => {
        const u = contarStreak(novoPerfil({ streak: 9, ultimoDiaAtivo: '2026-12-11' }), HOJE);
        assert.equal(u.streak, 9);
    });
});

describe('XP', () => {
    test('soma, sobe de nível e guarda a sobra', () => {
        const { usuario, ganho } = somarXp(novoPerfil({ xp: 95, xpTotal: 95 }), 10);
        assert.equal(ganho, 10);
        assert.equal(usuario.nivel, 2);
        assert.equal(usuario.xp, 5);
        assert.equal(usuario.xpTotal, 105);
    });

    test('bônus de streak entra a partir de 3, 7 e 14 dias', () => {
        const ganhos = [2, 3, 7, 14].map((streak) => somarXp(novoPerfil({ streak }), 20).ganho);
        assert.deepEqual(ganhos, [20, 22, 25, 30]);
    });
});

test('rank, forma e título nos limites', () => {
    assert.deepEqual([0, 699, 700, 15000, 29999, 30000].map(rankPorXp), ['E-Rank', 'E-Rank', 'D-Rank', 'S-Rank', 'S-Rank', 'SS-Rank']);
    assert.deepEqual([3, 4, 21].map(formaDaSequencia), ['Iniciante', 'Avançado', 'Deus']);
    assert.equal(tituloDoHeroi('S-Rank', 'Elite'), 'Senhor da Rotina');
});
