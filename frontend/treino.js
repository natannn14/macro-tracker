// Regras do treino: funções puras, sem tela e sem localStorage, como em regras.js.
import { recordesDoTreino } from './evolucao.js';
import {
    contarStreak,
    pagarMissoes,
    somarXp,
    virarDia,
} from './regras.js';

export const XP_TREINO = 60;
export const XP_RECORDE = 10;
export const RECORDES_COM_XP = 3; // por treino

// ---------- Exercícios ----------

const ex = (nome, grupo, equip, reps, series, descanso, passo) => ({ nome, grupo, equip, reps, series, descanso, passo });

// Em cada grupo, a ordem é a de preferência. `passo` é quanto os botões -/+ mudam a carga (kg).
// equip: 'academia' (máquinas), 'barra', 'halteres', 'kettlebell' ou 'corpo'.
export const EXERCICIOS = [
    ex('Supino reto', 'peito', 'academia', 8, 4, 120, 2.5),
    ex('Supino inclinado com halteres', 'peito', 'halteres', 10, 3, 90, 2),
    ex('Crucifixo com halteres', 'peito', 'halteres', 12, 3, 60, 2),
    ex('Supino no chão com barra', 'peito', 'barra', 8, 4, 120, 2.5),
    ex('Flexão de braço', 'peito', 'corpo', 12, 3, 90, 2.5),
    ex('Flexão com pés elevados', 'peito', 'corpo', 10, 3, 90, 2.5),

    ex('Remada curvada', 'costas', 'barra', 8, 4, 120, 2.5),
    ex('Puxada alta', 'costas', 'academia', 10, 3, 90, 5),
    ex('Remada baixa', 'costas', 'academia', 10, 3, 90, 5),
    ex('Barra fixa', 'costas', 'academia', 6, 3, 120, 2.5),
    ex('Remada unilateral', 'costas', 'halteres', 10, 3, 90, 2),
    ex('Remada com kettlebell', 'costas', 'kettlebell', 10, 3, 90, 4),
    ex('Remada invertida', 'costas', 'corpo', 10, 3, 90, 2.5),

    ex('Desenvolvimento com halteres', 'ombros', 'halteres', 10, 3, 90, 2),
    ex('Elevação lateral', 'ombros', 'halteres', 15, 3, 60, 1),
    ex('Desenvolvimento com barra', 'ombros', 'barra', 8, 3, 120, 2.5),
    ex('Desenvolvimento com kettlebell', 'ombros', 'kettlebell', 8, 3, 90, 4),
    ex('Flexão pike', 'ombros', 'corpo', 8, 3, 90, 2.5),

    ex('Rosca direta', 'bíceps', 'barra', 10, 3, 60, 2.5),
    ex('Rosca martelo', 'bíceps', 'halteres', 12, 3, 60, 1),
    ex('Rosca alternada', 'bíceps', 'halteres', 10, 3, 60, 1),

    ex('Tríceps na polia', 'tríceps', 'academia', 12, 3, 60, 2.5),
    ex('Tríceps testa com halteres', 'tríceps', 'halteres', 12, 3, 60, 1),
    ex('Mergulho no banco', 'tríceps', 'corpo', 12, 3, 60, 2.5),

    ex('Agachamento livre', 'quadríceps', 'barra', 8, 4, 150, 5),
    ex('Leg press', 'quadríceps', 'academia', 12, 3, 120, 10),
    ex('Cadeira extensora', 'quadríceps', 'academia', 12, 3, 60, 5),
    ex('Agachamento goblet com halter', 'quadríceps', 'halteres', 12, 3, 90, 2),
    ex('Afundo com halteres', 'quadríceps', 'halteres', 10, 3, 90, 2),
    ex('Agachamento goblet com kettlebell', 'quadríceps', 'kettlebell', 12, 3, 90, 4),
    ex('Agachamento sem peso', 'quadríceps', 'corpo', 20, 3, 60, 2.5),
    ex('Afundo sem peso', 'quadríceps', 'corpo', 12, 3, 60, 2.5),

    ex('Stiff', 'posterior', 'barra', 10, 3, 120, 5),
    ex('Mesa flexora', 'posterior', 'academia', 12, 3, 60, 5),
    ex('Levantamento terra', 'posterior', 'barra', 6, 3, 180, 5),
    ex('Stiff com halteres', 'posterior', 'halteres', 12, 3, 90, 2),
    ex('Swing com kettlebell', 'posterior', 'kettlebell', 15, 3, 60, 4),
    ex('Elevação de quadril', 'posterior', 'corpo', 15, 3, 60, 2.5),
    ex('Elevação de quadril unilateral', 'posterior', 'corpo', 10, 3, 60, 2.5),

    ex('Elevação pélvica com barra', 'glúteos', 'barra', 10, 3, 90, 5),
    ex('Abdução na máquina', 'glúteos', 'academia', 15, 3, 60, 5),
    ex('Elevação pélvica com halter', 'glúteos', 'halteres', 12, 3, 90, 2),
    ex('Elevação pélvica com kettlebell', 'glúteos', 'kettlebell', 12, 3, 90, 4),
    ex('Coice de glúteo', 'glúteos', 'corpo', 15, 3, 45, 2.5),
    ex('Abdução deitado', 'glúteos', 'corpo', 15, 3, 45, 2.5),

    ex('Panturrilha na máquina', 'panturrilha', 'academia', 15, 4, 60, 5),
    ex('Panturrilha com halteres', 'panturrilha', 'halteres', 15, 4, 60, 2),
    ex('Panturrilha sem peso', 'panturrilha', 'corpo', 20, 4, 45, 2.5),
];

