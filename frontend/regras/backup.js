// Backup em arquivo: montar e conferir antes de restaurar.
import { MEDIDAS } from './alimentos.js';
import { MISSOES } from './dia.js';
import { EXIGENCIAS } from './limitacoes.js';
import { MEDIDAS_DO_CORPO } from './medidas.js';
import { REFEICOES } from './nutricao.js';
import { DIVISOES, FOCOS } from './planos.js';
import { posicaoDoRank } from './progresso.js';

const BACKUP_APP = 'shape-hero';
const BACKUP_VERSAO = 1;

/** `usuarios` é um objeto { nome: perfil }, do jeito que fica salvo no aparelho. */
export function montarBackup(usuarios, hoje) {
    return { app: BACKUP_APP, versao: BACKUP_VERSAO, exportadoEm: hoje, usuarios };
}

const ehObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor);
const ehNumero = (valor) => Number.isFinite(valor) && valor >= 0;
const ehDia = (valor) => typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor);

const ehTexto = (valor) => typeof valor === 'string';
const ehSimOuNao = (valor) => typeof valor === 'boolean';
const ehListaDe = (teste) => (valor) => Array.isArray(valor) && valor.every(teste);
const opcional = (teste) => (valor) => valor === undefined || teste(valor);
const ouNulo = (teste) => (valor) => valor === null || teste(valor);

const temMacros = (a) => ehObjeto(a) && ehTexto(a.nome) && [a.prot, a.carbo, a.gordura].every(ehNumero);
const ehRefeicao = (r) => temMacros(r) && opcional(ehNumero)(r.kcal) && opcional(ehNumero)(r.litros) && opcional(ehTexto)(r.icone)
    && opcional((chave) => Object.hasOwn(REFEICOES, chave))(r.refeicao)
    && ((r.medida === undefined && r.quantidade === undefined) || (Object.hasOwn(MEDIDAS, r.medida) && ehNumero(r.quantidade) && r.quantidade > 0));
const ehAlimentoCriado = (a) => temMacros(a) && ehTexto(a.id);
const ehGole = (g) => ehObjeto(g) && ehTexto(g.hora) && ehNumero(g.litros);
const ehDiaAnterior = (d) => ehObjeto(d) && ehDia(d.dia) && ehNumero(d.water) && ehListaDe(ehRefeicao)(d.refeicoes);
const ehSerie = (s) => ehObjeto(s) && [s.kg, s.reps].every(ehNumero) && ouNulo(ehNumero)(s.rir);
const ehExercicio = (e) => ehObjeto(e) && ehTexto(e.nome) && ehListaDe(ehSerie)(e.series) && e.series.length > 0;
const ehTreino = (t) => ehObjeto(t) && ehTexto(t.nome) && ehDia(t.dia) && ehListaDe(ehExercicio)(t.exercicios);
const ehTreinoAtual = (t) => ehTreino(t) && ehNumero(t.inicio);
const ehModelo = ehListaDe((e) => ehObjeto(e) && ehTexto(e.nome) && [e.series, e.reps, e.kg].every(opcional(ehNumero)) && opcional(ehTexto)(e.parCom));
const ehPlano = (p) => ehObjeto(p) && Object.hasOwn(DIVISOES, p.divisao)
    && ehListaDe((d) => Number.isInteger(d) && d >= 0 && d <= 6)(p.dias) && p.dias.length > 0;

const ehMedida = (m) => ehObjeto(m) && ehDia(m.dia) && ehNumero(m.valor);
const ehMedidas = (m) => ehObjeto(m) && Object.entries(m).every(([chave, registros]) => Object.hasOwn(MEDIDAS_DO_CORPO, chave) && ehListaDe(ehMedida)(registros));

// `opcional` marca o que perfis de versões anteriores podem não ter.
const CAMPOS = {
    metaProteina: ehNumero,
    metaCarbo: ehNumero,
    metaGordura: ehNumero,
    metaAgua: ehNumero,
    nivel: ehNumero,
    xp: ehNumero,
    xpTotal: ehNumero,
    streak: ehNumero,
    water: ehNumero,
    updatedAt: ehDia,
    questStatus: (q) => Array.isArray(q) && q.length === MISSOES.length,
    refeicoes: ehListaDe(ehRefeicao),
    peso: opcional(ouNulo(ehNumero)),
    escudos: opcional(ehNumero),
    escudoUsadoEm: opcional(ouNulo(ehDia)),
    limitacoes: opcional(ehListaDe((l) => Object.hasOwn(EXIGENCIAS, l))),
    refeicoesPagas: opcional(ehListaDe(ehTexto)),
    meusAlimentos: opcional(ehListaDe(ehAlimentoCriado)),
    ultimoDiaAtivo: opcional(ouNulo(ehDia)),
    capitulos: opcional(ehNumero),
    rankMinimo: opcional((r) => posicaoDoRank(r) >= 0),
    goles: opcional(ehListaDe(ehGole)),
    dias: opcional(ehListaDe(ehDiaAnterior)),
    plano: opcional(ouNulo(ehPlano)),
    seriesDePorte: opcional(ehNumero),
    porteDesde: opcional(ehDia),
    medidas: opcional(ehMedidas),
    maiorDeIdade: opcional(ehSimOuNao),
    comTecnicas: opcional(ehSimOuNao),
    semRir: opcional(ehSimOuNao),
    semSugestoes: opcional(ehSimOuNao),
    contarBebidas: opcional(ehSimOuNao),
    diaXpTreino: opcional(ehDia),
    equipamentos: opcional(ehListaDe(ehTexto)),
    faltou: opcional(ehSimOuNao),
    iniciante: opcional(ehSimOuNao),
    modoMinimo: opcional(ehSimOuNao),
    sugestaoPausadaAte: opcional(ehDia),
    focos: opcional(ehListaDe((f) => Object.hasOwn(FOCOS, f))),
    treinos: opcional(ehListaDe(ehTreino)),
    treinoAtual: opcional(ouNulo(ehTreinoAtual)),
    modelos: opcional((m) => ehObjeto(m) && Object.values(m).every(ehModelo)),
};

function perfilValido(perfil, nome) {
    if (!ehObjeto(perfil) || !nome || perfil.nome !== nome) return false;
    if (!perfil.onboardingCompleted) return true; // cadastro pela metade: o app pede o resto
    return Object.entries(CAMPOS).every(([campo, valido]) => valido(perfil[campo]));
}

/** Confere o texto de um arquivo antes de trocar os dados. Devolve { erro } ou { usuarios, exportadoEm }. */
export function lerBackup(texto) {
    let dados;
    try {
        dados = JSON.parse(texto);
    } catch {
        return { erro: 'Este arquivo não é um backup do Shape Hero.' };
    }
    if (!ehObjeto(dados) || dados.app !== BACKUP_APP || !ehObjeto(dados.usuarios)) {
        return { erro: 'Este arquivo não é um backup do Shape Hero.' };
    }
    if (dados.versao !== BACKUP_VERSAO) {
        return { erro: 'Este backup é de outra versão do app. Atualize o app e tente de novo.' };
    }
    const perfis = Object.entries(dados.usuarios);
    if (!perfis.length || !ehDia(dados.exportadoEm) || !perfis.every(([nome, p]) => perfilValido(p, nome))) {
        return { erro: 'O backup está vazio ou danificado. Nada foi alterado.' };
    }
    return { usuarios: dados.usuarios, exportadoEm: dados.exportadoEm };
}
