// O que treinar e quando: divisões, foco, modo iniciante e a semana.
import { diaDaSemana, somarDias } from './datas.js';
import { EXERCICIOS, dadosDoExercicio } from './exercicios.js';
import { juntar, nomesDasRegioes, regioesExigidas } from './limitacoes.js';

// ---------- Exercícios disponíveis ----------

// Pedem mais técnica: para quem está começando, só entram se não houver opção mais simples.
const TECNICOS = new Set([
    'Agachamento livre', 'Levantamento terra', 'Stiff', 'Barra fixa', 'Remada curvada', 'Desenvolvimento com barra',
]);

const EQUIPAMENTOS = {
    'Academia Completa': ['academia', 'barra', 'halteres', 'kettlebell'],
    Barra: ['barra'],
    Halteres: ['halteres'],
    Kettlebell: ['kettlebell'],
};
const SEM_EQUIPAMENTO = 'Nenhum';

/** Marca ou desmarca um equipamento. "Nenhum" não combina com os outros. */
export function alternarEquipamento(equipamentos, escolhido) {
    if (escolhido === SEM_EQUIPAMENTO) return [SEM_EQUIPAMENTO];
    if (equipamentos.includes(escolhido)) return equipamentos.filter((e) => e !== escolhido);
    return [...equipamentos.filter((e) => e !== SEM_EQUIPAMENTO), escolhido];
}

function exerciciosDisponiveis(equipamentos = [], limitacoes = []) {
    const tem = new Set(['corpo', ...equipamentos.flatMap((nome) => EQUIPAMENTOS[nome] ?? [])]);
    const opcoes = EXERCICIOS.filter((e) => tem.has(e.equip) && !regioesExigidas(e.nome, limitacoes).length);
    // Peso do corpo é reserva: só entra no grupo que não tem opção com carga.
    const comCarga = new Set(opcoes.filter((e) => e.equip !== 'corpo').map((e) => e.grupo));
    return opcoes.filter((e) => e.equip !== 'corpo' || !comCarga.has(e.grupo));
}

// ---------- Divisões ----------

const CORPO = ['quadríceps', 'peito', 'costas', 'posterior', 'ombros', 'bíceps', 'tríceps'];
const SUPERIOR = ['peito', 'costas', 'ombros', 'costas', 'bíceps', 'tríceps'];
const INFERIOR = ['quadríceps', 'posterior', 'quadríceps', 'posterior', 'panturrilha'];
const EMPURRAR = ['peito', 'ombros', 'peito', 'ombros', 'tríceps'];
const PUXAR = ['costas', 'costas', 'costas', 'bíceps', 'bíceps'];

// Cada treino: [grupos na ordem, variação]. A variação troca o exercício inicial de cada grupo.
const TREINOS = {
    'Corpo inteiro A': [CORPO, 0],
    'Corpo inteiro B': [CORPO, 1],
    'Corpo inteiro C': [CORPO, 2],
    'Superior A': [SUPERIOR, 0],
    'Superior B': [SUPERIOR, 1],
    'Inferior A': [INFERIOR, 0],
    'Inferior B': [INFERIOR, 1],
    'Empurrar A': [EMPURRAR, 0],
    'Empurrar B': [EMPURRAR, 1],
    'Puxar A': [PUXAR, 0],
    'Puxar B': [PUXAR, 1],
    'Pernas A': [INFERIOR, 0],
    'Pernas B': [INFERIOR, 1],
};

export const DIVISOES = {
    corpo: { nome: 'Corpo inteiro', motivo: 'Com até 3 dias, cada músculo treina toda vez.', ciclo: ['Corpo inteiro A', 'Corpo inteiro B', 'Corpo inteiro C'] },
    superior_inferior: { nome: 'Superior e inferior', motivo: 'Com 4 dias, cada músculo treina 2 vezes por semana.', ciclo: ['Superior A', 'Inferior A', 'Superior B', 'Inferior B'] },
    mista: { nome: 'Empurrar, puxar, pernas, superior e inferior', motivo: 'Com 5 dias, cada músculo treina 2 vezes sem repetir no dia seguinte.', ciclo: ['Empurrar A', 'Puxar A', 'Pernas A', 'Superior B', 'Inferior B'] },
    ppl: { nome: 'Empurrar, puxar e pernas', motivo: 'Com 6 ou 7 dias, cada músculo descansa antes de treinar de novo.', ciclo: ['Empurrar A', 'Puxar A', 'Pernas A', 'Empurrar B', 'Puxar B', 'Pernas B'] },
};

/** Divisão que combina com quantos dias por semana a pessoa treina. */
export function sugerirDivisao(quantosDias) {
    if (quantosDias <= 3) return 'corpo';
    if (quantosDias === 4) return 'superior_inferior';
    if (quantosDias === 5) return 'mista';
    return 'ppl';
}

