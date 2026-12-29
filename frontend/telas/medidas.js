// Medidas do corpo: ficam fechadas até a pessoa abrir. Lista, gráfico e registro.
import { salvar, usuario } from '../dados/estado.js';
import { diaLocal } from '../regras/datas.js';
import { MEDIDAS_DO_CORPO, acertarMedida, registrarMedida, registrosDe, tirarMedida } from '../regras/medidas.js';
import { formatarNumero } from '../regras/numeros.js';
import { mudarMetas } from '../regras/perfil.js';
import { $, avisar, criar, icone } from './base.js';
import { dataCurta, plural } from './formatos.js';
import { criarGrafico } from './grafico.js';

const RECENTES_NA_LINHA = 8;

let abertas = false;
let aberta = null; // { chave, valor }
let deQuem = null; // trocar de perfil fecha as medidas de novo

const texto = (chave, valor) => `${formatarNumero(valor)} ${MEDIDAS_DO_CORPO[chave].unidade}`;

export function desenharMedidas() {
    if (usuario().nome !== deQuem) [abertas, deQuem] = [false, usuario().nome];
    $('medidas-lista').hidden = !abertas;
    $('btn-medidas').textContent = abertas ? 'Esconder medidas' : 'Abrir medidas';
    $('btn-medidas').setAttribute('aria-expanded', String(abertas));
    if (!abertas) return $('medidas-lista').replaceChildren();
    $('medidas-lista').replaceChildren(...Object.entries(MEDIDAS_DO_CORPO).map(([chave, { nome }]) => {
        const registros = registrosDe(usuario(), chave);
        const botao = criar('button', { classe: 'linha-botao medida' },
            criar('span', {}, criar('b', { texto: nome }), criar('small', { texto: resumo(chave, registros) })),
            tendencia(registros),
            registros.length ? criar('span', { classe: 'num', texto: texto(chave, registros.at(-1).valor) }) : icone('mais'),
        );
        botao.addEventListener('click', () => abrirMedida(chave));
        return criar('li', {}, botao);
    }));
}

/** A variação desde o primeiro registro, sem dizer se é boa ou ruim. */
function resumo(chave, registros) {
    if (!registros.length) return 'Toque para registrar';
    if (registros.length === 1) return `Em ${dataCurta(registros[0].dia)}`;
    const diferenca = Math.round((registros.at(-1).valor - registros[0].valor) * 10) / 10;
    return `${diferenca > 0 ? '+' : diferenca < 0 ? '−' : ''}${texto(chave, Math.abs(diferenca))} desde ${dataCurta(registros[0].dia)}`;
}

/** Risquinho com os últimos registros. Só desenho: os números estão no texto. */
function tendencia(registros) {
    const caixa = criar('span', { classe: 'tendencia' });
    const valores = registros.slice(-RECENTES_NA_LINHA).map((r) => r.valor);
    if (valores.length < 2) return caixa;
    const [menor, maior] = [Math.min(...valores), Math.max(...valores)];
    const pontos = valores.map((v, i) => `${4 + (i / (valores.length - 1)) * 84},${32 - ((v - menor) / (maior - menor || 1)) * 28}`);
    const SVG = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(SVG, 'svg');
    const linha = document.createElementNS(SVG, 'polyline');
    svg.setAttribute('viewBox', '0 0 92 36');
    svg.setAttribute('aria-hidden', 'true');
    linha.setAttribute('points', pontos.join(' '));
    svg.append(linha);
    caixa.append(svg);
    return caixa;
}

$('btn-medidas').addEventListener('click', () => {
    abertas = !abertas;
    desenharMedidas();
});

// ---------- Uma medida ----------

const mostrarGrafico = criarGrafico($('medida-grafico'), ({ dia, valor }) => {
    $('medida-leitura').textContent = `${dataCurta(dia)}: ${texto(aberta.chave, valor)}`;
});

function abrirMedida(chave) {
    const { nome, dica, comeco, unidade, min, max, passo } = MEDIDAS_DO_CORPO[chave];
    const ultimo = registrosDe(usuario(), chave).at(-1)?.valor;
    aberta = { chave, valor: ultimo ?? (chave === 'peso' ? usuario().peso ?? comeco : comeco) };
    $('medida-title').textContent = nome;
    $('medida-dica').textContent = dica;
    $('medida-unidade').textContent = unidade;
    Object.assign($('medida-valor'), { min, max, step: passo, value: aberta.valor });
    $('medida-modal').showModal();
    desenharHistorico();
}

function desenharHistorico() {
    const { chave } = aberta;
    const registros = registrosDe(usuario(), chave);
    const pontos = registros.map((r) => ({ dia: r.dia, valor: r.valor }));
    $('medida-grafico-bloco').hidden = pontos.length < 2;
    if (pontos.length > 1) mostrarGrafico({ pontos, recorde: null, unidade: MEDIDAS_DO_CORPO[chave].nome });
    $('medida-historico').replaceChildren(...registros.toReversed().map((r) => {
        const botao = criar('button', { classe: 'so-icone', rotulo: `Apagar ${texto(chave, r.valor)} de ${dataCurta(r.dia)}` }, icone('x'));
        botao.addEventListener('click', () => {
            const antes = usuario().medidas;
            salvar(tirarMedida(usuario(), chave, r.dia));
            desenharHistorico();
            avisar('Registro apagado', () => {
                salvar({ ...usuario(), medidas: antes });
                desenharHistorico();
            });
        });
        return criar('li', { classe: 'linha' }, criar('span', { classe: 'num', texto: dataCurta(r.dia) }), criar('b', { classe: 'num', texto: texto(chave, r.valor) }), botao);
    }));
    $('medida-quantos').textContent = registros.length ? plural(registros.length, 'registro', 'registros') : 'Nada registrado ainda.';
}

const lerValor = () => ($('medida-valor').value === '' ? NaN : Number($('medida-valor').value));

const mexer = (sentido) => {
    const atual = Number.isFinite(lerValor()) ? lerValor() : aberta.valor;
    aberta.valor = acertarMedida(aberta.chave, atual + sentido * MEDIDAS_DO_CORPO[aberta.chave].passo);
    $('medida-valor').value = aberta.valor;
};
$('btn-medida-menos').addEventListener('click', () => mexer(-1));
$('btn-medida-mais').addEventListener('click', () => mexer(1));

$('btn-medida-salvar').addEventListener('click', () => {
    const valor = lerValor();
    const { chave } = aberta;
    const { min, max } = MEDIDAS_DO_CORPO[chave];
    if (!(valor >= min && valor <= max)) return avisar(`Coloque um valor entre ${texto(chave, min)} e ${texto(chave, max)}.`);
    salvar(registrarMedida(usuario(), chave, valor, diaLocal()));
    aberta.valor = valor;
    desenharHistorico();
    avisar('Medida registrada');
    if (chave === 'peso') perguntarDasMetas(acertarMedida(chave, valor));
});

/** Peso novo não muda as metas sozinho: o app pergunta. */
function perguntarDasMetas(peso) {
    if (usuario().peso === peso) return;
    $('peso-texto').textContent = `Quer recalcular as metas de comida e água para ${texto('peso', peso)}?`;
    $('btn-peso-sim').onclick = () => {
        $('peso-modal').close();
        const { goalType, duration } = usuario();
        salvar(mudarMetas(usuario(), { peso, goalType, duration }));
        avisar('Metas atualizadas');
    };
    $('peso-modal').showModal();
}
