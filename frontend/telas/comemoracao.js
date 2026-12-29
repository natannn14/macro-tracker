// Registros que rendem XP: salvar, avisar o que foi ganho e comemorar.
import { salvar, usuario } from '../dados/estado.js';
import { diaLocal } from '../regras/datas.js';
import { dadosDoExercicio } from '../regras/exercicios.js';
import { juntar } from '../regras/limitacoes.js';
import { REGIOES, porteDoHeroi, regioesQueCresceram } from '../regras/porte.js';
import { rankDoUsuario } from '../regras/progresso.js';
import { $, avisar } from './base.js';
import { nomeDoRank } from './formatos.js';

/** Salva o resultado de um registro e comemora só o XP que foi mesmo somado. `desfazer` põe o botão no aviso. */
export function registrar({ usuario: novo, concluidas }, mensagem, desfazer) {
    const antes = usuario();
    salvar(novo);

    const rank = rankDoUsuario(novo);
    const subiuDeRank = rank !== rankDoUsuario(antes);
    const comemorarRank = () => mostrarConquista(nomeDoRank(rank), 'Você subiu de rank. E rank não se perde.');
    // Uma comemoração por vez: o capítulo primeiro, o rank quando ele fecha.
    if (concluidas.some((missao) => missao.id === 'capitulo')) mostrarCapitulo(novo.capitulos, subiuDeRank ? comemorarRank : null);
    else if (subiuDeRank) comemorarRank();

    // Um aviso só, com uma linha por ganho.
    const linhas = concluidas.filter((missao) => missao.ganho > 0).map((missao) => `${missao.nome}: +${missao.ganho} XP`);
    // Nível sobe quase todo dia: vira aviso, e a tela cheia fica para rank, capítulo e treino completo.
    if (novo.nivel > antes.nivel) linhas.push(`Você chegou ao nível ${novo.nivel}!`);
    const cresceram = regioesCrescidas(antes, novo);
    if (cresceram) linhas.push(`Seu herói cresceu: ${cresceram}!`);
    if (novo.escudos > antes.escudos) linhas.push('Você ganhou um escudo: ele segura a sequência numa falta.');
    if (mensagem) linhas.unshift(mensagem);
    if (linhas.length) avisar(linhas.join('\n'), desfazer);
}

/** 'peito e braços', quando o registro fez alguma região subir de porte; senão, ''. */
function regioesCrescidas(antes, depois) {
    if (antes.treinos === depois.treinos) return '';
    const porte = (u) => porteDoHeroi(u, diaLocal(), (nome) => dadosDoExercicio(nome).grupo);
    return juntar(regioesQueCresceram(porte(antes), porte(depois)).map((r) => REGIOES[r].nome.toLowerCase()));
}

let depoisDoCapitulo = null;

function mostrarCapitulo(numero, depois) {
    depoisDoCapitulo = depois;
    $('capitulo-fim-title').textContent = `Capítulo ${numero} completo`;
    $('capitulo-modal').showModal();
    tocarSom();
}

$('capitulo-modal').addEventListener('close', () => {
    depoisDoCapitulo?.();
    depoisDoCapitulo = null;
});

function mostrarConquista(titulo, texto) {
    $('levelup-title').textContent = titulo;
    $('levelup-text').textContent = texto;
    $('levelup-modal').showModal();
    tocarSom();
}

/** Nota curta que sobe. Sem áudio disponível, segue em silêncio. */
function tocarSom() {
    try {
        const audio = new AudioContext();
        const nota = audio.createOscillator();
        const volume = audio.createGain();
        const agora = audio.currentTime;
        nota.type = 'triangle';
        nota.frequency.setValueAtTime(520, agora);
        nota.frequency.exponentialRampToValueAtTime(720, agora + 0.12);
        volume.gain.setValueAtTime(0.08, agora);
        volume.gain.exponentialRampToValueAtTime(0.001, agora + 0.18);
        nota.connect(volume).connect(audio.destination);
        nota.onended = () => audio.close();
        nota.start();
        nota.stop(agora + 0.18);
    } catch { /* o som é só um extra */ }
}
