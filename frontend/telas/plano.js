// Escolha dos dias, da divisão, da experiência, do foco e das limitações: no cadastro e em "Ajustar meu treino".
import { salvar, usuario } from '../dados/estado.js';
import { EXIGENCIAS } from '../regras/limitacoes.js';
import { DIVISOES, FOCOS, MAXIMO_DE_FOCOS, alternarEquipamento, mudarPerfilDeTreino, sugerirDivisao } from '../regras/planos.js';
import { mudarPreferencias } from '../regras/treino.js';
import { $, avisar, criar, criarOpcao } from './base.js';
import { DIAS, DIAS_LONGOS, plural } from './formatos.js';

/** Liga um conjunto de botões de dias e divisões a um rascunho de plano. */
function criarEditorDePlano(caixa) {
    let dias = [];
    let divisao = null;
    let escolheu = false; // depois que você escolhe uma divisão, mudar os dias não troca a escolha

    function desenhar() {
        const sugerida = dias.length ? sugerirDivisao(dias.length) : null;
        if (!escolheu) divisao = sugerida;
        const botoesDeDia = DIAS.map((nome, i) => criarOpcao({ texto: nome, dados: { dia: i }, rotulo: DIAS_LONGOS[i] }, dias.includes(i)));
        const opcoes = Object.entries(DIVISOES).map(([chave, d]) => criarOpcao({ classe: 'opcao', dados: { divisao: chave } }, chave === divisao,
            criar('strong', { texto: d.nome }),
            criar('small', { texto: chave === sugerida ? `Sugerida. ${d.motivo}` : `${d.ciclo.length} treinos em rodízio.` }),
        ));
        caixa.replaceChildren(
            criar('div', { classe: 'dias' }, ...botoesDeDia),
            criar('p', { classe: 'nota', texto: dias.length ? `${plural(dias.length, 'dia', 'dias')} de treino. Os outros são descanso planejado e mantêm sua sequência.` : 'Toque nos dias em que você costuma treinar.' }),
            ...(dias.length ? [criar('div', { classe: 'opcoes' }, ...opcoes)] : []),
        );
    }

    caixa.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.dia !== undefined) {
            const dia = Number(b.dataset.dia);
            dias = dias.includes(dia) ? dias.filter((d) => d !== dia) : [...dias, dia].sort();
        } else {
            divisao = b.dataset.divisao;
            escolheu = true;
        }
        const seletor = b.dataset.dia !== undefined ? `[data-dia="${b.dataset.dia}"]` : `[data-divisao="${b.dataset.divisao}"]`;
        desenhar();
        caixa.querySelector(seletor)?.focus({ preventScroll: true });
    });

    return {
        abrir(plano) {
            dias = [...(plano?.dias ?? [])];
            divisao = plano?.divisao ?? null;
            escolheu = Boolean(plano) && plano.divisao !== sugerirDivisao(plano.dias.length);
            desenhar();
        },
        ler: () => (dias.length ? { dias, divisao } : null),
    };
}

/** Experiência, foco e limitações: usado no cadastro e no ajuste. */
function criarEditorDePerfil(caixa) {
    let iniciante = null;
    let focos = [];
    let limitacoes = [];

    function desenhar() {
        const botao = (dados, ligado, ...filhos) => criarOpcao({ classe: dados.nivel ? 'opcao' : 'chip', dados }, ligado, ...filhos);
        caixa.replaceChildren(
            criar('div', { classe: 'opcoes' },
                botao({ nivel: 'novo' }, iniciante === true, criar('strong', { texto: 'Estou começando' }), criar('small', { texto: 'Treinos mais curtos, com exercícios mais simples.' })),
                botao({ nivel: 'treina' }, iniciante === false, criar('strong', { texto: 'Já treino' }), criar('small', { texto: 'Treinos completos.' })),
            ),
            criar('p', { classe: 'pergunta', texto: `Foco em algum músculo? Opcional, até ${MAXIMO_DE_FOCOS}.` }),
            criar('div', { classe: 'chips' }, ...Object.entries(FOCOS).map(([chave, f]) => botao({ foco: chave }, focos.includes(chave), f.nome))),
            criar('p', { classe: 'pergunta', texto: 'Algo que incomoda ou limita? Opcional.' }),
            criar('div', { classe: 'chips quatro' }, ...Object.entries(EXIGENCIAS).map(([chave, l]) => botao({ limitacao: chave }, limitacoes.includes(chave), l.nome))),
            criar('p', { classe: 'nota', texto: 'O app troca os exercícios que costumam exigir mais dessa parte. Ele não trata lesão: com dor, procure um profissional de saúde.' }),
        );
    }

    caixa.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const { foco, nivel, limitacao } = b.dataset;
        if (nivel) iniciante = nivel === 'novo';
        else if (limitacao) limitacoes = limitacoes.includes(limitacao) ? limitacoes.filter((l) => l !== limitacao) : [...limitacoes, limitacao];
        else if (focos.includes(foco)) focos = focos.filter((f) => f !== foco);
        else if (focos.length >= MAXIMO_DE_FOCOS) return avisar(`Escolha até ${MAXIMO_DE_FOCOS} focos. Desmarque um para trocar.`);
        else focos = [...focos, foco];
        desenhar();
        const [[campo, valor]] = Object.entries(b.dataset);
        caixa.querySelector(`[data-${campo}="${valor}"]`)?.focus({ preventScroll: true });
    });

    return {
        abrir(perfil) {
            iniciante = perfil?.iniciante ?? null;
            focos = [...(perfil?.focos ?? [])];
            limitacoes = [...(perfil?.limitacoes ?? [])];
            desenhar();
        },
        ler: () => (iniciante === null ? null : { iniciante, focos, limitacoes }),
    };
}

