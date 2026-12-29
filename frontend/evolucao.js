// Regras do histórico: funções puras que leem os treinos salvos.
// Um treino salvo é { nome, dia, inicio, fim, exercicios: [{ nome, series: [{ kg, reps, rir }] }] }.

/**
 * Força estimada: quanto daria para levantar uma vez só (fórmula de Epley).
 * Serve para comparar séries diferentes: 60 kg x 10 vale mais que 62,5 kg x 6.
 */
export function forcaEstimada({ kg, reps }) {
    if (reps === 1) return kg;
    return Math.round(kg * (1 + reps / 30) * 10) / 10;
}

const seriesDe = (treino, nome) => treino.exercicios.filter((e) => e.nome === nome).flatMap((e) => e.series);

/** 'forca' para exercício com carga; 'reps' para o que você só fez com o peso do corpo. */
export function modoDoExercicio(treinos, nome) {
    return treinos.some((t) => seriesDe(t, nome).some((s) => s.kg > 0)) ? 'forca' : 'reps';
}

/** Melhor série segundo o modo, ou null se nenhuma servir para comparar. */
function melhorPeloModo(series, modo) {
    let melhor = null;
    for (const serie of series) {
        const valor = modo === 'forca' ? forcaEstimada(serie) : serie.reps;
        // Série sem carga não entra na conta de força.
        if (valor > 0 && (!melhor || valor > melhor.valor)) melhor = { valor, serie };
    }
    return melhor;
}

/** Um ponto por treino, do mais antigo ao mais novo, com a melhor série do dia. */
export function evolucaoDoExercicio(treinos, nome) {
    const modo = modoDoExercicio(treinos, nome);
    const pontos = treinos.flatMap((t) => {
        const melhor = melhorPeloModo(seriesDe(t, nome), modo);
        return melhor ? [{ dia: t.dia, ...melhor }] : [];
    });
    // Empate fica com o primeiro: recorde é de quem chegou antes.
    const recorde = pontos.reduce((r, p) => (!r || p.valor > r.valor ? p : r), null);
    return { modo, pontos, recorde };
}

/** Exercícios em que `treino` superou tudo o que veio antes. A primeira vez não conta como recorde. */
export function recordesDoTreino(anteriores, treino) {
    return treino.exercicios.flatMap(({ nome, series }) => {
        const { modo, recorde } = evolucaoDoExercicio(anteriores, nome);
        const melhor = melhorPeloModo(series, modo);
        return recorde && melhor && melhor.valor > recorde.valor ? [{ nome, ...melhor }] : [];
    });
}

/** Todos os exercícios já feitos, do mais recente ao mais antigo. */
export function exerciciosFeitos(treinos) {
    const vezes = new Map();
    for (const t of treinos.toReversed()) {
        for (const nome of new Set(t.exercicios.map((e) => e.nome))) vezes.set(nome, (vezes.get(nome) ?? 0) + 1);
    }
    return [...vezes].map(([nome, quantas]) => ({ nome, quantas }));
}

/** Marcas "redondas" para o eixo do gráfico: 3 a 5 valores que cobrem de min a max. */
export function marcasDoEixo(min, max) {
    const faixa = max - min || Math.max(1, max * 0.1);
    const bruto = faixa / 3;
    const base = 10 ** Math.floor(Math.log10(bruto));
    const passo = [1, 2, 5, 10].map((m) => m * base).find((p) => p >= bruto);
    const inicio = Math.floor(min / passo);
    const fim = Math.max(Math.ceil(max / passo), inicio + 1);
    return Array.from({ length: fim - inicio + 1 }, (_, i) => Math.round((inicio + i) * passo * 100) / 100);
}
