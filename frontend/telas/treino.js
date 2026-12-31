// Treino em andamento: séries, descanso e fim. Sem abas e sem enfeite, de propósito.
import { salvar, usuario } from '../dados/estado.js';
import { diaLocal } from '../regras/datas.js';
import { recordesDoTreino } from '../regras/evolucao.js';
import { dadosDoExercicio, fichaDoExercicio } from '../regras/exercicios.js';
import { formatarNumero } from '../regras/numeros.js';
import { parDe, podeJuntar } from '../regras/pares.js';
import {
    adicionarExercicio,
    adicionarSerie,
    ajustarSerie,
    alternarSuperset,
    aplicarSugestao,
    concluirSerie,
    desfazerSerie,
    editarSerie,
    mudarDescanso,
    resumoDoTreino,
    salvarTreino,
    sugestaoDeAumento,
    tirarExercicio,
    treinoFeito,
    trocarExercicio,
    usaTecnicas,
    xpDoTreino,
} from '../regras/treino.js';
import { $, avisar, criar, criarOpcao, encher, icone, mostrarTela } from './base.js';
import { abrirBiblioteca, miniatura } from './biblioteca.js';
import { registrar } from './comemoracao.js';
import { carga, precisaDeCarga, relogio } from './formatos.js';

export function abrirTreino() {
    desenharTreino();
    mostrarTela('treino');
    mostrarSerieAtual();
}

function mudar(novo) {
    salvar(novo);
    desenharTreino();
}

/** O treino foi mudado por outra janela do app: acompanha, ou sai se ele acabou. */
export function acompanharTreino() {
    if (!$('screen-treino').classList.contains('active')) return;
    if (usuario().treinoAtual) return desenharTreino();
    $('fim-modal').close();
    mostrarTela('dashboard');
}

function desenharTreino() {
    const { treinoAtual: t } = usuario();
    if (!t) return;
    $('treino-nome').textContent = t.nome;
    $('exercicios').replaceChildren(...t.exercicios.map((e, i) => desenharExercicio(e, i, t)));
    desenharDoca(t);
    desenharFim(t);
    bater();
}

const intocada = (exercicio) => !exercicio.series.some((s) => s.feita);

/** Botão de juntar ou separar, só no modo avançado e antes da primeira série dos dois. */
function botaoDeSuperset(exercicios, i) {
    if (!usaTecnicas(usuario())) return [];
    const par = parDe(exercicios, i);
    const outro = par ?? i + 1;
    if ((par === null && !podeJuntar(exercicios, i)) || !intocada(exercicios[i]) || !intocada(exercicios[outro])) return [];
    const rotulo = par === null ? `Fazer superset com ${exercicios[outro].nome}` : `Separar de ${exercicios[outro].nome}`;
    return [criar('button', { classe: 'mais-serie', texto: par === null ? 'Juntar com o próximo' : 'Separar', dados: { acao: 'superset', i }, rotulo })];
}

function desenharExercicio(exercicio, i, { exercicios, cursor }) {
    const { nome } = exercicio;
    const intocado = intocada(exercicio);
    const par = parDe(exercicios, i);
    const temFicha = Boolean(fichaDoExercicio(nome));
    const foto = temFicha ? criar('button', { classe: 'foto', dados: { ficha: nome }, rotulo: `Como fazer ${nome}` }, miniatura(nome)) : miniatura(nome);
    const titulo = criar('div', { classe: 'exercicio-topo' },
        foto,
        criar('div', {},
            ...(par === null ? [] : [criar('span', { classe: 'etiqueta', texto: `Superset com ${exercicios[par].nome}` })]),
            criar('h2', { texto: nome }),
            criar('div', { classe: 'exercicio-acoes' },
                ...(temFicha ? [criar('button', { classe: 'mais-serie', texto: 'Como fazer', dados: { ficha: nome } })] : []),
                ...(intocado ? [criar('button', { classe: 'mais-serie', texto: 'Trocar', dados: { acao: 'trocar', i }, rotulo: `Trocar ${nome}` })] : []),
                ...botaoDeSuperset(exercicios, i),
            ),
        ),
        ...(intocado ? [criar('button', { classe: 'so-icone', dados: { acao: 'tirar', i }, rotulo: `Tirar ${nome}` }, icone('x'))] : []),
    );
    const cabecalho = criar('div', { classe: 'serie cabeca' }, criar('span', { texto: 'Série' }), criar('span', { texto: 'Última vez' }), criar('span', { texto: 'Hoje' }), criar('span'));
    let numero = 0;
    const linhas = exercicio.series.flatMap((s, j) => {
        if (!s.queda) numero += 1;
        const nomeDaSerie = s.queda ? 'Queda' : `Série ${numero}`;
        const ativa = cursor?.[0] === i && cursor[1] === j;
        const estado = s.feita ? 'feita, toque para corrigir' : ativa ? 'em edição' : 'toque para registrar';
        const linha = criar('button', {
            classe: `serie num ${s.feita ? 'feita' : ''} ${ativa ? 'ativa' : ''}`,
            dados: { acao: 'editar', i, j },
            rotulo: `${nomeDaSerie}, ${estado}. ${s.antes ? `Última vez: ${carga(s.antes, exercicio.nome)}.` : ''} ${s.feita || ativa ? `Hoje: ${carga(s, exercicio.nome)}.` : ''}`,
        },
        s.queda ? icone('baixo') : criar('span', { texto: numero }),
        criar('span', { classe: 'antes', texto: s.antes ? carga(s.antes, exercicio.nome) : '-' }),
        criar('span', { classe: 'hoje', texto: s.feita || ativa ? carga(s, exercicio.nome) : '' }),
        s.feita ? icone('ok') : ativa ? '' : icone('mais'));
        return ativa ? [linha, desenharEditor(exercicio, s)] : [linha];
    });
    return criar('section', { classe: par !== null && par > i ? 'exercicio emendado' : 'exercicio' }, titulo, ...desenharDica(exercicio, i), cabecalho, ...linhas,
        criar('button', { classe: 'mais-serie', texto: 'Adicionar série', dados: { acao: 'serie', i } }));
}

