// Abrir perfil e trocar de aba.
import { lembrarPerfil, lerPerfil } from '../dados/armazenamento.js';
import { salvar, usuario } from '../dados/estado.js';
import { diaLocal } from '../regras/datas.js';
import { virarDia } from '../regras/dia.js';
import { migrarPerfil } from '../regras/perfil.js';
import { avisar, mostrarTela } from './base.js';
import { entrarEmCena, limparEscolha } from './heroi.js';
import { mostrarResgate } from './resgate.js';
import { abrirTreino } from './treino.js';

function abrirAba(nome) {
    document.querySelectorAll('.aba').forEach((el) => el.classList.toggle('ativa', el.id === `aba-${nome}`));
    document.querySelectorAll('.nav button').forEach((el) => {
        if (el.dataset.aba === nome) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
    entrarEmCena(nome);
}

document.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-aba]');
    if (!botao) return;
    limparEscolha();
    abrirAba(botao.dataset.aba);
});

/** Abre o painel com um perfil de cadastro completo e lembra dele para a próxima vez. */
export function entrar(perfil) {
    try {
        const hoje = diaLocal();
        const antes = migrarPerfil(perfil, hoje);
        const agora = virarDia(antes, hoje);
        salvar(agora);
        lembrarPerfil(perfil.nome);
        mostrarTela('dashboard');
        abrirAba('inicio');
        if (agora.escudos < antes.escudos) avisar('Seu escudo segurou a sequência. Bem-vindo de volta!');
        // Pede ao navegador para não apagar os dados quando faltar espaço.
        navigator.storage?.persist?.();
        return true;
    } catch (erro) {
        // Um perfil danificado não pode deixar o botão sem resposta.
        console.error(erro);
        mostrarResgate();
        return false;
    }
}

/** Abre um perfil salvo pelo nome. Com treino em andamento, volta direto para as séries. */
export function abrirPerfilSalvo(nome) {
    const salvo = lerPerfil(nome);
    if (!salvo?.onboardingCompleted) return false;
    if (entrar(salvo) && usuario().treinoAtual) abrirTreino();
    return true;
}