/** Exercícios de um grupo na ordem de preferência; para iniciante, os mais simples primeiro. */
function opcoesDoGrupo(disponiveis, grupo, iniciante) {
    const opcoes = disponiveis.filter((e) => e.grupo === grupo).map((e) => e.nome);
    if (!iniciante) return opcoes;
    const simples = opcoes.filter((n) => !TECNICOS.has(n));
    return simples.length ? simples : opcoes;
}

// Quando as limitações deixam o treino quase vazio, entram estes grupos.
const RESERVA = ['abdômen', 'glúteos', 'panturrilha'];
const MINIMO_DE_EXERCICIOS = 3;

/** Lista de nomes de exercícios de um treino, só com o que os equipamentos e as limitações permitem. */
export function montarTreino(nome, equipamentos, iniciante = false, limitacoes = []) {
    const [grupos, variacao] = TREINOS[nome];
    const disponiveis = exerciciosDisponiveis(equipamentos, limitacoes);
    const escolhidos = [];
    for (const grupo of grupos) {
        const opcoes = opcoesDoGrupo(disponiveis, grupo, iniciante);
        const giradas = opcoes.map((_, i) => opcoes[(i + variacao) % opcoes.length]);
        const livre = giradas.find((n) => !escolhidos.includes(n));
        if (livre) escolhidos.push(livre);
    }
    if (!limitacoes.length) return escolhidos;
    const reserva = RESERVA.map((g) => opcoesDoGrupo(disponiveis, g, iniciante)[0]).filter((n) => n && !escolhidos.includes(n));
    return [...escolhidos, ...reserva.slice(0, Math.max(0, MINIMO_DE_EXERCICIOS - escolhidos.length))];
}

// ---------- Foco e modo iniciante ----------

export const FOCOS = {
    peito: { nome: 'Peito', grupos: ['peito'] },
    costas: { nome: 'Costas', grupos: ['costas'] },
    ombros: { nome: 'Ombros', grupos: ['ombros'] },
    bracos: { nome: 'Braços', grupos: ['bíceps', 'tríceps'] },
    pernas: { nome: 'Pernas', grupos: ['quadríceps', 'posterior'] },
    gluteos: { nome: 'Glúteos', grupos: ['glúteos'] },
};
export const MAXIMO_DE_FOCOS = 2;

const EXERCICIOS_DE_INICIANTE = 5;
const SERIES_DE_INICIANTE = 3;
const MAXIMO_DE_SERIES = 5;
const MINIMO_DE_SERIES = 2;
const SERIES_A_MAIS = 2; // o foco pode alongar o treino em até 2 séries

/** O foco entra só no treino que já trabalha aquela região. Glúteo entra nos dias de perna. */
function combinaComTreino(foco, gruposDoTreino) {
    const regiao = foco === 'gluteos' ? ['quadríceps'] : FOCOS[foco].grupos;
    return regiao.some((g) => gruposDoTreino.includes(g));
}

/**
 * Monta o treino com o foco e a experiência da pessoa: [{ nome, series }].
 * O músculo em foco ganha 1 exercício extra e, para quem já treina, 1 série por exercício. Os outros
 * devolvem séries, até o mínimo de 2, para o treino não ficar muito mais longo.
 */
export function planejarTreino(nome, { equipamentos, focos = [], iniciante = false, limitacoes = [] }) {
    let lista = montarTreino(nome, equipamentos, iniciante, limitacoes);
    if (iniciante) lista = lista.slice(0, EXERCICIOS_DE_INICIANTE);
    const teto = iniciante ? SERIES_DE_INICIANTE : MAXIMO_DE_SERIES;
    const itens = lista.map((n) => ({ nome: n, series: Math.min(dadosDoExercicio(n).series, teto) }));
    const totalAntes = itens.reduce((soma, e) => soma + e.series, 0);

    const [gruposDoTreino] = TREINOS[nome];
    const ativos = focos.filter((f) => combinaComTreino(f, gruposDoTreino));
    if (!ativos.length) return itens;

    const emFoco = new Set(ativos.flatMap((f) => FOCOS[f].grupos));
    const temFoco = (item) => emFoco.has(dadosDoExercicio(item.nome).grupo);
    itens.filter(temFoco).forEach((item) => { item.series = Math.min(item.series + 1, teto); });

    const disponiveis = exerciciosDisponiveis(equipamentos, limitacoes);
    for (const foco of ativos) {
        const extra = FOCOS[foco].grupos
            .flatMap((g) => opcoesDoGrupo(disponiveis, g, iniciante))
            .find((n) => !itens.some((item) => item.nome === n));
        if (extra) itens.push({ nome: extra, series: iniciante || ativos.length > 1 ? 2 : 3 });
    }

    // Tira séries até sobrar no máximo SERIES_A_MAIS. Primeiro dos músculos fora do foco; se não bastar,
    // do próprio foco. Do fim para o começo: os primeiros exercícios são os mais importantes do dia.
    let sobra = itens.reduce((soma, e) => soma + e.series, 0) - totalAntes;
    const cortar = (candidatos, limite) => {
        // Uma série de cada por volta, até caber ou até todos chegarem ao mínimo.
        while (sobra > limite && candidatos.some((item) => item.series > MINIMO_DE_SERIES)) {
            for (const item of candidatos) {
                if (sobra <= limite || item.series <= MINIMO_DE_SERIES) continue;
                item.series -= 1;
                sobra -= 1;
            }
        }
    };
    const doFim = itens.toReversed();
    cortar(doFim.filter((item) => !temFoco(item)), SERIES_A_MAIS);
    cortar(doFim.filter(temFoco), SERIES_A_MAIS);
    return itens;
}

