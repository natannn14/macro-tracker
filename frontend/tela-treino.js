// Telas do treino: próximo treino, semana, divisão e registro de séries.
// As regras ficam em treino.js; aqui só se desenha e se escuta o toque.
import { recordesDoTreino } from './evolucao.js';
import { dadosDoExercicio, fichaDoExercicio } from './exercicios.js';
import { MISSOES, descansaHoje, diaLocal, formatarNumero, mudarModoMinimo } from './regras.js';
import { $, criar, encher, icone, showScreen, showToast } from './tela.js';
import { abrirBiblioteca, miniatura } from './tela-biblioteca.js';
import { abrirEditor } from './tela-editor.js';
import {
    DIVISOES,
    FOCOS,
    XP_TREINO,
    XP_TREINO_MINIMO,
    MAXIMO_DE_FOCOS,
    adicionarExercicio,
    adicionarSerie,
    ajustarSerie,
    aplicarSugestao,
    comecarTreino,
    concluirSerie,
    desfazerSerie,
    editarSerie,
    modeloDoTreino,
    mudarDescanso,
    mudarPerfilDeTreino,
    proximoTreino,
    resumoDoTreino,
    salvarTreino,
    semana,
    sugerirDivisao,
    sugestaoDeAumento,
    tirarExercicio,
    treinoFeito,
    trocarExercicio,
    xpDoTreino,
} from './treino.js';

const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const DIAS_LONGOS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];

// app.js entrega estas três: ler o perfil aberto, salvar uma mudança e salvar um registro que rende XP.
let usuario;
let salvar;
let registrar;

/** Exercício com peso não pode ser concluído sem carga; peso do corpo e os criados por você podem. */
const precisaDeCarga = (nome) => !['corpo', null].includes(dadosDoExercicio(nome).tipo);

function carga({ kg, reps }, nome) {
    if (kg) return `${formatarNumero(kg)} kg × ${reps}`;
    return `${precisaDeCarga(nome) ? '? kg' : 'Corpo'} × ${reps}`;
}

/** Milissegundos -> '1:05' ou '1:02:03'. */
function relogio(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const duas = (n) => String(n).padStart(2, '0');
    const horas = Math.floor(s / 3600);
    const minutos = Math.floor(s / 60) % 60;
    return horas ? `${horas}:${duas(minutos)}:${duas(s % 60)}` : `${minutos}:${duas(s % 60)}`;
}

const dataCurta = (dia) => dia.split('-').slice(1).reverse().join('/');

// ---------- Escolha dos dias e da divisão (cadastro e ajuste) ----------

