// "Ajustar metas": peso (opcional), objetivo e prazo, com a prévia do que muda.
import { salvar, usuario } from '../dados/estado.js';
import { PESO_PADRAO, calcularKcal, calcularMetas, faixaDaMeta, faixaDeKcal } from '../regras/nutricao.js';
import { mudarMetas, validarPeso } from '../regras/perfil.js';
import { $, avisar, criarOpcao, lerPeso } from './base.js';

const OBJETIVOS = { perder: 'Perder gordura', manter: 'Manter', ganhar: 'Ganhar massa' };
const PRAZOS = { short: '1 a 3 meses', medium: '3 a 6 meses', long: '6 meses ou mais' };

let rascunho = null; // { goalType, duration }

$('btn-metas').addEventListener('click', () => {
    const { peso, goalType, duration } = usuario();
    rascunho = { goalType: goalType ?? 'manter', duration: duration ?? 'medium' };
    $('metas-peso').value = peso ?? '';
    desenhar();
    $('metas-modal').showModal();
});

function desenhar() {
    const opcoes = (campo, nomes) => Object.entries(nomes)
        .map(([valor, nome]) => criarOpcao({ classe: 'chip', texto: nome, dados: { campo, valor } }, rascunho[campo] === valor));
    $('metas-objetivo').replaceChildren(...opcoes('goalType', OBJETIVOS));
    $('metas-prazo').replaceChildren(...opcoes('duration', PRAZOS));
    // Quem quer manter não tem prazo: ele não muda a conta.
    $('metas-prazo-bloco').hidden = rascunho.goalType === 'manter';
    desenharPrevia();
}

function desenharPrevia() {
    const peso = lerPeso($('metas-peso'));
    const { erro } = validarPeso(peso);
    $('metas-erro').textContent = erro ?? '';
    $('metas-previa').hidden = Boolean(erro);
    if (erro) return;
    const { metaProteina, metaCarbo, metaGordura } = calcularMetas(peso, rascunho.goalType, rascunho.duration);
    const [min, max] = faixaDeKcal(calcularKcal({ prot: metaProteina, carbo: metaCarbo, gordura: metaGordura }));
    const faixa = (meta) => faixaDaMeta(meta).join(' a ');
    $('metas-previa').textContent = `${peso === null ? `Sem o peso, usamos ${PESO_PADRAO} kg. ` : ''}Por dia: ${min.toLocaleString('pt-BR')} a ${max.toLocaleString('pt-BR')} kcal, ${faixa(metaProteina)} g de proteína, ${faixa(metaCarbo)} g de carbo e ${faixa(metaGordura)} g de gordura.`;
}

$('metas-modal').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-campo]');
    if (!botao) return;
    const { campo, valor } = botao.dataset;
    rascunho[campo] = valor;
    desenhar();
    $('metas-modal').querySelector(`[data-valor="${valor}"]`).focus({ preventScroll: true });
});
$('metas-peso').addEventListener('input', desenharPrevia);

$('btn-metas-salvar').addEventListener('click', () => {
    const peso = lerPeso($('metas-peso'));
    if (validarPeso(peso).erro) return $('metas-peso').focus();
    $('metas-modal').close();
    salvar(mudarMetas(usuario(), { peso, ...rascunho }));
    avisar('Metas atualizadas');
});