// Pedem mais técnica: para quem está começando, só entram se não houver opção mais simples.
const TECNICOS = new Set([
    'Agachamento livre', 'Levantamento terra', 'Stiff', 'Barra fixa', 'Remada curvada', 'Desenvolvimento com barra',
]);

/** Dados do exercício. Um exercício criado por você recebe valores comuns. */
export function dadosDoExercicio(nome) {
    return EXERCICIOS.find((e) => e.nome === nome) ?? ex(nome, 'seu', 'livre', 10, 3, 90, 2.5);
}

const EQUIPAMENTOS = {
    'Academia Completa': ['academia', 'barra', 'halteres', 'kettlebell'],
    Barra: ['barra'],
    Halteres: ['halteres'],
    Kettlebell: ['kettlebell'],
};

export function exerciciosDisponiveis(equipamentos = []) {
    const tem = new Set(['corpo', ...equipamentos.flatMap((nome) => EQUIPAMENTOS[nome] ?? [])]);
    const opcoes = EXERCICIOS.filter((e) => tem.has(e.equip));
    // Peso do corpo é reserva: só entra no grupo que não tem opção com carga.
    const comCarga = new Set(opcoes.filter((e) => e.equip !== 'corpo').map((e) => e.grupo));
    return opcoes.filter((e) => e.equip !== 'corpo' || !comCarga.has(e.grupo));
}

// ---------- Divisões ----------

const CORPO = ['quadríceps', 'peito', 'costas', 'posterior', 'ombros', 'bíceps', 'tríceps'];
const SUPERIOR = ['peito', 'costas', 'ombros', 'costas', 'bíceps', 'tríceps'];
const INFERIOR = ['quadríceps', 'posterior', 'quadríceps', 'posterior', 'panturrilha'];
const EMPURRAR = ['peito', 'ombros', 'peito', 'ombros', 'tríceps'];
const PUXAR = ['costas', 'costas', 'costas', 'bíceps', 'bíceps'];