const mesmosItens = (a, b) => [...a].sort().join() === [...b].sort().join();

/** Muda equipamento, foco, experiência ou limitações. Os treinos são remontados; cargas, histórico e recordes ficam. */
export function mudarPerfilDeTreino(usuario, mudancas) {
    const novo = { ...usuario, ...mudancas };
    const igual = usuario.iniciante === novo.iniciante
        && ['equipamentos', 'focos', 'limitacoes'].every((campo) => mesmosItens(usuario[campo] ?? [], novo[campo] ?? []));
    return igual ? usuario : { ...novo, modelos: {} };
}

/** Por que o app montou este treino assim, uma frase por motivo. Vazio quando a lista é a comum ou a pessoa mudou os exercícios. */
export function motivosDoTreino(nome, usuario) {
    const sugerido = planejarTreino(nome, usuario).map((e) => e.nome);
    if (!mesmosItens(sugerido, modeloDoTreino(usuario, nome).map((e) => e.nome))) return [];
    const { focos, iniciante, limitacoes } = usuario;
    const motivos = [];

    const sairam = planejarTreino(nome, { ...usuario, limitacoes: [] }).map((e) => e.nome).filter((n) => regioesExigidas(n, limitacoes).length);
    if (sairam.length) {
        const regioes = limitacoes.filter((l) => sairam.some((n) => regioesExigidas(n, [l]).length));
        motivos.push(`Para poupar ${nomesDasRegioes(regioes)}, ${sairam.length > 1 ? 'saíram' : 'saiu'}: ${juntar(sairam)}.`);
    }
    const ativos = focos.filter((f) => combinaComTreino(f, TREINOS[nome][0]));
    if (ativos.length) motivos.push(`Foco em ${juntar(ativos.map((f) => FOCOS[f].nome.toLowerCase()))}: mais trabalho nessa parte do treino.`);
    if (iniciante) motivos.push('Você está começando: menos exercícios, e os mais simples.');
    return motivos;
}

// ---------- Semana ----------

/** Os 7 dias da semana de `hoje`, de segunda a domingo, com o estado de cada um. */
export function semana(usuario, hoje) {
    const segunda = somarDias(hoje, -diaDaSemana(hoje));
    return Array.from({ length: 7 }, (_, i) => {
        const dia = somarDias(segunda, i);
        const treino = usuario.treinos.find((t) => t.dia === dia);
        let estado = 'treino';
        if (treino) estado = 'feito';
        else if (!usuario.plano.dias.includes(i)) estado = 'descanso';
        else if (dia === hoje) estado = 'hoje';
        else if (dia < hoje) estado = 'passou';
        return { dia, estado, nome: treino?.nome };
    });
}

/**
 * Próximo treino: segue a ordem da divisão a partir do último feito.
 * Se você faltar, o treino espera por você em vez de ser pulado.
 */
export function proximoTreino(usuario, hoje) {
    const { ciclo } = DIVISOES[usuario.plano.divisao];
    // Treino mínimo não anda a fila: o mesmo treino continua sendo o próximo.
    const ultimo = usuario.treinos.findLast((t) => ciclo.includes(t.nome) && !t.minimo);
    const nome = ultimo ? ciclo[(ciclo.indexOf(ultimo.nome) + 1) % ciclo.length] : ciclo[0];
    const treinouHoje = usuario.treinos.some((t) => t.dia === hoje);
    for (let i = treinouHoje ? 1 : 0; i <= 7; i++) {
        const dia = somarDias(hoje, i);
        if (usuario.plano.dias.includes(diaDaSemana(dia))) return { nome, dia, emDias: i };
    }
    return { nome, dia: hoje, emDias: 0 };
}

// ---------- Lista de exercícios de cada treino ----------

/** Exercícios de um treino: como você deixou da última vez, ou a sugestão do app. */
export function modeloDoTreino(usuario, nome) {
    return usuario.modelos[nome] ?? planejarTreino(nome, usuario);
}

/** Guarda a sua versão de um treino: [{ nome, series }]. Lista vazia ou nula volta à sugestão do app. */
export function guardarModelo(usuario, nome, lista) {
    const { [nome]: _, ...outros } = usuario.modelos;
    return { ...usuario, modelos: lista?.length ? { ...outros, [nome]: lista } : outros };
}
