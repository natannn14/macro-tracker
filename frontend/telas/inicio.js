// Aba Início: capa do capítulo, missões, próximo treino, semana e lista de treinos.
import { salvar, usuario } from '../dados/estado.js';
import { diaDaSemana, diaLocal, diasEntre } from '../regras/datas.js';
import { MISSOES, descansaHoje, mudarModoMinimo } from '../regras/dia.js';
import { dadosDoExercicio } from '../regras/exercicios.js';
import { DIVISOES, FOCOS, modeloDoTreino, motivosDoTreino, proximoTreino, semana } from '../regras/planos.js';
import { DIAS_POR_ESCUDO, MAXIMO_DE_ESCUDOS, bonusDaSequencia, formaDaSequencia, rankDoUsuario, tituloDoHeroi } from '../regras/progresso.js';
import { XP_TREINO, XP_TREINO_MINIMO, comecarTreino } from '../regras/treino.js';
import { $, criar, encher, icone } from './base.js';
import { miniatura } from './biblioteca.js';
import { registrar } from './comemoracao.js';
import { abrirEditor } from './editor.js';
import { DIAS, DIAS_LONGOS, dataCurta, dataPorExtenso, nomeDoRank, plural } from './formatos.js';
import { abrirAjusteDePlano } from './plano.js';
import { abrirTreino } from './treino.js';

export function desenharInicio() {
    const u = usuario();
    const hoje = diaLocal();
    desenharCapa(u, hoje);
    desenharProgresso(u);
    desenharMissoes(u, hoje);
    desenharProximo(u, hoje);
    $('semana-bloco').hidden = !u.plano;
    $('treinos-bloco').hidden = !u.plano;
    if (!u.plano) return;
    desenharSemana(u, hoje);
    desenharListaDeTreinos(u);
}

/** Rank, nível, XP e sequência. */
function desenharProgresso(u) {
    const { streak } = u;
    const rank = rankDoUsuario(u);
    const forma = formaDaSequencia(streak);
    const bonus = Math.round((bonusDaSequencia(streak) - 1) * 100);
    $('header-data').textContent = dataPorExtenso();
    $('header-rank').textContent = nomeDoRank(rank);
    $('header-level').textContent = u.nivel;
    $('header-name').textContent = u.nome;
    $('xp-text').textContent = `${u.xp}/100 XP`;
    encher($('xp-progress'), u.xp / 100);
    $('streak-text').textContent = streak === 0 ? 'Comece hoje' : plural(streak, 'dia seguido', 'dias seguidos');
    $('streak-bonus').textContent = bonus ? `+${bonus}% XP` : '';
    $('titulo-text').textContent = `${tituloDoHeroi(rank, forma)}, forma ${forma}.`;
    desenharEscudos(u);
}

const DIAS_LEMBRANDO_DO_ESCUDO = 7;

function desenharEscudos({ streak, escudos, escudoUsadoEm }) {
    $('escudos').replaceChildren(...Array.from({ length: MAXIMO_DE_ESCUDOS }, (_, i) => criar('span', { classe: i < escudos ? 'escudo cheio' : 'escudo' }, icone('escudo'))));
    $('escudos').setAttribute('aria-label', `${escudos} de ${MAXIMO_DE_ESCUDOS} escudos`);
    const faltam = DIAS_POR_ESCUDO - (streak % DIAS_POR_ESCUDO);
    const proximo = escudos < MAXIMO_DE_ESCUDOS ? `Próximo escudo em ${plural(faltam, 'dia', 'dias')}.` : 'Os dois escudos estão prontos.';
    const usado = escudoUsadoEm && diasEntre(escudoUsadoEm, diaLocal()) <= DIAS_LEMBRANDO_DO_ESCUDO ? `Em ${dataCurta(escudoUsadoEm)}, um escudo segurou sua sequência. ` : '';
    $('escudos-text').textContent = `${usado}${proximo} Cada um segura a sequência numa falta.`;
}

