import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { buscarAlimentos, registroDaPorcao } from '../frontend/regras/alimentos.js';
import { lerBackup, montarBackup } from '../frontend/regras/backup.js';
import { comecarTreino, concluirSerie, salvarTreino } from '../frontend/regras/treino.js';
import { HOJE, LANCHE, PLANO, novoPerfil, treinoSalvo } from './ajudantes.js';

function perfil(mudancas = {}) {
    return novoPerfil({ xpTotal: 110, streak: 3, ultimoDiaAtivo: HOJE, water: 1.5, refeicoes: [LANCHE], plano: PLANO, ...mudancas });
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

test('leva os alimentos registrados e os criados', () => {
    const registro = { ...registroDaPorcao(buscarAlimentos('arroz')[0], { medida: 'concha', quantidade: 1.5 }), refeicao: 'almoco' };
    const criado = { id: 'meu-1', nome: 'Barrinha', prot: 10, carbo: 20, gordura: 5 };
    const usuarios = { Teste: perfil({ refeicoes: [registro], meusAlimentos: [criado], refeicoesPagas: ['almoco'], dias: [{ dia: HOJE, water: 1, refeicoes: [registro] }] }) };
    assert.deepEqual(ler(usuarios).usuarios, usuarios);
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
        { xp: '10' }, { streak: -1 }, { peso: 'x' }, { escudos: -1 }, { limitacoes: ['cabelo'] }, { updatedAt: 'ontem' },
        { refeicoes: null }, { refeicoes: [{ nome: 'X' }] }, { questStatus: [] }, { focos: ['orelha'] }, { equipamentos: 'Barra' }, { equipamentos: null },
        { meusAlimentos: [{ nome: 'X' }] }, { refeicoes: [{ ...LANCHE, refeicao: 'ceia' }] },
        { refeicoes: [{ ...LANCHE, medida: 'balde', quantidade: 1 }] }, { refeicoes: [{ ...LANCHE, medida: 'concha', quantidade: 0 }] },
        { modoMinimo: 'sim' }, { contarBebidas: 'sim' }, { semRir: 1 }, { maiorDeIdade: 'sim' }, { seriesDePorte: 'x' }, { medidas: { nariz: [] } }, { medidas: { peso: [{ dia: HOJE, valor: 'x' }] } }, { modelos: { A: [{ nome: 'X', kg: 'muito' }] } }, { refeicoes: [{ ...LANCHE, litros: 'x' }] }, { faltou: 1 }, { diaXpTreino: 7 }, { sugestaoPausadaAte: 'logo' }, { iniciante: 'sim' },
        { goles: [{ hora: '08:00', litros: 'x' }] },
        { dias: [{ dia: HOJE, water: 1, refeicoes: [{ nome: 'X' }] }] },
    ]) {
        assert.ok(ler({ Teste: perfil(estrago) }).erro, JSON.stringify(estrago));
    }
});

const AGORA = 1_000_000;
const comPlano = (mudancas) => novoPerfil({ plano: PLANO, ...mudancas });
const comecar = (u = comPlano()) => comecarTreino(u, 'Superior A', AGORA, HOJE);

describe('backup com treino', () => {
    const ler = (u) => lerBackup(JSON.stringify(montarBackup({ Teste: u }, HOJE)));

    test('leva histórico e treino em andamento', () => {
        const { usuario } = salvarTreino(concluirSerie(comecar(), AGORA, HOJE), AGORA, HOJE);
        const u = concluirSerie(comecar(usuario), AGORA, HOJE);
        assert.deepEqual(ler(u).usuarios.Teste, u);
    });

    test('recusa plano ou séries danificados', () => {
        assert.ok(ler(comPlano({ plano: { dias: [9], divisao: 'corpo' } })).erro);
        assert.ok(ler(comPlano({ plano: { dias: [1], divisao: 'xyz' } })).erro);
        assert.ok(ler(comPlano({ treinos: [treinoSalvo('A', HOJE, [{ nome: 'X', series: [{ kg: 'a' }] }])] })).erro);
    });
});
