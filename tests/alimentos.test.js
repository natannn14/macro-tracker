import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
    MEDIDAS,
    PRATOS,
    TAMANHOS,
    alimentoDoRegistro,
    buscarAlimentos,
    interpretar,
    mexerNaQuantidade,
    registroDaPorcao,
    registroDoPrato,
    textoDaPorcao,
    trocarMedida,
} from '../frontend/regras/alimentos.js';
import { COMPLEMENTO, TACO } from '../frontend/regras/tabela-de-alimentos.js';

const TABELA = [...TACO, ...COMPLEMENTO];
const primeiro = (frase) => buscarAlimentos(frase)[0];
const nomes = (frase) => buscarAlimentos(frase).map((a) => a.nome);
const BARRINHA = { id: 'meu-1', nome: 'Barrinha de cereal', prot: 10, carbo: 20, gordura: 5 };

describe('tabela', () => {
    test('todo alimento tem valores possíveis e medidas conhecidas, sem número repetido', () => {
        assert.equal(new Set(TABELA.map(([id]) => id)).size, TABELA.length);
        for (const [, nome, kcal, prot, carbo, gordura, , medidas = {}] of TABELA) {
            assert.ok([kcal, prot, carbo, gordura].every((v) => v >= 0), nome);
            assert.ok(prot + carbo + gordura <= 101 && kcal <= 902, nome);
            assert.ok(Object.entries(medidas).every(([m, gramas]) => m in MEDIDAS && gramas > 0), nome);
        }
    });

    test('as calorias publicadas batem com os macros, salvo álcool, fibra e fermento', () => {
        const longe = TABELA.filter(([, , kcal, p, c, g]) => Math.abs(p * 4 + c * 4 + g * 9 - kcal) > Math.max(20, kcal * 0.2));
        assert.deepEqual(longe.map(([, nome]) => nome), ['Cerveja, pilsen 2', 'Fermento em pó, químico', 'Fermento, biológico, levedura, tablete']);
    });

    test('todo alimento pode ser registrado na porção que já vem escolhida', () => {
        for (const [, nome] of TABELA) {
            const achado = buscarAlimentos(nome).find((a) => a.nomeNaTabela === nome);
            const { kcal } = registroDaPorcao(achado, achado.porcao);
            assert.ok(Number.isFinite(kcal) && kcal < 1000, `${nome}: ${kcal}`);
        }
    });
});

describe('busca', () => {
    test('o nome do dia a dia traz o mais comum primeiro', () => {
        const esperado = { arroz: 'Arroz branco', feijao: 'Feijão carioca', pão: 'Pão francês', ovos: 'Ovo cozido', carne: 'Carne moída', leite: 'Leite integral', macaxeira: 'Mandioca cozida', coca: 'Refrigerante de cola', macarrão: 'Macarrão cozido', whey: 'Whey protein', batata: 'Batata-doce cozida' };
        for (const [frase, nome] of Object.entries(esperado)) assert.equal(primeiro(frase).nome, nome, frase);
        assert.ok(nomes('peixe').includes('Tilápia assada'));
    });

    test('entende frase com quantidade e medida', () => {
        const casos = {
            'comi 2 colheres de arroz': ['Arroz branco', '2 colheres de sopa'],
            'duas conchas de feijão': ['Feijão carioca', '2 conchas'],
            '150g de frango': ['Frango grelhado', '150 gramas'],
            '200 ml de leite': ['Leite integral', '200 ml'],
            '1,5 colher de servir de arroz': ['Arroz branco', '1½ colheres de servir'],
            '3 ovos': ['Ovo cozido', '3 unidades'],
            'meia maçã': ['Maçã', '½ unidade'],
            'Comi 4 colheres de sopa cheias de arroz integral': ['Arroz integral', '4 colheres de sopa'],
        };
        for (const [frase, [nome, porcao]] of Object.entries(casos)) {
            const achado = primeiro(frase);
            assert.deepEqual([achado.nome, textoDaPorcao(achado.porcao)], [nome, porcao], frase);
        }
    });

    test('medida que o alimento não tem usa a de costume, com a quantidade pedida', () => {
        assert.deepEqual(primeiro('2 conchas de banana').porcao, { medida: 'unidade', quantidade: 2 });
    });

    test('sem texto mostra os mais comuns; o que não existe não acha nada', () => {
        assert.equal(nomes('').length, 12);
        assert.deepEqual(nomes('').slice(0, 3), ['Arroz branco', 'Feijão carioca', 'Frango grelhado']);
        assert.deepEqual(nomes('xyz'), []);
        assert.equal(interpretar('0 ovos').quantidade, null);
        assert.equal(primeiro('9999g de arroz').porcao.quantidade, 2000);
    });

    test('o alimento criado pela pessoa vem primeiro', () => {
        const [achado] = buscarAlimentos('2 barrinha', [BARRINHA]);
        assert.deepEqual([achado.nome, achado.porcao], ['Barrinha de cereal', { medida: 'porcao', quantidade: 2 }]);
        assert.deepEqual(buscarAlimentos('50g de barrinha', [BARRINHA])[0].porcao, { medida: 'porcao', quantidade: 1 }); // sem peso no rótulo
    });
});