function desenharSemana(u, hoje) {
    const foco = u.focos.length ? ` Foco em ${u.focos.map((f) => FOCOS[f].nome.toLowerCase()).join(' e ')}.` : '';
    $('divisao-text').textContent = `${DIVISOES[u.plano.divisao].nome}.${foco} Descanso planejado mantém a sequência.`;
    const ICONES = { feito: 'ok', descanso: 'pausa' };
    const FALAS = { feito: 'treino feito', descanso: 'descanso planejado', hoje: 'treino de hoje', passou: 'sem registro', treino: 'dia de treino' };
    $('semana').replaceChildren(...semana(u, hoje).map((d, i) => criar('li', {
        classe: `${d.estado} ${d.dia === hoje ? 'e-hoje' : ''}`,
        rotulo: `${DIAS_LONGOS[i]}: ${d.nome ?? FALAS[d.estado]}`,
    }, DIAS[i], icone(ICONES[d.estado] ?? 'halter'))));
}

function desenharListaDeTreinos(u) {
    $('treinos-lista').replaceChildren(...DIVISOES[u.plano.divisao].ciclo.map((nome) => {
        const ultimo = u.treinos.findLast((t) => t.nome === nome);
        const lista = modeloDoTreino(u, nome);
        const detalhes = criar('details', {},
            criar('summary', {},
                criar('span', {}, nome, criar('small', { texto: `${lista.length} exercícios${ultimo ? `, último em ${dataCurta(ultimo.dia)}` : ''}` })),
                icone('baixo'),
            ),
            ...motivosDoTreino(nome, u).map((motivo) => criar('p', { classe: 'motivo', texto: motivo })),
            criar('ul', { classe: 'fila' }, ...lista.map((e) => criar('li', {}, criar('button', { dados: { ficha: e.nome }, rotulo: `Como fazer ${e.nome}` }, miniatura(e.nome)), criar('small', { texto: e.nome })))),
            criar('button', { classe: 'largo', texto: 'Editar treino', dados: { editarTreino: nome } }),
        );
        if (!u.treinoAtual) detalhes.append(criar('button', { classe: 'largo', texto: `Começar ${nome}`, dados: { comecar: nome } }));
        return criar('li', {}, detalhes);
    }));
}

const minutosDaLista = (lista) => {
    const segundos = lista.reduce((soma, e) => soma + e.series * (dadosDoExercicio(e.nome).descanso + 40), 0); // 40 s por série feita
    return Math.max(5, Math.round(segundos / 300) * 5);
};

// ---------- Capa e missões ----------

const TITULOS = [
    ['Superior', 'Dia de peito e costas'],
    ['Inferior', 'Dia de pernas'],
    ['Empurrar', 'Dia de peito e ombros'],
    ['Puxar', 'Dia de costas e bíceps'],
    ['Pernas', 'Dia de pernas'],
    ['Corpo inteiro', 'Dia de corpo inteiro'],
];
const tituloDoTreino = (nome) => TITULOS.find(([inicio]) => nome.startsWith(inicio))?.[1] ?? nome;

/** O capítulo do dia: o nome vem do treino de hoje, feito ou por fazer. */
function desenharCapa(u, hoje) {
    const fechado = u.questStatus[3];
    $('capitulo-numero').textContent = `Capítulo ${u.capitulos + (fechado ? 0 : 1)}`;
    const feito = u.treinos.findLast((t) => t.dia === hoje);
    let titulo = 'A jornada começa';
    if (u.treinoAtual || feito) titulo = tituloDoTreino((u.treinoAtual ?? feito).nome);
    else if (u.plano) titulo = descansaHoje(u) ? 'Dia de descanso' : tituloDoTreino(proximoTreino(u, hoje).nome);
    $('capitulo-titulo').textContent = titulo;
}

/** O que a missão Treinar mostra e faz ao toque, conforme o dia. */
function missaoDeTreino(u, hoje) {
    if (u.treinoAtual) return { texto: `Voltar: ${u.treinoAtual.nome}`, dados: { voltarTreino: '' } };
    if (!u.plano) return { texto: 'Monte sua semana para começar', dados: { ajustarPlano: '' } };
    if (descansaHoje(u)) return { nome: 'Descansar', texto: 'Descanso planejado também conta', dados: {} };
    const { nome } = proximoTreino(u, hoje);
    const lista = modeloDoTreino(u, nome);
    return u.modoMinimo
        ? { texto: `Só 1 exercício: ${lista[0].nome}`, valor: XP_TREINO_MINIMO, dados: { comecar: nome } }
        : { texto: `${nome}: ${lista.length} exercícios, ${minutosDaLista(lista)} min`, valor: XP_TREINO, dados: { comecar: nome } };
}

