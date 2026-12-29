// Rank, título, XP e sequência (streak).
import { diaDaSemana, somarDias } from './datas.js';

// ---------- Rank, forma e título ----------

// Em ordem crescente. `xp` é o total necessário para chegar ao rank.
const RANKS = [
    { rank: 'E-Rank', xp: 0 },
    { rank: 'D-Rank', xp: 700 },
    { rank: 'C-Rank', xp: 2000 },
    { rank: 'B-Rank', xp: 4500 },
    { rank: 'A-Rank', xp: 9000 },
    { rank: 'S-Rank', xp: 15000 },
    { rank: 'SS-Rank', xp: 30000 },
];

export function rankPorXp(xpTotal) {
    return RANKS.findLast((r) => xpTotal >= r.xp).rank;
}

export const RANK_INICIAL = RANKS[0].rank;
export const posicaoDoRank = (rank) => RANKS.findIndex((r) => r.rank === rank);

/** Rank que a tela mostra. `rankMinimo` guarda o que a pessoa já tinha: rank nunca cai. */
export function rankDoUsuario({ xpTotal, rankMinimo }) {
    const atual = rankPorXp(xpTotal);
    return posicaoDoRank(rankMinimo) > posicaoDoRank(atual) ? rankMinimo : atual;
}

export function formaDaSequencia(streak) {
    if (streak >= 21) return 'Deus';
    if (streak >= 14) return 'Lendário';
    if (streak >= 7) return 'Elite';
    if (streak >= 4) return 'Avançado';
    return 'Iniciante';
}

export function tituloDoHeroi(rank, forma) {
    if (rank === 'SS-Rank' || forma === 'Deus') return 'Mestre do Shape';
    if (rank === 'S-Rank') return 'Senhor da Rotina';
    if (forma === 'Lendário') return 'Guardião da Consistência';
    if (forma === 'Elite') return 'Herói do Hábito';
    return 'Neófito';
}

export function bonusDaSequencia(streak) {
    if (streak >= 14) return 1.5;
    if (streak >= 7) return 1.25;
    if (streak >= 3) return 1.1;
    return 1.0;
}

// ---------- XP ----------

/** Soma XP já com o bônus de streak. `ganho` é o valor real, o único que a tela deve mostrar. */
export function somarXp(usuario, xpBase) {
    const ganho = Math.round(xpBase * bonusDaSequencia(usuario.streak));
    const xp = usuario.xp + ganho;
    return {
        ganho,
        usuario: {
            ...usuario,
            xpTotal: usuario.xpTotal + ganho,
            nivel: usuario.nivel + Math.floor(xp / 100),
            xp: xp % 100,
        },
    };
}

// ---------- Streak ----------

// Regra: cada dia com refeição ou treino soma 1, e descanso planejado também conta.
// Falta não zera: cai pela metade. Depois de uma falta, descanso só volta a contar com um registro novo.
// Escudo: a cada 7 dias seguidos a pessoa ganha 1 e guarda até 2. Numa falta ele é gasto sozinho, e a sequência fica como estava.

export const DIAS_POR_ESCUDO = 7;
export const MAXIMO_DE_ESCUDOS = 2;

/** Soma 1 dia à sequência, com o escudo de cada 7 dias. */
function somarDia({ streak, escudos }) {
    const novo = streak + 1;
    const ganhou = novo % DIAS_POR_ESCUDO === 0 ? 1 : 0;
    return { streak: novo, escudos: Math.min(MAXIMO_DE_ESCUDOS, escudos + ganhou) };
}

/** Conta o dia de hoje no streak. Chamar de novo no mesmo dia não muda nada. */
export function contarStreak(usuario, hoje) {
    // Hoje já contou, ou o relógio do aparelho voltou: mantém.
    if (usuario.ultimoDiaAtivo && usuario.ultimoDiaAtivo >= hoje) return usuario;
    return { ...usuario, ...somarDia(usuario), ultimoDiaAtivo: hoje, faltou: false };
}

/** Fecha os dias que terminaram, de `updatedAt` até ontem. Cada dia é fechado uma vez só. */
export function fecharDias(usuario, hoje) {
    let { streak, escudos, escudoUsadoEm = null, faltou = false } = usuario;
    for (let dia = usuario.updatedAt; dia < hoje && streak > 0; dia = somarDias(dia, 1)) {
        if (usuario.ultimoDiaAtivo && dia <= usuario.ultimoDiaAtivo) continue;
        if (ehDescanso(usuario.plano, dia)) {
            if (!faltou) ({ streak, escudos } = somarDia({ streak, escudos }));
        } else if (escudos > 0) {
            escudos -= 1;
            escudoUsadoEm = dia;
        } else {
            streak = Math.floor(streak / 2);
            faltou = true;
        }
    }
    return { streak, escudos, escudoUsadoEm, faltou };
}

/** Dia de descanso no plano. `plano.dias` guarda os dias de treino: 0 = segunda ... 6 = domingo. */
export function ehDescanso(plano, dia) {
    return Boolean(plano) && !plano.dias.includes(diaDaSemana(dia));
}
