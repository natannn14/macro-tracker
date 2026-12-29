// Superset: dois exercícios seguidos feitos em alternância. O primeiro guarda em `parCom` o nome do segundo.
// Se a ordem muda ou um deles sai, o nome deixa de bater com o vizinho e o par se desfaz sozinho.

const ehPar = (primeiro, segundo) => Boolean(segundo) && primeiro?.parCom === segundo.nome;

/** Posição do par do exercício `i`, ou null. */
export function parDe(lista, i) {
    if (ehPar(lista[i], lista[i + 1])) return i + 1;
    if (ehPar(lista[i - 1], lista[i])) return i - 1;
    return null;
}

/** Dá para juntar `i` com o seguinte? Só pares: nenhum dos dois pode já ter outro. */
export const podeJuntar = (lista, i) => i + 1 < lista.length && parDe(lista, i) === null && parDe(lista, i + 1) === null;

/** Junta `i` com o seguinte, ou separa o par em que ele está. */
export function alternarPar(lista, i) {
    const par = parDe(lista, i);
    if (par === null) return podeJuntar(lista, i) ? lista.with(i, { ...lista[i], parCom: lista[i + 1].nome }) : lista;
    const { parCom, ...sozinho } = lista[Math.min(i, par)];
    return lista.with(Math.min(i, par), sozinho);
}

/** Põe `novo` no lugar de `i` sem desfazer o par. */
export function trocarNaLista(lista, i, novo) {
    const par = parDe(lista, i);
    const trocada = lista.with(i, par === i + 1 ? { ...novo, parCom: lista[i].parCom } : novo);
    return par === i - 1 ? trocada.with(par, { ...lista[par], parCom: novo.nome }) : trocada;
}
