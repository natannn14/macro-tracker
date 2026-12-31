import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { prepararJanelas } from '../frontend/telas/base.js';

// Só o pedaço do navegador que as janelas usam.
const lugar = (nome) => ({ nome, open: false, addEventListener() {}, prepend(el) { el.parentElement = this; } });
let pagina, comida, porcao, aviso, mudou;

beforeEach(() => {
    [pagina, comida, porcao] = ['página', 'comida', 'porção'].map(lugar);
    aviso = { parentElement: pagina };
    const observadas = new Set();
    globalThis.document = {
        body: pagina,
        getElementById: (id) => (id === 'sem-salvar' ? aviso : null),
        querySelectorAll: () => [comida, porcao],
    };
    globalThis.MutationObserver = class {
        constructor(avisar) {
            mudou = (janela, open) => {
                assert.ok(observadas.has(janela));
                janela.open = open;
                avisar([{ target: janela }]);
            };
        }

        observe(janela) { observadas.add(janela); }
    };
    prepararJanelas();
});

const onde = () => aviso.parentElement.nome;

test('o aviso de que não deu para salvar fica na janela de cima e volta para a página', () => {
    mudou(comida, true);
    assert.equal(onde(), 'comida');
    mudou(porcao, true);
    assert.equal(onde(), 'porção');
    mudou(porcao, false);
    assert.equal(onde(), 'comida');
    mudou(comida, false);
    assert.equal(onde(), 'página');
});

test('vale a ordem em que as janelas abriram, não a ordem na página', () => {
    mudou(porcao, true);
    mudou(comida, true);
    assert.equal(onde(), 'comida');
    mudou(porcao, false); // a de baixo fechou: nada muda para quem está vendo
    assert.equal(onde(), 'comida');
    mudou(comida, false);
    assert.equal(onde(), 'página');
});
