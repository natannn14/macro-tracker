// Alimentos: busca, medidas caseiras e conta da porção. Os números vêm de tabela-de-alimentos.js.
import { arredondar, arredondarLitros } from './numeros.js';
import { COMPLEMENTO, TACO } from './tabela-de-alimentos.js';

// ---------- Medidas ----------

/** [singular, plural]. A ordem é a que a tela usa. */
export const MEDIDAS = {
    colher_de_servir: ['colher de servir', 'colheres de servir'],
    colher_de_sopa: ['colher de sopa', 'colheres de sopa'],
    colher_de_sobremesa: ['colher de sobremesa', 'colheres de sobremesa'],
    colher_de_cha: ['colher de chá', 'colheres de chá'],
    concha: ['concha', 'conchas'],
    escumadeira: ['escumadeira', 'escumadeiras'],
    pegador: ['pegador', 'pegadores'],
    medidor: ['medidor', 'medidores'],
    unidade: ['unidade', 'unidades'],
    unidade_pequena: ['unidade pequena', 'unidades pequenas'],
    metade: ['metade', 'metades'],
    fatia: ['fatia', 'fatias'],
    rodela: ['rodela', 'rodelas'],
    file: ['filé', 'filés'],
    bife: ['bife', 'bifes'],
    pedaco: ['pedaço', 'pedaços'],
    gomo: ['gomo', 'gomos'],
    folha: ['folha', 'folhas'],
    ramo: ['ramo', 'ramos'],
    cacho: ['cacho', 'cachos'],
    punhado: ['punhado', 'punhados'],
    bola: ['bola', 'bolas'],
    copo_americano: ['copo americano', 'copos americanos'],
    copo_de_requeijao: ['copo de requeijão', 'copos de requeijão'],
    copo_grande: ['copo grande', 'copos grandes'],
    xicara_de_cha: ['xícara de chá', 'xícaras de chá'],
    xicara_de_cafe: ['xícara de café', 'xícaras de café'],
    lata: ['lata', 'latas'],
    garrafa: ['garrafa', 'garrafas'],
    prato_raso: ['prato raso', 'pratos rasos'],
    prato_fundo: ['prato fundo', 'pratos fundos'],
    prato_de_sobremesa: ['prato de sobremesa', 'pratos de sobremesa'],
    porcao: ['porção', 'porções'],
    gramas: ['grama', 'gramas'],
    ml: ['ml', 'ml'],
};

/** Medida contada direto no peso. Numa bebida, 1 ml pesa cerca de 1 g. */
export const ehPeso = (medida) => medida === 'gramas' || medida === 'ml';

const MENOR_QUANTIDADE = 0.5;
const MAIOR_QUANTIDADE = 50;
const MENOS_GRAMAS = 5;
const MAIS_GRAMAS = 2000;

const limitar = (valor, min, max) => Math.max(min, Math.min(max, valor));
const limitarQuantidade = (medida, valor) => (ehPeso(medida)
    ? limitar(valor, MENOS_GRAMAS, MAIS_GRAMAS)
    : limitar(valor, MENOR_QUANTIDADE, MAIOR_QUANTIDADE));

export const nomeDaMedida = (medida, quantidade) => MEDIDAS[medida][quantidade > 1 ? 1 : 0];

/** 2.5 -> '2½'. */
export function textoDaQuantidade(quantidade) {
    const inteiro = Math.floor(quantidade);
    if (quantidade - inteiro === 0.5) return `${inteiro || ''}½`;
    return String(arredondar(quantidade)).replace('.', ',');
}

export const textoDaPorcao = ({ medida, quantidade }) => `${textoDaQuantidade(quantidade)} ${nomeDaMedida(medida, quantidade)}`;

export const gramasDaPorcao = (alimento, { medida, quantidade }) => (ehPeso(medida) ? quantidade : alimento.medidas[medida] * quantidade);

/** Um toque em + (sentido 1) ou − (sentido -1). */
export function mexerNaQuantidade({ medida, quantidade }, sentido) {
    const passoEmGramas = quantidade >= 200 ? 25 : quantidade >= 50 ? 10 : 5;
    const passo = ehPeso(medida) ? passoEmGramas : 0.5;
    return { medida, quantidade: limitarQuantidade(medida, quantidade + sentido * passo) };
}