// Cada treino: [grupos na ordem, variação]. A variação troca o exercício inicial de cada grupo.
const TREINOS = {
    'Corpo inteiro A': [CORPO, 0],
    'Corpo inteiro B': [CORPO, 1],
    'Corpo inteiro C': [CORPO, 2],
    'Superior A': [SUPERIOR, 0],
    'Superior B': [SUPERIOR, 1],
    'Inferior A': [INFERIOR, 0],
    'Inferior B': [INFERIOR, 1],
    'Empurrar A': [EMPURRAR, 0],
    'Empurrar B': [EMPURRAR, 1],
    'Puxar A': [PUXAR, 0],
    'Puxar B': [PUXAR, 1],
    'Pernas A': [INFERIOR, 0],
    'Pernas B': [INFERIOR, 1],
};

export const DIVISOES = {
    corpo: { nome: 'Corpo inteiro', ciclo: ['Corpo inteiro A', 'Corpo inteiro B', 'Corpo inteiro C'] },
    superior_inferior: { nome: 'Superior e inferior', ciclo: ['Superior A', 'Inferior A', 'Superior B', 'Inferior B'] },
    mista: { nome: 'Empurrar, puxar, pernas, superior e inferior', ciclo: ['Empurrar A', 'Puxar A', 'Pernas A', 'Superior B', 'Inferior B'] },
    ppl: { nome: 'Empurrar, puxar e pernas', ciclo: ['Empurrar A', 'Puxar A', 'Pernas A', 'Empurrar B', 'Puxar B', 'Pernas B'] },
};

/** Divisão que combina com quantos dias por semana a pessoa treina. */
export function sugerirDivisao(quantosDias) {
    if (quantosDias <= 3) return 'corpo';
    if (quantosDias === 4) return 'superior_inferior';
    if (quantosDias === 5) return 'mista';
    return 'ppl';
}

/** Exercícios de um grupo na ordem de preferência; para iniciante, os mais simples primeiro. */
function opcoesDoGrupo(disponiveis, grupo, iniciante) {
    const opcoes = disponiveis.filter((e) => e.grupo === grupo).map((e) => e.nome);
    if (!iniciante) return opcoes;
    const simples = opcoes.filter((n) => !TECNICOS.has(n));
    return simples.length ? simples : opcoes;
}

/** Lista de nomes de exercícios de um treino, só com o que os equipamentos permitem. */
export function montarTreino(nome, equipamentos, iniciante = false) {
    const [grupos, variacao] = TREINOS[nome];
    const disponiveis = exerciciosDisponiveis(equipamentos);
    const escolhidos = [];
    for (const grupo of grupos) {
        const opcoes = opcoesDoGrupo(disponiveis, grupo, iniciante);
        const giradas = opcoes.map((_, i) => opcoes[(i + variacao) % opcoes.length]);
        const livre = giradas.find((n) => !escolhidos.includes(n));
        if (livre) escolhidos.push(livre);
    }
    return escolhidos;
}

// ---------- Foco e modo iniciante ----------

export const FOCOS = {
    peito: { nome: 'Peito', grupos: ['peito'] },
    costas: { nome: 'Costas', grupos: ['costas'] },
    ombros: { nome: 'Ombros', grupos: ['ombros'] },
    bracos: { nome: 'Braços', grupos: ['bíceps', 'tríceps'] },
    pernas: { nome: 'Pernas', grupos: ['quadríceps', 'posterior'] },
    gluteos: { nome: 'Glúteos', grupos: ['glúteos'] },
};
export const MAXIMO_DE_FOCOS = 2;

const EXERCICIOS_DE_INICIANTE = 5;
const SERIES_DE_INICIANTE = 3;
const MAXIMO_DE_SERIES = 5;
const MINIMO_DE_SERIES = 2;
const SERIES_A_MAIS = 2; // o foco pode alongar o treino em até 2 séries

/** O foco entra só no treino que já trabalha aquela região. Glúteo entra nos dias de perna. */
function combinaComTreino(foco, gruposDoTreino) {
    const regiao = foco === 'gluteos' ? ['quadríceps'] : FOCOS[foco].grupos;
    return regiao.some((g) => gruposDoTreino.includes(g));
}

