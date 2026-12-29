// Registrar comida: busca, porção, comi fora e alimento criado pelo rótulo.
import { conferirDia, salvar, usuario } from '../dados/estado.js';
import {
    MEDIDAS,
    PRATOS,
    TAMANHOS,
    alimentoCriado,
    alimentoDoRegistro,
    buscarAlimentos,
    ehPeso,
    gramasDaPorcao,
    interpretar,
    mexerNaQuantidade,
    nomeDaMedida,
    registroDaPorcao,
    registroDoPrato,
    textoDaPorcao,
    textoDaQuantidade,
    trocarMedida,
} from '../regras/alimentos.js';
import { diaLocal } from '../regras/datas.js';
import { corrigirAlimento, registrarAlimentos, tirarAlimentos } from '../regras/dia.js';
import { REFEICOES, aproximar, refeicaoDaHora, somarKcal, validarAlimento } from '../regras/nutricao.js';
import { $, avisar, criar, criarOpcao } from './base.js';
import { registrar } from './comemoracao.js';
import { desenhoDaMedida, desenhoDoAlimento } from './desenhos-de-comida.js';
import { plural, textoDeLitros } from './formatos.js';

const RESULTADOS_NA_LISTA = 40;
const MEDIDAS_A_VISTA = 4;
const DESENHOS_A_VISTA = 10;

let refeicao = 'almoco';

export function imagemDoAlimento(icone) {
    const caixa = criar('span', { classe: 'figura' });
    caixa.innerHTML = desenhoDoAlimento(icone); // só constantes de desenhos-de-comida.js
    return caixa;
}

// ---------- Registrar ----------

/** Registra numa refeição de hoje, com Desfazer. O XP só aparece quando é ganho. */
export function comer(registros, chave, mensagem) {
    const quantos = registros.length;
    const resultado = registrarAlimentos(usuario(), registros, chave, diaLocal());
    const novos = resultado.usuario.refeicoes.slice(-quantos);
    const xp = resultado.ganho ? `\n${REFEICOES[chave].nome}: +${resultado.ganho} XP` : '';
    registrar(resultado, `${mensagem}${xp}`, () => {
        salvar(tirarAlimentos(usuario(), novos));
        desenharResumo();
    });
    return novos;
}

// ---------- Busca ----------

let adicionados = []; // o que entrou desde que a busca abriu

$('btn-comi').addEventListener('click', () => {
    conferirDia();
    refeicao = refeicaoDaHora(new Date().getHours());
    adicionados = [];
    $('comida-busca').value = '';
    desenharRefeicoes();
    desenharResultados();
    desenharResumo();
    $('comida-modal').showModal();
    $('comida-busca').focus();
});

function desenharRefeicoes() {
    $('comida-refeicao').replaceChildren(...Object.entries(REFEICOES)
        .map(([chave, { curto }]) => criarOpcao({ classe: 'chip', texto: curto, dados: { refeicao: chave } }, chave === refeicao)));
}

$('comida-refeicao').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-refeicao]');
    if (!botao) return;
    refeicao = botao.dataset.refeicao;
    desenharRefeicoes();
    desenharResumo();
    $('comida-refeicao').querySelector(`[data-refeicao="${refeicao}"]`).focus({ preventScroll: true });
});

function linhaDeComida(icone, nome, detalhe, valor, aoTocar) {
    const botao = criar('button', { classe: 'linha-botao' },
        ...(icone ? [imagemDoAlimento(icone)] : []),
        criar('span', {}, criar('b', { texto: nome }), criar('small', { texto: detalhe })),
        criar('span', { classe: 'num', texto: valor }),
    );
    botao.addEventListener('click', aoTocar);
    return criar('li', {}, botao);
}

