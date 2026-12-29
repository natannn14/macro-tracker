import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GOLE, META_DE_AGUA, corrigirGole, encaixar, mudarContarBebidas, mudarMetaDeAgua, registrarAgua, tirarGole } from '../frontend/regras/agua.js';
import { corrigirAlimento, registrarAlimentos, virarDia } from '../frontend/regras/dia.js';
import { aguaDoDia, metaDeAgua } from '../frontend/regras/nutricao.js';
import { PRATOS, alimentoDoRegistro, buscarAlimentos, registroDaPorcao, registroDoPrato } from '../frontend/regras/alimentos.js';
import { HOJE, LANCHE, novoPerfil } from './ajudantes.js';

const beber = (u, litros, hora) => registrarAgua(u, litros, HOJE, hora).usuario;

test('guarda cada registro, sem arredondar 250 ml', () => {
    const u = beber(beber(novoPerfil(), 0.25, '08:00'), 0.5, '09:00');
    assert.equal(u.water, 0.75);
    assert.deepEqual(u.goles, [{ hora: '08:00', litros: 0.25 }, { hora: '09:00', litros: 0.5 }]);
});

test('tirar não mexe no XP nem deixa a missão pagar de novo', () => {
    const cheia = beber(novoPerfil({ water: 2.5 }), 0.5);
    const menos = tirarGole(cheia, cheia.goles[0]);
    assert.deepEqual([menos.water, menos.goles.length, menos.xpTotal], [2.5, 0, 15]);
    assert.equal(beber(menos, 0.5).xpTotal, 15);
    assert.equal(tirarGole(menos, cheia.goles[0]), menos); // já saiu
});

test('corrigir muda só aquele registro, mantém a hora e pode cumprir a missão', () => {
    const u = beber(beber(novoPerfil(), 0.2, '08:00'), 0.2, '09:00');
    const { usuario, concluidas } = corrigirGole(u, u.goles[0], 1.5);
    assert.deepEqual(usuario.goles, [{ hora: '08:00', litros: 1.5 }, { hora: '09:00', litros: 0.2 }]);
    assert.equal(usuario.water, 1.7);
    assert.deepEqual(concluidas, []);
    const perto = beber(usuario, 0.5); // 2,2 L de 3 L: falta pouco para os 80%
    assert.deepEqual(corrigirGole(perto, perto.goles[2], 0.75).concluidas.map((m) => m.id), ['hidratar']);
    assert.equal(corrigirGole(u, { hora: '08:00', litros: 0.2 }, 1).usuario, u); // registro de outro dia
});

test('a meta ajustada vale para a missão e fica dentro dos limites', () => {
    const u = beber(novoPerfil(), 1);
    const { usuario, concluidas } = mudarMetaDeAgua(u, 1.25);
    assert.equal(usuario.metaAgua, 1.25);
    assert.deepEqual(concluidas.map((m) => m.id), ['hidratar']);
    assert.deepEqual([0, 2.6, 99].map((litros) => mudarMetaDeAgua(u, litros).usuario.metaAgua), [1, 2.5, 6]);
});

test('sugestão pelo peso tem teto', () => {
    assert.deepEqual([50, 75, 300].map(metaDeAgua), [2, 3, 6]);
});

test('encaixar cai sempre num passo válido, sem sobra de casas decimais', () => {
    assert.deepEqual([0, 0.33, 0.7, 9].map((litros) => encaixar(litros, GOLE)), [0.05, 0.35, 0.7, 1.5]);
    let litros = GOLE.min;
    for (let i = 0; i < 40; i++) litros = encaixar(litros + GOLE.passo, GOLE);
    assert.equal(litros, GOLE.max);
    assert.equal(encaixar(2.72, META_DE_AGUA), 2.75);
});

const porcao = (frase) => {
    const [alimento] = buscarAlimentos(frase);
    return registroDaPorcao(alimento, alimento.porcao);
};

test('bebida registrada na Nutrição conta na água, e dá para desligar', () => {
    const u = registrarAlimentos(beber(novoPerfil(), 0.5), [porcao('200 ml de leite'), LANCHE], 'cafe', HOJE).usuario;
    assert.equal(aguaDoDia(u), 0.7);
    assert.equal(u.water, 0.5);
    const { usuario: desligado } = mudarContarBebidas(u, false);
    assert.equal(aguaDoDia(desligado), 0.5);
    assert.equal(aguaDoDia(mudarContarBebidas(desligado, true).usuario), 0.7);
    assert.equal(virarDia(u, '2026-12-11').dias[0].water, 0.7); // o histórico guarda o total que a tela mostrou
});

test('bebida cumpre a missão da água, também ao corrigir ou ligar a contagem', () => {
    const quase = beber(novoPerfil(), 2);
    const cafe = [porcao('100 ml de café')];
    const u = registrarAlimentos(quase, cafe, 'cafe', HOJE).usuario;
    assert.deepEqual(registrarAlimentos(quase, [porcao('400 ml de leite')], 'cafe', HOJE).concluidas.map((m) => m.id), ['hidratar']);
    assert.deepEqual(corrigirAlimento(u, u.refeicoes[0], porcao('400 ml de café')).concluidas.map((m) => m.id), ['hidratar']);
    const desligado = registrarAlimentos({ ...quase, contarBebidas: false }, [porcao('400 ml de leite')], 'cafe', HOJE);
    assert.deepEqual(desligado.concluidas, []);
    assert.deepEqual(mudarContarBebidas(desligado.usuario, true).concluidas.map((m) => m.id), ['hidratar']);
});

test('só conta bebida pronta: nada de álcool, pó, concentrado ou iogurte', () => {
    for (const frase of ['café', 'leite', 'suco de laranja', 'coca', 'chá preto', 'água de coco']) assert.ok(porcao(frase).litros > 0, frase);
    for (const frase of ['cerveja', 'leite pó', 'café pó', 'suco concentrado', 'iogurte', 'leite de coco', 'laranja', 'leite condensado', 'feijão']) assert.equal(porcao(frase).litros, undefined, frase);
});

test('o refrigerante do prato de fora também conta, e continua certo ao reabrir', () => {
    const prato = registroDoPrato(PRATOS.find((p) => p.nome === 'Salgado e refrigerante'), 'normal');
    assert.equal(prato.litros, 0.35);
    assert.equal(registroDaPorcao(alimentoDoRegistro(prato, []), { medida: 'porcao', quantidade: 2 }).litros, 0.7);
    assert.equal(registroDoPrato(PRATOS[0], 'normal').litros, undefined);
});