/**
 * Monta o treino com o foco e a experiência da pessoa: [{ nome, series }].
 * O músculo em foco ganha 1 exercício extra e, para quem já treina, 1 série por exercício. Os outros
 * devolvem séries, até o mínimo de 2, para o treino não ficar muito mais longo.
 */
export function planejarTreino(nome, { equipamentos, focos = [], iniciante = false }) {
    let lista = montarTreino(nome, equipamentos, iniciante);
    if (iniciante) lista = lista.slice(0, EXERCICIOS_DE_INICIANTE);
    const teto = iniciante ? SERIES_DE_INICIANTE : MAXIMO_DE_SERIES;
    const itens = lista.map((n) => ({ nome: n, series: Math.min(dadosDoExercicio(n).series, teto) }));
    const totalAntes = itens.reduce((soma, e) => soma + e.series, 0);

    const [gruposDoTreino] = TREINOS[nome];
    const ativos = focos.filter((f) => combinaComTreino(f, gruposDoTreino));
    if (!ativos.length) return itens;

    const emFoco = new Set(ativos.flatMap((f) => FOCOS[f].grupos));
    const temFoco = (item) => emFoco.has(dadosDoExercicio(item.nome).grupo);
    itens.filter(temFoco).forEach((item) => { item.series = Math.min(item.series + 1, teto); });

    const disponiveis = exerciciosDisponiveis(equipamentos);
    for (const foco of ativos) {
        const extra = FOCOS[foco].grupos
            .flatMap((g) => opcoesDoGrupo(disponiveis, g, iniciante))
            .find((n) => !itens.some((item) => item.nome === n));
        if (extra) itens.push({ nome: extra, series: iniciante || ativos.length > 1 ? 2 : 3 });
    }

    // Tira séries até sobrar no máximo SERIES_A_MAIS. Primeiro dos músculos fora do foco; se não bastar,
    // do próprio foco. Do fim para o começo: os primeiros exercícios são os mais importantes do dia.
    let sobra = itens.reduce((soma, e) => soma + e.series, 0) - totalAntes;
    const cortar = (candidatos, limite) => {
        // Uma série de cada por volta, até caber ou até todos chegarem ao mínimo.
        while (sobra > limite && candidatos.some((item) => item.series > MINIMO_DE_SERIES)) {
            for (const item of candidatos) {
                if (sobra <= limite || item.series <= MINIMO_DE_SERIES) continue;
                item.series -= 1;
                sobra -= 1;
            }
        }
    };
    const doFim = itens.toReversed();
    cortar(doFim.filter((item) => !temFoco(item)), SERIES_A_MAIS);
    cortar(doFim.filter(temFoco), SERIES_A_MAIS);
    return itens;
}

/** Muda foco ou experiência. Os treinos são remontados; cargas, histórico e recordes ficam. */
export function mudarPerfilDeTreino(usuario, { focos, iniciante }) {
    const igual = usuario.iniciante === iniciante && [...usuario.focos].sort().join() === [...focos].sort().join();
    return igual ? usuario : { ...usuario, focos, iniciante, modelos: {} };
}

/**
 * Hora de aumentar? Só quando, na última vez, todas as séries chegaram às repetições
 * da meta e sobraram 2 ou mais. Devolve { kg } ou { reps }, ou null para manter.
 */
export function sugestaoDeAumento(treinos, nome) {
    const antes = ultimaVez(treinos, nome);
    const { reps, passo, equip } = dadosDoExercicio(nome);
    if (!antes.length || !antes.every((s) => s.reps >= reps && s.rir >= 2)) return null;
    const maior = Math.max(...antes.map((s) => s.kg));
    if (maior > 0) return { kg: Math.round((maior + passo) * 100) / 100 };
    return equip === 'corpo' ? { reps: Math.max(...antes.map((s) => s.reps)) + 1 } : null;
}

/** Usa a sugestão em todas as séries que ainda não foram feitas do exercício. */
export function aplicarSugestao(usuario, i, sugestao) {
    const { exercicios } = usuario.treinoAtual;
    return mudarTreino(usuario, {
        exercicios: exercicios.map((e, a) => (a !== i ? e : {
            ...e,
            series: e.series.map((s) => (s.feita ? s : { ...s, ...sugestao })),
        })),
    });
}

