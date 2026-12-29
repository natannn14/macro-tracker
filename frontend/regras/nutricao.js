// Metas de comida e água, contas de macros e as refeições do dia.
import { arredondar, arredondarLitros } from './numeros.js';

// Gramas por quilo de peso, conforme o objetivo e o prazo escolhidos no cadastro.
const POR_QUILO = {
    perder: {
        short: { prot: 2.5, carbo: 1.5, gordura: 0.7 },
        medium: { prot: 2.2, carbo: 2.5, gordura: 0.8 },
        long: { prot: 2.0, carbo: 3.0, gordura: 0.9 },
    },
    ganhar: {
        short: { prot: 2.0, carbo: 6.5, gordura: 1.1 },
        medium: { prot: 1.9, carbo: 5.5, gordura: 1.0 },
        long: { prot: 1.8, carbo: 4.5, gordura: 0.9 },
    },
};
const PARA_MANTER = { prot: 1.8, carbo: 3.5, gordura: 0.9 }; // o prazo não muda nada
const LITROS_POR_QUILO = 0.04;

// Proteção: a conta só usa o peso, então ela não pode sugerir pouco demais nem um exagero de proteína.
export const MINIMO_DE_KCAL = 1500;
export const MAXIMO_DE_PROTEINA = 220;

/** Limita a proteína e completa com carbo o que faltar para o mínimo de calorias. */
export function protegerMetas({ metaProteina, metaCarbo, metaGordura }) {
    const proteina = Math.min(metaProteina, MAXIMO_DE_PROTEINA);
    const falta = MINIMO_DE_KCAL - calcularKcal({ prot: proteina, carbo: metaCarbo, gordura: metaGordura });
    return { metaProteina: proteina, metaCarbo: falta > 0 ? metaCarbo + falta / 4 : metaCarbo, metaGordura };
}
export const PESO_PADRAO = 70; // para quem prefere não dizer o peso
const MAXIMO_DE_LITROS = 6; // água demais também faz mal

/** Bebidas de hoje registradas na Nutrição, quando a pessoa quer que contem na água. */
export const bebidasDoDia = ({ refeicoes, contarBebidas }) => (contarBebidas ? refeicoes.filter((r) => r.litros > 0) : []);

/** Total de hoje, em litros: `water` guarda só o que foi registrado na aba Água. */
export const aguaDoDia = (usuario) => arredondarLitros(bebidasDoDia(usuario).reduce((soma, r) => soma + r.litros, usuario.water));

export const metaDeAgua = (peso) => Math.min(MAXIMO_DE_LITROS, Number(((peso ?? PESO_PADRAO) * LITROS_POR_QUILO).toFixed(2)));

/** `peso` pode ser null. `objetivo`: 'perder', 'manter' ou 'ganhar'. `prazo`: 'short', 'medium' ou 'long'. */
export function calcularMetas(peso, objetivo, prazo) {
    const { prot, carbo, gordura } = POR_QUILO[objetivo]?.[prazo] ?? PARA_MANTER;
    const quilos = peso ?? PESO_PADRAO;
    return {
        ...protegerMetas({ metaProteina: quilos * prot, metaCarbo: quilos * carbo, metaGordura: quilos * gordura }),
        metaAgua: metaDeAgua(peso),
    };
}

// A meta é uma direção, não um número exato: 10% para cada lado.
const FOLGA_DA_META = 0.1;

/** Começo e fim da meta, em números redondos: 135 g -> [120, 150]. */
export function faixaDaMeta(meta, passo = 5) {
    const redondo = (valor) => Math.round(valor / passo) * passo;
    return [redondo(meta * (1 - FOLGA_DA_META)), redondo(meta * (1 + FOLGA_DA_META))];
}

/** A faixa das calorias: o começo dela também respeita o mínimo. */
export function faixaDeKcal(meta) {
    const [min, max] = faixaDaMeta(meta, 50);
    return [Math.max(min, MINIMO_DE_KCAL), max];
}

/** Usa as calorias da tabela quando há: elas contam o álcool e descontam a fibra. */
export function calcularKcal({ kcal, prot, carbo, gordura }) {
    return kcal ?? Math.round(prot * 4 + carbo * 4 + gordura * 9);
}

export const somarKcal = (registros) => registros.reduce((soma, r) => soma + calcularKcal(r), 0);

/** Quem não tem balança não tem número exato: de 5 em 5 a partir de 20. */
export const aproximar = (valor) => (valor < 20 ? Math.round(valor) : Math.round(valor / 5) * 5);

export function somarMacro(refeicoes, macro) {
    return arredondar(refeicoes.reduce((soma, refeicao) => soma + refeicao[macro], 0));
}

/** Confere o alimento digitado a partir do rótulo. Devolve { erro } ou { alimento }. */
export function validarAlimento({ nome, prot, carbo, gordura }) {
    const nomeLimpo = nome.trim();
    if (!nomeLimpo) return { erro: 'Coloque o nome do alimento.' };
    const macros = [prot, carbo, gordura];
    if (!macros.every(Number.isFinite)) return { erro: 'Use apenas números.' };
    if (macros.some((valor) => valor < 0)) return { erro: 'Os valores não podem ser negativos.' };
    if (macros.every((valor) => valor === 0)) return { erro: 'Coloque ao menos um valor do rótulo.' };
    return { alimento: { nome: nomeLimpo, prot, carbo, gordura } };
}

// ---------- Refeições do dia ----------

/** `ate`: hora em que a refeição deixa de ser a sugerida. */
export const REFEICOES = {
    cafe: { nome: 'Café da manhã', curto: 'Café', ate: 10 },
    almoco: { nome: 'Almoço', curto: 'Almoço', ate: 15 },
    lanche: { nome: 'Lanche', curto: 'Lanche', ate: 18 },
    jantar: { nome: 'Jantar', curto: 'Jantar', ate: 24 },
};
const FIM_DA_MADRUGADA = 4;

export function refeicaoDaHora(hora) {
    if (hora < FIM_DA_MADRUGADA) return 'jantar';
    return Object.keys(REFEICOES).find((chave) => hora < REFEICOES[chave].ate);
}

/** Quantas refeições há numa lista de registros. Os de antes da fase 9 não dizem a refeição: cada um era uma. */
export function contarRefeicoes(registros) {
    const antigos = registros.filter((r) => !r.refeicao).length;
    return antigos + new Set(registros.map((r) => r.refeicao).filter(Boolean)).size;
}

const DIAS_PARA_REPETIR = 14;
const MAXIMO_PARA_REPETIR = 3;

/** O que a pessoa costuma comer nesta refeição, do mais frequente ao mais recente: [[registros], ...]. */
export function refeicoesDeSempre({ dias }, refeicao) {
    const vistas = new Map();
    for (const { refeicoes } of dias.slice(-DIAS_PARA_REPETIR).reverse()) {
        const daRefeicao = refeicoes.filter((r) => r.refeicao === refeicao);
        const grupos = [daRefeicao, ...refeicoes.filter((r) => !r.refeicao).map((r) => [r])].filter((g) => g.length);
        for (const grupo of grupos) {
            const chave = grupo.map((r) => r.nome).sort().join('|');
            const vista = vistas.get(chave) ?? { registros: grupo, vezes: 0 };
            vistas.set(chave, { ...vista, vezes: vista.vezes + 1 });
        }
    }
    return [...vistas.values()].sort((a, b) => b.vezes - a.vezes).slice(0, MAXIMO_PARA_REPETIR).map((v) => v.registros);
}
