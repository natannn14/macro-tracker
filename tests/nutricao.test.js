import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { arredondar, formatarNumero } from '../frontend/regras/numeros.js';
import {
    aproximar,
    calcularKcal,
    MAXIMO_DE_PROTEINA,
    MINIMO_DE_KCAL,
    calcularMetas,
    contarRefeicoes,
    faixaDaMeta,
    faixaDeKcal,
    protegerMetas,
    refeicaoDaHora,
    refeicoesDeSempre,
    somarMacro,
    validarAlimento,
} from '../frontend/regras/nutricao.js';
import { HOJE } from './ajudantes.js';

describe('macros e validação', () => {
    test('soma sem sobra de casas decimais', () => {
        assert.equal(somarMacro([{ prot: 0.1 }, { prot: 0.2 }], 'prot'), 0.3);
        assert.equal(arredondar(2.349), 2.3);
    });

    test('número na tela usa vírgula', () => {
        assert.deepEqual([62.5, 3, 0.25, 0.1 + 0.2].map(formatarNumero), ['62,5', '3', '0,25', '0,3']);
    });

    test('recusa nome vazio, negativo, não número e tudo zero', () => {
        const base = { nome: 'Almoço', prot: 1, carbo: 0, gordura: 0 };
        assert.ok(validarAlimento({ ...base, nome: '  ' }).erro);
        assert.ok(validarAlimento({ ...base, prot: -1 }).erro);
        assert.ok(validarAlimento({ ...base, carbo: NaN }).erro);
        assert.ok(validarAlimento({ ...base, prot: 0 }).erro);
        assert.deepEqual(validarAlimento({ ...base, nome: ' Almoço ' }), { alimento: base });
    });
});

test('metas por quilo seguem o objetivo e o prazo', () => {
    const macros = (objetivo, prazo) => {
        const { metaProteina, metaCarbo, metaGordura } = calcularMetas(100, objetivo, prazo);
        return [metaProteina, metaCarbo, metaGordura].map(Math.round);
    };
    assert.deepEqual(macros('perder', 'short'), [220, 150, 70]); // 250 g passa do teto de proteína
    assert.deepEqual(macros('perder', 'medium'), [220, 250, 80]);
    assert.deepEqual(macros('perder', 'long'), [200, 300, 90]);
    assert.deepEqual(macros('manter', 'short'), [180, 350, 90]);
    assert.deepEqual(macros('manter', 'long'), [180, 350, 90]);
    assert.deepEqual(macros('ganhar', 'long'), [180, 450, 90]);
    assert.deepEqual(macros('ganhar', 'medium'), [190, 550, 100]);
    assert.deepEqual(macros('ganhar', 'short'), [200, 650, 110]);
    assert.equal(calcularMetas(75, 'manter', 'medium').metaAgua, 3);
});

test('meta em faixa e valores aproximados usam números redondos', () => {
    assert.deepEqual(faixaDaMeta(135), [120, 150]);
    assert.deepEqual(faixaDaMeta(2193, 50), [1950, 2400]);
    assert.deepEqual([0, 4.4, 17, 128, 1498].map(aproximar), [0, 4, 17, 130, 1500]);
});

test('calorias da tabela valem mais que a conta pelos macros', () => {
    assert.equal(calcularKcal({ prot: 10, carbo: 10, gordura: 5 }), 125);
    assert.equal(calcularKcal({ kcal: 144, prot: 2, carbo: 12, gordura: 0 }), 144); // cerveja: o álcool também conta
});

describe('refeições do dia', () => {
    const item = (nome, refeicao) => ({ nome, prot: 1, carbo: 1, gordura: 1, ...(refeicao && { refeicao }) });

    test('a hora sugere a refeição', () => {
        assert.deepEqual([0, 4, 9, 10, 14, 15, 17, 18, 23].map(refeicaoDaHora),
            ['jantar', 'cafe', 'cafe', 'almoco', 'almoco', 'lanche', 'lanche', 'jantar', 'jantar']);
    });

    test('vários alimentos são uma refeição; registro antigo conta um a um', () => {
        assert.equal(contarRefeicoes([]), 0);
        assert.equal(contarRefeicoes([item('Arroz', 'almoco'), item('Feijão', 'almoco'), item('Pão', 'cafe')]), 2);
        assert.equal(contarRefeicoes([item('Almoço'), item('Janta'), item('Pão', 'cafe')]), 3);
    });

    test('de sempre: o prato mais repetido daquela refeição vem primeiro', () => {
        const dia = (...refeicoes) => ({ dia: HOJE, water: 0, refeicoes });
        const prato = [item('Arroz', 'almoco'), item('Feijão', 'almoco')];
        const u = { dias: [dia(...prato, item('Pão', 'cafe')), dia(...prato.toReversed()), dia(item('Pizza', 'almoco'))] };
        assert.deepEqual(refeicoesDeSempre(u, 'almoco').map((g) => g.map((r) => r.nome)), [['Feijão', 'Arroz'], ['Pizza']]);
        assert.deepEqual(refeicoesDeSempre(u, 'jantar'), []);
        assert.deepEqual(refeicoesDeSempre({ dias: [dia(item('Marmita'))] }, 'jantar').length, 1); // registro antigo serve para qualquer uma
    });
});

test('nenhuma combinação de peso, objetivo e prazo fica abaixo de 1500 kcal nem passa de 220 g de proteína', () => {
    for (const peso of [30, 45, 55, 70, 120, 300]) for (const objetivo of ['perder', 'manter', 'ganhar']) for (const prazo of ['short', 'medium', 'long']) {
        const metas = calcularMetas(peso, objetivo, prazo);
        const kcal = calcularKcal({ prot: metas.metaProteina, carbo: metas.metaCarbo, gordura: metas.metaGordura });
        assert.ok(kcal >= MINIMO_DE_KCAL && metas.metaProteina <= MAXIMO_DE_PROTEINA, `${peso} ${objetivo} ${prazo}: ${kcal}`);
        assert.equal(faixaDeKcal(kcal)[0] >= MINIMO_DE_KCAL, true);
    }
    assert.deepEqual(faixaDeKcal(1500), [1500, 1650]);
    assert.deepEqual(protegerMetas({ metaProteina: 100, metaCarbo: 300, metaGordura: 60 }), { metaProteina: 100, metaCarbo: 300, metaGordura: 60 });
});
