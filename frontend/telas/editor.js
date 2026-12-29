// Editor de treino: trocar, tirar, reordenar e adicionar exercícios fora da hora do treino.
// Cada mudança é salva na hora, em usuario.modelos.
import { salvar, usuario } from '../dados/estado.js';
import { dadosDoExercicio, mesmoNome } from '../regras/exercicios.js';
import { lerTreinoColado } from '../regras/importar.js';
import { formatarNumero } from '../regras/numeros.js';
import { alternarPar, parDe, podeJuntar, trocarNaLista } from '../regras/pares.js';
import { guardarModelo, modeloDoTreino } from '../regras/planos.js';
import { usaTecnicas } from '../regras/treino.js';
import { $, avisar, criar, icone } from './base.js';
import { abrirBiblioteca, detalheDoExercicio, miniatura } from './biblioteca.js';
import { plural } from './formatos.js';

const MAXIMO_DE_SERIES = 10;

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
    const comPares = usaTecnicas(usuario());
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
            ...(comPares ? linhaDoPar(itens, i) : []),
        );
    }));
    $('btn-restaurar-treino').hidden = !usuario().modelos[nomeDoTreino];
    $('btn-colar-treino').hidden = usuario().iniciante;
}

/** Superset: aparece no primeiro do par, ou onde dá para juntar. */
function linhaDoPar(itens, i) {
    const par = parDe(itens, i);
    if (par === null ? !podeJuntar(itens, i) : par < i) return [];
    const texto = par === null ? 'Superset com o próximo' : `Separar de ${itens[par].nome}`;
    return [criar('button', { classe: par === null ? 'mais-serie' : 'mais-serie junto', texto, dados: { editor: 'par', i } })];
}

const criadosPorVoce = () => usuario().treinos.flatMap((t) => t.exercicios.map((e) => e.nome));

const ACOES = {
    menos: (itens, i) => itens.with(i, { ...itens[i], series: itens[i].series - 1 }),
    mais: (itens, i) => itens.with(i, { ...itens[i], series: itens[i].series + 1 }),
    subir: (itens, i) => itens.with(i - 1, itens[i]).with(i, itens[i - 1]),
    tirar: (itens, i) => itens.filter((_, a) => a !== i),
    par: alternarPar,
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
            aoEscolher: (nome) => mudarLista(trocarNaLista(lista(), i, { nome, series: itens[i].series })),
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
    avisar('Treino de volta à sugestão do app.');
});

// ---------- Colar um treino ----------

$('btn-colar-treino').addEventListener('click', () => {
    $('colar-texto').value = '';
    desenharColado();
    $('colar-modal').showModal();
    $('colar-texto').focus();
});

function desenharColado() {
    const { itens, ignoradas } = lerTreinoColado($('colar-texto').value);
    $('colar-lista').replaceChildren(...itens.map((e, i) => {
        const detalhes = [`${e.series} séries`, e.reps && `${e.reps} repetições`, e.kg && `${formatarNumero(e.kg)} kg`, parDe(itens, i) !== null && 'superset'].filter(Boolean).join(', ');
        const outroNome = mesmoNome(e.escrito, e.nome) ? '' : `. Você escreveu: ${e.escrito}`;
        return criar('li', { classe: 'colado' }, miniatura(e.nome), criar('span', {}, criar('b', { texto: e.nome }), criar('small', { texto: detalhes + outroNome })));
    }));
    $('colar-ignoradas').textContent = ignoradas.length ? `Sem exercício: ${ignoradas.join('; ')}` : '';
    $('btn-colar-usar').disabled = !itens.length;
    $('btn-colar-usar').textContent = itens.length ? `Usar ${plural(itens.length, 'exercício', 'exercícios')}` : 'Cole ou escreva acima';
}

$('colar-texto').addEventListener('input', desenharColado);
$('btn-colar-usar').addEventListener('click', () => {
    const { itens } = lerTreinoColado($('colar-texto').value);
    const antes = usuario().modelos[nomeDoTreino] ?? null;
    $('colar-modal').close();
    mudarLista(itens.map(({ escrito, ...item }) => item));
    avisar(`${nomeDoTreino} atualizado`, () => mudarLista(antes));
});
