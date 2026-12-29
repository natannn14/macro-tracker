// "Palavras do treino": qualquer botão com data-termo abre a lista já na palavra certa.
import { $ } from './base.js';

document.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-termo]');
    if (!botao) return;
    const janela = $('termos-modal');
    if (!janela.open) janela.showModal();
    janela.querySelectorAll('dt').forEach((dt) => dt.classList.toggle('marcado', dt.id === `termo-${botao.dataset.termo}`));
    const alvo = $(`termo-${botao.dataset.termo}`);
    if (alvo) alvo.scrollIntoView({ block: 'center' });
    else janela.scrollTop = 0;
});
