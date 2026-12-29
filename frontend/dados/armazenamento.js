// O que fica salvo no aparelho. Só este arquivo conhece o localStorage.
// Os nomes das chaves são da primeira versão do app: mudá-los faria os perfis salvos sumirem.
const CHAVE_PERFIS = 'esh_users';
const CHAVE_ABERTO = 'esh_perfil_aberto';

/** Todos os perfis: { nome: perfil }. Dá erro quando o que está salvo não pode ser lido: confira com dadosIlegiveis(). */
export function lerPerfis() {
    const perfis = JSON.parse(localStorage.getItem(CHAVE_PERFIS) || '{}');
    if (typeof perfis !== 'object' || perfis === null || Array.isArray(perfis)) throw new Error('perfis ilegíveis');
    return perfis;
}

export function dadosIlegiveis() {
    try {
        lerPerfis();
        return false;
    } catch {
        return true;
    }
}

/** O que está salvo, do jeito que está, para recuperar depois. */
export const textoSalvo = () => localStorage.getItem(CHAVE_PERFIS) ?? '';

/** Só os perfis que existem mesmo: um nome como 'constructor' não pode achar nada herdado. */
export function lerPerfil(nome) {
    const perfis = lerPerfis();
    return Object.hasOwn(perfis, nome) ? perfis[nome] : undefined;
}

/** Dá erro se o aparelho recusar a gravação ou se os dados salvos estiverem ilegíveis, para não apagá-los. */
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
    try {
        if (nome) localStorage.setItem(CHAVE_ABERTO, nome);
        else localStorage.removeItem(CHAVE_ABERTO);
    } catch { /* é só um atalho: sem ele, a pessoa digita o nome */ }
}
