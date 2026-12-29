// O treino: séries, descanso, sugestão de carga e histórico.
import { pagarMissoes, virarDia } from './dia.js';
import { recordesDoTreino } from './evolucao.js';
import { dadosDoExercicio, mesmoNome } from './exercicios.js';
import { alternarPar, parDe, trocarNaLista } from './pares.js';
import { modeloDoTreino } from './planos.js';
import { contarStreak, somarXp } from './progresso.js';

export const XP_TREINO = 60;
export const XP_TREINO_MINIMO = 30; // quando só um exercício foi feito
const XP_RECORDE = 10;
const RECORDES_COM_XP = 3; // por treino

// ---------- Séries de um exercício ----------

/** Séries da última vez em que este exercício foi feito, em qualquer treino. */
function ultimaVez(treinos, nomeExercicio) {
    const treino = treinos.findLast((t) => t.exercicios.some((e) => e.nome === nomeExercicio));
    return treino ? treino.exercicios.find((e) => e.nome === nomeExercicio).series : [];
}

// A queda do drop-set é uma série com `queda: true`, logo depois da principal.
const principais = (series) => series.filter((s) => !s.queda);

const RIR_COMUM = 2;
const RIR_DE_INICIANTE = 3;

/** Monta um exercício do treino. `item` é o do modelo: { nome, series, reps, kg, parCom }, só o nome é obrigatório. */
function prepararExercicio({ treinos, iniciante, semRir }, { nome, series, reps, kg, parCom }) {
    const dados = dadosDoExercicio(nome);
    const antes = principais(ultimaVez(treinos, nome));
    const primeira = { kg: kg ?? 0, reps: reps ?? dados.reps };
    return {
        nome,
        ...(parCom && { parCom }),
        series: Array.from({ length: series ?? (antes.length || dados.series) }, (_, i) => {
            const base = antes[i] ?? antes.at(-1) ?? primeira;
            return {
                antes: antes[i] ?? null,
                ...base,
                rir: semRir ? null : base.rir ?? (iniciante ? RIR_DE_INICIANTE : RIR_COMUM),
                feita: false,
            };
        }),
    };
}

const REPS_DE_FOLGA = 2;

/**
 * Hora de aumentar? Só quando, na última vez, todas as séries chegaram às repetições da meta e
 * sobraram 2 ou mais. Sem RIR, a folga é ter passado da meta em 2. Devolve { kg } ou { reps }, ou null para manter.
 */
export function sugestaoDeAumento(treinos, nome) {
    const antes = principais(ultimaVez(treinos, nome));
    const { reps, passo, tipo } = dadosDoExercicio(nome);
    const sobrou = (s) => (s.rir === null ? s.reps >= reps + REPS_DE_FOLGA : s.reps >= reps && s.rir >= RIR_COMUM);
    if (!antes.length || !antes.every(sobrou)) return null;
    const maior = Math.max(...antes.map((s) => s.kg));
    if (maior > 0) return { kg: Math.round((maior + passo) * 100) / 100 };
    return tipo === 'corpo' ? { reps: Math.max(...antes.map((s) => s.reps)) + 1 } : null;
}

// ---------- Modo avançado ----------

/** Superset e drop-set ficam fora do caminho de quem está começando. */
export const usaTecnicas = ({ comTecnicas, iniciante }) => comTecnicas && !iniciante;

/** Muda { comTecnicas, semRir, semSugestoes }. O treino em andamento acompanha a escolha do RIR. */
export function mudarPreferencias(usuario, preferencias) {
    const novo = { ...usuario, ...preferencias };
    if (!novo.treinoAtual || novo.semRir === usuario.semRir) return novo;
    const acertar = (s) => (s.feita ? s : { ...s, rir: novo.semRir ? null : RIR_COMUM });
    return mudarTreino(novo, { exercicios: novo.treinoAtual.exercicios.map((e) => ({ ...e, series: e.series.map(acertar) })) });
}

// ---------- Treino em andamento ----------

export function comecarTreino(usuario, nome, agora, hoje) {
    // Em dia de cansaço o treino abre só com o primeiro exercício. Dá para adicionar mais.
    const minimo = Boolean(usuario.modoMinimo);
    const lista = modeloDoTreino(usuario, nome).slice(0, minimo ? 1 : undefined)
        .map((e) => (usaTecnicas(usuario) ? e : { ...e, parCom: undefined }));
    return {
        ...usuario,
        treinoAtual: {
            nome,
            minimo,
            dia: hoje,
            inicio: agora,
            fim: null,
            exercicios: lista.map((e) => prepararExercicio(usuario, e)),
            cursor: [0, 0],
            descanso: null,
            desfazer: null,
        },
    };
}

