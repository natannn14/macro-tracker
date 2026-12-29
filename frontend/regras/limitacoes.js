// Limitações: que exercícios costumam exigir mais de cada região. Só serve para escolher outros; o app não trata lesão.
import { dadosDoExercicio } from './exercicios.js';

// `familias` são movimentos inteiros (exercicios.js); `nomes`, exercícios soltos de famílias que não entram toda.
export const EXIGENCIAS = {
    joelho: {
        nome: 'Joelho',
        naFrase: 'o joelho',
        familias: ['agachamento', 'afundo', 'subirBanco', 'extensora'],
        nomes: [],
    },
    ombro: {
        nome: 'Ombro',
        naFrase: 'o ombro',
        familias: ['desenvolvimento', 'pike', 'remadaAlta', 'paralela', 'crucifixo', 'pullover', 'barraFixa'],
        nomes: ['Supino reto', 'Supino inclinado com barra', 'Supino declinado com barra', 'Mergulho máquina', 'Elevação frontal com halteres', 'Elevação frontal na polia'],
    },
    lombar: {
        nome: 'Lombar',
        naFrase: 'a lombar',
        familias: ['terra', 'stiff', 'swing', 'lombar'],
        nomes: [
            'Remada curvada', 'Remada curvada invertida', 'Remada cavalinho', 'Remada no Smith',
            'Agachamento livre', 'Agachamento frontal', 'Agachamento aberto com barra', 'Afundo com barra', 'Subida no banco com barra',
            'Panturrilha em pé com barra', 'Desenvolvimento com barra', 'Desenvolvimento com kettlebell',
        ],
    },
    punho: {
        nome: 'Punho',
        naFrase: 'o punho',
        familias: ['flexao', 'pike', 'paralela'],
        nomes: ['Rosca direta', 'Rosca inversa', 'Rosca Scott com barra', 'Tríceps testa com barra', 'Tríceps francês com barra', 'Supino fechado', 'Supino fechado no Smith', 'Agachamento frontal'],
    },
};

/** Das regiões que a pessoa marcou, as que este exercício costuma exigir mais. */
export function regioesExigidas(nomeDoExercicio, limitacoes = []) {
    const { familia } = dadosDoExercicio(nomeDoExercicio);
    return limitacoes.filter((l) => EXIGENCIAS[l].familias.includes(familia) || EXIGENCIAS[l].nomes.includes(nomeDoExercicio));
}

const emFrase = new Intl.ListFormat('pt-BR', { type: 'conjunction' });
export const juntar = (nomes) => emFrase.format(nomes);
export const nomesDasRegioes = (limitacoes) => juntar(limitacoes.map((l) => EXIGENCIAS[l].naFrase));
