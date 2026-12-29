// Ponto de partida: liga as telas e abre o último perfil.
import { perfilLembrado } from './dados/armazenamento.js';
import { aoMudar, conferirDia } from './dados/estado.js';
import { desenharAgua } from './telas/agua.js';
import './telas/ajustes.js';
import { mostrarTela, prepararJanelas } from './telas/base.js';
import { guardarDesenhos } from './telas/biblioteca.js';
import './telas/cadastro.js';
import { desenharEvolucao } from './telas/evolucao.js';
import { desenharHerois, desenharRetratos } from './telas/heroi.js';
import { desenharInicio } from './telas/inicio.js';
import { desenharMedidas } from './telas/medidas.js';
import './telas/metas.js';
import { abrirPerfilSalvo } from './telas/navegacao.js';
import { desenharNutricao } from './telas/nutricao.js';
import './telas/termos.js';
import { desenharBarraDeAndamento } from './telas/treino.js';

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

prepararJanelas();
desenharRetratos();

// O app pode ficar aberto de um dia para o outro: confere ao voltar para ele e a cada minuto.
document.addEventListener('visibilitychange', () => { if (!document.hidden) conferirDia(); });
setInterval(conferirDia, 60_000);

navigator.serviceWorker?.register('service-worker.js', { updateViaCache: 'none' })
    .catch((erro) => console.warn('O app não vai abrir sem internet:', erro));
setTimeout(guardarDesenhos, ESPERA_PARA_BAIXAR_DESENHOS);

if (!abrirPerfilSalvo(perfilLembrado())) mostrarTela('login');
