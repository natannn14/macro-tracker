// Porte do herói: cresce devagar com as séries feitas e perde um pouco só em pausa longa.
// É uma aproximação para o jogo: o primeiro ano rende mais, e depois o ganho desacelera.
import { diaDaSemana, diasEntre, somarDias } from './datas.js';
import { arredondar } from './numeros.js';

export const REGIOES = {
    peito: { nome: 'Peito', grupos: ['peito'] },
    costas: { nome: 'Costas', grupos: ['costas'] },
    ombros: { nome: 'Ombros', grupos: ['ombros'] },
    bracos: { nome: 'Braços', grupos: ['bíceps', 'tríceps'] },
    pernas: { nome: 'Pernas', grupos: ['quadríceps', 'posterior'] },
    gluteos: { nome: 'Glúteos', grupos: ['glúteos'] },
    panturrilhas: { nome: 'Panturrilhas', grupos: ['panturrilha'] },
};

export const NIVEIS_DE_PORTE = ['Recruta', 'Aprendiz', 'Guerreiro', 'Veterano', 'Campeão', 'Titã', 'Colosso', 'Lenda'];

// Séries para chegar a cada nível. Com 9 por semana: nível 4 em cerca de 9 meses, nível 8 em mais de 5 anos.
const SERIES_DO_NIVEL = [0, 60, 160, 360, 700, 1200, 1800, 2600];
const ULTIMO = SERIES_DO_NIVEL.length - 1;
export const SERIES_POR_SEMANA = 20; // por região; o que passa disso não faz crescer mais rápido

/** O desenho de antes da fase 12 equivale ao nível 4: quem já usava o app começa com estas séries. */
export const SERIES_DE_QUEM_JA_USAVA = SERIES_DO_NIVEL[3];

const SEMANAS_DE_FOLGA = 3; // paradas sem perder nada
const PERDA_POR_SEMANA = 0.04;
const VOLTA_POR_SEMANA = 0.12; // o corpo recupera mais rápido do que construiu
const MENOR_FORMA = 0.5;

const segundaDe = (dia) => somarDias(dia, -diaDaSemana(dia));

/** Séries de cada região que contam para o porte, com o limite por semana. `grupoDe` diz o músculo de um exercício. */
function seriesQueContam(treinos, grupoDe) {
    const porSemana = new Map();
    for (const { dia, exercicios } of treinos) {
        const semana = segundaDe(dia);
        for (const { nome, series } of exercicios) {
            const regiao = Object.keys(REGIOES).find((r) => REGIOES[r].grupos.includes(grupoDe(nome)));
            if (!regiao) continue;
            const chave = `${regiao} ${semana}`;
            porSemana.set(chave, (porSemana.get(chave) ?? 0) + series.filter((s) => !s.queda).length);
        }
    }
    const total = Object.fromEntries(Object.keys(REGIOES).map((r) => [r, 0]));
    for (const [chave, series] of porSemana) total[chave.split(' ')[0]] += Math.min(series, SERIES_POR_SEMANA);
    return total;
}

/** Treinos em cada uma das últimas `quantas` semanas, da mais antiga à atual. */
export function treinosPorSemana(treinos, hoje, quantas) {
    const atual = segundaDe(hoje);
    const semanas = Array(quantas).fill(0);
    for (const { dia } of treinos) {
        const atras = diasEntre(segundaDe(dia), atual) / 7;
        if (atras >= 0 && atras < quantas) semanas[quantas - 1 - atras] += 1;
    }
    return semanas;
}

/**
 * Como a pessoa está de constância: { forma, paradas, seguidas }.
 * `forma` vai de 0.5 a 1 e multiplica o porte. `paradas` são semanas completas sem treino até agora, e `seguidas`,
 * as que tiveram ao menos um. A semana atual só entra na conta se já teve treino: ela ainda não acabou.
 */
export function constancia({ treinos, porteDesde }, hoje) {
    if (!treinos.length) return { forma: 1, paradas: 0, seguidas: 0 };
    const primeiro = treinos.reduce((menor, t) => (t.dia < menor ? t.dia : menor), treinos[0].dia);
    // Pausas de antes da fase 12 não contam: ninguém viu essa regra acontecer.
    const comeco = porteDesde && porteDesde > primeiro ? porteDesde : primeiro;
    const quantas = Math.max(1, diasEntre(segundaDe(comeco), segundaDe(hoje)) / 7 + 1);
    let [forma, paradas, seguidas] = [1, 0, 0];
    treinosPorSemana(treinos, hoje, quantas).forEach((n, i) => {
        if (n > 0) {
            forma = Math.min(1, forma + VOLTA_POR_SEMANA);
            paradas = 0;
            seguidas += 1;
        } else if (i < quantas - 1) {
            paradas += 1;
            seguidas = 0;
            if (paradas > SEMANAS_DE_FOLGA) forma = Math.max(MENOR_FORMA, forma - PERDA_POR_SEMANA);
        }
    });
    return { forma: Math.round(forma * 100) / 100, paradas, seguidas };
}

/** Nível de 1 a 8 e a `fracao` (0 a 1) já andada para o próximo. `faltam` é null no último. */
export function nivelDePorte(series) {
    const i = SERIES_DO_NIVEL.findLastIndex((s) => series >= s);
    if (i === ULTIMO) return { nivel: i + 1, fracao: 0, faltam: null };
    const [daqui, ateAli] = [SERIES_DO_NIVEL[i], SERIES_DO_NIVEL[i + 1]];
    return { nivel: i + 1, fracao: (series - daqui) / (ateAli - daqui), faltam: Math.ceil(ateAli - series) };
}

/** Porte de hoje: { regioes: { peito: { nivel, fracao, faltam }, ... }, geral, forma, paradas, seguidas }. */
export function porteDoHeroi(usuario, hoje, grupoDe) {
    const estado = constancia(usuario, hoje);
    const series = seriesQueContam(usuario.treinos, grupoDe);
    const regioes = Object.fromEntries(Object.entries(series)
        .map(([regiao, feitas]) => [regiao, nivelDePorte((feitas + usuario.seriesDePorte) * estado.forma)]));
    const niveis = Object.values(regioes).map((r) => r.nivel);
    return { ...estado, regioes, geral: Math.round(niveis.reduce((a, b) => a + b, 0) / niveis.length) };
}

/** Tamanho de cada músculo no desenho: 0 é o nível 4, o desenho original. Vai de -3 a 4. */
export function tamanhoDosMusculos({ regioes }) {
    return Object.fromEntries(Object.entries(regioes)
        .flatMap(([regiao, { nivel, fracao }]) => REGIOES[regiao].grupos.map((g) => [g, arredondar(nivel + fracao - 4)])));
}

/** Regiões que subiram de nível entre dois portes. */
export function regioesQueCresceram(antes, depois) {
    return Object.keys(REGIOES).filter((r) => depois.regioes[r].nivel > antes.regioes[r].nivel);
}
