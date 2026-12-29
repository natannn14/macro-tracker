// Gráfico de linha da evolução de um exercício, em SVG e sem biblioteca. Um ponto por treino.
import { diasEntre } from '../regras/datas.js';
import { marcasDoEixo } from '../regras/evolucao.js';
import { formatarNumero } from '../regras/numeros.js';
import { dataCurta } from './formatos.js';

const SVG = 'http://www.w3.org/2000/svg';
const ALTURA = 190;
const MARGEM = { esquerda: 40, direita: 14, topo: 14, base: 26 };
const PONTOS_VISIVEIS = 15; // com mais que isso, só o recorde ganha bolinha

function forma(tag, atributos, texto) {
    const el = document.createElementNS(SVG, tag);
    Object.entries(atributos).forEach(([nome, valor]) => el.setAttribute(nome, valor));
    if (texto !== undefined) el.textContent = texto;
    return el;
}

/** Liga um <svg> ao gráfico. `aoEscolher(ponto)` é chamado ao desenhar e a cada toque, arraste ou seta. */
export function criarGrafico(svg, aoEscolher) {
    let dados = null; // { pontos, recorde, unidade }
    let escolhido = 0;
    let x;
    let y;
    let guia;
    let alvo;

    function calcularEscalas(marcas) {
        const { pontos } = dados;
        const largura = svg.clientWidth;
        const area = { esquerda: MARGEM.esquerda, direita: largura - MARGEM.direita, topo: MARGEM.topo, base: ALTURA - MARGEM.base };
        const [min, max] = [marcas[0], marcas.at(-1)];
        // O eixo segue o calendário: duas semanas sem treinar aparecem como um espaço maior.
        const total = diasEntre(pontos[0].dia, pontos.at(-1).dia);
        const fracao = (i) => (total ? diasEntre(pontos[0].dia, pontos[i].dia) / total : i / (pontos.length - 1));
        x = (i) => area.esquerda + 8 + fracao(i) * (area.direita - area.esquerda - 8);
        y = (valor) => area.base - ((valor - min) / (max - min)) * (area.base - area.topo);
        svg.setAttribute('viewBox', `0 0 ${largura} ${ALTURA}`);
        return area;
    }

    function desenhar() {
        const { pontos, recorde, unidade } = dados;
        const valores = pontos.map((p) => p.valor);
        const marcas = marcasDoEixo(Math.min(...valores), Math.max(...valores));
        const area = calcularEscalas(marcas);
        const [primeiro, ultimo] = [pontos[0], pontos.at(-1)];
        const comBolinha = pontos.map((ponto, i) => ({ ponto, i })).filter(({ ponto }) => pontos.length <= PONTOS_VISIVEIS || ponto === recorde);

        guia = forma('line', { y1: area.topo, y2: area.base, class: 'guia' });
        alvo = forma('circle', { r: 9, class: 'alvo' });
        svg.replaceChildren(
            ...marcas.flatMap((v) => [
                forma('line', { x1: area.esquerda, x2: area.direita, y1: y(v), y2: y(v), class: 'grade' }),
                forma('text', { x: area.esquerda - 8, y: y(v) + 4, 'text-anchor': 'end' }, formatarNumero(v)),
            ]),
            forma('text', { x: area.esquerda, y: ALTURA - 6 }, dataCurta(primeiro.dia)),
            forma('text', { x: area.direita, y: ALTURA - 6, 'text-anchor': 'end' }, dataCurta(ultimo.dia)),
            guia,
            forma('polyline', { points: pontos.map((p, i) => `${x(i)},${y(p.valor)}`).join(' '), class: 'traco' }),
            ...comBolinha.map(({ ponto, i }) => forma('circle', {
                cx: x(i),
                cy: y(ponto.valor),
                r: ponto === recorde ? 7 : 5,
                class: ponto === recorde ? 'ponto recorde' : 'ponto',
            })),
            alvo,
        );
        svg.setAttribute('aria-label', `De ${formatarNumero(primeiro.valor)} em ${dataCurta(primeiro.dia)} para ${formatarNumero(ultimo.valor)} em ${dataCurta(ultimo.dia)}. ${unidade}. A lista abaixo traz todos os dias.`);
        escolher(escolhido);
    }

    function escolher(i) {
        const { pontos } = dados;
        escolhido = Math.max(0, Math.min(i, pontos.length - 1));
        const ponto = pontos[escolhido];
        guia.setAttribute('x1', x(escolhido));
        guia.setAttribute('x2', x(escolhido));
        alvo.setAttribute('cx', x(escolhido));
        alvo.setAttribute('cy', y(ponto.valor));
        aoEscolher(ponto);
    }

    /** O dedo não precisa acertar o ponto: vale o mais próximo na horizontal. */
    function apontar(e) {
        if (!dados) return;
        const toque = e.clientX - svg.getBoundingClientRect().left;
        const distancias = dados.pontos.map((_, i) => Math.abs(x(i) - toque));
        escolher(distancias.indexOf(Math.min(...distancias)));
    }

    svg.addEventListener('pointerdown', apontar);
    svg.addEventListener('pointermove', apontar);
    svg.addEventListener('keydown', (e) => {
        const passo = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!passo) return;
        e.preventDefault();
        escolher(escolhido + passo);
    });
    window.addEventListener('resize', () => { if (dados && svg.clientWidth) desenhar(); });

    return function mostrar(novos) {
        dados = novos;
        escolhido = novos.pontos.length - 1;
        desenhar();
    };
}