// ---------- Semana ----------

/** 0 = segunda ... 6 = domingo. */
export function diaDaSemana(dia) {
    const [ano, mes, d] = dia.split('-').map(Number);
    return (new Date(Date.UTC(ano, mes - 1, d)).getUTCDay() + 6) % 7;
}

export function somarDias(dia, quantos) {
    const [ano, mes, d] = dia.split('-').map(Number);
    return new Date(Date.UTC(ano, mes - 1, d + quantos)).toISOString().slice(0, 10);
}

/** Os 7 dias da semana de `hoje`, de segunda a domingo, com o estado de cada um. */
export function semana(usuario, hoje) {
    const segunda = somarDias(hoje, -diaDaSemana(hoje));
    return Array.from({ length: 7 }, (_, i) => {
        const dia = somarDias(segunda, i);
        const treino = usuario.treinos.find((t) => t.dia === dia);
        let estado = 'treino';
        if (treino) estado = 'feito';
        else if (!usuario.plano.dias.includes(i)) estado = 'descanso';
        else if (dia === hoje) estado = 'hoje';
        else if (dia < hoje) estado = 'passou';
        return { dia, estado, nome: treino?.nome };
    });
}

/**
 * Próximo treino: segue a ordem da divisão a partir do último feito.
 * Se você faltar, o treino espera por você em vez de ser pulado.
 */
export function proximoTreino(usuario, hoje) {
    const { ciclo } = DIVISOES[usuario.plano.divisao];
    const ultimo = usuario.treinos.findLast((t) => ciclo.includes(t.nome));
    const nome = ultimo ? ciclo[(ciclo.indexOf(ultimo.nome) + 1) % ciclo.length] : ciclo[0];
    const treinouHoje = usuario.treinos.some((t) => t.dia === hoje);
    for (let i = treinouHoje ? 1 : 0; i <= 7; i++) {
        const dia = somarDias(hoje, i);
        if (usuario.plano.dias.includes(diaDaSemana(dia))) return { nome, dia, emDias: i };
    }
    return { nome, dia: hoje, emDias: 0 };
}

// ---------- Registro ----------

/** Séries da última vez em que este exercício foi feito, em qualquer treino. */
export function ultimaVez(treinos, nomeExercicio) {
    const treino = treinos.findLast((t) => t.exercicios.some((e) => e.nome === nomeExercicio));
    return treino ? treino.exercicios.find((e) => e.nome === nomeExercicio).series : [];
}

export function prepararExercicio(treinos, nome, quantasSeries, iniciante = false) {
    const dados = dadosDoExercicio(nome);
    const antes = ultimaVez(treinos, nome);
    const total = quantasSeries ?? (antes.length || dados.series);
    return {
        nome,
        series: Array.from({ length: total }, (_, i) => ({
            antes: antes[i] ?? null,
            ...(antes[i] ?? antes.at(-1) ?? { kg: 0, reps: dados.reps, rir: iniciante ? 3 : 2 }),
            feita: false,
        })),
    };
}

/** Exercícios de um treino: como você deixou da última vez, ou a sugestão do app. */
export function modeloDoTreino(usuario, nome) {
    return usuario.modelos[nome] ?? planejarTreino(nome, usuario);
}

export function comecarTreino(usuario, nome, agora, hoje) {
    return {
        ...usuario,
        treinoAtual: {
            nome,
            dia: hoje,
            inicio: agora,
            fim: null,
            exercicios: modeloDoTreino(usuario, nome).map((e) => prepararExercicio(usuario.treinos, e.nome, e.series, usuario.iniciante)),
            cursor: [0, 0],
            descanso: null,
            desfazer: null,
        },
    };
}

