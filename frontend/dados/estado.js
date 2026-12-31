// O perfil aberto. As telas leem com usuario() e mudam com salvar(), que grava e avisa quem desenha.
import { diaLocal } from '../regras/datas.js';
import { virarDia } from '../regras/dia.js';
import { dadosIlegiveis, guardarPerfil, lerPerfil, lerPerfis } from './armazenamento.js';

let atual = null;
let gravado = true; // falso enquanto a memória tem algo que o aparelho recusou guardar
let redesenhar = () => {};
let aoGravar = () => {};

export const usuario = () => atual;

/** Função chamada a cada mudança num perfil com cadastro completo. */
export function aoMudar(funcao) {
    redesenhar = funcao;
}

/** Função chamada a cada gravação, com `true` se deu certo. */
export function aoTentarGravar(funcao) {
    aoGravar = funcao;
}

export function salvar(novo) {
    atual = novo;
    try {
        guardarPerfil(novo);
        gravado = true;
    } catch {
        gravado = false;
    }
    aoGravar(gravado);
    if (novo.onboardingCompleted) redesenhar();
}

/** Há algo na memória que o aparelho não guardou? Tenta mais uma vez antes de responder: o espaço pode ter voltado. */
export function faltaGravar() {
    if (atual && !gravado) salvar(atual);
    return !gravado;
}

export function fecharPerfil() {
    atual = null;
    gravado = true;
    aoGravar(true); // sem perfil aberto, não há mais o que salvar
}

/** Tudo o que vai para o backup, incluindo o que ainda não coube no aparelho. */
export const perfisParaBackup = () => ({ ...lerPerfis(), ...(atual && { [atual.nome]: atual }) });

/**
 * O app pode estar aberto em dois lugares. Traz o que o outro gravou, para a próxima mudança daqui
 * não apagar a dele. Devolve 'mudou', 'sumiu' (o perfil não existe mais) ou null.
 */
export function recarregar() {
    if (!atual?.onboardingCompleted || !gravado || dadosIlegiveis()) return null;
    const salvo = lerPerfil(atual.nome);
    if (!salvo) {
        atual = null;
        return 'sumiu';
    }
    if (JSON.stringify(salvo) === JSON.stringify(atual)) return null; // mantém os mesmos objetos que as telas já têm
    atual = salvo;
    redesenhar();
    return 'mudou';
}

/** Vira o dia se a data mudou. */
export function conferirDia() {
    if (!atual?.onboardingCompleted) return;
    const virado = virarDia(atual, diaLocal());
    if (virado !== atual) salvar(virado);
}
