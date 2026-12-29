// O que fica salvo no aparelho. Só este arquivo conhece o localStorage.
// Os nomes das chaves são da primeira versão do app: mudá-los faria os perfis salvos sumirem.
const CHAVE_PERFIS = 'esh_users';
const CHAVE_ABERTO = 'esh_perfil_aberto';

/** Todos os perfis: { nome: perfil }. */
export function lerPerfis() {
    return JSON.parse(localStorage.getItem(CHAVE_PERFIS) || '{}');
}

export function guardarPerfil(perfil) {
    localStorage.setItem(CHAVE_PERFIS, JSON.stringify({ ...lerPerfis(), [perfil.nome]: perfil }));
}

/** Troca tudo, ao restaurar um backup. */
export function trocarPerfis(perfis) {
    localStorage.setItem(CHAVE_PERFIS, JSON.stringify(perfis));
    lembrarPerfil(null);
}

/** Perfil que abre direto, sem digitar o nome de novo. */
export function perfilLembrado() {
    return localStorage.getItem(CHAVE_ABERTO);
}

export function lembrarPerfil(nome) {
    if (nome) localStorage.setItem(CHAVE_ABERTO, nome);
    else localStorage.removeItem(CHAVE_ABERTO);
}
