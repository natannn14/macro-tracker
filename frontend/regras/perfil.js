// O perfil salvo: como nasce no cadastro e como um perfil antigo é atualizado.
import { missoesDoDia } from './dia.js';
import { calcularMetas, metaDeAgua, protegerMetas } from './nutricao.js';
import { SERIES_DE_QUEM_JA_USAVA } from './porte.js';
import { DIAS_POR_ESCUDO, MAXIMO_DE_ESCUDOS, RANK_INICIAL, posicaoDoRank } from './progresso.js';

// Campos que surgiram ao longo das versões. Perfil antigo recebe os que faltam.
const camposVazios = () => ({
    comTecnicas: false,
    contarBebidas: true,
    dias: [],
    focos: [],
    goles: [],
    iniciante: false,
    limitacoes: [],
    medidas: {},
    meusAlimentos: [],
    modelos: {},
    semRir: false,
    semSugestoes: false,
    plano: null,
    treinoAtual: null,
    treinos: [],
});

/** Confere o peso digitado. Vazio (null) é uma resposta válida: o peso é opcional. Devolve { erro } ou {}. */
export function validarPeso(peso) {
    if (peso === null || (peso >= 30 && peso <= 300)) return {};
    return { erro: 'Coloque um peso entre 30 e 300 kg, ou deixe em branco.' };
}

/** Recalcula as metas. A de água só muda se a pessoa não tinha escolhido outra. */
export function mudarMetas(usuario, { peso, goalType, duration }) {
    const metas = calcularMetas(peso, goalType, duration);
    const escolheuAgua = usuario.metaAgua !== metaDeAgua(usuario.peso);
    return { ...usuario, peso, goalType, duration, ...metas, metaAgua: escolheuAgua ? usuario.metaAgua : metas.metaAgua };
}

/** Perfil completo a partir das respostas do cadastro. */
export function criarPerfil(cadastro, hoje) {
    return {
        ...camposVazios(),
        ...cadastro,
        ...calcularMetas(cadastro.peso, cadastro.goalType, cadastro.duration),
        nivel: 1,
        xp: 0,
        xpTotal: 0,
        rankMinimo: RANK_INICIAL,
        streak: 0,
        escudos: 0,
        seriesDePorte: 0,
        porteDesde: hoje,
        ultimoDiaAtivo: null,
        capitulos: 0,
        modoMinimo: false,
        questStatus: missoesDoDia(),
        refeicoes: [],
        refeicoesPagas: [],
        water: 0,
        updatedAt: hoje,
        onboardingCompleted: true,
    };
}

/** Atualiza um perfil salvo por uma versão anterior do app. */
export function migrarPerfil(perfil, hoje) {
    // Os seis primeiros campos saíram do app.
    const { premium, proteinUnlocked, waterUnlocked, forma, titulo, rank, ...atual } = { ...camposVazios(), ...perfil };
    // Antes da fase 1 não se guardava o último dia ativo: vale o dia salvo, se teve refeição.
    if (atual.ultimoDiaAtivo === undefined) {
        const dia = atual.updatedAt > hoje ? hoje : atual.updatedAt;
        atual.ultimoDiaAtivo = atual.refeicoes.length > 0 ? dia : null;
    }
    // Os limites de rank subiram na fase 6: quem já tinha um rank fica com ele.
    atual.rankMinimo ??= posicaoDoRank(rank) > 0 ? rank : RANK_INICIAL;
    // As missões mudaram na fase 8: as do dia da troca recomeçam.
    if (atual.capitulos === undefined) Object.assign(atual, { capitulos: 0, modoMinimo: false, questStatus: missoesDoDia() });
    // Até a fase 8 cada registro era uma refeição: as de hoje já pagaram XP.
    atual.refeicoesPagas ??= atual.refeicoes.map((_, i) => `antiga-${i}`);
    // O escudo chegou na fase 10: quem já vinha numa sequência ganha os que teria juntado.
    atual.escudos ??= Math.min(MAXIMO_DE_ESCUDOS, Math.floor(atual.streak / DIAS_POR_ESCUDO));
    // O porte chegou na fase 12, com um começo mais magro: quem já usava o app parte do herói que conhecia.
    if (atual.seriesDePorte === undefined) Object.assign(atual, { seriesDePorte: SERIES_DE_QUEM_JA_USAVA, porteDesde: hoje });
    // As proteções das metas também valem para quem se cadastrou antes delas.
    if (atual.onboardingCompleted) Object.assign(atual, protegerMetas(atual));
    return atual;
}
