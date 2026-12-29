// Treino colado como texto: um exercício por linha, como 'Supino reto 4x8' ou '3x12 Rosca direta 20 kg'.
import { EXERCICIOS, GRUPOS, buscarExercicios, dadosDoExercicio, mesmoNome } from './exercicios.js';

const MAXIMO_DE_EXERCICIOS = 20;
const MAXIMO_DE_SERIES = 10;
const MAXIMO_DE_REPS = 100;
const MAIOR_NOME = 40;

const MARCADOR = /^\s*(?:[-*•·–]|\d{1,2}[.)]|[a-z]\d?\))\s*/i;
const CARGA = /(?:@\s*|\bcom\s+)?(\d{1,3}(?:[.,]\d{1,2})?)\s*kgs?\b/i;
const SERIES_E_REPS = /(\d{1,2})\s*(?:x|×|s[ée]ries?\s+de)\s*(\d{1,3})(?:\s*(?:-|–|a|\/)\s*\d{1,3})?(?:\s*(?:reps?\b|repeti[çc][õo]es))?/i;
const SO_SERIES = /(\d{1,2})\s*s[ée]ries?\b/i;
const LIGACOES = new Set(['com', 'de', 'da', 'do', 'na', 'no', 'em', 'para', 'a', 'o', 'e']);

const limitar = (valor, max) => Math.max(1, Math.min(max, Number(valor)));

/** Acha no catálogo pelo nome; com séries na linha, aceita também músculo e equipamento ('rosca halteres'). */
function acharNoCatalogo(texto, temSeries) {
    const exato = EXERCICIOS.find((e) => mesmoNome(e.nome, texto));
    if (exato) return exato.nome;
    const palavras = texto.split(/[\s/]+/).filter((p) => p && !LIGACOES.has(p.toLowerCase())).join(' ');
    if (!palavras) return null;
    const achados = buscarExercicios(EXERCICIOS, { texto: palavras });
    const casaCom = (nome, busca) => buscarExercicios([{ nome, grupo: '', tipo: null }], { texto: busca }).length > 0;
    const peloNome = achados.filter(({ nome }) => casaCom(nome, palavras));
    if (temSeries) return (peloNome[0] ?? achados[0])?.nome ?? null;
    // Sem séries a linha pode ser um título ('Peito', 'Pernas'): só vale se o exercício começa com a mesma palavra.
    if (GRUPOS.some((g) => mesmoNome(g, texto))) return null;
    const [primeira] = palavras.split(' ');
    return peloNome.find(({ nome }) => casaCom(nome.split(' ')[0], primeira))?.nome ?? null;
}

function lerLinha(linha) {
    let resto = linha.replace(MARCADOR, '');
    const tirar = (padrao) => {
        const achado = resto.match(padrao);
        if (achado) resto = resto.replace(achado[0], ' ');
        return achado;
    };
    const carga = tirar(CARGA);
    const completo = tirar(SERIES_E_REPS);
    const soSeries = completo ? null : tirar(SO_SERIES);
    const temSeries = Boolean(completo ?? soSeries);
    const nomes = resto.split(/\s\+\s/).map((n) => n.replace(/[\s\-–:,;|@()]+$|^[\s\-–:,;|@()]+/g, '').replace(/\s+/g, ' ')).filter(Boolean);
    const itens = nomes.flatMap((escrito) => {
        const nome = acharNoCatalogo(escrito, temSeries) ?? (temSeries ? escrito.slice(0, MAIOR_NOME) : null);
        if (!nome) return [];
        return [{
            escrito,
            nome,
            series: temSeries ? limitar((completo ?? soSeries)[1], MAXIMO_DE_SERIES) : dadosDoExercicio(nome).series,
            ...(completo && { reps: limitar(completo[2], MAXIMO_DE_REPS) }),
            ...(carga && { kg: Number(carga[1].replace(',', '.')) }),
        }];
    });
    // 'Supino + Remada 3x10' é um superset.
    if (itens.length === 2 && itens[0].nome !== itens[1].nome) itens[0].parCom = itens[1].nome;
    return itens;
}

/** Devolve { itens, ignoradas }: `ignoradas` são as linhas sem exercício reconhecido ou repetidas. */
export function lerTreinoColado(texto) {
    const itens = [];
    const ignoradas = [];
    for (const linha of texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
        const novos = lerLinha(linha).filter((n) => !itens.some((i) => mesmoNome(i.nome, n.nome)));
        if (novos.length && itens.length + novos.length <= MAXIMO_DE_EXERCICIOS) itens.push(...novos);
        else ignoradas.push(linha);
    }
    return { itens, ignoradas };
}
