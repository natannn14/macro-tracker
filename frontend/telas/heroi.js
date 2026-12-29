// Palcos do herói: capa do Início, ficha da Evolução e a entrada de cinema.
import { salvar, usuario } from '../dados/estado.js';
import { diaLocal, somarDias } from '../regras/datas.js';
import {
    MUSCULOS,
    PERIODOS,
    ganhoDeForca,
    intensidade,
    regiaoParaTras,
    seriesPorMusculo,
} from '../regras/evolucao.js';
import { dadosDoExercicio } from '../regras/exercicios.js';
import { FOCOS, MAXIMO_DE_FOCOS, mudarPerfilDeTreino } from '../regras/planos.js';
import { formaDaSequencia, rankDoUsuario, tituloDoHeroi } from '../regras/progresso.js';
import { $, avisar, criar, criarOpcao } from './base.js';
import { CORES, desenharHeroi } from './desenho-do-heroi.js';
import { maiuscula, nomeDoRank, plural } from './formatos.js';

const DIAS_SEM_REPETIR_SUGESTAO = 7;

let periodo = 'semana';
let deCostas = false;
let escolhido = null;

const grupoDe = (nome) => dadosDoExercicio(nome).grupo;
const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const intensidades = (series) => Object.fromEntries(Object.entries(series).map(([m, n]) => [m, intensidade(n)]));

/** Redesenha o herói só quando algo mudou: o desenho é grande e a tela atualiza a cada toque. */
function porHeroi(caixa, opcoes, acender = false) {
    const chave = JSON.stringify(opcoes);
    if (caixa.dataset.chave === chave) return;
    caixa.dataset.chave = chave;
    caixa.innerHTML = desenharHeroi(opcoes); // só constantes e números: nenhum texto digitado entra aqui
    if (acender && !semMovimento()) acenderMusculos(caixa);
}

/** Os músculos esquentam em sequência, de cima para baixo. */
function acenderMusculos(caixa) {
    const calores = [...caixa.querySelectorAll('.calor')];
    calores.forEach((el, i) => { el.style.transitionDelay = `${(i % (calores.length / 2)) * 45}ms`; });
    caixa.classList.add('apagado');
    setTimeout(() => caixa.classList.remove('apagado'), caixa.closest('.cena') ? 750 : 60);
}

const jaEntrou = new Set();

/** Entrada de cinema: cerca de 1 segundo, uma vez por aba a cada abertura do app, e nunca bloqueia o toque. */
export function entrarEmCena(aba) {
    if (jaEntrou.has(aba) || semMovimento()) return;
    jaEntrou.add(aba);
    const el = $(`aba-${aba}`);
    if (!el.querySelector('.palco')) return;
    el.classList.add('cena');
    if (aba === 'evolucao') acenderMusculos($('heroi-corpo'));
    setTimeout(() => el.classList.remove('cena'), 1800);
}

export function desenharRetratos() {
    for (const caixa of document.querySelectorAll('[data-heroi]')) porHeroi(caixa, {});
}

export function desenharHerois() {
    const u = usuario();
    const hoje = diaLocal();
    porHeroi($('heroi-busto'), { intensidades: intensidades(seriesPorMusculo(u.treinos, hoje, 'semana', grupoDe)) });

    const series = seriesPorMusculo(u.treinos, hoje, periodo, grupoDe);
    porHeroi($('heroi-corpo'), { costas: deCostas, intensidades: intensidades(series) }, true);
    $('btn-virar').textContent = deCostas ? 'Ver frente' : 'Ver costas';
    $('heroi-rank').textContent = `${nomeDoRank(rankDoUsuario(u))}, nível ${u.nivel}`;
    $('heroi-titulo').textContent = tituloDoHeroi(rankDoUsuario(u), formaDaSequencia(u.streak));
    $('periodo').replaceChildren(...Object.entries(PERIODOS)
        .map(([chave, p]) => criarOpcao({ texto: p.nome, dados: { periodo: chave } }, chave === periodo)));
    $('musculos-lista').replaceChildren(...MUSCULOS.map((m) => criar('li', { classe: 'linha' },
        criar('span', { texto: maiuscula(m) }), criar('b', { classe: 'num', texto: textoDeSeries(series[m] ?? 0) }))));
    desenharPainel(u, hoje, series);
    desenharAtributos(u, hoje);
}

const textoDeSeries = (n) => plural(n, 'série', 'séries');
const RITMO = ['Sem treino neste período.', 'Começando a acender.', 'Bom ritmo.', 'Trabalho forte.', 'No máximo do vermelho.'];

