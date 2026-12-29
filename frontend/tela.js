// Ajudantes de tela usados por app.js e tela-treino.js.

export const $ = (id) => document.getElementById(id);

/** Cria um elemento. O texto entra como texto puro, nunca como HTML. */
export function criar(tag, { classe, texto, dados, rotulo } = {}, ...filhos) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    if (rotulo) el.setAttribute('aria-label', rotulo);
    Object.assign(el.dataset, dados);
    el.append(...filhos);
    return el;
}

export function icone(nome) {
    const SVG = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(SVG, 'svg');
    const uso = document.createElementNS(SVG, 'use');
    svg.setAttribute('class', 'i');
    svg.setAttribute('aria-hidden', 'true');
    uso.setAttribute('href', `#${nome}`);
    svg.append(uso);
    return svg;
}

/** Barras usam scaleX: animar só transform mantém a tela leve. */
export function encher(el, fracao) {
    el.style.transform = `scaleX(${Math.max(0, Math.min(fracao, 1))})`;
}

/** Aviso curto no topo. Um novo toma o lugar do anterior. */
export function showToast(mensagem) {
    const aviso = criar('div', { classe: 'aviso', texto: mensagem });
    $('toast-container').replaceChildren(aviso);
    setTimeout(() => {
        aviso.classList.add('saindo');
        setTimeout(() => aviso.remove(), 200);
    }, 2800);
}

const telas = { login: 'screen-login', onboarding: 'screen-onboarding', dashboard: 'screen-dashboard', treino: 'screen-treino' };

export function showScreen(nome) {
    Object.entries(telas).forEach(([chave, id]) => $(id).classList.toggle('active', chave === nome));
    window.scrollTo(0, 0);
}