/** Troca a medida mantendo mais ou menos o mesmo peso. */
export function trocarMedida(alimento, porcao, medida) {
    const gramas = gramasDaPorcao(alimento, porcao);
    const quantidade = ehPeso(medida) ? Math.round(gramas / 5) * 5 : Math.round((gramas / alimento.medidas[medida]) * 2) / 2;
    return { medida, quantidade: limitarQuantidade(medida, quantidade) };
}

/** O que fica salvo ao comer uma porção. Guarda os valores prontos: mudar a tabela não muda o passado. */
export function registroDaPorcao(alimento, porcao) {
    const gramas = gramasDaPorcao(alimento, porcao);
    const parte = gramas / 100;
    // Um prato de fora traz os litros da bebida que veio junto.
    const litros = arredondarLitros(alimento.bebida ? gramas / 1000 : (alimento.litrosPorPorcao ?? 0) * parte);
    return {
        nome: alimento.nome,
        kcal: Math.round(alimento.kcal * parte),
        prot: arredondar(alimento.prot * parte),
        carbo: arredondar(alimento.carbo * parte),
        gordura: arredondar(alimento.gordura * parte),
        alimento: alimento.id,
        icone: alimento.icone,
        medida: porcao.medida,
        quantidade: porcao.quantidade,
        ...(litros && { litros }),
    };
}

// ---------- Lista ----------

// Os mais comuns no prato: número na tabela, nome do dia a dia, outros jeitos de chamar e a porção que já vem escolhida.
// A ordem é a da busca.
const COMUNS = [
    [3, 'Arroz branco', '', 'colher_de_sopa', 4],
    [561, 'Feijão carioca', '', 'concha', 1],
    [410, 'Frango grelhado', 'peito filé', 'file', 1],
    [488, 'Ovo cozido', '', 'unidade', 2],
    [490, 'Ovo frito', '', 'unidade', 1],
    [53, 'Pão francês', 'pãozinho cacetinho pães de sal', 'unidade', 1],
    [182, 'Banana prata', '', 'unidade', 1],
    [1001, 'Leite integral', '', 'copo_americano', 1],
    [1003, 'Macarrão cozido', 'massa espaguete', 'pegador', 2],
    [1, 'Arroz integral', '', 'colher_de_sopa', 4],
    [567, 'Feijão preto', '', 'concha', 1],
    [471, 'Café sem açúcar', 'preto', 'xicara_de_cafe', 1],
    [326, 'Carne moída', 'acém', 'colher_de_sopa', 4],
    [377, 'Bife de patinho', 'carne', 'bife', 1],
    [346, 'Bife de contrafilé', 'carne', 'bife', 1],
    [88, 'Batata-doce cozida', '', 'fatia', 2],
    [91, 'Batata cozida', 'inglesa', 'unidade', 1],
    [93, 'Batata frita', '', 'escumadeira', 1],
    [129, 'Mandioca cozida', 'aipim macaxeira', 'pedaco', 1],
    [533, 'Cuscuz de milho', '', 'pedaco', 1],
    [551, 'Tapioca com manteiga', '', 'unidade', 1],
    [140, 'Pão de queijo', '', 'unidade', 2],
    [52, 'Pão de forma integral', '', 'fatia', 2],
    [7, 'Aveia em flocos', '', 'colher_de_sopa', 2],
    [1005, 'Whey protein', 'suplemento proteína', 'medidor', 1],
    [222, 'Maçã', 'fuji', 'unidade', 1],
    [226, 'Mamão papaia', '', 'metade', 1],
    [214, 'Laranja', 'pera', 'unidade', 1],
    [215, 'Suco de laranja', '', 'copo_de_requeijao', 1],
    [461, 'Queijo minas', 'frescal', 'fatia', 1],
    [463, 'Mussarela', 'queijo muçarela', 'fatia', 2],
    [439, 'Presunto', '', 'fatia', 2],
    [448, 'Iogurte natural', '', 'copo_americano', 1],
    [468, 'Requeijão', 'queijo', 'colher_de_sobremesa', 1],
    [261, 'Manteiga', '', 'colher_de_cha', 1],
    [1008, 'Pasta de amendoim', '', 'colher_de_sopa', 1],
    [260, 'Azeite', 'oliva óleo', 'colher_de_sopa', 1],
    [78, 'Alface', 'salada', 'folha', 3],
    [157, 'Tomate', 'salada', 'fatia', 4],
    [100, 'Brócolis cozido', '', 'colher_de_sopa', 3],
    [109, 'Cenoura cozida', '', 'metade', 1],
    [122, 'Farinha de mandioca', '', 'colher_de_sopa', 2],
    [1004, 'Pizza de queijo', 'mussarela', 'fatia', 2],
    [386, 'Coxinha', 'salgado', 'unidade', 1],
    [416, 'Hambúrguer', 'carne', 'unidade', 1],
    [422, 'Linguiça frita', 'porco', 'gomo', 1],
    [480, 'Refrigerante de cola', 'coca refri', 'lata', 1],
    [481, 'Guaraná', 'refri refrigerante', 'lata', 1],
    [494, 'Açúcar', '', 'colher_de_cha', 2],
    [1006, 'Tilápia assada', '', 'file', 1],
    [1002, 'Leite desnatado', '', 'copo_americano', 1],
    [1007, 'Salmão assado', '', 'file', 1],
    [1009, 'Granola', 'cereal', 'colher_de_sopa', 3],
    [1010, 'Sorvete de baunilha', '', 'bola', 1],
];
// Bebidas prontas, que podem contar na água. Ficam de fora álcool, pó, suco concentrado e leite de coco.
const BEBIDAS = new Set([209, 211, 213, 215, 217, 218, 219, 252, 446, 454, 455, 470, 471, 473, 475, 476, 477, 478, 479, 480, 481, 482, 483, 1001, 1002]);
const POSICAO_NA_LISTA = new Map(COMUNS.map(([id], i) => [id, i]));
const COM_MEDIDA = COMUNS.length;
const SO_EM_GRAMAS = COM_MEDIDA + 1;
const PRIMEIRO_DO_COMPLEMENTO = COMPLEMENTO[0][0];

