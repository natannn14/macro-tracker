// Aba Evolução: exercícios, gráfico e treinos anteriores. As regras ficam em evolucao.js.
import { evolucaoDoExercicio, exerciciosFeitos, marcasDoEixo, recordesDoTreino } from './evolucao.js';
import { diaLocal, formatarNumero } from './regras.js';
import { $, criar } from './tela.js';
import { apagarTreino, resumoSalvo } from './treino.js';

const TREINOS_POR_VEZ = 10;
let quantosMostrar = TREINOS_POR_VEZ;
let apagado = null; // { treino, usuarioNome }: para o Desfazer
let relogioDoApagado;

let usuario;
let salvar;

const textoDaSerie = ({ kg, reps }) => (kg ? `${formatarNumero(kg)} kg × ${reps}` : `${reps} reps`);
const partesDoDia = (dia) => dia.split('-');

function dataCurta(dia) {
    const [ano, mes, d] = partesDoDia(dia);
    return ano === diaLocal().slice(0, 4) ? `${d}/${mes}` : `${d}/${mes}/${ano.slice(2)}`;
}

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export function desenharEvolucao() {
    const { treinos } = usuario();
    $('evolucao-vazia').hidden = treinos.length > 0 || Boolean(apagado);
    $('evolucao-cheia').hidden = treinos.length === 0 && !apagado;

    const mes = diaLocal().slice(0, 7);
    $('evolucao-total').textContent = treinos.length;
    $('evolucao-mes').textContent = treinos.filter((t) => t.dia.startsWith(mes)).length;

    $('evolucao-exercicios').replaceChildren(...exerciciosFeitos(treinos).map(({ nome, quantas }) => {
        const { recorde } = evolucaoDoExercicio(treinos, nome);
        return criar('li', {}, criar('button', { classe: 'missao', dados: { evolucao: nome } },
            criar('span', {}, criar('b', { texto: nome }), criar('small', { texto: plural(quantas, 'treino', 'treinos') })),
            criar('span', { classe: 'num', texto: recorde ? textoDaSerie(recorde.serie) : '' }),
        ));
    }));

    desenharTreinos(treinos);
}

function desenharTreinos(treinos) {
    const itens = treinos.map((treino, i) => ({ treino, i })).reverse().slice(0, quantosMostrar).map(({ treino, i }) => {
        const { series, volume } = resumoSalvo(treino);
        const minutos = Math.max(1, Math.round((treino.fim - treino.inicio) / 60_000));
        const recordes = new Set(recordesDoTreino(treinos.slice(0, i), treino).map((r) => r.nome));
        return criar('li', {}, criar('details', {},
            criar('summary', {},
                criar('span', {}, treino.nome, criar('small', { texto: `${dataCurta(treino.dia)}, ${plural(series, 'série', 'séries')}, ${volume.toLocaleString('pt-BR')} kg, ${minutos} min` })),
                ...(recordes.size ? [criar('span', { classe: 'selo', texto: plural(recordes.size, 'recorde', 'recordes') })] : []),
            ),
            ...treino.exercicios.map((e) => criar('div', { classe: 'feito-linha' },
                criar('b', { texto: `${e.nome}${recordes.has(e.nome) ? ' (recorde)' : ''}` }),
                criar('span', { classe: 'num', texto: e.series.map(textoDaSerie).join(', ') }),
            )),
            criar('button', { texto: 'Apagar treino', dados: { apagar: i } }),
        ));
    });
    if (apagado) {
        itens.unshift(criar('li', { classe: 'linha' },
            criar('span', { texto: `${apagado.treino.nome} apagado.` }),
            criar('button', { texto: 'Desfazer', dados: { desfazerApagar: '' } }),
        ));
    }
    $('evolucao-treinos').replaceChildren(...itens);
    $('btn-mais-treinos').hidden = treinos.length <= quantosMostrar;
}

$('aba-evolucao').addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-evolucao], [data-apagar], [data-desfazer-apagar]');
    if (!alvo) return;
    if (alvo.dataset.evolucao) return abrirExercicio(alvo.dataset.evolucao);
    if (alvo.dataset.apagar) {
        const treino = usuario().treinos[Number(alvo.dataset.apagar)];
        apagado = { treino, usuarioNome: usuario().nome };
        clearTimeout(relogioDoApagado);
        relogioDoApagado = setTimeout(() => { apagado = null; if (usuario()) desenharEvolucao(); }, 6000);
        return salvar(apagarTreino(usuario(), treino));
    }
    const { treino, usuarioNome } = apagado ?? {};
    apagado = null;
    if (!treino || usuarioNome !== usuario().nome) return desenharEvolucao();
    salvar({ ...usuario(), treinos: [...usuario().treinos, treino].sort((a, b) => a.inicio - b.inicio) });
});

$('btn-mais-treinos').addEventListener('click', () => {
    quantosMostrar += TREINOS_POR_VEZ;
    desenharEvolucao();
});

// ---------- Um exercício: leitura, gráfico e lista ----------

let grafico = null; // { pontos, modo, recorde, x, y, selecionado }

