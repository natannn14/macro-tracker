// Datas. Um "dia" é sempre um texto 'AAAA-MM-DD': comparar com < e > já respeita o calendário.
// Nas contas, UTC é só uma calculadora: o texto entra e sai sem passar por fuso.

const MS_POR_DIA = 86_400_000;

/** Dia no fuso do aparelho. Não use toISOString(): ela dá o dia em UTC, que no Brasil vira às 21h. */
export function diaLocal(data = new Date()) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
}

export function somarDias(dia, quantos) {
    return new Date(Date.parse(dia) + quantos * MS_POR_DIA).toISOString().slice(0, 10);
}

/** Quantos dias vão de `inicio` até `fim`. Negativo quando `fim` vem antes. */
export function diasEntre(inicio, fim) {
    return Math.round((Date.parse(fim) - Date.parse(inicio)) / MS_POR_DIA);
}

/** 0 = segunda ... 6 = domingo. */
export function diaDaSemana(dia) {
    return (new Date(dia).getUTCDay() + 6) % 7;
}