function desenharResultados() {
    const frase = $('comida-busca').value.trim();
    const achados = buscarAlimentos(frase, usuario().meusAlimentos);
    const itens = achados.slice(0, RESULTADOS_NA_LISTA).map((a) => linhaDeComida(
        a.icone, a.nome, textoDaPorcao(a.porcao), `${aproximar(registroDaPorcao(a, a.porcao).kcal)} kcal`, () => abrirPorcao(a, a.porcao),
    ));
    if (frase) itens.push(linhaDeComida(null, 'Criar um alimento', 'Com os dados do rótulo', '+', abrirCriacao));
    $('comida-total').textContent = textoDoTotal(frase, achados.length);
    $('comida-lista').replaceChildren(...itens);
    $('comida-lista').scrollTop = 0;
}

function textoDoTotal(frase, quantos) {
    if (!frase) return 'Mais comuns. Digite para buscar em todos.';
    if (!quantos) return 'Não achei. Tente outra palavra ou crie com os dados do rótulo.';
    return plural(quantos, 'alimento', 'alimentos') + (quantos > RESULTADOS_NA_LISTA ? `, mostrando ${RESULTADOS_NA_LISTA}` : '');
}

$('comida-busca').addEventListener('input', desenharResultados);
$('comida-busca').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault(); // senão o mesmo Enter aciona o botão da janela que abre
    $('comida-lista').querySelector('button')?.click();
});

/** O que já entrou nesta refeição desde que a busca abriu. */
function desenharResumo() {
    const agora = adicionados.filter((r) => usuario().refeicoes.includes(r) && r.refeicao === refeicao);
    $('comida-resumo').hidden = !agora.length;
    $('comida-resumo-text').textContent = `${REFEICOES[refeicao].nome}: ${agora.map((r) => r.nome).join(', ')}. Cerca de ${aproximar(somarKcal(agora))} kcal.`;
}

// ---------- Porção ----------

let aberta = null; // { alimento, porcao, registro, todasAsMedidas }: `registro` só ao corrigir um que já existe

function abrirPorcao(alimento, porcao, registro = null) {
    aberta = { alimento, porcao, registro, todasAsMedidas: false };
    const { nome, nomeNaTabela } = alimento;
    $('porcao-figura').replaceChildren(imagemDoAlimento(alimento.icone));
    $('porcao-title').textContent = nome;
    const outroNome = nomeNaTabela && nomeNaTabela.replaceAll(',', '') !== nome;
    $('porcao-tabela').textContent = outroNome ? `Na tabela: ${nomeNaTabela}` : '';
    $('btn-porcao-salvar').textContent = registro ? 'Salvar' : `Adicionar: ${REFEICOES[refeicao].curto.toLowerCase()}`;
    $('btn-porcao-tirar').hidden = !registro;
    desenharPorcao();
    $('porcao-modal').showModal();
    $('porcao-modal').scrollTop = 0;
}

/** Corrige um registro de hoje. */
export function abrirRegistro(registro) {
    const alimento = alimentoDoRegistro(registro, usuario().meusAlimentos);
    const { medida, quantidade } = registro;
    abrirPorcao(alimento, medida in alimento.medidas || (alimento.medidaLivre && ehPeso(medida)) ? { medida, quantidade } : alimento.porcao, registro);
}

function medidasParaMostrar({ alimento, porcao, todasAsMedidas }) {
    const todas = [...Object.keys(alimento.medidas), ...(alimento.medidaLivre ? [alimento.medidaLivre] : [])];
    if (todasAsMedidas || todas.length <= MEDIDAS_A_VISTA + 1) return todas;
    return [...new Set([porcao.medida, alimento.porcao.medida, ...todas.slice(0, 2), alimento.medidaLivre])];
}