/** Próxima série aberta: primeiro no mesmo exercício, depois na lista toda. */
export function proximaSerie(exercicios, preferido = 0) {
    const ordem = [preferido, ...exercicios.keys()];
    for (const i of ordem) {
        const j = exercicios[i]?.series.findIndex((s) => !s.feita) ?? -1;
        if (j >= 0) return [i, j];
    }
    return null;
}

const trocarSerie = (exercicios, i, j, mudanca) => exercicios.map((e, a) => (a !== i ? e : {
    ...e,
    series: e.series.map((s, b) => (b === j ? { ...s, ...mudanca } : s)),
}));

const mudarTreino = (usuario, mudanca) => ({ ...usuario, treinoAtual: { ...usuario.treinoAtual, ...mudanca } });

/** Muda carga, repetições ou RIR da série em edição. */
export function ajustarSerie(usuario, mudanca) {
    const { cursor, exercicios } = usuario.treinoAtual;
    return mudarTreino(usuario, { exercicios: trocarSerie(exercicios, ...cursor, mudanca) });
}

/** Reabre uma série feita, ou pula para outra que ainda não foi feita. */
export function editarSerie(usuario, i, j) {
    const { exercicios } = usuario.treinoAtual;
    return mudarTreino(usuario, { cursor: [i, j], exercicios: trocarSerie(exercicios, i, j, { feita: false }) });
}

export const SEGUNDOS_PARA_DESFAZER = 6;

export function concluirSerie(usuario, agora, hoje) {
    // Treinar já conta o dia no streak, mesmo que o treino só seja salvo depois da meia-noite.
    const base = contarStreak(virarDia(usuario, hoje), hoje);
    const { cursor: [i, j], exercicios } = base.treinoAtual;
    const serie = exercicios[i].series[j];
    let novos = trocarSerie(exercicios, i, j, { feita: true });
    // A carga que você acabou de usar segue para a próxima série.
    if (novos[i].series[j + 1]?.feita === false) novos = trocarSerie(novos, i, j + 1, { kg: serie.kg });
    const cursor = proximaSerie(novos, i);
    const segundos = dadosDoExercicio(exercicios[i].nome).descanso;
    return mudarTreino(base, {
        exercicios: novos,
        cursor,
        descanso: cursor && { fim: agora + segundos * 1000, total: segundos * 1000 },
        desfazer: { i, j, ate: agora + SEGUNDOS_PARA_DESFAZER * 1000 },
    });
}

export function desfazerSerie(usuario, agora) {
    const { desfazer, exercicios } = usuario.treinoAtual;
    if (!desfazer || agora >= desfazer.ate) return usuario;
    const { i, j } = desfazer;
    return mudarTreino(usuario, {
        exercicios: trocarSerie(exercicios, i, j, { feita: false }),
        cursor: [i, j],
        descanso: null,
        desfazer: null,
    });
}

/** `segundos` positivo estende o descanso; null encerra. */
export function mudarDescanso(usuario, segundos, agora) {
    const { descanso } = usuario.treinoAtual;
    if (segundos === null || !descanso) return mudarTreino(usuario, { descanso: null });
    const fim = descanso.fim + segundos * 1000;
    return mudarTreino(usuario, { descanso: { fim, total: Math.max(descanso.total, fim - agora) } });
}

export function adicionarSerie(usuario, i) {
    const { exercicios } = usuario.treinoAtual;
    const { kg, reps, rir } = exercicios[i].series.at(-1);
    const novos = exercicios.map((e, a) => (a !== i ? e : {
        ...e,
        series: [...e.series, { antes: null, kg, reps, rir, feita: false }],
    }));
    return mudarTreino(usuario, { exercicios: novos, cursor: [i, novos[i].series.length - 1], desfazer: null });
}

export function adicionarExercicio(usuario, nome) {
    const { exercicios } = usuario.treinoAtual;
    const novos = [...exercicios, prepararExercicio(usuario.treinos, nome, undefined, usuario.iniciante)];
    return mudarTreino(usuario, { exercicios: novos, cursor: [novos.length - 1, 0], desfazer: null });
}

