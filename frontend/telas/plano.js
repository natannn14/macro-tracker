// Escolha dos dias, da divisão, da experiência e do foco: no cadastro e em "Ajustar meu treino".
import { salvar, usuario } from '../dados/estado.js';
import { DIVISOES, FOCOS, MAXIMO_DE_FOCOS, mudarPerfilDeTreino, sugerirDivisao } from '../regras/planos.js';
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
            criar('small', { texto: `${chave === sugerida ? 'Sugerida para você. ' : ''}${d.ciclo.length} treinos em rodízio.` }),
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

/** Experiência e foco: usado no cadastro e no ajuste. */
function criarEditorDePerfil(caixa) {
    let iniciante = null;
    let focos = [];

    function desenhar() {
        const botao = (dados, ligado, ...filhos) => criarOpcao({ classe: dados.foco ? 'chip' : 'opcao', dados }, ligado, ...filhos);
        caixa.replaceChildren(
            criar('div', { classe: 'opcoes' },
                botao({ nivel: 'novo' }, iniciante === true, criar('strong', { texto: 'Estou começando' }), criar('small', { texto: 'Treinos mais curtos, com exercícios mais simples.' })),
                botao({ nivel: 'treina' }, iniciante === false, criar('strong', { texto: 'Já treino' }), criar('small', { texto: 'Treinos completos.' })),
            ),
            criar('p', { classe: 'pergunta', texto: `Foco em algum músculo? Opcional, até ${MAXIMO_DE_FOCOS}.` }),
            criar('div', { classe: 'chips' }, ...Object.entries(FOCOS).map(([chave, f]) => botao({ foco: chave }, focos.includes(chave), f.nome))),
        );
    }

    caixa.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const { foco, nivel } = b.dataset;
        if (nivel) iniciante = nivel === 'novo';
        else if (focos.includes(foco)) focos = focos.filter((f) => f !== foco);
        else if (focos.length >= MAXIMO_DE_FOCOS) return avisar(`Escolha até ${MAXIMO_DE_FOCOS} focos. Desmarque um para trocar.`);
        else focos = [...focos, foco];
        desenhar();
        caixa.querySelector(foco ? `[data-foco="${foco}"]` : `[data-nivel="${nivel}"]`)?.focus({ preventScroll: true });
    });

    return {
        abrir(perfil) {
            iniciante = perfil?.iniciante ?? null;
            focos = [...(perfil?.focos ?? [])];
            desenhar();
        },
        ler: () => (iniciante === null ? null : { iniciante, focos }),
    };
}

export const planoDoCadastro = criarEditorDePlano($('plano-cadastro'));
export const perfilDoCadastro = criarEditorDePerfil($('perfil-cadastro'));
const planoDoAjuste = criarEditorDePlano($('plano-ajuste'));
const perfilDoAjuste = criarEditorDePerfil($('perfil-ajuste'));

export function abrirAjusteDePlano() {
    perfilDoAjuste.abrir(usuario());
    planoDoAjuste.abrir(usuario().plano);
    $('plano-modal').showModal();
}

$('btn-save-plan').addEventListener('click', () => {
    const plano = planoDoAjuste.ler();
    if (!plano) return avisar('Escolha ao menos um dia.');
    $('plano-modal').close();
    salvar(mudarPerfilDeTreino({ ...usuario(), plano }, perfilDoAjuste.ler()));
    avisar('Treino atualizado.');
});
