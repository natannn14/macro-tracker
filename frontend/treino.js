// Regras do treino: funções puras, sem tela e sem localStorage, como em regras.js.
import { recordesDoTreino } from './evolucao.js';
import { EXERCICIOS, dadosDoExercicio, mesmoNome } from './exercicios.js';
import {
    contarStreak,
    pagarMissoes,
    somarXp,
    virarDia,
} from './regras.js';

export const XP_TREINO = 60;
export const XP_TREINO_MINIMO = 30; // quando só um exercício foi feito
export const XP_RECORDE = 10;
export const RECORDES_COM_XP = 3; // por treino

// ---------- Exercícios disponíveis ----------

// Pedem mais técnica: para quem está começando, só entram se não houver opção mais simples.
const TECNICOS = new Set([
    'Agachamento livre', 'Levantamento terra', 'Stiff', 'Barra fixa', 'Remada curvada', 'Desenvolvimento com barra',
]);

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
    const { reps, passo, tipo } = dadosDoExercicio(nome);
    if (!antes.length || !antes.every((s) => s.reps >= reps && s.rir >= 2)) return null;
    const maior = Math.max(...antes.map((s) => s.kg));
    if (maior > 0) return { kg: Math.round((maior + passo) * 100) / 100 };
    return tipo === 'corpo' ? { reps: Math.max(...antes.map((s) => s.reps)) + 1 } : null;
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
    // Treino mínimo não anda a fila: o mesmo treino continua sendo o próximo.
    const ultimo = usuario.treinos.findLast((t) => ciclo.includes(t.nome) && !t.minimo);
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

/** Guarda a sua versão de um treino: [{ nome, series }]. Lista vazia ou nula volta à sugestão do app. */
export function guardarModelo(usuario, nome, lista) {
    const { [nome]: _, ...outros } = usuario.modelos;
    return { ...usuario, modelos: lista?.length ? { ...outros, [nome]: lista } : outros };
}

export function comecarTreino(usuario, nome, agora, hoje) {
    // Em dia de cansaço o treino abre só com o primeiro exercício. Dá para adicionar mais.
    const minimo = Boolean(usuario.modoMinimo);
    const lista = modeloDoTreino(usuario, nome).slice(0, minimo ? 1 : undefined);
    return {
        ...usuario,
        treinoAtual: {
            nome,
            minimo,
            dia: hoje,
            inicio: agora,
            fim: null,
            exercicios: lista.map((e) => prepararExercicio(usuario.treinos, e.nome, e.series, usuario.iniciante)),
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

/** Troca um exercício sem série feita por outro, no mesmo lugar e com o mesmo número de séries. */
export function trocarExercicio(usuario, i, nome) {
    const { exercicios } = usuario.treinoAtual;
    const jaTem = exercicios.some((e) => mesmoNome(e.nome, nome));
    if (jaTem || exercicios[i].series.some((s) => s.feita)) return usuario;
    const novo = prepararExercicio(usuario.treinos, nome, exercicios[i].series.length, usuario.iniciante);
    return mudarTreino(usuario, { exercicios: exercicios.map((e, a) => (a === i ? novo : e)), cursor: [i, 0], desfazer: null });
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
        ...(atual.minimo ? { minimo: true } : {}),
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
    const feito = treinoFeito(treinoAtual);
    const recordes = recordesDoTreino(treinos, feito).length;
    return (feito.exercicios.length > 1 ? XP_TREINO : XP_TREINO_MINIMO) + XP_RECORDE * Math.min(recordes, RECORDES_COM_XP);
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
        // O treino mínimo não encurta a lista do próximo.
        modelos: atual.minimo ? comXp.modelos : {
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
