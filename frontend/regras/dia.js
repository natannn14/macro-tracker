// O dia do jogo: virada, missões, refeições e água.
import { formatarNumero } from './numeros.js';
import { contarRefeicoes } from './nutricao.js';
import { contarStreak, ehDescanso, fecharDias, somarXp } from './progresso.js';

// ---------- Virada do dia ----------

/** Se o dia mudou, zera o que é diário e atualiza o streak com os dias que passaram. */
export function virarDia(usuario, hoje) {
    if (usuario.updatedAt === hoje) return usuario;
    // Data salva no futuro: o relógio do aparelho voltou. Acerta sem apagar o dia.
    if (usuario.updatedAt > hoje) return { ...usuario, updatedAt: hoje };

    const teveRegistro = usuario.refeicoes.length > 0 || usuario.water > 0;
    const ontem = { dia: usuario.updatedAt, refeicoes: usuario.refeicoes, water: usuario.water };
    return {
        ...usuario,
        // Antes de zerar, guarda o dia no histórico de comida e água.
        dias: teveRegistro ? [...usuario.dias, ontem] : usuario.dias,
        refeicoes: [],
        refeicoesPagas: [],
        water: 0,
        goles: [],
        questStatus: missoesDoDia(),
        modoMinimo: false,
        ...fecharDias(usuario, hoje),
        updatedAt: hoje,
    };
}

// ---------- Missões ----------

const REFEICOES_DA_MISSAO = 3;
const LITROS_DO_MINIMO = 0.5;
const PERTO_DA_META = 0.8; // meta de água é uma direção: chegar perto já vale

const treinouHoje = (u) => u.treinos.some((t) => t.dia === u.updatedAt);

/** Dia de descanso no plano, sem treino em andamento nem salvo. */
export const descansaHoje = (u) => ehDescanso(u.plano, u.updatedAt) && !treinouHoje(u) && !u.treinoAtual;

// Três missões por dia e o capítulo, que fecha quando as três estão cumpridas.
// Com `modoMinimo` ("hoje tô cansado") cada uma pede menos e paga o mesmo.
// A posição na lista é a posição em usuario.questStatus: não mude a ordem.
export const MISSOES = [
    {
        id: 'treinar',
        nome: 'Treinar',
        detalhe: () => '',
        xp: 0, // o treino salvo já paga o XP dele
        cumpriu: (u) => treinouHoje(u) || descansaHoje(u),
    },
    {
        id: 'comer',
        nome: 'Comer',
        detalhe: (u) => (u.modoMinimo ? 'Registrar 1 refeição' : `Registrar ${REFEICOES_DA_MISSAO} refeições`),
        xp: 15,
        cumpriu: (u) => contarRefeicoes(u.refeicoes) >= (u.modoMinimo ? 1 : REFEICOES_DA_MISSAO),
    },
    {
        id: 'hidratar',
        nome: 'Hidratar',
        detalhe: (u) => (u.modoMinimo ? 'Beber 1 garrafa de 500 ml' : `Chegar perto de ${formatarNumero(u.metaAgua)} L`),
        xp: 15,
        cumpriu: (u) => u.water >= (u.modoMinimo ? LITROS_DO_MINIMO : u.metaAgua * PERTO_DA_META),
    },
    {
        id: 'capitulo',
        nome: 'Capítulo completo',
        detalhe: () => '',
        xp: 25,
        cumpriu: (u) => u.questStatus.slice(0, 3).every(Boolean),
    },
];

export const missoesDoDia = () => MISSOES.map(() => false);

/** Liga ou desliga a versão mínima de hoje. O que já foi cumprido continua valendo. */
export function mudarModoMinimo(usuario, ligado, hoje) {
    return pagarMissoes({ ...virarDia(usuario, hoje), modoMinimo: ligado });
}

/** Paga as missões cumpridas agora. Cada uma paga só uma vez por dia. */
export function pagarMissoes(usuario) {
    const concluidas = [];
    MISSOES.forEach((missao, i) => {
        if (usuario.questStatus[i] || !missao.cumpriu(usuario)) return;
        const resultado = somarXp(usuario, missao.xp);
        usuario = {
            ...resultado.usuario,
            questStatus: usuario.questStatus.map((feita, j) => feita || j === i),
        };
        concluidas.push({ id: missao.id, nome: missao.nome, ganho: resultado.ganho });
    });
    if (concluidas.some((m) => m.id === 'capitulo')) usuario = { ...usuario, capitulos: usuario.capitulos + 1 };
    return { usuario, concluidas };
}

// ---------- Refeições e água ----------

const XP_REFEICAO = 5;
const REFEICOES_COM_XP = 4; // por dia

/**
 * Registra um ou mais alimentos numa refeição. O XP é da refeição, não do alimento: vem no primeiro.
 * `refeicoesPagas` impede ganhar de novo ao apagar e registrar outra vez.
 */
export function registrarAlimentos(usuario, alimentos, refeicao, hoje) {
    const doDia = virarDia(usuario, hoje);
    const { refeicoesPagas } = doDia;
    const paga = !refeicoesPagas.includes(refeicao) && refeicoesPagas.length < REFEICOES_COM_XP;
    const comAlimentos = {
        ...doDia,
        refeicoes: [...doDia.refeicoes, ...alimentos.map((a) => ({ ...a, refeicao }))],
        refeicoesPagas: paga ? [...refeicoesPagas, refeicao] : refeicoesPagas,
    };
    // O streak vem antes do XP para o bônus de hoje já valer.
    const { usuario: comXp, ganho } = somarXp(contarStreak(comAlimentos, hoje), paga ? XP_REFEICAO : 0);
    return { ganho, ...pagarMissoes(comXp) };
}

/** Troca um registro de hoje por outro, no mesmo lugar e na mesma refeição. */
export function corrigirAlimento(usuario, registro, novo) {
    return { ...usuario, refeicoes: usuario.refeicoes.map((r) => (r === registro ? { ...novo, refeicao: registro.refeicao } : r)) };
}

/** Tira registros de hoje. O XP já ganho fica. */
export function tirarAlimentos(usuario, registros) {
    return { ...usuario, refeicoes: usuario.refeicoes.filter((r) => !registros.includes(r)) };
}

export function registrarAgua(usuario, litros, hoje, hora = '') {
    const doDia = virarDia(usuario, hoje);
    return pagarMissoes({
        ...doDia,
        water: somarLitros(doDia.water, litros),
        goles: [...doDia.goles, { hora, litros }],
    });
}

/** Tira o último registro de água. O XP já ganho fica, e a missão não paga de novo no mesmo dia. */
export function desfazerAgua(usuario) {
    const ultimo = usuario.goles.at(-1);
    if (!ultimo) return usuario;
    return {
        ...usuario,
        water: Math.max(0, somarLitros(usuario.water, -ultimo.litros)),
        goles: usuario.goles.slice(0, -1),
    };
}

// Duas casas: 0,25 L não pode virar 0,3.
const somarLitros = (a, b) => Math.round((a + b) * 100) / 100;