/** Liga um conjunto de botões de dias e divisões a um rascunho de plano. */
function criarEditorDePlano(caixa) {
    let dias = [];
    let divisao = null;
    let escolheu = false; // depois que você escolhe uma divisão, mudar os dias não troca a escolha

    function desenhar() {
        const sugerida = dias.length ? sugerirDivisao(dias.length) : null;
        if (!escolheu) divisao = sugerida;
        const botoesDeDia = DIAS.map((nome, i) => {
            const b = criar('button', { texto: nome, dados: { dia: i }, rotulo: DIAS_LONGOS[i] });
            b.type = 'button';
            b.setAttribute('aria-pressed', String(dias.includes(i)));
            return b;
        });
        const opcoes = Object.entries(DIVISOES).map(([chave, d]) => {
            const b = criar('button', { classe: 'opcao', dados: { divisao: chave } },
                criar('strong', { texto: d.nome }),
                criar('small', { texto: `${chave === sugerida ? 'Sugerida para você. ' : ''}${d.ciclo.length} treinos em rodízio.` }),
            );
            b.type = 'button';
            b.setAttribute('aria-pressed', String(chave === divisao));
            return b;
        });
        caixa.replaceChildren(
            criar('div', { classe: 'dias' }, ...botoesDeDia),
            criar('p', { classe: 'nota', texto: dias.length ? `${dias.length} ${dias.length === 1 ? 'dia' : 'dias'} de treino. Os outros são descanso planejado e mantêm sua sequência.` : 'Toque nos dias em que você costuma treinar.' }),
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
        const botao = (dados, ligado, ...filhos) => {
            const b = criar('button', { classe: dados.foco ? 'chip' : 'opcao', dados }, ...filhos);
            b.type = 'button';
            b.setAttribute('aria-pressed', String(ligado));
            return b;
        };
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
        else if (focos.length >= MAXIMO_DE_FOCOS) return showToast(`Escolha até ${MAXIMO_DE_FOCOS} focos. Desmarque um para trocar.`);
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

function abrirAjusteDePlano() {
    perfilDoAjuste.abrir(usuario());
    planoDoAjuste.abrir(usuario().plano);
    $('plano-modal').showModal();
}

$('btn-save-plan').addEventListener('click', () => {
    const plano = planoDoAjuste.ler();
    if (!plano) return showToast('Escolha ao menos um dia.');
    $('plano-modal').close();
    salvar(mudarPerfilDeTreino({ ...usuario(), plano }, perfilDoAjuste.ler()));
    showToast('Treino atualizado.');
});

// ---------- Início ----------

export function desenharInicio() {
    const u = usuario();
    const semPlano = !u.plano;
    $('semana-bloco').hidden = semPlano;
    $('treinos-bloco').hidden = semPlano;
    const hoje = diaLocal();
    desenharCapa(u, hoje);
    desenharMissoes(u, hoje);
    desenharProximo(u, hoje);
    desenharBarraDeAndamento();
    if (semPlano) return;

    const foco = u.focos.length ? ` Foco em ${u.focos.map((f) => FOCOS[f].nome.toLowerCase()).join(' e ')}.` : '';
    $('divisao-text').textContent = `${DIVISOES[u.plano.divisao].nome}.${foco} Descanso planejado mantém a sequência.`;
    const ICONES = { feito: 'ok', descanso: 'pausa' };
    const FALAS = { feito: 'treino feito', descanso: 'descanso planejado', hoje: 'treino de hoje', passou: 'sem registro', treino: 'dia de treino' };
    $('semana').replaceChildren(...semana(u, hoje).map((d, i) => criar('li', {
        classe: `${d.estado} ${d.dia === hoje ? 'e-hoje' : ''}`,
        rotulo: `${DIAS_LONGOS[i]}: ${d.nome ?? FALAS[d.estado]}`,
    }, DIAS[i], icone(ICONES[d.estado] ?? 'halter'))));

    $('treinos-lista').replaceChildren(...DIVISOES[u.plano.divisao].ciclo.map((nome) => {
        const ultimo = u.treinos.findLast((t) => t.nome === nome);
        const lista = modeloDoTreino(u, nome);
        const detalhes = criar('details', {},
            criar('summary', {},
                criar('span', {}, nome, criar('small', { texto: `${lista.length} exercícios${ultimo ? `, último em ${dataCurta(ultimo.dia)}` : ''}` })),
                icone('baixo'),
            ),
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
    const quando = emDias === 1 ? 'amanhã' : DIAS_LONGOS[(new Date(`${dia}T12:00`).getDay() + 6) % 7];
    caixa.replaceChildren(
        criar('span', { texto: `Próximo treino, ${quando}` }),
        criar('h2', { texto: nome }),
        criar('p', { texto: `${lista.length} exercícios, cerca de ${minutosDaLista(lista)} min.` }),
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

// ---------- Treino em andamento ----------

export function abrirTreino() {
    desenharTreino();
    showScreen('treino');
    mostrarSerieAtual();
}

function mudar(novo) {
    salvar(novo);
    desenharTreino();
}

function desenharTreino() {
    const { treinoAtual: t } = usuario();
    if (!t) return;
    $('treino-nome').textContent = t.nome;
    $('exercicios').replaceChildren(...t.exercicios.map((e, i) => desenharExercicio(e, i, t.cursor)));
    desenharDoca(t);
    desenharFim(t);
    bater();
}

function desenharExercicio(exercicio, i, cursor) {
    const { nome } = exercicio;
    const intocado = !exercicio.series.some((s) => s.feita);
    const temFicha = Boolean(fichaDoExercicio(nome));
    const foto = temFicha ? criar('button', { classe: 'foto', dados: { ficha: nome }, rotulo: `Como fazer ${nome}` }, miniatura(nome)) : miniatura(nome);
    const titulo = criar('div', { classe: 'exercicio-topo' },
        foto,
        criar('div', {},
            criar('h2', { texto: nome }),
            criar('div', { classe: 'exercicio-acoes' },
                ...(temFicha ? [criar('button', { classe: 'mais-serie', texto: 'Como fazer', dados: { ficha: nome } })] : []),
                ...(intocado ? [criar('button', { classe: 'mais-serie', texto: 'Trocar', dados: { acao: 'trocar', i }, rotulo: `Trocar ${nome}` })] : []),
            ),
        ),
        ...(intocado ? [criar('button', { classe: 'so-icone', dados: { acao: 'tirar', i }, rotulo: `Tirar ${nome}` }, icone('x'))] : []),
    );
    const cabecalho = criar('div', { classe: 'serie cabeca' }, criar('span', { texto: 'Série' }), criar('span', { texto: 'Última vez' }), criar('span', { texto: 'Hoje' }), criar('span'));
    const linhas = exercicio.series.flatMap((s, j) => {
        const ativa = cursor?.[0] === i && cursor[1] === j;
        const estado = s.feita ? 'feita, toque para corrigir' : ativa ? 'em edição' : 'toque para registrar';
        const linha = criar('button', {
            classe: `serie num ${s.feita ? 'feita' : ''} ${ativa ? 'ativa' : ''}`,
            dados: { acao: 'editar', i, j },
            rotulo: `Série ${j + 1}, ${estado}. ${s.antes ? `Última vez: ${carga(s.antes, exercicio.nome)}.` : ''} ${s.feita || ativa ? `Hoje: ${carga(s, exercicio.nome)}.` : ''}`,
        },
        criar('span', { texto: j + 1 }),
        criar('span', { classe: 'antes', texto: s.antes ? carga(s.antes, exercicio.nome) : '-' }),
        criar('span', { classe: 'hoje', texto: s.feita || ativa ? carga(s, exercicio.nome) : '' }),
        s.feita ? icone('ok') : ativa ? '' : icone('mais'));
        return ativa ? [linha, desenharEditor(exercicio, s)] : [linha];
    });
    return criar('section', { classe: 'exercicio' }, titulo, ...desenharDica(exercicio, i), cabecalho, ...linhas,
        criar('button', { classe: 'mais-serie', texto: 'Adicionar série', dados: { acao: 'serie', i } }));
}

/** Dica antes da primeira série: como achar a carga, ou se já dá para aumentar. */
function desenharDica({ nome, series }, i) {
    if (series.some((s) => s.feita)) return [];
    const { reps } = dadosDoExercicio(nome);
    const nunca = series.every((s) => !s.antes);
    if (nunca && precisaDeCarga(nome)) {
        return [criar('p', { classe: 'dica', texto: `Primeira vez? Comece leve: um peso com que você faça ${reps} repetições e sinta que ainda sairiam mais 3 ou 4.` })];
    }
    const sugestao = sugestaoDeAumento(usuario().treinos, nome);
    if (!sugestao) return [];
    const [campo, valor] = Object.entries(sugestao)[0];
    if (series.every((s) => s[campo] === valor)) return [];
    const alvo = campo === 'kg' ? `${formatarNumero(valor)} kg` : `${valor} repetições`;
    return [criar('div', { classe: 'dica' },
        criar('p', { texto: 'Na última vez sobrou força em todas as séries. Hora de subir.' }),
        criar('button', { texto: `Usar ${alvo}`, dados: { acao: 'subir', i } }),
    )];
}

function desenharEditor(exercicio, serie) {
    const { passo } = dadosDoExercicio(exercicio.nome);
    const ajuste = (campo, unidade, quanto, rotulo) => {
        const entrada = criar('input', { dados: { campo }, rotulo });
        entrada.inputMode = campo === 'kg' ? 'decimal' : 'numeric';
        entrada.autocomplete = 'off';
        entrada.value = formatarNumero(serie[campo]);
        const botao = (sinal, nome, fala) => criar('button', { dados: { acao: 'mexer', campo, quanto: sinal * quanto }, rotulo: `${fala} ${formatarNumero(quanto)} ${unidade}` }, icone(nome));
        return criar('div', { classe: 'ajuste' }, botao(-1, 'menos', 'Menos'), criar('label', {}, entrada, criar('span', { texto: unidade })), botao(1, 'mais', 'Mais'));
    };
    const rir = [0, 1, 2, 3, 4].map((valor) => {
        const b = criar('button', { texto: valor === 4 ? '4+' : valor, dados: { acao: 'rir', valor }, rotulo: `RIR ${valor === 4 ? '4 ou mais' : valor}` });
        b.setAttribute('aria-pressed', String(valor === serie.rir));
        return b;
    });
    return criar('div', { classe: 'editor' },
        criar('div', { classe: 'dupla' }, ajuste('kg', 'kg', passo, 'Carga em kg'), ajuste('reps', 'reps', 1, 'Repetições')),
        criar('div', { classe: 'lado pergunta-linha' },
            criar('p', { classe: 'pergunta', texto: 'RIR: quantas ainda sairiam?' }),
            criar('button', { classe: 'mais-serie', texto: 'O que é?', dados: { termo: 'rir' }, rotulo: 'O que é RIR?' }),
        ),
        criar('div', { classe: 'rir num' }, ...rir),
    );
}

const serieAtual = () => {
    const { cursor, exercicios } = usuario().treinoAtual;
    return cursor && exercicios[cursor[0]].series[cursor[1]];
};

function desenharDoca(t) {
    const serie = t.cursor && serieAtual();
    $('btn-concluir').lastChild.textContent = serie ? `Concluir ${carga(serie, t.exercicios[t.cursor[0]].nome)}` : 'Finalizar treino';
}

/** Rola até a série em edição só quando ela está fora da vista. */
function mostrarSerieAtual() {
    const ativa = document.querySelector('.serie.ativa');
    if (!ativa) return;
    const topo = ativa.getBoundingClientRect().top;
    const base = ativa.nextElementSibling.getBoundingClientRect().bottom;
    if (topo > 110 && base < $('doca').getBoundingClientRect().top) return;
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    ativa.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' });
}

const ACOES = {
    editar: (d) => mudar(editarSerie(usuario(), Number(d.i), Number(d.j))),
    trocar: (d) => {
        const i = Number(d.i);
        const { nome } = usuario().treinoAtual.exercicios[i];
        pedirExercicio(`Trocar ${nome}`, nome, (novo) => trocarExercicio(usuario(), i, novo));
    },
    tirar: (d) => mudar(tirarExercicio(usuario(), Number(d.i))),
    serie: (d) => mudar(adicionarSerie(usuario(), Number(d.i))),
    subir: (d) => {
        const i = Number(d.i);
        mudar(aplicarSugestao(usuario(), i, sugestaoDeAumento(usuario().treinos, usuario().treinoAtual.exercicios[i].nome)));
    },
    rir: (d) => mudar(ajustarSerie(usuario(), { rir: Number(d.valor) })),
    mexer: (d) => {
        const minimo = d.campo === 'reps' ? 1 : 0;
        const valor = Math.round((serieAtual()[d.campo] + Number(d.quanto)) * 100) / 100;
        mudar(ajustarSerie(usuario(), { [d.campo]: Math.max(minimo, valor) }));
    },
};

$('exercicios').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    const dados = { ...botao.dataset };
    ACOES[dados.acao](dados);
    // A lista foi redesenhada: devolve o foco ao mesmo botão, para teclado e leitor de tela.
    const seletor = Object.entries(dados).map(([k, v]) => `[data-${k}="${v}"]`).join('');
    $('exercicios').querySelector(seletor)?.focus({ preventScroll: true });
    if (dados.acao === 'editar' || dados.acao === 'serie') mostrarSerieAtual();
});

$('exercicios').addEventListener('focusin', (e) => { if (e.target.dataset.campo && e.target.tagName === 'INPUT') e.target.select(); });
$('exercicios').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.target.blur(); });
$('exercicios').addEventListener('change', (e) => {
    const { campo } = e.target.dataset;
    const texto = e.target.value.trim();
    const valor = Number(texto.replace(',', '.'));
    const valido = texto !== '' && Number.isFinite(valor) && valor >= (campo === 'reps' ? 1 : 0) && valor < 1000;
    if (valido) salvar(ajustarSerie(usuario(), { [campo]: campo === 'reps' ? Math.round(valor) : Math.round(valor * 100) / 100 }));
    // Atualiza só o que mudou: redesenhar tudo aqui engoliria o toque no botão Concluir.
    const serie = serieAtual();
    e.target.value = formatarNumero(serie[campo]);
    const { treinoAtual: t } = usuario();
    document.querySelector('.serie.ativa .hoje').textContent = carga(serie, t.exercicios[t.cursor[0]].nome);
    desenharDoca(t);
});

$('btn-concluir').addEventListener('click', () => {
    const { cursor, exercicios } = usuario().treinoAtual;
    if (!cursor) return finalizar();
    if (!serieAtual().kg && precisaDeCarga(exercicios[cursor[0]].nome)) {
        mostrarSerieAtual();
        document.querySelector('.editor input').focus({ preventScroll: true });
        return showToast('Coloque a carga desta série.');
    }
    mudar(concluirSerie(usuario(), Date.now(), diaLocal()));
    mostrarSerieAtual();
});

$('btn-desfazer').addEventListener('click', () => { mudar(desfazerSerie(usuario(), Date.now())); mostrarSerieAtual(); });
$('btn-mais-15').addEventListener('click', () => mudar(mudarDescanso(usuario(), 15, Date.now())));
$('btn-pular').addEventListener('click', () => mudar(mudarDescanso(usuario(), null)));
$('btn-minimizar').addEventListener('click', () => { desenharInicio(); showScreen('dashboard'); });
$('andamento').addEventListener('click', abrirTreino);

// ---------- Relógio: usa o horário salvo, então continua certo se o app fechar ----------

function bater() {
    const t = usuario()?.treinoAtual;
    if (!t) return;
    const agora = Date.now();
    if (t.descanso && agora >= t.descanso.fim) {
        // A vibração é um extra: nem todo aparelho permite.
        try { navigator.vibrate?.([200, 100, 200]); } catch { /* segue sem vibrar */ }
        $('fala').textContent = 'Descanso terminou';
        return mudar(mudarDescanso(usuario(), null));
    }
    const { feitas, total } = resumoDoTreino(t);
    $('treino-info').textContent = `${relogio((t.fim ?? agora) - t.inicio)}, ${feitas}/${total} séries`;
    $('descanso').hidden = !t.descanso;
    $('btn-concluir').hidden = Boolean(t.descanso);
    if (t.descanso) {
        const falta = t.descanso.fim - agora;
        $('tempo').textContent = relogio(falta);
        encher($('tempo-barra'), falta / t.descanso.total);
        const pode = Boolean(t.desfazer) && agora < t.desfazer.ate;
        $('btn-desfazer').classList.toggle('sumiu', !pode);
        $('btn-desfazer').disabled = !pode;
    }
    desenharBarraDeAndamento();
}

function desenharBarraDeAndamento() {
    const t = usuario()?.treinoAtual;
    $('andamento').hidden = !t;
    if (!t) return;
    const agora = Date.now();
    $('andamento-nome').textContent = `Voltar: ${t.nome}`;
    $('andamento-tempo').textContent = t.descanso ? `Descanso ${relogio(t.descanso.fim - agora)}` : relogio((t.fim ?? agora) - t.inicio);
}

setInterval(bater, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) bater(); });

// ---------- Biblioteca ----------

const pedirExercicio = (titulo, parecidoCom, aoEscolher) => abrirBiblioteca({
    titulo,
    parecidoCom,
    excluir: usuario().treinoAtual.exercicios.map((e) => e.nome),
    seus: usuario().treinos.flatMap((t) => t.exercicios.map((e) => e.nome)),
    aoEscolher: (nome) => { mudar(aoEscolher(nome)); mostrarSerieAtual(); },
});

$('btn-add-exercicio').addEventListener('click', () => {
    pedirExercicio('Adicionar exercício', null, (nome) => adicionarExercicio(usuario(), nome));
});

// ---------- Fim do treino ----------

const mudarFim = (fim) => mudar({ ...usuario(), treinoAtual: { ...usuario().treinoAtual, fim, descanso: null } });

function finalizar() {
    const { feitas } = resumoDoTreino(usuario().treinoAtual);
    if (feitas) return mudarFim(Date.now());
    salvar({ ...usuario(), treinoAtual: null });
    showScreen('dashboard');
    showToast('Treino cancelado: nenhuma série registrada.');
}

function desenharFim(t) {
    const janela = $('fim-modal');
    if (!t.fim) { if (janela.open) janela.close(); return; }
    const { feitas, volume } = resumoDoTreino(t);
    $('fim-series').textContent = feitas;
    $('fim-volume').textContent = volume.toLocaleString('pt-BR');
    $('fim-tempo').textContent = relogio(t.fim - t.inicio);
    const xp = xpDoTreino(usuario());
    $('fim-xp').textContent = xp ? `Você ganha +${xp} XP.` : 'O XP de treino de hoje você já ganhou.';
    const recordes = recordesDoTreino(usuario().treinos, treinoFeito(t, t.fim));
    $('fim-recordes').replaceChildren(...recordes.map((r) => criar('li', {},
        criar('b', { texto: `Recorde: ${r.nome}` }),
        criar('span', { classe: 'num', texto: carga(r.serie, r.nome) }),
    )));
    if (!janela.open) janela.showModal();
}

$('btn-finalizar').addEventListener('click', finalizar);
$('btn-reabrir').addEventListener('click', () => mudarFim(null));
// No Android, o gesto de voltar fecha a janela: vale como "Voltar ao treino".
$('fim-modal').addEventListener('cancel', (e) => { e.preventDefault(); mudarFim(null); });
$('btn-salvar-treino').addEventListener('click', () => {
    $('fim-modal').close();
    const resultado = salvarTreino(usuario(), Date.now(), diaLocal());
    showScreen('dashboard');
    registrar(resultado, `Treino salvo${resultado.ganho ? `: +${resultado.ganho} XP` : '.'}`);
});

export function iniciarTelaDeTreino(ligacoes) {
    ({ usuario, salvar, registrar } = ligacoes);
}

// ---------- Palavras do treino ----------

// Qualquer botão com data-termo abre a lista já na palavra certa.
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