describe('porção', () => {
    test('a conta usa o peso da medida', () => {
        const { nome, kcal, prot, carbo, gordura } = registroDaPorcao(primeiro('arroz'), { medida: 'colher_de_sopa', quantidade: 4 });
        assert.deepEqual([nome, kcal, prot, carbo, gordura], ['Arroz branco', 128, 2.5, 28.1, 0.2]);
    });

    test('mais e menos andam de meia em meia, ou em gramas, sem sair dos limites', () => {
        assert.deepEqual(mexerNaQuantidade({ medida: 'concha', quantidade: 1 }, 1), { medida: 'concha', quantidade: 1.5 });
        assert.deepEqual(mexerNaQuantidade({ medida: 'concha', quantidade: 0.5 }, -1), { medida: 'concha', quantidade: 0.5 });
        assert.deepEqual(mexerNaQuantidade({ medida: 'gramas', quantidade: 5 }, -1), { medida: 'gramas', quantidade: 5 });
        assert.deepEqual(mexerNaQuantidade({ medida: 'gramas', quantidade: 100 }, 1), { medida: 'gramas', quantidade: 110 });
    });

    test('trocar a medida mantém o peso, mais ou menos', () => {
        const arroz = primeiro('arroz');
        assert.deepEqual(trocarMedida(arroz, { medida: 'colher_de_sopa', quantidade: 4 }, 'concha'), { medida: 'concha', quantidade: 1 });
        assert.deepEqual(trocarMedida(arroz, { medida: 'concha', quantidade: 1 }, 'gramas'), { medida: 'gramas', quantidade: 100 });
        assert.deepEqual(trocarMedida(primeiro('leite'), { medida: 'copo_grande', quantidade: 0.5 }, 'ml'), { medida: 'ml', quantidade: 150 });
    });

    test('dá para reabrir qualquer registro e chegar nos mesmos valores', () => {
        const arroz = registroDaPorcao(primeiro('arroz'), { medida: 'concha', quantidade: 2 });
        const criado = { ...registroDaPorcao(buscarAlimentos('barrinha', [BARRINHA])[0], { medida: 'porcao', quantidade: 2 }) };
        const prato = registroDoPrato(PRATOS[0], 'normal');
        for (const registro of [arroz, criado, prato]) {
            const { medida, quantidade } = registro;
            const { kcal, prot } = registroDaPorcao(alimentoDoRegistro(registro, [BARRINHA]), { medida, quantidade });
            assert.deepEqual([kcal, prot], [registro.kcal, registro.prot], registro.nome);
        }
        assert.equal(alimentoDoRegistro({ nome: 'Marmita', prot: 30, carbo: 50, gordura: 10 }, []).kcal, 410); // antes da fase 9
    });

    test('prato de fora existe nos três tamanhos, com calorias plausíveis', () => {
        for (const prato of PRATOS) {
            const [pequeno, normal, grande] = Object.keys(TAMANHOS).map((t) => registroDoPrato(prato, t).kcal);
            assert.ok(100 < pequeno && pequeno < normal && normal < grande && grande < 1600, `${prato.nome}: ${pequeno} ${normal} ${grande}`);
        }
    });
});