const semAcento = (texto) => texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const palavrasDe = (texto) => semAcento(texto).split(/[^a-z0-9%]+/).filter(Boolean);

function montarAlimento([id, nomeNaTabela, kcal, prot, carbo, gordura, icone, medidas = {}]) {
    const comum = COMUNS[POSICAO_NA_LISTA.get(id)];
    const [medida] = Object.keys(medidas);
    const nome = comum?.[1] ?? nomeNaTabela.replaceAll(',', '');
    const peixe = icone === 'peixe' ? 'peixe' : '';
    return {
        id,
        nome,
        nomeNaTabela,
        kcal,
        prot,
        carbo,
        gordura,
        icone,
        medidas,
        porcao: comum ? { medida: comum[3], quantidade: comum[4] } : medida ? { medida, quantidade: 1 } : { medida: BEBIDAS.has(id) ? 'ml' : 'gramas', quantidade: 100 },
        ordem: POSICAO_NA_LISTA.get(id) ?? (medida ? COM_MEDIDA : SO_EM_GRAMAS),
        palavras: palavrasDe(`${nome} ${comum?.[2] ?? ''} ${nomeNaTabela} ${peixe}`),
        // Leite usa o peso do IBGE; o resto do complemento tem medida estimada por nós.
        bebida: BEBIDAS.has(id),
        medidaLivre: BEBIDAS.has(id) ? 'ml' : 'gramas',
        medidaEstimada: id >= PRIMEIRO_DO_COMPLEMENTO && icone !== 'leite',
    };
}

const ALIMENTOS = [...TACO, ...COMPLEMENTO].map(montarAlimento);
const POR_ID = new Map(ALIMENTOS.map((a) => [a.id, a]));
const QUANTOS_SEM_BUSCA = 12;

/** Alimento criado pela pessoa, com os dados do rótulo. A porção vale 100 na conta: por isso não há medida em gramas. */
export const alimentoCriado = ({ id, nome, prot, carbo, gordura }) => ({
    id,
    nome,
    prot,
    carbo,
    gordura,
    kcal: prot * 4 + carbo * 4 + gordura * 9,
    icone: 'prato',
    medidas: { porcao: 100 },
    porcao: { medida: 'porcao', quantidade: 1 },
    ordem: -1, // o que é seu vem primeiro
    palavras: palavrasDe(nome),
    medidaLivre: null,
});

