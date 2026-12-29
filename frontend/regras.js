// Regras do jogo: funções puras, sem tela e sem localStorage.
// Recebem dados e devolvem dados novos, por isso dá para testar com `npm test`.

// ---------- Datas ----------
// Um "dia" é sempre um texto 'AAAA-MM-DD'. Nesse formato, comparar com < e >
// já respeita a ordem do calendário.

/** Dia no fuso do aparelho. Não use toISOString(): ela dá o dia em UTC, que no Brasil vira às 21h. */
export function diaLocal(data = new Date()) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
}

export function diaAnterior(dia) {
    const [ano, mes, d] = dia.split('-').map(Number);
    // Aqui UTC é só uma calculadora de calendário: o texto entra e sai sem passar por fuso.
    return new Date(Date.UTC(ano, mes - 1, d - 1)).toISOString().slice(0, 10);
}

/**
 * EXERCÍCIO DA FASE 1: escreva você esta função.
 * Quantos dias há de `diaA` até `diaB`?
 *   diasEntre('2026-12-10', '2026-12-13') -> 3
 *   diasEntre('2026-12-10', '2026-12-10') -> 0
 *   diasEntre('2026-12-13', '2026-12-10') -> -3
 * Dica: olhe como diaAnterior() monta a data; subtrair duas datas dá milissegundos.
 * O app ainda não usa esta função. Os testes dela estão em tests/exercicio-fase1.test.js.
 */
export function diasEntre(diaA, diaB) {
    throw new Error('diasEntre ainda não foi escrita');
}

// ---------- Metas ----------

export function calcularMetas(peso, opcao) {
    const metas = {
        1: { prot: 2.5, carbo: 1.5, gordura: 0.7 },
        2: { prot: 2.2, carbo: 2.5, gordura: 0.8 },
        3: { prot: 2.0, carbo: 3.0, gordura: 0.9 },
        4: { prot: 1.8, carbo: 3.5, gordura: 0.9 },
        5: { prot: 1.8, carbo: 4.5, gordura: 0.9 },
        6: { prot: 1.9, carbo: 5.5, gordura: 1.0 },
        7: { prot: 2.0, carbo: 6.5, gordura: 1.1 },
    };
    const m = metas[opcao];
    return {
        metaProteina: peso * m.prot,
        metaCarbo: peso * m.carbo,
        metaGordura: peso * m.gordura,
        metaAgua: Number((peso * 0.04).toFixed(2)),
    };
}

/** Uma casa decimal: evita mostrar 0.30000000000000004. */
export function arredondar(valor) {
    return Math.round(valor * 10) / 10;
}

