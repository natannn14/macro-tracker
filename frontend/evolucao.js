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

// ---------- Corpo do herói ----------

/** Os músculos que contam para o equilíbrio. Trapézio e adutores aparecem no desenho, mas não entram na conta. */
export const MUSCULOS = ['peito', 'costas', 'ombros', 'bíceps', 'tríceps', 'abdômen', 'quadríceps', 'posterior', 'glúteos', 'panturrilha'];
export const PERIODOS = { semana: { nome: '7 dias', dias: 7 }, mes: { nome: '30 dias', dias: 30 }, tudo: { nome: 'Tudo', dias: Infinity } };

const diasEntreDatas = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const dentroDe = (treinos, hoje, dias) => treinos.filter((t) => diasEntreDatas(t.dia, hoje) < dias);

/**
 * Séries por semana de cada músculo, contando só o músculo principal do exercício.
 * `grupoDe` diz o grupo de um exercício. Em 30 dias e em tudo, é a média por semana,
 * dividida só pelo tempo em que a pessoa já treina: quem começou ontem não aparece apagado.
 */
export function seriesPorMusculo(treinos, hoje, periodo, grupoDe) {
    const { dias } = PERIODOS[periodo];
    const recentes = dentroDe(treinos, hoje, dias);
    if (!recentes.length) return {};
    const diasDeTreino = Math.min(dias, diasEntreDatas(treinos[0].dia, hoje) + 1);
    const semanas = Math.max(1, diasDeTreino / 7);
    const total = {};
    for (const { nome, series } of recentes.flatMap((t) => t.exercicios)) {
        const grupo = grupoDe(nome);
        total[grupo] = (total[grupo] ?? 0) + series.length;
    }
    return Object.fromEntries(Object.entries(total).map(([g, n]) => [g, Math.max(1, Math.round(n / semanas))]));
}

/** De 0 (sem treino) a 4 (15 séries ou mais por semana): a intensidade do vermelho. */
export function intensidade(seriesPorSemana = 0) {
    return [1, 5, 10, 15].filter((limite) => seriesPorSemana >= limite).length;
}

/** Quanto a melhor marca dos últimos 30 dias supera a de antes, em média, em %. Null sem comparação. */
export function ganhoDeForca(treinos, hoje) {
    const nomes = exerciciosFeitos(treinos).map((e) => e.nome).filter((n) => modoDoExercicio(treinos, n) === 'forca');
    const ganhos = nomes.flatMap((nome) => {
        const { pontos } = evolucaoDoExercicio(treinos, nome);
        const maior = (lista) => Math.max(...lista.map((p) => p.valor));
        const novos = pontos.filter((p) => diasEntreDatas(p.dia, hoje) < 30);
        const velhos = pontos.filter((p) => !novos.includes(p));
        return novos.length && velhos.length ? [Math.max(0, maior(novos) / maior(velhos) - 1)] : [];
    });
    if (!ganhos.length) return null;
    return Math.round((ganhos.reduce((a, b) => a + b, 0) / ganhos.length) * 100);
}

const REGIOES = { peito: ['peito'], costas: ['costas'], ombros: ['ombros'], pernas: ['quadríceps', 'posterior'] };
const TREINOS_PARA_SUGERIR = 6;

/**
 * Região que ficou para trás nos últimos 30 dias: { foco, series, maior, seriesDaMaior }.
 * Null com poucos treinos ou quando nenhuma recebe menos de um terço da mais treinada.
 */
export function regiaoParaTras(treinos, hoje, grupoDe) {
    if (dentroDe(treinos, hoje, 30).length < TREINOS_PARA_SUGERIR) return null;
    const porMusculo = seriesPorMusculo(treinos, hoje, 'mes', grupoDe);
    const regioes = Object.entries(REGIOES)
        .map(([foco, grupos]) => ({ foco, series: grupos.reduce((soma, g) => soma + (porMusculo[g] ?? 0), 0) }))
        .sort((a, b) => a.series - b.series);
    const [menor, maior] = [regioes[0], regioes.at(-1)];
    return menor.series * 3 < maior.series ? { ...menor, maior: maior.foco, seriesDaMaior: maior.series } : null;
}
