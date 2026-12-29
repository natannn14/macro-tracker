// Aba Água: o dia, os registros e a janela que serve para outra quantidade, corrigir e ajustar a meta.
import { conferirDia, salvar, usuario } from '../dados/estado.js';
import { GOLE, META_DE_AGUA, corrigirGole, encaixar, mudarContarBebidas, mudarMetaDeAgua, registrarAgua, tirarGole } from '../regras/agua.js';
import { diaLocal } from '../regras/datas.js';
import { formatarNumero } from '../regras/numeros.js';
import { PESO_PADRAO, aguaDoDia, bebidasDoDia, metaDeAgua } from '../regras/nutricao.js';
import { $, avisar, criar, icone } from './base.js';
import { registrar } from './comemoracao.js';
import { abrirRegistro, imagemDoAlimento } from './comida.js';
import { textoDeLitros } from './formatos.js';

const PRIMEIRA_SUGESTAO = 0.3; // o que a janela mostra enquanto a pessoa não usou outra quantidade hoje

export function desenharAgua() {
    const { metaAgua, goles, contarBebidas } = usuario();
    const total = aguaDoDia(usuario());
    const bebidas = bebidasDoDia(usuario());
    $('agua-total').textContent = `${formatarNumero(total)} L`;
    $('agua-meta').textContent = `de ${formatarNumero(metaAgua)} L`;
    $('agua-falta').textContent = total >= metaAgua ? 'Meta de hoje batida.' : `Faltam ${formatarNumero(metaAgua - total)} L para a meta.`;
    $('agua-nivel').style.transform = `scaleY(${Math.min(total / metaAgua, 1)})`;
    const linhas = [...goles.toReversed().map(linhaDoGole), ...bebidas.toReversed().map(linhaDaBebida)];
    $('goles-dica').hidden = !linhas.length;
    $('goles').replaceChildren(...(linhas.length ? linhas : [criar('li', { classe: 'linha', texto: 'Nada registrado ainda.' })]));
    $('btn-bebidas').setAttribute('aria-pressed', String(contarBebidas));
    $('bebidas-text').textContent = contarBebidas ? 'sim' : 'não';
}

function linhaDoGole(gole) {
    const quantidade = textoDeLitros(gole.litros);
    const botao = criar('button', { classe: 'linha-botao', rotulo: `${quantidade} às ${gole.hora}. Toque para corrigir` },
        icone('gota'),
        criar('span', { classe: 'num', texto: gole.hora }),
        criar('b', { classe: 'num', texto: quantidade }),
    );
    botao.addEventListener('click', () => abrirCorrecao(gole));
    return criar('li', {}, botao);
}

/** Bebida que veio da Nutrição: corrigir aqui corrige lá, porque é o mesmo registro. */
function linhaDaBebida(registro) {
    const quantidade = textoDeLitros(registro.litros);
    const botao = criar('button', { classe: 'linha-botao', rotulo: `${registro.nome}, ${quantidade}. Toque para corrigir` },
        imagemDoAlimento(registro.icone),
        criar('span', {}, registro.nome),
        criar('b', { classe: 'num', texto: quantidade }),
    );
    botao.addEventListener('click', () => abrirRegistro(registro));
    return criar('li', {}, botao);
}

$('btn-bebidas').addEventListener('click', () => registrar(mudarContarBebidas(usuario(), !usuario().contarBebidas)));

// ---------- Registrar ----------

function beber(litros) {
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const resultado = registrarAgua(usuario(), litros, diaLocal(), hora);
    const gole = resultado.usuario.goles.at(-1);
    registrar(resultado, `+ ${textoDeLitros(litros)}`, () => salvar(tirarGole(usuario(), gole)));
}

$('agua-tamanhos').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-litros]');
    if (botao) beber(Number(botao.dataset.litros));
});

// ---------- Janela ----------

let ajuste = null; // { limites, litros, textoDoBotao, aoSalvar }

function abrirAjuste({ titulo, nota, extra, aoTocarExtra, ...resto }) {
    ajuste = resto;
    $('agua-title').textContent = titulo;
    $('agua-nota').textContent = nota;
    $('btn-agua-extra').textContent = extra ?? '';
    $('btn-agua-extra').hidden = !extra;
    $('btn-agua-extra').onclick = aoTocarExtra;
    const { min, max, passo } = ajuste.limites;
    Object.assign($('agua-controle'), { min, max, step: passo });
    mudarAjuste(ajuste.litros);
    $('agua-modal').showModal();
}

function mudarAjuste(litros) {
    ajuste.litros = encaixar(litros, ajuste.limites);
    const texto = textoDeLitros(ajuste.litros);
    $('agua-valor').textContent = texto;
    $('agua-controle').value = ajuste.litros;
    $('agua-controle').setAttribute('aria-valuetext', texto);
    $('btn-agua-salvar').textContent = ajuste.textoDoBotao(texto);
}

$('btn-agua-menos').addEventListener('click', () => mudarAjuste(ajuste.litros - ajuste.limites.passo));
$('btn-agua-mais').addEventListener('click', () => mudarAjuste(ajuste.litros + ajuste.limites.passo));
$('agua-controle').addEventListener('input', (e) => mudarAjuste(Number(e.target.value)));
$('btn-agua-salvar').addEventListener('click', () => {
    $('agua-modal').close();
    ajuste.aoSalvar(ajuste.litros);
});

$('btn-agua-outra').addEventListener('click', () => {
    const prontos = [...document.querySelectorAll('#agua-tamanhos [data-litros]')].map((b) => Number(b.dataset.litros));
    const ultima = usuario().goles.findLast((g) => !prontos.includes(g.litros));
    abrirAjuste({
        titulo: 'Outra quantidade',
        nota: 'Não precisa ser exato: escolha o mais próximo.',
        limites: GOLE,
        litros: ultima?.litros ?? PRIMEIRA_SUGESTAO,
        textoDoBotao: (texto) => `Registrar ${texto}`,
        aoSalvar: beber,
    });
});

function abrirCorrecao(gole) {
    abrirAjuste({
        titulo: 'Corrigir registro',
        nota: `Registrado às ${gole.hora}. O XP já ganho continua.`,
        limites: GOLE,
        litros: gole.litros,
        textoDoBotao: (texto) => `Salvar ${texto}`,
        aoSalvar: (litros) => registrar(corrigirGole(usuario(), gole, litros), 'Registro corrigido'),
        extra: 'Tirar do dia',
        aoTocarExtra: () => {
            $('agua-modal').close();
            salvar(tirarGole(usuario(), gole));
            avisar(`${textoDeLitros(gole.litros)} saiu do dia`);
        },
    });
}

$('btn-agua-meta').addEventListener('click', () => {
    conferirDia();
    const sugerida = encaixar(metaDeAgua(usuario().peso), META_DE_AGUA);
    abrirAjuste({
        titulo: 'Sua meta de água',
        nota: 'É uma direção, não uma regra. Dá para subir em dia quente ou de treino e baixar quando quiser.',
        limites: META_DE_AGUA,
        litros: usuario().metaAgua,
        textoDoBotao: (texto) => `Usar ${texto}`,
        aoSalvar: (litros) => registrar(mudarMetaDeAgua(usuario(), litros), 'Meta atualizada'),
        extra: usuario().peso === null ? `Sugestão para ${PESO_PADRAO} kg: ${textoDeLitros(sugerida)}` : `Sugestão pelo seu peso: ${textoDeLitros(sugerida)}`,
        aoTocarExtra: () => mudarAjuste(sugerida),
    });
});