/** Tira um exercício que ainda não tem série feita. */
export function tirarExercicio(usuario, i) {
    const { exercicios } = usuario.treinoAtual;
    if (exercicios[i].series.some((s) => s.feita)) return usuario;
    const novos = exercicios.filter((_, a) => a !== i);
    return mudarTreino(usuario, { exercicios: novos, cursor: proximaSerie(novos, i), desfazer: null });
}

export function resumoDoTreino({ exercicios }) {
    const todas = exercicios.flatMap((e) => e.series);
    const feitas = todas.filter((s) => s.feita);
    return {
        feitas: feitas.length,
        total: todas.length,
        volume: Math.round(feitas.reduce((soma, s) => soma + s.kg * s.reps, 0)),
    };
}

/** Séries e volume de um treino que já está no histórico. */
export function resumoSalvo({ exercicios }) {
    const series = exercicios.flatMap((e) => e.series);
    return { series: series.length, volume: Math.round(series.reduce((soma, s) => soma + s.kg * s.reps, 0)) };
}

/** O treino em andamento no formato do histórico: só as séries feitas. */
export function treinoFeito(atual, agora) {
    return {
        nome: atual.nome,
        dia: atual.dia,
        inicio: atual.inicio,
        fim: atual.fim ?? agora,
        exercicios: atual.exercicios
            .map((e) => ({
                nome: e.nome,
                series: e.series.filter((s) => s.feita).map(({ kg, reps, rir }) => ({ kg, reps, rir })),
            }))
            .filter((e) => e.series.length),
    };
}

/** Tira um treino do histórico. O XP fica, e o dia não paga de novo. */
export function apagarTreino(usuario, treino) {
    return { ...usuario, treinos: usuario.treinos.filter((t) => t !== treino) };
}

/** XP base deste treino, com os recordes. Só o primeiro treino do dia paga. */
function xpBaseDoTreino({ treinoAtual, treinos, diaXpTreino }) {
    const { dia } = treinoAtual;
    if (diaXpTreino === dia || treinos.some((t) => t.dia === dia)) return 0;
    const recordes = recordesDoTreino(treinos, treinoFeito(treinoAtual)).length;
    return XP_TREINO + XP_RECORDE * Math.min(recordes, RECORDES_COM_XP);
}

/** XP que este treino vai render, já com o bônus de sequência. */
export function xpDoTreino(usuario) {
    return somarXp(usuario, xpBaseDoTreino(usuario)).ganho;
}

/** Guarda o treino no histórico, com as séries feitas, e lembra a lista para a próxima vez. */
export function salvarTreino(usuario, agora, hoje) {
    const doDia = virarDia(usuario, hoje);
    const { treinoAtual: atual } = doDia;
    const { ganho, usuario: comXp } = somarXp(doDia, xpBaseDoTreino(doDia));
    const salvo = {
        ...comXp,
        treinoAtual: null,
        diaXpTreino: atual.dia,
        treinos: [...comXp.treinos, treinoFeito(atual, agora)],
        modelos: {
            ...comXp.modelos,
            [atual.nome]: atual.exercicios.map((e) => ({ nome: e.nome, series: e.series.length })),
        },
    };
    return { ganho, ...pagarMissoes(salvo) };
}

/**
 * EXERCÍCIO DA FASE 4: escreva você esta função.
 * Qual foi a melhor série? A de maior carga; se empatar, a de mais repetições.
 *   melhorSerie([{ kg: 60, reps: 10 }, { kg: 65, reps: 6 }]) -> { kg: 65, reps: 6 }
 *   melhorSerie([{ kg: 60, reps: 8 }, { kg: 60, reps: 10 }]) -> { kg: 60, reps: 10 }
 *   melhorSerie([]) -> null
 * Dica: comece com `let melhor = null` e percorra a lista com for...of.
 * O app já mostra recordes por força estimada (evolucao.js); a sua compara só a carga. Testes em tests/exercicio-fase4.test.js.
 */
export function melhorSerie(series) {
    throw new Error('melhorSerie ainda não foi escrita');
}