const mantidas = new Set(); // exercícios em que a pessoa preferiu manter a carga, neste treino

/** Dica antes da primeira série: como achar a carga, ou se já dá para aumentar. */
function desenharDica({ nome, series }, i) {
    if (usuario().semSugestoes || series.some((s) => s.feita)) return [];
    const { reps } = dadosDoExercicio(nome);
    const nunca = series.every((s) => !s.antes);
    if (nunca && precisaDeCarga(nome)) {
        return [criar('p', { classe: 'dica', texto: `Primeira vez? Comece leve: um peso com que você faça ${reps} repetições e sinta que ainda sairiam mais 3 ou 4.` })];
    }
    const sugestao = sugestaoDeAumento(usuario().treinos, nome);
    if (!sugestao || mantidas.has(`${usuario().treinoAtual.inicio} ${nome}`)) return [];
    const [campo, valor] = Object.entries(sugestao)[0];
    if (series.every((s) => s[campo] === valor)) return [];
    const alvo = campo === 'kg' ? `${formatarNumero(valor)} kg` : `${valor} repetições`;
    return [criar('div', { classe: 'dica' },
        criar('p', { texto: usuario().semRir ? 'Na última vez você passou da meta de repetições em todas as séries. Hora de subir.' : 'Na última vez sobrou força em todas as séries. Hora de subir.' }),
        criar('div', { classe: 'dupla' },
            criar('button', { texto: `Usar ${alvo}`, dados: { acao: 'subir', i } }),
            criar('button', { texto: 'Manter', dados: { acao: 'manter', i } }),
        ),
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
    const rir = [0, 1, 2, 3, 4].map((valor) => criarOpcao(
        { texto: valor === 4 ? '4+' : valor, dados: { acao: 'rir', valor }, rotulo: `RIR ${valor === 4 ? '4 ou mais' : valor}` },
        valor === serie.rir,
    ));
    return criar('div', { classe: 'editor' },
        criar('div', { classe: 'dupla' }, ajuste('kg', 'kg', passo, 'Carga em kg'), ajuste('reps', 'reps', 1, 'Repetições')),
        ...(usuario().semRir ? [] : [
            criar('div', { classe: 'lado pergunta-linha' },
                criar('p', { classe: 'pergunta', texto: 'RIR: quantas ainda sairiam?' }),
                criar('button', { classe: 'mais-serie', texto: 'O que é?', dados: { termo: 'rir' }, rotulo: 'O que é RIR?' }),
            ),
            criar('div', { classe: 'rir num' }, ...rir),
        ]),
        ...(usaTecnicas(usuario()) ? [criarOpcao({ classe: 'interruptor', dados: { acao: 'emendar' } }, Boolean(serie.emendar),
            criar('span', { texto: serie.queda ? 'Emendar mais uma queda' : 'Emendar em drop-set' }),
            criar('span', { classe: 'num', texto: serie.emendar ? 'sim' : 'não' }),
        )] : []),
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
    manter: (d) => {
        const { inicio, exercicios } = usuario().treinoAtual;
        mantidas.add(`${inicio} ${exercicios[Number(d.i)].nome}`);
        desenharTreino();
    },
    superset: (d) => mudar(alternarSuperset(usuario(), Number(d.i))),
    emendar: () => mudar(ajustarSerie(usuario(), { emendar: !serieAtual().emendar })),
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
        return avisar('Coloque a carga desta série.');
    }
    mudar(concluirSerie(usuario(), Date.now(), diaLocal()));
    mostrarSerieAtual();
});

$('btn-desfazer').addEventListener('click', () => { mudar(desfazerSerie(usuario(), Date.now())); mostrarSerieAtual(); });
$('btn-mais-15').addEventListener('click', () => mudar(mudarDescanso(usuario(), 15, Date.now())));
$('btn-pular').addEventListener('click', () => mudar(mudarDescanso(usuario(), null)));
$('btn-minimizar').addEventListener('click', () => mostrarTela('dashboard'));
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
        salvar(mudarDescanso(usuario(), null)); // sem redesenhar a lista: a pessoa pode estar digitando a carga
        return bater();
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

/** Faixa amarela das abas, que leva de volta ao treino. */
export function desenharBarraDeAndamento() {
    const t = usuario()?.treinoAtual;
    $('andamento').hidden = !t;
    if (!t) return;
    const agora = Date.now();
    $('andamento-nome').textContent = `Voltar: ${t.nome}`;
    $('andamento-tempo').textContent = t.descanso ? `Descanso ${relogio(t.descanso.fim - agora)}` : relogio((t.fim ?? agora) - t.inicio);
}

setInterval(bater, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) bater(); });

// ---------- Adicionar e trocar ----------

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
    mostrarTela('dashboard');
    avisar('Treino cancelado: nenhuma série registrada.');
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
    mostrarTela('dashboard');
    registrar(resultado, `Treino salvo${resultado.ganho ? `: +${resultado.ganho} XP` : '.'}`);
});
