import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularMetas, lerBackup, montarBackup } from '../frontend/regras.js';

const HOJE = '2026-12-10';

function perfil(mudancas = {}) {
    return {
        nome: 'Teste',
        onboardingCompleted: true,
        peso: 75,
        ...calcularMetas(75, 4),
        nivel: 2,
        xp: 10,
        xpTotal: 110,
        streak: 3,
        ultimoDiaAtivo: HOJE,
        water: 1.5,
        refeicoes: [{ nome: 'Almoço', prot: 40, carbo: 60, gordura: 10 }],
        questStatus: [false, false, false, true],
        updatedAt: HOJE,
        ...mudancas,
    };
}

const ler = (usuarios) => lerBackup(JSON.stringify(montarBackup(usuarios, HOJE)));

test('exportar e restaurar devolve os mesmos dados', () => {
    const usuarios = { Teste: perfil() };
    assert.deepEqual(ler(usuarios), { usuarios, exportadoEm: HOJE });
});

test('aceita cadastro pela metade e perfil da versão antiga', () => {
    const { ultimoDiaAtivo, ...antigo } = perfil();
    assert.ok(ler({ Novo: { nome: 'Novo', onboardingCompleted: false } }).usuarios);
    assert.ok(ler({ Teste: antigo }).usuarios);
});

test('recusa arquivo que não é backup do app', () => {
    for (const texto of ['', 'oi', 'null', '[]', '{}', '{"app":"outro","versao":1,"usuarios":{}}']) {
        assert.ok(lerBackup(texto).erro, texto);
    }
});

test('recusa backup de outra versão', () => {
    const dados = { ...montarBackup({ Teste: perfil() }, HOJE), versao: 99 };
    assert.match(lerBackup(JSON.stringify(dados)).erro, /versão/);
});

test('recusa backup vazio ou danificado', () => {
    assert.ok(ler({}).erro);
    assert.ok(ler({ OutroNome: perfil() }).erro);
    for (const estrago of [
        { xp: '10' }, { streak: -1 }, { peso: undefined }, { updatedAt: 'ontem' },
        { refeicoes: null }, { refeicoes: [{ nome: 'X' }] }, { questStatus: [] }, { focos: ['orelha'] }, { iniciante: 'sim' },
        { goles: [{ hora: '08:00', litros: 'x' }] },
        { dias: [{ dia: HOJE, water: 1, refeicoes: [{ nome: 'X' }] }] },
    ]) {
        assert.ok(ler({ Teste: perfil(estrago) }).erro, JSON.stringify(estrago));
    }
});
