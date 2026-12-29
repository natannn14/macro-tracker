// Como números, datas e séries aparecem na tela.
import { diaLocal } from '../regras/datas.js';
import { dadosDoExercicio } from '../regras/exercicios.js';
import { formatarNumero } from '../regras/numeros.js';

export const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
export const DIAS_LONGOS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];

export const maiuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export const nomeDoRank = (rank) => `Rank ${rank.replace('-Rank', '')}`;

/** '2026-12-29' -> '29/12', com o ano só quando não é o atual. */
export function dataCurta(dia) {
    const [ano, mes, d] = dia.split('-');
    return ano === diaLocal().slice(0, 4) ? `${d}/${mes}` : `${d}/${mes}/${ano.slice(2)}`;
}

export function dataPorExtenso() {
    return maiuscula(new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).replace('-feira', ''));
}

/** Milissegundos -> '1:05' ou '1:02:03'. */
export function relogio(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const duas = (n) => String(n).padStart(2, '0');
    const horas = Math.floor(s / 3600);
    const minutos = Math.floor(s / 60) % 60;
    return horas ? `${horas}:${duas(minutos)}:${duas(s % 60)}` : `${minutos}:${duas(s % 60)}`;
}

/** Exercício com peso não pode ser concluído sem carga; peso do corpo e os criados por você podem. */
export const precisaDeCarga = (nome) => !['corpo', null].includes(dadosDoExercicio(nome).tipo);

/** Série do treino em andamento: '60 kg × 8', 'Corpo × 12' ou '? kg × 8' quando falta a carga. */
export function carga({ kg, reps }, nome) {
    if (kg) return `${formatarNumero(kg)} kg × ${reps}`;
    return `${precisaDeCarga(nome) ? '? kg' : 'Corpo'} × ${reps}`;
}

/** Série já salva: '60 kg × 8' ou '12 reps'. */
export function textoDaSerie({ kg, reps, queda }) {
    const texto = kg ? `${formatarNumero(kg)} kg × ${reps}` : `${reps} reps`;
    return queda ? `queda ${texto}` : texto;
}

/** 0.35 -> '350 ml'; 1.5 -> '1,5 L'. */
export const textoDeLitros = (litros) => (litros < 1 ? `${Math.round(litros * 1000)} ml` : `${formatarNumero(litros)} L`);