/** Acha pelo número, ou monta de volta a partir do que foi salvo (prato de fora, registro antigo). */
export function alimentoDoRegistro(registro, criados) {
    const conhecido = POR_ID.get(registro.alimento) ?? criados.map(alimentoCriado).find((a) => a.id === registro.alimento);
    if (conhecido) return conhecido;
    const { nome, prot, carbo, gordura, icone = 'prato', quantidade = 1 } = registro;
    const base = alimentoCriado({ id: undefined, nome, prot: prot / quantidade, carbo: carbo / quantidade, gordura: gordura / quantidade });
    return {
        ...base,
        icone,
        kcal: registro.kcal === undefined ? base.kcal : registro.kcal / quantidade,
        litrosPorPorcao: (registro.litros ?? 0) / quantidade,
    };
}

// ---------- Busca ----------

const NUMEROS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, meia: 0.5, meio: 0.5 };
const IGNORADAS = new Set(['comi', 'bebi', 'tomei', 'eu', 'de', 'do', 'da', 'e', 'com', 'no', 'na', 'o', 'a', 'um', 'uma', 'cheia', 'cheias', 'cheio', 'cheios', 'rasa', 'rasas']);

// Do mais específico para o mais geral: 'colher de servir' antes de 'colher'.
const JEITOS_DE_MEDIR = [
    ['colher(?:es)? (?:de |da |do )?servir', 'colher_de_servir'],
    ['colher(?:es)? de sobremesa', 'colher_de_sobremesa'],
    ['colher(?:es)? de cha', 'colher_de_cha'],
    ['colher(?:es)?(?: de sopa)?', 'colher_de_sopa'],
    ['conchas?', 'concha'],
    ['escumadeiras?', 'escumadeira'],
    ['pegador(?:es)?', 'pegador'],
    ['(?:medidor(?:es)?|scoops?|doses?)', 'medidor'],
    ['copos?(?: americanos?)?', 'copo_americano'],
    ['xicaras?', 'xicara_de_cha'],
    ['fatias?', 'fatia'],
    ['unidades?', 'unidade'],
    ['files?', 'file'],
    ['bifes?', 'bife'],
    ['pedacos?', 'pedaco'],
    ['folhas?', 'folha'],
    ['latas?', 'lata'],
    ['pratos?', 'prato_fundo'],
    ['bolas?', 'bola'],
];

/** Entende uma frase: 'comi 2 colheres de arroz' -> { termos: ['arroz'], medida: 'colher_de_sopa', quantidade: 2 }. */
export function interpretar(frase) {
    let resto = ` ${semAcento(frase).replace(/(\d),(\d)/g, '$1.$2')} `;
    let medida = null;
    let quantidade = null;
    const tirar = (padrao) => {
        const achado = resto.match(new RegExp(` ${padrao} `));
        if (achado) resto = resto.replace(achado[0], ' ');
        return achado;
    };
    const gramas = tirar('(\\d+(?:\\.\\d+)?) ?(?:g|gramas?|ml)');
    if (gramas) {
        medida = 'gramas';
        quantidade = Number(gramas[1]);
    } else {
        const numero = tirar(`(\\d+(?:\\.\\d+)?|${Object.keys(NUMEROS).join('|')})`);
        if (numero) {
            quantidade = NUMEROS[numero[1]] ?? Number(numero[1]);
            medida = JEITOS_DE_MEDIR.find(([padrao]) => tirar(padrao))?.[1] ?? null;
        }
    }
    if (quantidade !== null) quantidade = quantidade > 0 ? limitarQuantidade(medida, quantidade) : null;
    return { termos: palavrasDe(resto).filter((p) => !IGNORADAS.has(p)), medida, quantidade };
}

/** O termo e, se for plural, o singular: 'ovos' também procura 'ovo'. */
const formasDe = (termo) => (termo.length > 3 && termo.endsWith('s') ? [termo, termo.slice(0, -1)] : [termo]);
const combina = (palavra, termo) => formasDe(termo).some((t) => palavra.startsWith(t));

/** A porção pedida na frase, quando o alimento tem aquela medida; senão, a de costume. */
function porcaoPedida(alimento, { medida, quantidade }) {
    if (quantidade === null) return alimento.porcao;
    if (medida === 'gramas') return alimento.medidaLivre ? { medida: alimento.medidaLivre, quantidade } : alimento.porcao;
    if (medida in alimento.medidas) return { medida, quantidade };
    if (ehPeso(alimento.porcao.medida)) return alimento.porcao;
    return { medida: alimento.porcao.medida, quantidade: Math.round(quantidade * 2) / 2 || MENOR_QUANTIDADE };
}