/** Número para mostrar na tela, com vírgula e no máximo duas casas: 62.5 -> '62,5'. */
export function formatarNumero(valor) {
    return String(Math.round(valor * 100) / 100).replace('.', ',');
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

// ---------- Rank, forma e título ----------

// Em ordem crescente. `xp` é o total necessário para chegar ao rank.
export const RANKS = [
    { rank: 'E-Rank', xp: 0 },
    { rank: 'D-Rank', xp: 700 },
    { rank: 'C-Rank', xp: 2000 },
    { rank: 'B-Rank', xp: 4500 },
    { rank: 'A-Rank', xp: 9000 },
    { rank: 'S-Rank', xp: 15000 },
    { rank: 'SS-Rank', xp: 30000 },
];

export function getRank(xpTotal) {
    return RANKS.findLast((r) => xpTotal >= r.xp).rank;
}

const posicao = (rank) => RANKS.findIndex((r) => r.rank === rank);

/** Rank que a tela mostra. `rankMinimo` guarda o que a pessoa já tinha: rank nunca cai. */
export function rankDoUsuario({ xpTotal, rankMinimo }) {
    const atual = getRank(xpTotal);
    return posicao(rankMinimo) > posicao(atual) ? rankMinimo : atual;
}

export function getForma(streak) {
    if (streak >= 21) return 'Deus';
    if (streak >= 14) return 'Lendário';
    if (streak >= 7) return 'Elite';
    if (streak >= 4) return 'Avançado';
    return 'Iniciante';
}

export function getTitulo(rank, forma) {
    if (rank === 'SS-Rank' || forma === 'Deus') return 'Mestre do Shape';
    if (rank === 'S-Rank') return 'Senhor da Rotina';
    if (forma === 'Lendário') return 'Guardião da Consistência';
    if (forma === 'Elite') return 'Herói do Hábito';
    return 'Neófito';
}

export function getComboMultiplier(streak) {
    if (streak >= 14) return 1.5;
    if (streak >= 7) return 1.25;
    if (streak >= 3) return 1.1;
    return 1.0;
}

// ---------- XP ----------

export const XP_REFEICAO = 5;
export const REFEICOES_COM_XP = 4; // por dia; as outras ficam registradas, sem XP

/** Soma XP já com o bônus de streak. `ganho` é o valor real, o único que a tela deve mostrar. */
export function somarXp(usuario, xpBase) {
    const ganho = Math.round(xpBase * getComboMultiplier(usuario.streak));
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

/** Conta o dia de hoje no streak. Chamar de novo no mesmo dia não muda nada. */
export function contarStreak(usuario, hoje) {
    // Hoje já contou, ou o relógio do aparelho voltou: mantém.
    if (usuario.ultimoDiaAtivo && usuario.ultimoDiaAtivo >= hoje) return usuario;
    return { ...usuario, streak: usuario.streak + 1, ultimoDiaAtivo: hoje, faltou: false };
}

/** Fecha os dias que terminaram, de `updatedAt` até ontem. Cada dia é fechado uma vez só. */
function fecharDias(usuario, hoje) {
    let { streak, faltou = false } = usuario;
    for (let dia = usuario.updatedAt; dia < hoje && streak > 0; dia = diaSeguinte(dia)) {
        if (usuario.ultimoDiaAtivo && dia <= usuario.ultimoDiaAtivo) continue;
        if (ehDescanso(usuario.plano, dia)) {
            if (!faltou) streak += 1;
        } else {
            streak = Math.floor(streak / 2);
            faltou = true;
        }
    }
    return { streak, faltou };
}

function diaSeguinte(dia) {
    const [ano, mes, d] = dia.split('-').map(Number);
    return new Date(Date.UTC(ano, mes - 1, d + 1)).toISOString().slice(0, 10);
}

/** `plano.dias` guarda os dias de treino: 0 = segunda ... 6 = domingo. */
function ehDescanso(plano, dia) {
    if (!plano) return false;
    const [ano, mes, d] = dia.split('-').map(Number);
    return !plano.dias.includes((new Date(Date.UTC(ano, mes - 1, d)).getUTCDay() + 6) % 7);
}

// ---------- Virada do dia ----------

const missoesZeradas = () => [false, false, false, false];

/** Se o dia mudou, zera o que é diário e atualiza o streak com os dias que passaram. */
export function virarDia(usuario, hoje) {
    if (usuario.updatedAt === hoje) return usuario;
    // Data salva no futuro (versão antiga em UTC, ou relógio que voltou): acerta sem apagar o dia.
    if (usuario.updatedAt > hoje) return { ...usuario, updatedAt: hoje };

    const teveRegistro = usuario.refeicoes.length > 0 || usuario.water > 0;
    const ontem = { dia: usuario.updatedAt, refeicoes: usuario.refeicoes, water: usuario.water };
    return {
        ...usuario,
        // Antes de zerar, guarda o dia no histórico de comida e água.
        dias: teveRegistro ? [...(usuario.dias ?? []), ontem] : usuario.dias ?? [],
        refeicoes: [],
        water: 0,
        goles: [],
        questStatus: missoesZeradas(),
        modoMinimo: false,
        ...fecharDias(usuario, hoje),
        updatedAt: hoje,
    };
}

/** Adapta um perfil salvo por versões anteriores do app. */
export function migrarUsuario(usuario, hoje) {
    const { premium, proteinUnlocked, waterUnlocked, ...resto } = usuario;
    if (resto.ultimoDiaAtivo === undefined) {
        const dia = resto.updatedAt > hoje ? hoje : resto.updatedAt;
        resto.ultimoDiaAtivo = resto.refeicoes.length > 0 ? dia : null;
    }
    // Os limites de rank subiram: quem já tinha um rank fica com ele.
    if (resto.rankMinimo === undefined) resto.rankMinimo = posicao(resto.rank) > 0 ? resto.rank : 'E-Rank';
    // As missões mudaram na fase 8: as do dia da troca recomeçam.
    if (resto.capitulos === undefined) Object.assign(resto, { capitulos: 0, modoMinimo: false, questStatus: missoesZeradas() });
    // Campos que chegaram depois: perfil antigo começa com eles vazios.
    return { goles: [], dias: [], focos: [], iniciante: false, plano: null, treinoAtual: null, treinos: [], modelos: {}, ...resto };
}

// ---------- Missões e registros ----------

export const REFEICOES_DA_MISSAO = 3;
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
        cumpriu: (u) => u.refeicoes.length >= (u.modoMinimo ? 1 : REFEICOES_DA_MISSAO),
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
    if (concluidas.some((m) => m.id === 'capitulo')) usuario = { ...usuario, capitulos: (usuario.capitulos ?? 0) + 1 };
    return { usuario, concluidas };
}

export function registrarRefeicao(usuario, refeicao, hoje) {
    const doDia = virarDia(usuario, hoje);
    const comRefeicao = { ...doDia, refeicoes: [...doDia.refeicoes, refeicao] };
    // O streak vem antes do XP para o bônus de hoje já valer.
    const xpBase = doDia.refeicoes.length < REFEICOES_COM_XP ? XP_REFEICAO : 0;
    const { usuario: comXp, ganho } = somarXp(contarStreak(comRefeicao, hoje), xpBase);
    return { ganho, ...pagarMissoes(comXp) };
}

export function registrarAgua(usuario, litros, hoje, hora = '') {
    const doDia = virarDia(usuario, hoje);
    return pagarMissoes({
        ...doDia,
        water: somarLitros(doDia.water, litros),
        goles: [...(doDia.goles ?? []), { hora, litros }],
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

// ---------- Backup ----------

const BACKUP_APP = 'shape-hero';
const BACKUP_VERSAO = 1;

/** `usuarios` é um objeto { nome: perfil }, do jeito que fica salvo no aparelho. */
export function montarBackup(usuarios, hoje) {
    return { app: BACKUP_APP, versao: BACKUP_VERSAO, exportadoEm: hoje, usuarios };
}

const ehObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor);
const ehNumero = (valor) => Number.isFinite(valor) && valor >= 0;
const ehDia = (valor) => typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor);

function perfilValido(perfil, nome) {
    if (!ehObjeto(perfil) || !nome || perfil.nome !== nome) return false;
    if (!perfil.onboardingCompleted) return true; // cadastro pela metade: o app pede o resto
    const numeros = [
        'peso', 'metaProteina', 'metaCarbo', 'metaGordura', 'metaAgua',
        'nivel', 'xp', 'xpTotal', 'streak', 'water',
    ];
    return numeros.every((campo) => ehNumero(perfil[campo]))
        && ehDia(perfil.updatedAt)
        && (perfil.capitulos === undefined || ehNumero(perfil.capitulos))
        && (perfil.rankMinimo === undefined || posicao(perfil.rankMinimo) >= 0)
        && (perfil.ultimoDiaAtivo == null || ehDia(perfil.ultimoDiaAtivo))
        && Array.isArray(perfil.questStatus) && perfil.questStatus.length === MISSOES.length
        && (perfil.goles === undefined || (Array.isArray(perfil.goles)
            && perfil.goles.every((g) => ehObjeto(g) && typeof g.hora === 'string' && ehNumero(g.litros))))
        && refeicoesValidas(perfil.refeicoes)
        && (perfil.dias === undefined || (Array.isArray(perfil.dias)
            && perfil.dias.every((d) => ehObjeto(d) && ehDia(d.dia) && ehNumero(d.water) && refeicoesValidas(d.refeicoes))))
        && planoValido(perfil.plano)
        && (perfil.iniciante === undefined || typeof perfil.iniciante === 'boolean')
        && (perfil.focos === undefined || (Array.isArray(perfil.focos) && perfil.focos.every((f) => FOCOS_CONHECIDOS.includes(f))))
        && (perfil.treinos === undefined || (Array.isArray(perfil.treinos)
            && perfil.treinos.every((t) => ehObjeto(t) && typeof t.nome === 'string' && ehDia(t.dia) && exerciciosValidos(t.exercicios))))
        && (perfil.treinoAtual == null || (ehObjeto(perfil.treinoAtual) && typeof perfil.treinoAtual.nome === 'string'
            && ehDia(perfil.treinoAtual.dia) && ehNumero(perfil.treinoAtual.inicio) && exerciciosValidos(perfil.treinoAtual.exercicios)))
        && (perfil.modelos === undefined || (ehObjeto(perfil.modelos)
            && Object.values(perfil.modelos).every((m) => Array.isArray(m) && m.every((e) => ehObjeto(e) && typeof e.nome === 'string'))));
}

function refeicoesValidas(refeicoes) {
    return Array.isArray(refeicoes) && refeicoes.every((r) => ehObjeto(r) && typeof r.nome === 'string'
        && [r.prot, r.carbo, r.gordura].every(ehNumero));
}

const FOCOS_CONHECIDOS = ['peito', 'costas', 'ombros', 'bracos', 'pernas', 'gluteos'];
const DIVISOES_CONHECIDAS = ['corpo', 'superior_inferior', 'mista', 'ppl'];

function planoValido(plano) {
    if (plano == null) return true;
    return ehObjeto(plano) && DIVISOES_CONHECIDAS.includes(plano.divisao) && Array.isArray(plano.dias)
        && plano.dias.length > 0 && plano.dias.every((d) => Number.isInteger(d) && d >= 0 && d <= 6);
}

function exerciciosValidos(exercicios) {
    return Array.isArray(exercicios) && exercicios.every((e) => ehObjeto(e) && typeof e.nome === 'string'
        && Array.isArray(e.series) && e.series.length > 0
        && e.series.every((s) => ehObjeto(s) && [s.kg, s.reps, s.rir].every(ehNumero)));
}

/** Confere o texto de um arquivo antes de trocar os dados. Devolve { erro } ou { usuarios, exportadoEm }. */
export function lerBackup(texto) {
    let dados;
    try {
        dados = JSON.parse(texto);
    } catch {
        return { erro: 'Este arquivo não é um backup do Shape Hero.' };
    }
    if (!ehObjeto(dados) || dados.app !== BACKUP_APP || !ehObjeto(dados.usuarios)) {
        return { erro: 'Este arquivo não é um backup do Shape Hero.' };
    }
    if (dados.versao !== BACKUP_VERSAO) {
        return { erro: 'Este backup é de outra versão do app. Atualize o app e tente de novo.' };
    }
    const perfis = Object.entries(dados.usuarios);
    if (!perfis.length || !ehDia(dados.exportadoEm) || !perfis.every(([nome, p]) => perfilValido(p, nome))) {
        return { erro: 'O backup está vazio ou danificado. Nada foi alterado.' };
    }
    return { usuarios: dados.usuarios, exportadoEm: dados.exportadoEm };
}

/**
 * EXERCÍCIO DA FASE 2: escreva você esta função.
 * Está na hora de lembrar o usuário de fazer backup?
 *   Nunca fez (null)                 -> true
 *   O último foi há 7 dias ou mais   -> true
 *   O último foi há menos de 7 dias  -> false
 * Dica: a sua diasEntre() já faz a conta difícil.
 * O app ainda não usa esta função. Os testes dela estão em tests/exercicio-fase2.test.js.
 */
export function precisaDeBackup(ultimoBackup, hoje) {
    throw new Error('precisaDeBackup ainda não foi escrita');
}

/**
 * EXERCÍCIO DA FASE 3: escreva você esta função.
 * Qual é o próximo rank e quanto XP falta para ele?
 *   proximoRank(0)     -> { rank: 'D-Rank', falta: 700 }
 *   proximoRank(1950)  -> { rank: 'C-Rank', falta: 50 }
 *   proximoRank(30000) -> null (já está no topo)
 * Dica: a lista RANKS já está em ordem crescente. Qual é o primeiro rank com xp
 * maior que o seu? O método .find() responde isso.
 * O app ainda não usa esta função. Os testes dela estão em tests/exercicio-fase3.test.js.
 */
export function proximoRank(xpTotal) {
    throw new Error('proximoRank ainda não foi escrita');
}
