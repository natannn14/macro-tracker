import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { registrarAlimentos } from '../frontend/regras/dia.js';
import { criarPerfil, migrarPerfil, mudarMetas, validarPeso } from '../frontend/regras/perfil.js';
import { rankDoUsuario } from '../frontend/regras/progresso.js';
import { HOJE, LANCHE, PLANO, novoPerfil } from './ajudantes.js';

test('cadastro vira um perfil completo, pronto para o primeiro treino', () => {
    const cadastro = { nome: 'Ana', peso: 60, altura: 1.6, goalType: 'ganhar', duration: 'long', equipamentos: ['Halteres'], iniciante: true, focos: ['pernas'], plano: PLANO };
    const p = criarPerfil(cadastro, HOJE);
    assert.equal(p.onboardingCompleted, true);
    assert.equal(p.metaProteina, 108);
    assert.deepEqual([p.nivel, p.xpTotal, p.streak, p.capitulos], [1, 0, 0, 0]);
    assert.deepEqual([p.iniciante, p.focos, p.plano], [true, ['pernas'], PLANO]);
    assert.deepEqual(migrarPerfil(p, HOJE), p); // nada a atualizar num perfil novo
});

test('o peso é opcional, mas o impossível é recusado', () => {
    const aceita = (peso) => !validarPeso(peso).erro;
    assert.ok([null, 30, 75.5, 300].every(aceita));
    assert.ok(![29.9, 900, NaN].some(aceita));
    const p = criarPerfil({ nome: 'Ana', peso: null, goalType: 'manter', duration: 'long' }, HOJE);
    assert.deepEqual([p.peso, p.metaProteina, p.metaAgua], [null, 126, 2.8]); // metas de 70 kg
});

test('mudar as metas respeita a água que a pessoa escolheu', () => {
    const nova = { peso: 80, goalType: 'ganhar', duration: 'long' };
    const u = mudarMetas(novoPerfil(), nova);
    assert.deepEqual([u.peso, u.metaProteina, u.metaCarbo, u.metaAgua], [80, 144, 360, 3.2]);
    assert.equal(mudarMetas(novoPerfil({ metaAgua: 2 }), nova).metaAgua, 2);
});

describe('perfil de versão anterior', () => {
    test('perfil da fase 7 ganha capítulos e recomeça as missões do dia', () => {
        const { capitulos, modoMinimo, ...antigo } = novoPerfil({ questStatus: [true, true, false, true], xpTotal: 90 });
        const u = migrarPerfil(antigo, HOJE);
        assert.deepEqual(u.questStatus, [false, false, false, false]);
        assert.equal(u.capitulos, 0);
        assert.equal(u.xpTotal, 90);
        assert.deepEqual(migrarPerfil({ ...u, questStatus: [true, false, false, false] }, HOJE).questStatus, [true, false, false, false]);
    });

    test('perfil sem registros de água ganha a lista vazia', () => {
        const { goles, ...antigo } = novoPerfil({ water: 1.5 });
        const u = migrarPerfil(antigo, HOJE);
        assert.deepEqual(u.goles, []);
        assert.equal(u.water, 1.5);
    });

    test('campos que saíram do app são descartados', () => {
        const saidos = { premium: true, proteinUnlocked: true, waterUnlocked: false, rank: 'D-Rank', forma: 'Elite', titulo: 'Herói do Hábito' };
        const u = migrarPerfil(novoPerfil(saidos), HOJE);
        assert.deepEqual(Object.keys(saidos).filter((campo) => campo in u), []);
    });

    test('sem último dia ativo, aproveita o dia que teve refeição', () => {
        const { ultimoDiaAtivo, ...antigo } = novoPerfil({ streak: 1, refeicoes: [LANCHE] });
        const u = migrarPerfil(antigo, HOJE);
        assert.equal(u.ultimoDiaAtivo, HOJE);
        assert.equal(registrarAlimentos(u, [LANCHE], 'cafe', '2026-12-11').usuario.streak, 2);
    });

    test('refeições de hoje, registradas antes da fase 9, contam uma a uma e não pagam de novo', () => {
        const { refeicoesPagas, meusAlimentos, ...antigo } = novoPerfil({ refeicoes: [LANCHE, LANCHE] });
        const u = migrarPerfil(antigo, HOJE);
        assert.equal(u.refeicoesPagas.length, 2);
        assert.deepEqual(u.meusAlimentos, []);
        const r = registrarAlimentos(u, [LANCHE], 'jantar', HOJE);
        assert.deepEqual(r.concluidas.map((m) => m.id), ['comer']); // 2 antigas + 1 nova
    });

    test('quem já tinha sequência ganha os escudos que teria juntado', () => {
        const escudos = (streak) => {
            const { escudos: _, ...antigo } = novoPerfil({ streak });
            return migrarPerfil(antigo, HOJE).escudos;
        };
        assert.deepEqual([0, 6, 7, 40].map(escudos), [0, 0, 1, 2]);
        assert.equal(migrarPerfil(novoPerfil({ streak: 40, escudos: 0 }), HOJE).escudos, 0); // já gastou
    });

    test('metas antigas abaixo do mínimo são corrigidas ao abrir', () => {
        const u = migrarPerfil(novoPerfil({ metaProteina: 113, metaCarbo: 68, metaGordura: 32 }), HOJE);
        assert.equal(Math.round(u.metaProteina * 4 + u.metaCarbo * 4 + u.metaGordura * 9), 1500);
        assert.deepEqual(migrarPerfil(u, HOJE), u);
        assert.equal(migrarPerfil(novoPerfil({ metaProteina: 500 }), HOJE).metaProteina, 220);
    });

    test('dia salvo em UTC à frente é trazido para hoje', () => {
        const { ultimoDiaAtivo, ...antigo } = novoPerfil({ updatedAt: '2026-12-11', refeicoes: [LANCHE] });
        assert.equal(migrarPerfil(antigo, HOJE).ultimoDiaAtivo, HOJE);
    });

    test('rank conquistado com os limites antigos não cai', () => {
        const u = migrarPerfil(novoPerfil({ xpTotal: 1100, rank: 'B-Rank', rankMinimo: undefined }), HOJE);
        assert.equal(rankDoUsuario(u), 'B-Rank');
        assert.equal(rankDoUsuario({ ...u, xpTotal: 9000 }), 'A-Rank');
        assert.equal(rankDoUsuario(migrarPerfil(novoPerfil({ rank: 'inventado', rankMinimo: undefined }), HOJE)), 'E-Rank');
    });
});