function desenharPorcao() {
    const { alimento, porcao } = aberta;
    const { medida, quantidade } = porcao;
    const registro = registroDaPorcao(alimento, porcao);
    const medidas = medidasParaMostrar(aberta);
    const faltam = Object.keys(alimento.medidas).length + (alimento.medidaLivre ? 1 : 0) - medidas.length;

    desenharQuantidade(alimento, porcao);
    $('porcao-medidas').replaceChildren(
        ...medidas.map((m) => criarOpcao({ classe: 'chip', texto: MEDIDAS[m][m === 'gramas' ? 1 : 0], dados: { medida: m } }, m === medida)),
        ...(faltam > 0 ? [criar('button', { classe: 'chip', texto: 'Outras medidas', dados: { medida: 'outras' } })] : []),
    );
    $('porcao-quantidade').textContent = textoDaQuantidade(quantidade);
    const peso = ehPeso(medida) || !alimento.medidaLivre ? '' : `, cerca de ${Math.round(gramasDaPorcao(alimento, porcao))} ${alimento.bebida ? 'ml' : 'g'}`;
    $('porcao-medida').textContent = nomeDaMedida(medida, quantidade) + peso;
    $('porcao-conta').replaceChildren(...[
        ['cerca de kcal', aproximar(registro.kcal)],
        ['proteína', `${Math.round(registro.prot)} g`],
        ['carbo', `${Math.round(registro.carbo)} g`],
        ['gordura', `${Math.round(registro.gordura)} g`],
    ].map(([nome, valor]) => criar('div', {}, criar('b', { classe: 'num', texto: valor }), criar('small', { texto: nome }))));
    const contaNaAgua = registro.litros && usuario().contarBebidas ? ` Também conta ${textoDeLitros(registro.litros)} na água.` : '';
    $('porcao-dica').textContent = dicaDaPorcao(alimento, medida) + contaNaAgua;
}

function dicaDaPorcao(alimento, medida) {
    if (!alimento.medidaLivre) return alimento.id ? 'Porção do rótulo que você copiou.' : 'Valor aproximado de uma porção.';
    if (medida === 'ml') return 'É o que costuma vir escrito no copo ou na garrafa.';
    if (medida === 'gramas') return Object.keys(alimento.medidas).length ? 'Tem balança? Este é o jeito mais exato.' : 'Este alimento ainda não tem medida caseira.';
    if (alimento.medidaEstimada) return 'O peso desta medida é uma estimativa do app.';
    return `Sem balança, tudo bem: é uma média do IBGE${medida.startsWith('colher') ? ', com a colher cheia' : ''}.`;
}

/** Repete o desenho conforme a quantidade; meia porção aparece cortada. */
function desenharQuantidade(alimento, { medida, quantidade }) {
    const desenho = (cortado = false) => {
        const caixa = criar('span', { classe: cortado ? 'cortado' : '' });
        caixa.innerHTML = desenhoDaMedida(medida, alimento.icone); // só constantes de desenhos-de-comida.js
        return caixa;
    };
    const numero = (texto) => criar('b', { classe: 'num', texto });
    const quantos = Math.ceil(quantidade);
    let itens;
    if (ehPeso(medida)) itens = [desenho(), numero(`${textoDaQuantidade(quantidade)} ${medida === 'ml' ? 'ml' : 'g'}`)];
    else if (quantos > DESENHOS_A_VISTA) itens = [numero(`${textoDaQuantidade(quantidade)} ×`), desenho()];
    else itens = Array.from({ length: quantos }, (_, i) => desenho(i === quantos - 1 && quantidade < quantos));
    $('porcao-desenho').classList.toggle('muitos', itens.length > 4);
    $('porcao-desenho').replaceChildren(...itens);
}

$('porcao-medidas').addEventListener('click', (e) => {
    const { medida } = e.target.closest('[data-medida]')?.dataset ?? {};
    if (!medida) return;
    if (medida === 'outras') aberta.todasAsMedidas = true;
    else aberta.porcao = trocarMedida(aberta.alimento, aberta.porcao, medida);
    desenharPorcao();
    $('porcao-medidas').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
});

