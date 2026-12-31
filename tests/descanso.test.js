import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { salvar, usuario } from '../frontend/dados/estado.js';
import { comecarTreino, concluirSerie } from '../frontend/regras/treino.js';
import { HOJE, PLANO, novoPerfil } from './ajudantes.js';

// Só o pedaço do navegador que a tela de treino usa.
function elemento() {
    return {
        filhos: [], ouvintes: {}, dataset: {}, style: {}, lastChild: {},
        classList: { toggle() {}, contains: () => false },
        setAttribute() {},
        addEventListener(tipo, funcao) { this.ouvintes[tipo] = funcao; },
        append(...novos) { this.filhos.push(...novos); },
        replaceChildren(...novos) { this.filhos = novos; },
    };
}

const daPagina = {};
const $ = (id) => (daPagina[id] ??= elemento());
globalThis.window = { scrollTo() {} };
globalThis.document = {
    getElementById: $,
    createElement: elemento,
    createElementNS: elemento,
    addEventListener() {},
    querySelector: (seletor) => (seletor === '.serie.ativa .hoje' ? elemento() : null),
};

mock.timers.enable({ apis: ['setInterval', 'Date'], now: new Date(`${HOJE}T12:00:00`) });
const { abrirTreino } = await import('../frontend/telas/treino.js');

const procurar = (el, achou) => (achou(el) ? el : (el.filhos ?? []).map((f) => procurar(f, achou)).find(Boolean));
const campoDaCarga = () => procurar($('exercicios'), (el) => el.dataset?.campo === 'kg' && 'value' in el);

test('o fim do descanso não apaga a carga que a pessoa está digitando', () => {
    salvar(concluirSerie(comecarTreino(novoPerfil({ plano: PLANO }), 'Superior A', Date.now(), HOJE), Date.now(), HOJE));
    abrirTreino();
    const campo = campoDaCarga();
    assert.ok(campo);
    assert.equal($('descanso').hidden, false);

    campo.value = '5';
    mock.timers.tick(usuario().treinoAtual.descanso.total);
    assert.equal(usuario().treinoAtual.descanso, null);
    assert.equal($('descanso').hidden, true);
    assert.equal($('btn-concluir').hidden, false);
    assert.equal(campoDaCarga(), campo, 'o campo foi trocado por outro no meio da digitação');

    campo.value = '52';
    $('exercicios').ouvintes.change({ target: campo });
    const { cursor: [i, j], exercicios } = usuario().treinoAtual;
    assert.equal(exercicios[i].series[j].kg, 52);
});
