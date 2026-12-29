// Editor de treino: trocar, tirar, reordenar e adicionar exercícios fora da hora do treino.
// Cada mudança é salva na hora, em usuario.modelos.
import { dadosDoExercicio } from './exercicios.js';
import { $, criar, icone, showToast } from './tela.js';
import { abrirBiblioteca, detalheDoExercicio, miniatura } from './tela-biblioteca.js';
import { guardarModelo, modeloDoTreino } from './treino.js';

const MAXIMO_DE_SERIES = 10;

let usuario;
let salvar;
let nomeDoTreino = null;

const lista = () => modeloDoTreino(usuario(), nomeDoTreino);

function mudarLista(nova) {
    salvar(guardarModelo(usuario(), nomeDoTreino, nova));
    desenhar();
}

export function abrirEditor(nome) {
    nomeDoTreino = nome;
    $('editor-title').textContent = nome;
    desenhar();
    $('editor-modal').showModal();
    $('editor-modal').scrollTop = 0;
}

function desenhar() {
    const itens = lista();
    $('editor-lista').replaceChildren(...itens.map(({ nome, series }, i) => {
        const botao = (acao, texto, rotulo, desligado = false) => {
            const b = criar('button', { dados: { editor: acao, i }, rotulo }, texto);
            b.disabled = desligado;
            return b;
        };
        return criar('li', {},
            criar('div', { classe: 'editor-topo' },
                criar('button', { classe: 'escolher', dados: { ficha: nome }, rotulo: `Como fazer ${nome}` },
                    miniatura(nome),
                    criar('span', {}, nome, criar('small', { texto: detalheDoExercicio(nome) })),
                ),
            ),
            criar('div', { classe: 'editor-acoes' },
                botao('menos', icone('menos'), `Uma série a menos de ${nome}`, series <= 1),
                criar('span', { classe: 'num', texto: `${series}×`, rotulo: `${series} séries` }),
                botao('mais', icone('mais'), `Uma série a mais de ${nome}`, series >= MAXIMO_DE_SERIES),
                botao('subir', icone('cima'), `Subir ${nome}`, i === 0),
                botao('trocar', 'Trocar', `Trocar ${nome}`),
                botao('tirar', icone('x'), `Tirar ${nome}`, itens.length === 1),
            ),
        );
    }));
    $('btn-restaurar-treino').hidden = !usuario().modelos[nomeDoTreino];
}

const criadosPorVoce = () => usuario().treinos.flatMap((t) => t.exercicios.map((e) => e.nome));

const ACOES = {
    menos: (itens, i) => itens.with(i, { ...itens[i], series: itens[i].series - 1 }),
    mais: (itens, i) => itens.with(i, { ...itens[i], series: itens[i].series + 1 }),
    subir: (itens, i) => itens.with(i - 1, itens[i]).with(i, itens[i - 1]),
    tirar: (itens, i) => itens.filter((_, a) => a !== i),
};

$('editor-lista').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-editor]');
    if (!botao) return;
    const { editor: acao, i: indice } = botao.dataset;
    const i = Number(indice);
    const itens = lista();
    if (acao === 'trocar') {
        return abrirBiblioteca({
            titulo: `Trocar ${itens[i].nome}`,
            parecidoCom: itens[i].nome,
            excluir: itens.map((x) => x.nome),
            seus: criadosPorVoce(),
            aoEscolher: (nome) => mudarLista(lista().with(i, { nome, series: itens[i].series })),
        });
    }
    mudarLista(ACOES[acao](itens, i));
    const destino = acao === 'subir' ? i - 1 : i;
    $('editor-lista').querySelector(`[data-editor="${acao}"][data-i="${destino}"]`)?.focus({ preventScroll: true });
});

$('btn-editor-adicionar').addEventListener('click', () => abrirBiblioteca({
    titulo: 'Adicionar exercício',
    excluir: lista().map((x) => x.nome),
    seus: criadosPorVoce(),
    aoEscolher: (nome) => mudarLista([...lista(), { nome, series: dadosDoExercicio(nome).series }]),
}));

$('btn-restaurar-treino').addEventListener('click', () => {
    mudarLista(null);
    showToast('Treino de volta à sugestão do app.');
});

export function iniciarEditor(ligacoes) {
    ({ usuario, salvar } = ligacoes);
}