let feitasAntes = null; // para animar só a missão que acabou de ser cumprida

function desenharMissoes(u, hoje) {
    const ICONES = { treinar: 'halter', comer: 'prato', hidratar: 'gota' };
    const ABAS = { comer: 'nutricao', hidratar: 'agua' };
    const missoes = MISSOES.slice(0, 3);
    const feitas = missoes.map((m, i) => u.questStatus[i] || m.cumpriu(u));
    $('missoes').replaceChildren(...missoes.map((m, i) => {
        const treino = m.id === 'treinar' ? missaoDeTreino(u, hoje) : null;
        const feita = feitas[i];
        const nova = feita && feitasAntes?.dia === hoje && !feitasAntes.feitas[i];
        const valor = treino ? treino.valor : m.xp;
        const cartao = criar('button', {
            classe: `cartao ${feita ? 'feita' : ''} ${nova ? 'nova' : ''}`,
            dados: treino ? (feita ? {} : treino.dados) : { aba: ABAS[m.id] },
        },
        criar('span', { classe: 'golpe' }),
        criar('span', { classe: 'emblema' }, icone(feita ? 'ok' : ICONES[m.id])),
        criar('span', {},
            criar('b', { texto: treino?.nome ?? m.nome }),
            criar('small', { texto: feita && !treino?.nome ? 'Missão cumprida' : treino?.texto ?? m.detalhe(u) }),
        ),
        criar('span', { classe: 'num', texto: feita || !valor ? '' : `+${valor} XP` }));
        return cartao;
    }));
    feitasAntes = { dia: hoje, feitas };
    $('quests-status').textContent = `${feitas.filter(Boolean).length}/3`;
    $('btn-cansado').setAttribute('aria-pressed', String(Boolean(u.modoMinimo)));
    $('modo-text').textContent = u.modoMinimo ? 'mínimo' : 'normal';
    $('modo-motivo').textContent = u.modoMinimo ? 'Versão mínima de hoje. Ela conta igual para a sequência: aparecer já é treino.' : '';
}

$('btn-cansado').addEventListener('click', () => {
    registrar(mudarModoMinimo(usuario(), !usuario().modoMinimo, diaLocal()));
});

/** Só aparece quando o treino não é o de hoje: o de hoje já está na missão. */
function desenharProximo(u, hoje) {
    const caixa = $('proximo-treino');
    const proximo = u.plano && !u.treinoAtual ? proximoTreino(u, hoje) : null;
    caixa.hidden = !proximo || proximo.emDias === 0;
    if (caixa.hidden) return;
    const { nome, dia, emDias } = proximo;
    const lista = modeloDoTreino(u, nome);
    const quando = emDias === 1 ? 'amanhã' : DIAS_LONGOS[diaDaSemana(dia)];
    caixa.replaceChildren(
        criar('span', { texto: `Próximo treino, ${quando}` }),
        criar('h2', { texto: nome }),
        criar('p', { texto: `${lista.length} exercícios, cerca de ${minutosDaLista(lista)} min. É o seguinte na ordem da sua divisão.` }),
        criar('button', { classe: 'largo', texto: 'Treinar agora', dados: { comecar: nome } }),
    );
}

$('screen-dashboard').addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-comecar], [data-ajustar-plano], [data-editar-treino], [data-voltar-treino]');
    if (!alvo) return;
    if (alvo.dataset.ajustarPlano !== undefined) return abrirAjusteDePlano();
    if (alvo.dataset.voltarTreino !== undefined) return abrirTreino();
    if (alvo.dataset.editarTreino) return abrirEditor(alvo.dataset.editarTreino);
    salvar(comecarTreino(usuario(), alvo.dataset.comecar, Date.now(), diaLocal()));
    abrirTreino();
});
