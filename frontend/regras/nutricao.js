// Metas de comida e água, contas de macros e validação da refeição.
import { arredondar } from './numeros.js';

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

/** `objetivo`: 'perder', 'manter' ou 'ganhar'. `prazo`: 'short', 'medium' ou 'long'. */
export function calcularMetas(peso, objetivo, prazo) {
    const { prot, carbo, gordura } = POR_QUILO[objetivo]?.[prazo] ?? PARA_MANTER;
    return {
        metaProteina: peso * prot,
        metaCarbo: peso * carbo,
        metaGordura: peso * gordura,
        metaAgua: Number((peso * LITROS_POR_QUILO).toFixed(2)),
    };
}

export function calcularKcal({ prot, carbo, gordura }) {
    return Math.round(prot * 4 + carbo * 4 + gordura * 9);
}

export function somarMacro(refeicoes, macro) {
    return arredondar(refeicoes.reduce((soma, refeicao) => soma + refeicao[macro], 0));
}

/** Compara com o mesmo arredondamento da tela: se ela mostra 3 / 3, a meta foi batida. */
export function bateuMeta(total, meta) {
    return arredondar(total) >= arredondar(meta);
}

/** Confere o formulário. Devolve { erro } ou { refeicao }. */
export function validarRefeicao({ nome, prot, carbo, gordura }) {
    const nomeLimpo = nome.trim();
    if (!nomeLimpo) return { erro: 'Nome da refeição obrigatório.' };
    const macros = [prot, carbo, gordura];
    if (!macros.every(Number.isFinite)) return { erro: 'Use apenas números nos macros.' };
    if (macros.some((valor) => valor < 0)) return { erro: 'Os macros não podem ser negativos.' };
    if (macros.every((valor) => valor === 0)) return { erro: 'Insira pelo menos um valor nutricional.' };
    return { refeicao: { nome: nomeLimpo, prot, carbo, gordura } };
}
