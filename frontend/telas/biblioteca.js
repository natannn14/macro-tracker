// Biblioteca de exercícios (buscar, trocar, criar) e ficha "Como fazer".
import { usuario } from '../dados/estado.js';
import {
    EXERCICIOS,
    GRUPOS,
    TIPOS,
    buscarExercicios,
    dadosDoExercicio,
    desenhoDoExercicio,
    fichaDoExercicio,
    mesmoNome,
} from '../regras/exercicios.js';
import { nomesDasRegioes, regioesExigidas } from '../regras/limitacoes.js';
import { $, criar, icone } from './base.js';
import { maiuscula } from './formatos.js';

function imagem(caminho, descricao = '') {
    const img = criar('img');
    img.src = caminho;
    img.alt = descricao;
    img.loading = 'lazy';
    img.width = 64;
    img.height = 64;
    return img;
}

/** Quadradinho com o desenho do exercício; sem desenho, mostra o ícone de halter. */
export function miniatura(nome) {
    const caminho = desenhoDoExercicio(nome);
    return criar('span', { classe: 'miniatura' }, caminho ? imagem(caminho) : icone('halter'));
}

export const detalheDoExercicio = (nome) => {
    const { grupo, tipo } = dadosDoExercicio(nome);
    if (grupo === 'seu') return 'Criado por você';
    const regioes = regioesExigidas(nome, usuario().limitacoes);
    return `${maiuscula(grupo)}, ${TIPOS[tipo].toLowerCase()}${regioes.length ? `. Costuma exigir mais ${nomesDasRegioes(regioes)}` : ''}`;
};

// ---------- Ficha ----------

function abrirFicha(nome) {
    const ficha = fichaDoExercicio(nome);
    if (!ficha) return;
    $('ficha-title').textContent = nome;
    $('ficha-grupo').textContent = maiuscula(ficha.grupo);
    const temDesenho = Boolean(desenhoDoExercicio(nome));
    $('ficha-quadros').hidden = !temDesenho;
    $('ficha-credito').hidden = !temDesenho;
    if (temDesenho) {
        const quadro = (numero, legenda) => {
            const img = imagem(desenhoDoExercicio(nome, numero), `${nome}: ${legenda.toLowerCase()}`);
            img.loading = 'eager';
            return criar('figure', { classe: numero === 2 ? 'movimento' : '' }, criar('figcaption', { texto: legenda }), img);
        };
        $('ficha-quadros').replaceChildren(quadro(1, 'Começo'), quadro(2, ficha.verbo));
    }
    $('ficha-nota').hidden = !ficha.nota;
    $('ficha-nota').textContent = ficha.nota ?? '';
    const regioes = regioesExigidas(nome, usuario().limitacoes);
    $('ficha-limitacao').hidden = !regioes.length;
    $('ficha-limitacao').textContent = regioes.length ? `Costuma exigir mais ${nomesDasRegioes(regioes)}, que você marcou. Dá para trocar por outro do mesmo músculo.` : '';
    $('ficha-passos').replaceChildren(...ficha.passos.map((texto) => criar('li', { texto })));
    $('ficha-erro').textContent = `Erro comum: ${ficha.erro}`;
    $('ficha-correcao').textContent = ficha.correcao;
    $('ficha-modal').showModal();
    $('ficha-modal').scrollTop = 0;
}

document.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-ficha]');
    if (botao) abrirFicha(botao.dataset.ficha);
});

// ---------- Biblioteca ----------

let pedido = null; // { excluir, seus, aoEscolher, familia }

function preencherFiltros() {
    const opcao = (valor, texto) => {
        const o = criar('option', { texto });
        o.value = valor;
        return o;
    };
    $('filtro-grupo').replaceChildren(opcao('', 'Todos os músculos'), ...GRUPOS.map((g) => opcao(g, maiuscula(g))));
    $('filtro-tipo').replaceChildren(opcao('', 'Todo equipamento'), ...Object.entries(TIPOS).map(([valor, texto]) => opcao(valor, texto)));
}
preencherFiltros();

