// O perfil aberto. As telas leem com usuario() e mudam com salvar(), que grava e avisa quem desenha.
import { diaLocal } from '../regras/datas.js';
import { virarDia } from '../regras/dia.js';
import { guardarPerfil } from './armazenamento.js';

let atual = null;
let redesenhar = () => {};

export const usuario = () => atual;

/** Função chamada a cada mudança num perfil com cadastro completo. */
export function aoMudar(funcao) {
    redesenhar = funcao;
}

export function salvar(novo) {
    atual = novo;
    guardarPerfil(novo);
    if (novo.onboardingCompleted) redesenhar();
}

export function fecharPerfil() {
    atual = null;
}

/** Vira o dia se a data mudou. */
export function conferirDia() {
    if (!atual?.onboardingCompleted) return;
    const virado = virarDia(atual, diaLocal());
    if (virado !== atual) salvar(virado);
}