function abrirExercicio(nome) {
    const { modo, pontos, recorde } = evolucaoDoExercicio(usuario().treinos, nome);
    $('exercicio-title').textContent = nome;
    $('exercicio-modo').textContent = modo === 'forca'
        ? 'Força estimada: quanto você levantaria uma vez só, pela melhor série de cada treino.'
        : 'Mais repetições numa série, em cada treino.';
    $('exercicio-recorde').textContent = recorde ? `${textoDaSerie(recorde.serie)}, em ${dataCurta(recorde.dia)}` : '';
    $('exercicio-dias').replaceChildren(...pontos.toReversed().map((p) => criar('li', { classe: 'linha' },
        criar('span', { classe: 'num', texto: dataCurta(p.dia) }),
        criar('b', { classe: 'num', texto: textoDaSerie(p.serie) }),
    )));
    $('exercicio-modal').showModal();
    $('exercicio-grafico-bloco').hidden = pontos.length < 2;
    $('exercicio-falta').hidden = pontos.length >= 2;
    if (pontos.length < 2) return;
    grafico = { pontos, modo, recorde, selecionado: pontos.length - 1 };
    desenharGrafico();
}

const SVG = 'http://www.w3.org/2000/svg';
function forma(tag, atributos, texto) {
    const el = document.createElementNS(SVG, tag);
    Object.entries(atributos).forEach(([k, v]) => el.setAttribute(k, v));
    if (texto !== undefined) el.textContent = texto;
    return el;
}

function desenharGrafico() {
    const svg = $('exercicio-grafico');
    const { pontos, recorde, modo } = grafico;
    const largura = svg.clientWidth;
    const altura = 190;
    const area = { esquerda: 40, direita: largura - 14, topo: 14, base: altura - 26 };
    svg.setAttribute('viewBox', `0 0 ${largura} ${altura}`);

    const valores = pontos.map((p) => p.valor);
    const marcas = marcasDoEixo(Math.min(...valores), Math.max(...valores));
    const [min, max] = [marcas[0], marcas.at(-1)];
    const y = (v) => area.base - ((v - min) / (max - min)) * (area.base - area.topo);
    // O eixo segue o calendário: duas semanas sem treinar aparecem como um espaço maior.
    const tempos = pontos.map((p) => Date.parse(p.dia));
    const total = tempos.at(-1) - tempos[0];
    const x = (i) => area.esquerda + 8 + (total ? (tempos[i] - tempos[0]) / total : i / (pontos.length - 1)) * (area.direita - area.esquerda - 8);
    Object.assign(grafico, { x });

    const muitos = pontos.length > 15;
    svg.replaceChildren(
        ...marcas.flatMap((v) => [
            forma('line', { x1: area.esquerda, x2: area.direita, y1: y(v), y2: y(v), class: 'grade' }),
            forma('text', { x: area.esquerda - 8, y: y(v) + 4, 'text-anchor': 'end' }, formatarNumero(v)),
        ]),
        forma('text', { x: area.esquerda, y: altura - 6 }, dataCurta(pontos[0].dia)),
        forma('text', { x: area.direita, y: altura - 6, 'text-anchor': 'end' }, dataCurta(pontos.at(-1).dia)),
        forma('line', { id: 'grafico-guia', y1: area.topo, y2: area.base, class: 'guia' }),
        forma('polyline', { points: pontos.map((p, i) => `${x(i)},${y(p.valor)}`).join(' '), class: 'traco' }),
        ...pontos.flatMap((p, i) => (muitos && p !== recorde ? [] : [
            forma('circle', { cx: x(i), cy: y(p.valor), r: p === recorde ? 7 : 5, class: p === recorde ? 'ponto recorde' : 'ponto' }),
        ])),
        forma('circle', { id: 'grafico-alvo', r: 9, class: 'alvo' }),
    );
    svg.setAttribute('aria-label', `De ${formatarNumero(valores[0])} em ${dataCurta(pontos[0].dia)} para ${formatarNumero(valores.at(-1))} em ${dataCurta(pontos.at(-1).dia)}. ${modo === 'forca' ? 'Quilos' : 'Repetições'}. A lista abaixo traz todos os dias.`);
    grafico.y = y;
    selecionar(grafico.selecionado);
}

function selecionar(i) {
    const { pontos, modo, x, y } = grafico;
    grafico.selecionado = Math.max(0, Math.min(i, pontos.length - 1));
    const p = pontos[grafico.selecionado];
    $('leitura-valor').textContent = modo === 'forca' ? `${formatarNumero(p.valor)} kg` : `${p.valor} reps`;
    $('leitura-detalhe').textContent = modo === 'forca' ? `${dataCurta(p.dia)}: ${textoDaSerie(p.serie)}` : dataCurta(p.dia);
    const cx = x(grafico.selecionado);
    $('grafico-guia').setAttribute('x1', cx);
    $('grafico-guia').setAttribute('x2', cx);
    $('grafico-alvo').setAttribute('cx', cx);
    $('grafico-alvo').setAttribute('cy', y(p.valor));
}

/** O dedo não precisa acertar o ponto: vale o mais próximo na horizontal. */
function apontar(e) {
    if (!grafico) return;
    const toque = e.clientX - $('exercicio-grafico').getBoundingClientRect().left;
    const distancias = grafico.pontos.map((_, i) => Math.abs(grafico.x(i) - toque));
    selecionar(distancias.indexOf(Math.min(...distancias)));
}

$('exercicio-grafico').addEventListener('pointerdown', apontar);
$('exercicio-grafico').addEventListener('pointermove', apontar);
$('exercicio-grafico').addEventListener('keydown', (e) => {
    const passo = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!passo) return;
    e.preventDefault();
    selecionar(grafico.selecionado + passo);
});
window.addEventListener('resize', () => { if ($('exercicio-modal').open && grafico) desenharGrafico(); });

export function iniciarTelaDeEvolucao(ligacoes) {
    ({ usuario, salvar } = ligacoes);
}