/**
 * Abre a biblioteca. Na troca, `parecidoCom` já filtra pelo músculo e põe os do mesmo movimento
 * primeiro. `excluir` são os nomes que já estão
 * no treino, `seus` são exercícios criados por você, e `aoEscolher` recebe o nome tocado.
 */
export function abrirBiblioteca({ titulo, parecidoCom = null, excluir = [], seus = [], aoEscolher }) {
    const { grupo, familia } = parecidoCom ? dadosDoExercicio(parecidoCom) : {};
    pedido = { excluir, seus, aoEscolher, familia };
    $('biblioteca-title').textContent = titulo;
    $('busca').value = '';
    $('filtro-grupo').value = GRUPOS.includes(grupo) ? grupo : '';
    $('filtro-tipo').value = '';
    desenharBiblioteca();
    $('biblioteca-modal').showModal();
    $('biblioteca-modal').scrollTop = 0;
}

function desenharBiblioteca() {
    const texto = $('busca').value.trim();
    const jaTem = (nome) => pedido.excluir.some((n) => mesmoNome(n, nome));
    const criados = [...new Set(pedido.seus)].map(dadosDoExercicio).filter((e) => e.grupo === 'seu');
    const todos = [...EXERCICIOS, ...criados];
    const achados = buscarExercicios(todos, { texto, grupo: $('filtro-grupo').value, tipo: $('filtro-tipo').value })
        .filter((e) => !jaTem(e.nome));
    // Os que exigem uma região marcada vão para o fim; na troca, os do mesmo movimento vêm primeiro.
    const exige = (e) => regioesExigidas(e.nome, usuario().limitacoes).length > 0;
    achados.sort((a, b) => exige(a) - exige(b) || (pedido.familia ? (b.familia === pedido.familia) - (a.familia === pedido.familia) : 0));

    const itens = achados.map(({ nome, familia }) => criar('li', {},
        criar('button', { classe: 'escolher', dados: { exercicio: nome } },
            miniatura(nome),
            criar('span', {}, nome, criar('small', { texto: detalheDoExercicio(nome) })),
        ),
        ...(familia ? [criar('button', { classe: 'mais-serie', texto: 'Ver', dados: { ficha: nome }, rotulo: `Como fazer ${nome}` })] : []),
    ));
    if (texto && !jaTem(texto) && !todos.some((e) => mesmoNome(e.nome, texto))) {
        itens.push(criar('li', {}, criar('button', { classe: 'escolher', dados: { exercicio: texto } },
            criar('span', { classe: 'miniatura' }, icone('mais')),
            criar('span', {}, `Criar "${texto}"`, criar('small', { texto: 'Sem desenho nem passos' })),
        )));
    }
    $('biblioteca-total').textContent = achados.length === 1 ? '1 exercício' : `${achados.length} exercícios`;
    $('biblioteca').replaceChildren(...itens);
}

$('busca').addEventListener('input', desenharBiblioteca);
$('filtro-grupo').addEventListener('change', desenharBiblioteca);
$('filtro-tipo').addEventListener('change', desenharBiblioteca);
$('biblioteca').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-exercicio]');
    if (!botao) return;
    $('biblioteca-modal').close();
    pedido.aoEscolher(botao.dataset.exercicio);
});

/** Pede ao service worker para guardar os desenhos, para as fichas abrirem sem internet na academia. */
export async function guardarDesenhos() {
    if (!('serviceWorker' in navigator) || navigator.connection?.saveData) return;
    const caminhos = EXERCICIOS.flatMap(({ nome }) => [desenhoDoExercicio(nome, 1), desenhoDoExercicio(nome, 2)]).filter(Boolean);
    const { active } = await navigator.serviceWorker.ready;
    active.postMessage({ tipo: 'guardar-desenhos', caminhos: [...new Set(caminhos)] });
}