export const planoDoCadastro = criarEditorDePlano($('plano-cadastro'));
export const perfilDoCadastro = criarEditorDePerfil($('perfil-cadastro'));
const planoDoAjuste = criarEditorDePlano($('plano-ajuste'));
const perfilDoAjuste = criarEditorDePerfil($('perfil-ajuste'));

// ---------- Equipamento (só no ajuste: o cadastro tem uma etapa própria) ----------

const EQUIPAMENTOS_NA_TELA = {
    'Academia Completa': 'Academia completa',
    Halteres: 'Halteres',
    Barra: 'Barra',
    Kettlebell: 'Kettlebell',
    Nenhum: 'Só o peso do corpo',
};
let equipamentos = [];

function desenharEquipamentos() {
    $('equip-ajuste').replaceChildren(...Object.entries(EQUIPAMENTOS_NA_TELA)
        .map(([equip, nome]) => criarOpcao({ classe: 'chip', texto: nome, dados: { equip } }, equipamentos.includes(equip))));
}

$('equip-ajuste').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-equip]');
    if (!botao) return;
    const { equip } = botao.dataset;
    equipamentos = alternarEquipamento(equipamentos, equip);
    desenharEquipamentos();
    $('equip-ajuste').querySelector(`[data-equip="${equip}"]`).focus({ preventScroll: true });
});

// ---------- Avançado (só no ajuste) ----------

// Texto e campo do perfil de cada interruptor. `inverso`: o perfil guarda o desligado.
const AVANCADO = [
    { campo: 'comTecnicas', nome: 'Superset e drop-set', inverso: false },
    { campo: 'semRir', nome: 'Anotar RIR', inverso: true },
    { campo: 'semSugestoes', nome: 'Sugestões do app', inverso: true },
];
let avancado = {};

function desenharAvancado() {
    $('avancado-lista').replaceChildren(...AVANCADO.map(({ campo, nome, inverso }) => {
        const ligado = avancado[campo] !== inverso;
        return criarOpcao({ classe: 'interruptor', dados: { campo } }, ligado, criar('span', { texto: nome }), criar('span', { classe: 'num', texto: ligado ? 'sim' : 'não' }));
    }));
    $('avancado').hidden = perfilDoAjuste.ler()?.iniciante ?? true;
}

$('avancado-lista').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-campo]');
    if (!botao) return;
    const { campo } = botao.dataset;
    avancado = { ...avancado, [campo]: !avancado[campo] };
    desenharAvancado();
    $('avancado-lista').querySelector(`[data-campo="${campo}"]`).focus({ preventScroll: true });
});
// Quem marca "Estou começando" não vê esta parte. Vem depois do editor de perfil, para já ler a escolha nova.
$('perfil-ajuste').addEventListener('click', desenharAvancado);

export function abrirAjusteDePlano() {
    perfilDoAjuste.abrir(usuario());
    planoDoAjuste.abrir(usuario().plano);
    equipamentos = [...(usuario().equipamentos ?? [])];
    desenharEquipamentos();
    const { comTecnicas, semRir, semSugestoes } = usuario();
    avancado = { comTecnicas, semRir, semSugestoes };
    desenharAvancado();
    $('plano-modal').showModal();
}

$('btn-save-plan').addEventListener('click', () => {
    const plano = planoDoAjuste.ler();
    if (!plano) return avisar('Escolha ao menos um dia.');
    if (!equipamentos.length) return avisar('Selecione ao menos um equipamento.');
    $('plano-modal').close();
    salvar(mudarPreferencias(mudarPerfilDeTreino({ ...usuario(), plano }, { ...perfilDoAjuste.ler(), equipamentos }), avancado));
    avisar('Treino atualizado.');
});