/** Músculo tocado, sugestão com motivo, ou o convite para tocar. */
function desenharPainel(u, hoje, series) {
    if (escolhido) {
        const n = series[escolhido] ?? 0;
        const media = periodo === 'semana' ? 'nos últimos 7 dias' : 'por semana, em média';
        $('painel-heroi').replaceChildren(
            criar('h2', { texto: maiuscula(escolhido) }),
            criar('p', { texto: `${textoDeSeries(n)} ${media}. ${RITMO[intensidade(n)]}` }),
        );
        return;
    }
    const pausada = u.sugestaoPausadaAte && hoje < u.sugestaoPausadaAte;
    const atras = pausada || u.semSugestoes ? null : regiaoParaTras(u.treinos, hoje, grupoDe);
    if (atras && !u.focos.includes(atras.foco)) {
        const manter = criar('button', { texto: 'Manter assim', dados: { sugestao: 'manter' } });
        $('painel-heroi').replaceChildren(
            criar('h2', { texto: `${FOCOS[atras.foco].nome} para trás` }),
            criar('p', { texto: `Em 30 dias, foram ${textoDeSeries(atras.series)} por semana, contra ${atras.seriesDaMaior} de ${FOCOS[atras.maior].nome.toLowerCase()}.` }),
            criar('div', { classe: 'dupla' }, criar('button', { classe: 'cheio', texto: 'Dar foco', dados: { sugestao: atras.foco } }), manter),
            criar('small', { texto: 'Dar foco remonta seus treinos. Cargas e recordes continuam.' }),
        );
        return;
    }
    $('painel-heroi').replaceChildren(
        criar('h2', { texto: 'Toque num músculo' }),
        criar('p', { texto: u.treinos.length ? 'Veja quantas séries ele recebeu.' : 'Quanto mais você treina um músculo, mais vermelho ele fica.' }),
    );
}

function desenharAtributos(u, hoje) {
    const semana = seriesPorMusculo(u.treinos, hoje, 'semana', grupoDe);
    const vigor = Object.values(semana).reduce((a, b) => a + b, 0);
    const equilibrio = MUSCULOS.filter((m) => (semana[m] ?? 0) >= 5).length;
    const forca = ganhoDeForca(u.treinos, hoje);
    const blocos = (n) => Math.max(0, Math.min(10, Math.ceil(n)));
    const atributos = [
        ['Força', forca === null ? 'sem comparação' : `+${forca}% em 30 dias`, blocos((forca ?? 0) / 2.5), 'Sua melhor marca de agora contra a de antes.'],
        ['Vigor', textoDeSeries(vigor), blocos(vigor / 10), 'Séries feitas em 7 dias.'],
        ['Constância', plural(u.streak, 'dia', 'dias'), blocos(u.streak / 3), 'Sua sequência, com o descanso planejado.'],
        ['Equilíbrio', `${equilibrio} de ${MUSCULOS.length}`, equilibrio, 'Músculos com 5 ou mais séries em 7 dias.'],
    ];
    $('atributos').replaceChildren(...atributos.map(([nome, valor, cheios, texto]) => {
        const barra = criar('div', { classe: 'blocos' }, ...Array.from({ length: 10 }, (_, i) => {
            const bloco = criar('i', { classe: i < cheios ? 'cheio' : '' });
            bloco.style.setProperty('--n', i);
            return bloco;
        }));
        barra.setAttribute('aria-hidden', 'true');
        return criar('div', { classe: 'atributo' }, criar('b', { texto: nome }), criar('span', { classe: 'num', texto: valor }), barra, criar('small', { texto }));
    }));
}

$('escala').replaceChildren(...['0', '1 a 4', '5 a 9', '10 a 14', '15+'].map((faixa, i) => {
    const cor = criar('i');
    cor.style.background = CORES[i];
    return criar('span', {}, cor, faixa);
}));

$('raios').innerHTML = Array.from({ length: 18 }, (_, i) => {
    const ponto = (a) => `${100 * Math.cos((a * Math.PI) / 9)} ${100 * Math.sin((a * Math.PI) / 9)}`;
    return `<path d="M0 0L${ponto(i)}L${ponto(i + 0.5)}Z"/>`;
}).join('');

$('aba-evolucao').addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-musculo], [data-periodo], [data-sugestao], #btn-virar');
    if (!alvo) return;
    const { musculo, periodo: novo, sugestao } = alvo.dataset;
    if (sugestao) return responderSugestao(sugestao);
    if (musculo) escolhido = musculo;
    else if (novo) periodo = novo;
    else deCostas = !deCostas;
    desenharHerois();
    if (novo) $('periodo').querySelector(`[data-periodo="${novo}"]`).focus({ preventScroll: true });
});

function responderSugestao(resposta) {
    const u = usuario();
    if (resposta === 'manter') {
        salvar({ ...u, sugestaoPausadaAte: somarDias(diaLocal(), DIAS_SEM_REPETIR_SUGESTAO) });
        return avisar('Mantido como estava.');
    }
    // Já com o máximo de focos, o novo entra no lugar do mais antigo.
    const focos = [...u.focos, resposta].slice(-MAXIMO_DE_FOCOS);
    salvar(mudarPerfilDeTreino(u, { focos, iniciante: u.iniciante }));
    avisar(`Foco em ${FOCOS[resposta].nome.toLowerCase()}. Seus treinos foram remontados.`);
}

/** Ao trocar de aba, a ficha volta ao convite inicial. */
export function limparEscolha() {
    if (!escolhido) return;
    escolhido = null;
    desenharHerois();
}
