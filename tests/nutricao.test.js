import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { arredondar, formatarNumero } from '../frontend/regras/numeros.js';
import { bateuMeta, calcularMetas, somarMacro, validarRefeicao } from '../frontend/regras/nutricao.js';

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

test('metas por quilo seguem o objetivo e o prazo', () => {
    const macros = (objetivo, prazo) => {
        const { metaProteina, metaCarbo, metaGordura } = calcularMetas(100, objetivo, prazo);
        return [metaProteina, metaCarbo, metaGordura].map(Math.round);
    };
    assert.deepEqual(macros('perder', 'short'), [250, 150, 70]);
    assert.deepEqual(macros('perder', 'medium'), [220, 250, 80]);
    assert.deepEqual(macros('perder', 'long'), [200, 300, 90]);
    assert.deepEqual(macros('manter', 'short'), [180, 350, 90]);
    assert.deepEqual(macros('manter', 'long'), [180, 350, 90]);
    assert.deepEqual(macros('ganhar', 'long'), [180, 450, 90]);
    assert.deepEqual(macros('ganhar', 'medium'), [190, 550, 100]);
    assert.deepEqual(macros('ganhar', 'short'), [200, 650, 110]);
    assert.equal(calcularMetas(75, 'manter', 'medium').metaAgua, 3);
});
