// Ponto de partida: liga as telas e abre o último perfil.
import { dadosIlegiveis, perfilLembrado } from './dados/armazenamento.js';
import { aoMudar, aoTentarGravar, conferirDia, recarregar } from './dados/estado.js';
import { desenharAgua } from './telas/agua.js';
import './telas/ajustes.js';
import { $, mostrarTela, prepararJanelas } from './telas/base.js';
import { guardarDesenhos } from './telas/biblioteca.js';
import './telas/cadastro.js';
import { desenharEvolucao } from './telas/evolucao.js';
import { desenharHerois, desenharRetratos } from './telas/heroi.js';
import { desenharInicio } from './telas/inicio.js';
import { desenharMedidas } from './telas/medidas.js';
import './telas/metas.js';
import { abrirPerfilSalvo } from './telas/navegacao.js';
import { desenharNutricao } from './telas/nutricao.js';
import { mostrarResgate } from './telas/resgate.js';
import './telas/termos.js';
import { acompanharTreino, desenharBarraDeAndamento } from './telas/treino.js';

const ESPERA_PARA_BAIXAR_DESENHOS = 4000; // depois que a tela já abriu, para não disputar a internet com ela

aoMudar(() => {
    desenharInicio();
    desenharNutricao();
    desenharAgua();
    desenharEvolucao();
    desenharHerois();
    desenharMedidas();
    desenharBarraDeAndamento();
});

aoTentarGravar((deuCerto) => { $('sem-salvar').hidden = deuCerto; });
$('btn-sem-salvar').addEventListener('click', () => { $('sem-salvar').hidden = true; });

prepararJanelas();
desenharRetratos();

function trazerDeForaEDeHoje() {
    const mudanca = recarregar();
    if (mudanca === 'sumiu') return mostrarTela('login');
    if (mudanca === 'mudou') acompanharTreino();
    conferirDia();
}

// O app pode ficar aberto em dois lugares, ou de um dia para o outro: confere ao voltar para ele e a cada minuto.
window.addEventListener('storage', trazerDeForaEDeHoje);
document.addEventListener('visibilitychange', () => { if (!document.hidden) trazerDeForaEDeHoje(); });
setInterval(conferirDia, 60_000);

/** Guarda o app para abrir sem internet. Uma versão nova, já baixada, entra aqui: antes de a pessoa começar a usar. */
async function ligarModoSemInternet() {
    const { serviceWorker } = navigator;
    if (!serviceWorker) return;
    const registro = await serviceWorker.register('service-worker.js', { updateViaCache: 'none' });
    if (!registro.waiting || !serviceWorker.controller) return;
    serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    registro.waiting.postMessage({ tipo: 'atualizar' });
}

ligarModoSemInternet().catch((erro) => console.warn('O app não vai abrir sem internet:', erro));
setTimeout(guardarDesenhos, ESPERA_PARA_BAIXAR_DESENHOS);

if (dadosIlegiveis()) mostrarResgate();
else if (!abrirPerfilSalvo(perfilLembrado()) && !$('screen-resgate').classList.contains('active')) mostrarTela('login');