const mexer = (sentido) => {
    aberta.porcao = mexerNaQuantidade(aberta.porcao, sentido);
    desenharPorcao();
};
$('btn-porcao-menos').addEventListener('click', () => mexer(-1));
$('btn-porcao-mais').addEventListener('click', () => mexer(1));

$('btn-porcao-salvar').addEventListener('click', () => {
    const { alimento, porcao, registro } = aberta;
    const novo = registroDaPorcao(alimento, porcao);
    $('porcao-modal').close();
    if (registro) {
        return registrar(corrigirAlimento(usuario(), registro, novo), `${alimento.nome} corrigido`);
    }
    adicionados.push(...comer([novo], refeicao, `${alimento.nome} adicionado`));
    $('comida-busca').value = '';
    desenharResultados();
    desenharResumo();
});

$('btn-porcao-tirar').addEventListener('click', () => {
    const antes = usuario().refeicoes;
    const { registro } = aberta;
    $('porcao-modal').close();
    salvar(tirarAlimentos(usuario(), [registro]));
    const depois = usuario().refeicoes;
    avisar(`${registro.nome} saiu do dia`, () => {
        // Se algo mudou nesse meio-tempo, volta para o fim da lista em vez de desfazer o resto.
        const { refeicoes } = usuario();
        salvar({ ...usuario(), refeicoes: refeicoes === depois ? antes : [...refeicoes, registro] });
    });
});

// ---------- Comi fora ----------

let tamanho = 'normal';

$('btn-fora').addEventListener('click', () => {
    conferirDia();
    tamanho = 'normal';
    desenharPratos();
    $('fora-modal').showModal();
});

function desenharPratos() {
    $('fora-tamanho').replaceChildren(...Object.entries(TAMANHOS)
        .map(([chave, { nome }]) => criarOpcao({ classe: 'chip', texto: nome, dados: { tamanho: chave } }, chave === tamanho)));
    $('fora-lista').replaceChildren(...PRATOS.map((prato) => {
        const registro = registroDoPrato(prato, tamanho);
        return linhaDeComida(prato.icone, prato.nome, prato.descricao, `${aproximar(registro.kcal)} kcal`, () => {
            $('fora-modal').close();
            comer([registro], refeicaoDaHora(new Date().getHours()), `${prato.nome} registrado`);
        });
    }));
}

$('fora-tamanho').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-tamanho]');
    if (!botao) return;
    tamanho = botao.dataset.tamanho;
    desenharPratos();
    $('fora-tamanho').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
});

// ---------- Criar alimento ----------

const CAMPOS_DO_ROTULO = ['rotulo-prot', 'rotulo-carbo', 'rotulo-gordura'];

function abrirCriacao() {
    $('rotulo-nome').value = interpretar($('comida-busca').value).termos.join(' ');
    CAMPOS_DO_ROTULO.forEach((id) => { $(id).value = ''; });
    $('rotulo-erro').textContent = '';
    $('rotulo-modal').showModal();
}

/** Campo vazio vale 0; texto que não é número vira NaN e é recusado na validação. */
function lerNumero(id) {
    const campo = $(id);
    if (campo.validity.badInput) return NaN;
    return campo.value === '' ? 0 : Number(campo.value);
}

$('btn-rotulo-salvar').addEventListener('click', () => {
    const [prot, carbo, gordura] = CAMPOS_DO_ROTULO.map(lerNumero);
    const { erro, alimento } = validarAlimento({ nome: $('rotulo-nome').value, prot, carbo, gordura });
    if (erro) {
        $('rotulo-erro').textContent = erro;
        return;
    }
    const criado = { id: `meu-${Date.now()}`, ...alimento };
    salvar({ ...usuario(), meusAlimentos: [...usuario().meusAlimentos, criado] });
    $('rotulo-modal').close();
    const pronto = alimentoCriado(criado);
    abrirPorcao(pronto, pronto.porcao);
});
