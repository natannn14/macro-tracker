// Entrada e cadastro. Cada resposta é salva na hora: dá para fechar o app e continuar depois.
import { lerPerfil } from '../dados/armazenamento.js';
import { salvar, usuario } from '../dados/estado.js';
import { diaLocal } from '../regras/datas.js';
import { alternarEquipamento } from '../regras/planos.js';
import { criarPerfil, validarPeso } from '../regras/perfil.js';
import { $, avisar, lerPeso, mostrarTela } from './base.js';
import { entrar } from './navegacao.js';
import { perfilDoCadastro, planoDoCadastro } from './plano.js';

const NOME_DO_OBJETIVO = { perder: 'Perder gordura', manter: 'Manter o shape', ganhar: 'Ganhar força e massa' };
const NOME_DO_PRAZO = { short: '1 a 3 meses', medium: '3 a 6 meses', long: '6 meses ou mais' };

const responder = (respostas) => salvar({ ...usuario(), ...respostas });

// ---------- Entrada ----------

$('btn-login').addEventListener('click', () => {
    const nome = $('login-nome').value.trim();
    if (!nome) return avisar('Digite seu nome.');
    const salvo = lerPerfil(nome);
    if (salvo?.onboardingCompleted) {
        return entrar(salvo) && avisar(`Bem-vindo de volta, ${nome}!`);
    }
    salvar(salvo ?? { nome, onboardingCompleted: false, currentStep: 1 });
    $('input-peso').value = usuario().peso ?? '';
    const etapa = usuario().currentStep ?? 1;
    irParaEtapa(etapa > 2 && !usuario().maiorDeIdade ? 2 : etapa);
    mostrarTela('onboarding');
});

$('login-nome').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('btn-login').click();
});

// ---------- Etapas ----------

function irParaEtapa(etapa) {
    responder({ currentStep: etapa });
    $('btn-step-back').classList.toggle('oculto', etapa <= 1);
    $('btn-step-back').disabled = etapa <= 1;
    document.querySelectorAll('.onboarding-step').forEach((el) => el.classList.toggle('active', el.id === `onboarding-step-${etapa}`));
    document.querySelectorAll('.progress-step').forEach((el) => el.classList.toggle('ok', Number(el.dataset.step) <= etapa));
    marcarRespostas();
    if (etapa === 5) perfilDoCadastro.abrir(usuario());
    if (etapa === 6) planoDoCadastro.abrir(usuario().plano);
}

$('btn-step-back').addEventListener('click', () => {
    const etapa = usuario().currentStep ?? 1;
    if (etapa <= 1) return;
    const semPrazo = usuario().goalType === 'manter';
    irParaEtapa(etapa === 4 && semPrazo ? 2 : etapa - 1);
});

function marcarRespostas() {
    const { goalType, duration, equipamentos = [] } = usuario();
    document.querySelector('.progress-step[data-step="3"]').hidden = goalType === 'manter';
    const marcar = (seletor, escolhida) => {
        document.querySelectorAll(seletor).forEach((el) => el.setAttribute('aria-pressed', String(escolhida(el.dataset))));
    };
    marcar('.goal-option', (d) => d.goaltype === goalType);
    marcar('.duration-option', (d) => d.duration === duration);
    marcar('.equip-option', (d) => equipamentos.includes(d.equip));
    const maior = Boolean(usuario().maiorDeIdade);
    $('btn-maior').setAttribute('aria-pressed', String(maior));
    $('maior-text').textContent = maior ? 'sim' : 'não';
    $('summary-text').textContent = duration ? `${NOME_DO_OBJETIVO[goalType]} em ${NOME_DO_PRAZO[duration]}.` : '';
}

/** Liga uma lista de opções: `aoTocar` recebe os dados do botão e devolve as respostas a salvar. */
function ligarOpcoes(id, aoTocar) {
    $(id).addEventListener('click', (e) => {
        const opcao = e.target.closest('.opcao');
        if (!opcao) return;
        responder(aoTocar(opcao.dataset));
        marcarRespostas();
    });
}

ligarOpcoes('goal-grid', (d) => ({ goalType: d.goaltype }));
ligarOpcoes('duration-grid', (d) => ({ duration: d.duration }));
ligarOpcoes('equip-grid', ({ equip }) => ({ equipamentos: alternarEquipamento(usuario().equipamentos ?? [], equip) }));

$('btn-step1-next').addEventListener('click', () => {
    if (!usuario().goalType) return avisar('Escolha um objetivo para continuar.');
    irParaEtapa(2);
});

$('btn-maior').addEventListener('click', () => {
    responder({ maiorDeIdade: !usuario().maiorDeIdade });
    marcarRespostas();
});

$('btn-step2-next').addEventListener('click', () => {
    if (!usuario().maiorDeIdade) return avisar('O app é para maiores de 18 anos. Confirme sua idade para continuar.');
    const peso = lerPeso($('input-peso'));
    const { erro } = validarPeso(peso);
    if (erro) return avisar(erro);
    // Quem quer manter não tem prazo: ele não muda nenhuma conta.
    const semPrazo = usuario().goalType === 'manter';
    responder(semPrazo ? { peso, duration: 'long' } : { peso });
    irParaEtapa(semPrazo ? 4 : 3);
});

$('btn-step3-next').addEventListener('click', () => {
    if (!usuario().duration) return avisar('Escolha um prazo para continuar.');
    irParaEtapa(4);
});

$('btn-step4-next').addEventListener('click', () => {
    if (!usuario().equipamentos?.length) return avisar('Selecione ao menos um equipamento.');
    irParaEtapa(5);
});

$('btn-step5-next').addEventListener('click', () => {
    const perfil = perfilDoCadastro.ler();
    if (!perfil) return avisar('Escolha uma das duas opções.');
    responder(perfil);
    irParaEtapa(6);
});

$('btn-step6-finish').addEventListener('click', () => {
    const plano = planoDoCadastro.ler();
    if (!plano) return avisar('Escolha ao menos um dia de treino.');
    entrar(criarPerfil({ ...usuario(), plano }, diaLocal()));
    avisar('Treinos montados. É só começar.');
});
