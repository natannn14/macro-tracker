// Arredondar e escrever números.

/** Uma casa decimal: evita mostrar 0.30000000000000004. */
export function arredondar(valor) {
    return Math.round(valor * 10) / 10;
}

/** Número para mostrar na tela, com vírgula e no máximo duas casas: 62.5 -> '62,5'. */
export function formatarNumero(valor) {
    return String(Math.round(valor * 100) / 100).replace('.', ',');
}

/** Duas casas: 0,25 L não pode virar 0,3. */
export const arredondarLitros = (litros) => Math.round(litros * 100) / 100;
