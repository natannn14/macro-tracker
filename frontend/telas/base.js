// Ajudantes de tela: criar elementos, trocar de tela e avisar.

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

/** Peso é opcional: campo vazio vira null, e texto que não é número vira NaN. */
export function lerPeso(campo) {
    if (campo.validity.badInput) return NaN;
    return campo.value === '' ? null : Number(campo.value);
}

/** Gera um arquivo para a pessoa guardar. */
export function baixar(nome, conteudo, tipo) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    link.download = nome;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

/** Barras usam scaleX: animar só transform mantém a tela leve. */
export function encher(el, fracao) {
    el.style.transform = `scaleX(${Math.max(0, Math.min(fracao, 1))})`;
}

const TEMPO_DO_AVISO = 2800;
const TEMPO_PARA_DESFAZER = 6000;

/** Aviso curto no topo, com Desfazer quando `desfazer` é dado. Um novo toma o lugar do anterior. */
export function avisar(mensagem, desfazer = null) {
    const aviso = criar('div', { classe: 'aviso' }, criar('span', { texto: mensagem }));
    if (desfazer) {
        const botao = criar('button', { texto: 'Desfazer' });
        botao.addEventListener('click', () => {
            aviso.remove();
            desfazer();
        });
        aviso.append(botao);
    }
    // Uma janela aberta cobre a página: as que registram várias coisas em seguida mostram o aviso dentro delas.
    (document.querySelector('dialog[data-avisos][open]') ?? document.body).append($('toast-container'));
    $('toast-container').replaceChildren(aviso);
    setTimeout(() => {
        aviso.classList.add('saindo');
        setTimeout(() => aviso.remove(), 200);
    }, desfazer ? TEMPO_PARA_DESFAZER : TEMPO_DO_AVISO);
}

// ---------- Telas e janelas ----------

const TELAS = { login: 'screen-login', onboarding: 'screen-onboarding', dashboard: 'screen-dashboard', treino: 'screen-treino', resgate: 'screen-resgate' };

export function mostrarTela(nome) {
    Object.entries(TELAS).forEach(([chave, id]) => $(id).classList.toggle('active', chave === nome));
    window.scrollTo(0, 0);
}

/** Botão de alternar, com o estado que o leitor de tela anuncia. */
export function criarOpcao(opcoes, ligado, ...filhos) {
    const botao = criar('button', opcoes, ...filhos);
    botao.type = 'button';
    botao.setAttribute('aria-pressed', String(ligado));
    return botao;
}

let abertas = []; // na ordem em que abriram

/** O aviso de que não deu para salvar vai para a janela de cima: atrás dela, ninguém o veria nem poderia tocá-lo. */
function levarAvisoDeSalvar(janela) {
    abertas = abertas.filter((outra) => outra !== janela);
    if (janela.open) abertas.push(janela);
    const lugar = abertas.at(-1) ?? document.body;
    const aviso = $('sem-salvar');
    if (aviso.parentElement !== lugar) lugar.prepend(aviso);
}

/** Toda janela fecha pelos botões [data-fechar]. As marcadas com data-fecha-fora, também ao tocar fora. */
export function prepararJanelas() {
    const observador = new MutationObserver((mudancas) => mudancas.forEach(({ target }) => levarAvisoDeSalvar(target)));
    document.querySelectorAll('dialog').forEach((janela) => {
        observador.observe(janela, { attributeFilter: ['open'] });
        janela.addEventListener('click', (e) => {
            const tocouFora = e.target === janela && janela.dataset.fechaFora !== undefined;
            if (tocouFora || e.target.closest('[data-fechar]')) janela.close();
        });
    });
}