/** Busca sem acento, por qualquer parte da frase. Sem texto, devolve os mais comuns. Cada resultado traz a `porcao` sugerida. */
export function buscarAlimentos(frase, criados = []) {
    const pedido = interpretar(frase);
    const { termos } = pedido;
    const todos = [...criados.map(alimentoCriado), ...ALIMENTOS];
    if (!termos.length) return todos.filter((a) => a.ordem < QUANTOS_SEM_BUSCA).sort((a, b) => a.ordem - b.ordem);
    // Primeiro quem tem a palavra inteira ('maçã' antes de 'macarrão'), depois os comuns e os que têm medida caseira.
    // Em cada parte, vem antes quem começa com a palavra buscada.
    const palavraInteira = (a) => termos.every((t) => formasDe(t).some((f) => a.palavras.includes(f)));
    const comecaIgual = (a) => combina(a.palavras[0], termos[0]);
    const parte = (a) => Math.max(COM_MEDIDA - 1, a.ordem);
    return todos
        .filter((a) => termos.every((t) => a.palavras.some((p) => combina(p, t))))
        .sort((a, b) => palavraInteira(b) - palavraInteira(a) || parte(a) - parte(b) || comecaIgual(b) - comecaIgual(a) || a.ordem - b.ordem)
        .map((a) => ({ ...a, porcao: porcaoPedida(a, pedido) }));
}

// ---------- Comi fora ----------

export const TAMANHOS = { pequeno: { nome: 'Pequeno', vezes: 0.7 }, normal: { nome: 'Normal', vezes: 1 }, grande: { nome: 'Grande', vezes: 1.4 } };

// Pratos montados com os alimentos da tabela: [número, medida, quantidade].
export const PRATOS = [
    { nome: 'Prato feito', descricao: 'arroz, feijão, bife e salada', icone: 'prato', itens: [[3, 'escumadeira', 2], [561, 'concha', 1], [346, 'bife', 1], [78, 'folha', 3], [157, 'fatia', 3]] },
    { nome: 'Prato feito com fritas', descricao: 'arroz, feijão, frango e batata frita', icone: 'prato', itens: [[3, 'escumadeira', 2], [561, 'concha', 1], [410, 'file', 1], [93, 'escumadeira', 1]] },
    { nome: 'Hambúrguer com fritas', descricao: 'pão, carne, queijo, fritas e 1 lata', icone: 'hamburguer', itens: [[53, 'unidade', 1], [416, 'unidade', 1], [463, 'fatia', 1], [93, 'escumadeira', 1.5], [480, 'lata', 1]] },
    { nome: 'Pizza', descricao: '3 fatias de queijo', icone: 'pizza', itens: [[1004, 'fatia', 3]] },
    { nome: 'Salgado e refrigerante', descricao: '2 coxinhas e 1 lata', icone: 'coxinha', itens: [[386, 'unidade', 2], [480, 'lata', 1]] },
    { nome: 'Café na padaria', descricao: 'pão francês com manteiga e café', icone: 'cafe', itens: [[53, 'unidade', 1], [261, 'colher_de_cha', 1], [471, 'xicara_de_cafe', 1]] },
];

/** Um prato de fora vira um registro só, aproximado. */
export function registroDoPrato(prato, tamanho) {
    const { nome: nomeDoTamanho, vezes } = TAMANHOS[tamanho];
    const itens = prato.itens.map(([id, medida, quantidade]) => registroDaPorcao(POR_ID.get(id), { medida, quantidade }));
    const somar = (campo) => itens.reduce((soma, item) => soma + (item[campo] ?? 0), 0) * vezes;
    const litros = arredondarLitros(somar('litros'));
    return {
        nome: `${prato.nome} (${nomeDoTamanho.toLowerCase()})`,
        kcal: Math.round(somar('kcal')),
        prot: arredondar(somar('prot')),
        carbo: arredondar(somar('carbo')),
        gordura: arredondar(somar('gordura')),
        icone: prato.icone,
        medida: 'porcao',
        quantidade: 1,
        ...(litros && { litros }),
    };
}