/** Próxima série aberta: primeiro no mesmo exercício, depois na lista toda. */
function proximaSerie(exercicios, preferido = 0) {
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

/** Reabre uma série feita, ou pula para outra que ainda não foi feita. */
export function editarSerie(usuario, i, j) {
    const { exercicios } = usuario.treinoAtual;
    return mudarTreino(usuario, { cursor: [i, j], exercicios: trocarSerie(exercicios, i, j, { feita: false }) });
}

const SEGUNDOS_PARA_DESFAZER = 6;

const PARTE_NA_QUEDA = 0.8; // a queda sugere 20% a menos

/** Com `emendar` ligado, põe a queda logo depois da série; desligado, tira a que ficou sem fazer. */
function acertarQueda(exercicios, i, j) {
    const { nome, series } = exercicios[i];
    const serie = series[j];
    const temQueda = series[j + 1]?.queda && !series[j + 1].feita;
    if (Boolean(serie.emendar) === Boolean(temQueda)) return exercicios;
    if (temQueda) return exercicios.with(i, { ...exercicios[i], series: series.toSpliced(j + 1, 1) });
    const { passo } = dadosDoExercicio(nome);
    const kg = Math.min(serie.kg, Math.max(passo, Math.round((serie.kg * PARTE_NA_QUEDA) / passo) * passo));
    const queda = { antes: null, kg, reps: serie.reps, rir: serie.rir, queda: true, feita: false };
    return exercicios.with(i, { ...exercicios[i], series: series.toSpliced(j + 1, 0, queda) });
}

/** Para onde ir depois da série [i, j], e se é direto, sem descanso. */
function proximoPasso(exercicios, i, j) {
    const aberta = (a) => exercicios[a].series.findIndex((s) => !s.feita);
    if (exercicios[i].series[j + 1]?.queda && !exercicios[i].series[j + 1].feita) return { cursor: [i, j + 1], direto: true };
    const par = parDe(exercicios, i);
    if (par !== null && aberta(par) >= 0) return { cursor: [par, aberta(par)], direto: par > i };
    return { cursor: proximaSerie(exercicios, i), direto: false };
}

export function concluirSerie(usuario, agora, hoje) {
    // Treinar já conta o dia no streak, mesmo que o treino só seja salvo depois da meia-noite.
    const base = contarStreak(virarDia(usuario, hoje), hoje);
    const { cursor: [i, j], exercicios } = base.treinoAtual;
    const serie = exercicios[i].series[j];
    let novos = acertarQueda(trocarSerie(exercicios, i, j, { feita: true }), i, j);
    // A carga que você acabou de usar segue para a próxima série; a da queda, não.
    const seguinte = novos[i].series.findIndex((s, b) => b > j && !s.queda);
    if (!serie.queda && novos[i].series[seguinte]?.feita === false) novos = trocarSerie(novos, i, seguinte, { kg: serie.kg });
    const { cursor, direto } = proximoPasso(novos, i, j);
    const par = parDe(novos, i);
    const segundos = Math.max(...[i, par ?? i].map((a) => dadosDoExercicio(novos[a].nome).descanso));
    return mudarTreino(base, {
        exercicios: novos,
        cursor,
        descanso: cursor && !direto ? { fim: agora + segundos * 1000, total: segundos * 1000 } : null,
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
    const { kg, reps, rir } = principais(exercicios[i].series).at(-1);
    const novos = exercicios.map((e, a) => (a !== i ? e : {
        ...e,
        series: [...e.series, { antes: null, kg, reps, rir, feita: false }],
    }));
    return mudarTreino(usuario, { exercicios: novos, cursor: [i, novos[i].series.length - 1], desfazer: null });
}

export function adicionarExercicio(usuario, nome) {
    const { exercicios } = usuario.treinoAtual;
    const novos = [...exercicios, prepararExercicio(usuario, { nome })];
    return mudarTreino(usuario, { exercicios: novos, cursor: [novos.length - 1, 0], desfazer: null });
}

/** Troca um exercício sem série feita por outro, no mesmo lugar e com o mesmo número de séries. */
export function trocarExercicio(usuario, i, nome) {
    const { exercicios } = usuario.treinoAtual;
    const jaTem = exercicios.some((e) => mesmoNome(e.nome, nome));
    if (jaTem || exercicios[i].series.some((s) => s.feita)) return usuario;
    const novo = prepararExercicio(usuario, { nome, series: exercicios[i].series.length });
    return mudarTreino(usuario, { exercicios: trocarNaLista(exercicios, i, novo), cursor: [i, 0], desfazer: null });
}

/** Junta com o exercício seguinte num superset, ou separa. */
export function alternarSuperset(usuario, i) {
    return mudarTreino(usuario, { exercicios: alternarPar(usuario.treinoAtual.exercicios, i) });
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

// ---------- Histórico ----------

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
                series: e.series.filter((s) => s.feita).map(({ kg, reps, rir, queda }) => ({ kg, reps, rir, ...(queda && { queda }) })),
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
            [atual.nome]: atual.exercicios.map((e) => ({ nome: e.nome, series: principais(e.series).length, ...(e.parCom && { parCom: e.parCom }) })),
        },
    };
    return { ganho, ...pagarMissoes(salvo) };
}
