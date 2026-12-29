// Aba Evolução: recordes, gráfico por exercício e treinos anteriores. O herói fica em heroi.js.
import { salvar, usuario } from '../dados/estado.js';
import { diaLocal } from '../regras/datas.js';
import { evolucaoDoExercicio, exerciciosFeitos, recordesDoTreino } from '../regras/evolucao.js';
import { formatarNumero } from '../regras/numeros.js';
import { apagarTreino, resumoSalvo } from '../regras/treino.js';
import { $, criar } from './base.js';
import { dataCurta, plural, textoDaSerie } from './formatos.js';
import { criarGrafico } from './grafico.js';

const TREINOS_POR_VEZ = 10;
let quantosMostrar = TREINOS_POR_VEZ;
let apagado = null; // { treino, usuarioNome }: para o Desfazer
let relogioDoApagado;

export function desenharEvolucao() {
    const { treinos } = usuario();
    $('evolucao-vazia').hidden = treinos.length > 0 || Boolean(apagado);
    $('evolucao-cheia').hidden = treinos.length === 0 && !apagado;

    const mes = diaLocal().slice(0, 7);
    $('evolucao-total').textContent = treinos.length;
    $('evolucao-mes').textContent = treinos.filter((t) => t.dia.startsWith(mes)).length;

    $('evolucao-exercicios').replaceChildren(...exerciciosFeitos(treinos).map(({ nome, quantas }) => {
        const { recorde } = evolucaoDoExercicio(treinos, nome);
        return criar('li', {}, criar('button', { classe: 'linha-botao', dados: { evolucao: nome } },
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

// ---------- Um exercício ----------

let emForca = true; // o exercício aberto compara força estimada ou repetições?

const mostrarGrafico = criarGrafico($('exercicio-grafico'), ({ dia, valor, serie }) => {
    $('leitura-valor').textContent = emForca ? `${formatarNumero(valor)} kg` : `${valor} reps`;
    $('leitura-detalhe').textContent = emForca ? `${dataCurta(dia)}: ${textoDaSerie(serie)}` : dataCurta(dia);
});

function abrirExercicio(nome) {
    const { modo, pontos, recorde } = evolucaoDoExercicio(usuario().treinos, nome);
    const temGrafico = pontos.length > 1;
    emForca = modo === 'forca';
    $('exercicio-title').textContent = nome;
    $('exercicio-modo').textContent = emForca
        ? 'Força estimada: quanto você levantaria uma vez só, pela melhor série de cada treino.'
        : 'Mais repetições numa série, em cada treino.';
    $('exercicio-recorde').textContent = recorde ? `${textoDaSerie(recorde.serie)}, em ${dataCurta(recorde.dia)}` : '';
    $('exercicio-dias').replaceChildren(...pontos.toReversed().map((p) => criar('li', { classe: 'linha' },
        criar('span', { classe: 'num', texto: dataCurta(p.dia) }),
        criar('b', { classe: 'num', texto: textoDaSerie(p.serie) }),
    )));
    $('exercicio-grafico-bloco').hidden = !temGrafico;
    $('exercicio-falta').hidden = temGrafico;
    // O gráfico mede a própria largura: só dá para desenhar com a janela aberta.
    $('exercicio-modal').showModal();
    if (temGrafico) mostrarGrafico({ pontos, recorde, unidade: emForca ? 'Quilos' : 'Repetições' });
}
