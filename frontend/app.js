import {
    REFEICOES_COM_XP,
    arredondar,
    bateuMeta,
    calcularKcal,
    calcularMetas,
    desfazerAgua,
    diaLocal,
    formatarNumero,
    getComboMultiplier,
    getForma,
    getTitulo,
    lerBackup,
    migrarUsuario,
    montarBackup,
    rankDoUsuario,
    registrarAgua,
    registrarRefeicao,
    somarMacro,
    validarRefeicao,
    virarDia,
} from './regras.js';
import { $, criar, encher, icone, showScreen, showToast } from './tela.js';
import { guardarDesenhos } from './tela-biblioteca.js';
import { iniciarEditor } from './tela-editor.js';
import { desenharEvolucao, iniciarTelaDeEvolucao } from './tela-evolucao.js';
import { desenharHerois, desenharRetratos, entrarEmCena, iniciarHeroi, limparEscolha } from './tela-heroi.js';
import { abrirTreino, desenharInicio, iniciarTelaDeTreino, perfilDoCadastro, planoDoCadastro } from './tela-treino.js';

const DB = {
    getUser(nome) {
        const users = DB.getTodos();
        return users[nome] || null;
    },
    saveUser(user) {
        const users = DB.getTodos();
        users[user.nome] = user;
        localStorage.setItem('esh_users', JSON.stringify(users));
    },
    getTodos() {
        return JSON.parse(localStorage.getItem('esh_users') || '{}');
    },
    trocarTodos(users) {
        localStorage.setItem('esh_users', JSON.stringify(users));
        localStorage.removeItem('esh_perfil_aberto');
    },
    // Perfil que abre direto, sem digitar o nome de novo.
    getPerfilAberto() {
        return localStorage.getItem('esh_perfil_aberto');
    },
    setPerfilAberto(nome) {
        if (nome) localStorage.setItem('esh_perfil_aberto', nome);
        else localStorage.removeItem('esh_perfil_aberto');
    },
};

let currentUser = null;
let selectedGoalType = null;
let selectedDuration = null;
let selectedGoal = null;
let selectedEquipments = [];
let currentStep = 1;

let deferredPrompt = null;

// O Chrome avisa quando dá para instalar. O botão fica em Ajustes, sem interromper.
window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    $('btn-install').hidden = false;
});
$('btn-install').addEventListener('click', () => {
    deferredPrompt?.prompt();
    deferredPrompt = null;
    $('btn-install').hidden = true;
    $('settings-modal').close();
});

function abrirAba(nome) {
    document.querySelectorAll('.aba').forEach((el) => el.classList.toggle('ativa', el.id === `aba-${nome}`));
    document.querySelectorAll('.nav button').forEach((el) => {
        if (el.dataset.aba === nome) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
    entrarEmCena(nome);
}

document.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-aba]');
    if (!botao) return;
    limparEscolha();
    abrirAba(botao.dataset.aba);
});

/** Marca como escolhidas as opções que passam no teste. */
function marcar(seletor, teste) {
    document.querySelectorAll(seletor).forEach((el) => el.setAttribute('aria-pressed', String(teste(el.dataset))));
}

function setOnboardingStep(step) {
    currentStep = step;
    if (currentUser) {
        currentUser.currentStep = step;
        DB.saveUser(currentUser);
    }
    document.querySelectorAll('.onboarding-step').forEach(el => el.classList.toggle('active', el.id === `onboarding-step-${step}`));
    document.querySelectorAll('.progress-step').forEach(stepEl => {
        const number = Number(stepEl.dataset.step);
        stepEl.classList.toggle('ok', number <= step);
    });
    if (step === 3) updateSummaryCard();
    if (step === 5) perfilDoCadastro.abrir(currentUser);
    if (step === 6) planoDoCadastro.abrir(currentUser?.plano);
}

function updateSummaryCard() {
    const summary = $('summary-text');
    if (!selectedDuration) {
        summary.textContent = '';
        return;
    }
    const goalName = {
        perder: 'Cut Radical',
        manter: 'Estabilidade',
        ganhar: 'Ganho de Força',
    }[selectedGoalType] || 'Objetivo';
    summary.textContent = `${goalName} em ${{ short: '1 a 3 meses', medium: '3 a 6 meses', long: '6 meses ou mais' }[selectedDuration]}.`;
}

function restoreOnboardingUI() {
    if (!currentUser) return;
    selectedGoalType = currentUser.goalType || null;
    selectedDuration = currentUser.duration || null;
    selectedEquipments = currentUser.equipamentos || [];
    selectedGoal = currentUser.objetivo || null;

    marcar('.goal-option', (d) => d.goaltype === selectedGoalType);
    if (currentUser.peso) {
        $('input-peso').value = currentUser.peso;
    }
    if (currentUser.altura) {
        $('input-altura').value = currentUser.altura;
    }
    marcar('.duration-option', (d) => d.duration === selectedDuration);
    marcar('.equip-option', (d) => selectedEquipments.includes(d.equip));
}

$('btn-login').addEventListener('click', () => {
    const nome = $('login-nome').value.trim();
    if (!nome) return showToast('Digite seu nome.');

    const user = DB.getUser(nome);
    if (user) {
        currentUser = user;
        if (currentUser.onboardingCompleted) {
            entrarNoPainel();
            showToast(`Bem-vindo de volta, ${user.nome}!`);
        } else {
            currentUser = {
                ...currentUser,
                nome,
                onboardingCompleted: false,
                currentStep: currentUser.currentStep || 1,
            };
            restoreOnboardingUI();
            setOnboardingStep(currentUser.currentStep);
            showScreen('onboarding');
        }
    } else {
        currentUser = { nome, onboardingCompleted: false, currentStep: 1 };
        resetOnboarding();
        showScreen('onboarding');
    }
});

/** Abre o painel do currentUser e lembra dele para a próxima vez. */
function entrarNoPainel() {
    currentUser = migrarUsuario(currentUser, diaLocal());
    atualizarDia();
    DB.saveUser(currentUser);
    DB.setPerfilAberto(currentUser.nome);
    initDashboard();
    showScreen('dashboard');
    abrirAba('inicio');
    // Pede ao navegador para não apagar os dados quando faltar espaço.
    navigator.storage?.persist?.();
}

$('login-nome').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('btn-login').click();
});

function resetOnboarding() {
    selectedGoalType = null;
    selectedDuration = null;
    selectedGoal = null;
    selectedEquipments = [];
    currentStep = 1;
    $('input-peso').value = '';
    $('input-altura').value = '';
    marcar('.opcao', () => false);
    setOnboardingStep(1);
}


$('btn-step1-next').addEventListener('click', () => {
    if (!selectedGoalType) return showToast('Escolha um objetivo para continuar.');
    currentUser.goalType = selectedGoalType;
    currentUser.currentStep = 2;
    DB.saveUser(currentUser);
    setOnboardingStep(2);
});

$('btn-step2-next').addEventListener('click', () => {
    const peso = parseFloat($('input-peso').value);
    const altura = parseFloat($('input-altura').value);
    if (!peso || peso <= 0) return showToast('Insira um peso válido.');
    if (!altura || altura <= 0) return showToast('Insira uma altura válida.');
    currentUser.peso = peso;
    currentUser.altura = altura;
    currentUser.currentStep = 3;
    DB.saveUser(currentUser);
    setOnboardingStep(3);
});

$('btn-step3-next').addEventListener('click', () => {
    if (!selectedDuration) return showToast('Escolha um prazo para continuar.');
    selectedGoal = resolveGoalNumber(selectedGoalType, selectedDuration);
    currentUser.duration = selectedDuration;
    currentUser.objetivo = selectedGoal;
    currentUser.currentStep = 4;
    DB.saveUser(currentUser);
    setOnboardingStep(4);
});

$('goal-grid').addEventListener('click', (e) => {
    const option = e.target.closest('.goal-option');
    if (!option) return;
    selectedGoalType = option.dataset.goaltype;
    marcar('.goal-option', (d) => d.goaltype === selectedGoalType);
    currentUser.goalType = selectedGoalType;
    DB.saveUser(currentUser);
});

$('duration-grid').addEventListener('click', (e) => {
    const option = e.target.closest('.duration-option');
    if (!option) return;
    selectedDuration = option.dataset.duration;
    marcar('.duration-option', (d) => d.duration === selectedDuration);
    currentUser.duration = selectedDuration;
    updateSummaryCard();
    DB.saveUser(currentUser);
});

function resolveGoalNumber(type, duration) {
    const map = {
        perder: { short: 1, medium: 2, long: 3 },
        ganhar: { short: 7, medium: 6, long: 5 },
    };
    return map[type]?.[duration] ?? 4;
}

$('equip-grid').addEventListener('click', (e) => {
    const option = e.target.closest('.equip-option');
    if (!option) return;
    const equip = option.dataset.equip;
    if (equip === 'Nenhum') {
        selectedEquipments = ['Nenhum'];
    } else if (selectedEquipments.includes(equip)) {
        selectedEquipments = selectedEquipments.filter(e => e !== equip);
    } else {
        selectedEquipments = [...selectedEquipments.filter(e => e !== 'Nenhum'), equip];
    }
    marcar('.equip-option', (d) => selectedEquipments.includes(d.equip));
});

$('btn-step4-next').addEventListener('click', () => {
    if (selectedEquipments.length === 0) return showToast('Selecione ao menos um equipamento.');
    currentUser.equipamentos = selectedEquipments;
    setOnboardingStep(5);
});

$('btn-step5-next').addEventListener('click', () => {
    const perfil = perfilDoCadastro.ler();
    if (!perfil) return showToast('Escolha uma das duas opções.');
    Object.assign(currentUser, perfil);
    setOnboardingStep(6);
});

$('btn-step6-finish').addEventListener('click', () => {
    const plano = planoDoCadastro.ler();
    if (!plano) return showToast('Escolha ao menos um dia de treino.');
    if (!selectedGoal) selectedGoal = 4;

    const metas = calcularMetas(currentUser.peso, selectedGoal);
    currentUser = {
        ...currentUser,
        ...metas,
        objetivo: selectedGoal,
        goalType: selectedGoalType,
        duration: selectedDuration || 'medium',
        equipamentos: selectedEquipments,
        nivel: 1,
        xp: 0,
        xpTotal: 0,
        streak: 0,
        water: 0,
        goles: [],
        plano,
        treinoAtual: null,
        treinos: [],
        dias: [],
        capitulos: 0,
        modoMinimo: false,
        modelos: {},
        refeicoes: [],
        questStatus: [false, false, false, false],
        ultimoDiaAtivo: null,
        rankMinimo: 'E-Rank',
        onboardingCompleted: true,
        currentStep: 7,
        updatedAt: diaLocal(),
    };
    entrarNoPainel();
    showToast('Treinos montados. É só começar.');
});

/** Vira o dia se a data mudou. Devolve true quando houve mudança. */
function atualizarDia() {
    const atualizado = virarDia(currentUser, diaLocal());
    if (atualizado === currentUser) return false;
    currentUser = atualizado;
    DB.saveUser(currentUser);
    return true;
}

// O app pode ficar aberto de um dia para o outro: confere ao voltar para ele e a cada minuto.
function conferirViradaDoDia() {
    if (!currentUser?.onboardingCompleted) return;
    if (atualizarDia()) initDashboard();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) conferirViradaDoDia(); });
setInterval(conferirViradaDoDia, 60_000);

function initDashboard() {
    if (!currentUser) return;
    const rankLabel = rankDoUsuario(currentUser);
    const forma = getForma(currentUser.streak);
    const titulo = getTitulo(rankLabel, forma);

    // Salvar no currentUser para persistência
    currentUser.rank = rankLabel;
    currentUser.forma = forma;
    currentUser.titulo = titulo;

    $('header-data').textContent = dataPorExtenso();
    $('header-rank').textContent = `Rank ${rankLabel.replace('-Rank', '')}`;
    $('header-name').textContent = currentUser.nome;
    $('header-level').textContent = currentUser.nivel;
    $('xp-text').textContent = `${currentUser.xp}/100 XP`;
    encher($('xp-progress'), currentUser.xp / 100);

    const { streak } = currentUser;
    const bonus = Math.round((getComboMultiplier(streak) - 1) * 100);
    $('streak-text').textContent = streak === 0 ? 'Comece hoje' : `${streak} ${streak === 1 ? 'dia seguido' : 'dias seguidos'}`;
    $('streak-bonus').textContent = bonus ? `+${bonus}% XP` : '';
    $('titulo-text').textContent = `${titulo}, forma ${forma}.`;
    $('heroi-rank').textContent = `Rank ${rankLabel.replace('-Rank', '')}, nível ${currentUser.nivel}`;
    $('heroi-titulo').textContent = titulo;

    desenharInicio();
    renderNutricao();
    renderAgua();
    desenharEvolucao();
    desenharHerois();
}

function dataPorExtenso() {
    const texto = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).replace('-feira', '');
    return texto[0].toUpperCase() + texto.slice(1);
}

function linhaDeMacro(nome, total, meta) {
    const passou = arredondar(total) > arredondar(meta);
    const cheia = criar('i');
    const barra = criar('div', { classe: 'barra' }, cheia);
    encher(cheia, total / meta);
    const linha = criar('div', { classe: 'macro' },
        criar('div', { classe: 'lado' },
            criar('span', { texto: nome }),
            criar('span', { classe: 'num' },
                criar('b', { texto: formatarNumero(total) }),
                criar('small', { texto: ` / ${formatarNumero(meta)} g` }),
            ),
        ),
        barra,
    );
    if (passou) {
        // Passar da meta é informação, não alerta.
        const marca = criar('span', { classe: 'marca-meta' });
        marca.style.left = `${(meta / total) * 100}%`;
        barra.append(marca);
        linha.append(criar('small', { texto: `Meta batida, ${formatarNumero(total - meta)} g a mais. Sem problema.` }));
    }
    return linha;
}

function renderNutricao() {
    const { refeicoes, metaProteina, metaCarbo, metaGordura } = currentUser;
    const kcal = refeicoes.reduce((soma, refeicao) => soma + calcularKcal(refeicao), 0);
    const metaKcal = calcularKcal({ prot: metaProteina, carbo: metaCarbo, gordura: metaGordura });
    $('kcal-total').textContent = kcal.toLocaleString('pt-BR');
    $('kcal-meta').textContent = `/ ${metaKcal.toLocaleString('pt-BR')} kcal`;
    $('macros').replaceChildren(
        linhaDeMacro('Proteína', somarMacro(refeicoes, 'prot'), metaProteina),
        linhaDeMacro('Carbo', somarMacro(refeicoes, 'carbo'), metaCarbo),
        linhaDeMacro('Gordura', somarMacro(refeicoes, 'gordura'), metaGordura),
    );
    renderDiasAnteriores();
    if (!refeicoes.length) {
        $('meals-list').replaceChildren(criar('li', { classe: 'linha', texto: 'Nenhuma refeição registrada hoje.' }));
        return;
    }
    $('meals-list').replaceChildren(...refeicoes.map((r) => criar('li', { classe: 'linha' },
        criar('span', {},
            criar('b', { texto: r.nome }),
            criar('small', { texto: `P ${formatarNumero(r.prot)}  C ${formatarNumero(r.carbo)}  G ${formatarNumero(r.gordura)}` }),
        ),
        criar('span', { classe: 'num', texto: `${calcularKcal(r)} kcal` }),
    )));
}

const DIAS_NA_LISTA = 14;

function renderDiasAnteriores() {
    const dias = currentUser.dias.slice(-DIAS_NA_LISTA).reverse();
    $('dias-bloco').hidden = !dias.length;
    $('dias-lista').replaceChildren(...dias.map(({ dia, refeicoes, water }) => {
        const kcal = refeicoes.reduce((soma, r) => soma + calcularKcal(r), 0);
        const [, mes, d] = dia.split('-');
        return criar('li', {}, criar('details', {},
            criar('summary', {},
                criar('span', {}, `${d}/${mes}`, criar('small', { texto: `Proteína ${formatarNumero(somarMacro(refeicoes, 'prot'))} g, água ${formatarNumero(water)} L` })),
                criar('span', { classe: 'num', texto: `${kcal.toLocaleString('pt-BR')} kcal` }),
            ),
            ...(refeicoes.length ? refeicoes.map((r) => criar('div', { classe: 'feito-linha' },
                criar('b', { texto: r.nome }),
                criar('span', { classe: 'num', texto: `${calcularKcal(r)} kcal` }),
            )) : [criar('p', { texto: 'Só água neste dia.' })]),
        ));
    }));
}

function renderAgua() {
    const { water, metaAgua, goles } = currentUser;
    const batida = bateuMeta(water, metaAgua);
    $('agua-total').textContent = `${formatarNumero(water)} L`;
    $('agua-meta').textContent = `de ${formatarNumero(metaAgua)} L`;
    $('agua-falta').textContent = batida ? 'Meta de hoje batida.' : `Faltam ${formatarNumero(metaAgua - water)} L para a meta.`;
    $('agua-nivel').style.transform = `scaleY(${Math.min(water / metaAgua, 1)})`;
    $('btn-undo-water').hidden = !goles.length;
    $('goles').replaceChildren(...(goles.length
        ? [...goles].reverse().map((g) => criar('li', { classe: 'linha' },
            criar('span', { classe: 'num', texto: g.hora }),
            criar('b', { classe: 'num', texto: `${g.litros * 1000} ml` }),
        ))
        : [criar('li', { classe: 'linha', texto: 'Nada registrado ainda.' })]));
}

/** Salva o resultado de um registro, atualiza a tela e comemora só o XP que foi somado. */
function aplicarRegistro({ usuario, concluidas }, mensagem) {
    const nivelAntes = currentUser.nivel;
    const rankAntes = rankDoUsuario(currentUser);
    currentUser = usuario;
    DB.saveUser(currentUser);
    initDashboard();
    const rank = rankDoUsuario(currentUser);
    const subiuDeRank = () => showConquista(`Rank ${rank.replace('-Rank', '')}`, 'Você subiu de rank. E rank não se perde.');
    const fechouCapitulo = concluidas.some((missao) => missao.id === 'capitulo');
    // Uma comemoração por vez: o capítulo primeiro, o rank quando ele fecha.
    if (fechouCapitulo) showCapitulo(rank !== rankAntes ? subiuDeRank : null);
    else if (rank !== rankAntes) subiuDeRank();
    // Um aviso só, com uma linha por ganho.
    const linhas = concluidas.filter((missao) => missao.ganho > 0).map((missao) => `${missao.nome}: +${missao.ganho} XP`);
    // Nível sobe quase todo dia: vira aviso, e a tela cheia fica para rank e treino completo.
    if (currentUser.nivel > nivelAntes) linhas.push(`Você chegou ao nível ${currentUser.nivel}!`);
    if (mensagem) linhas.unshift(mensagem);
    if (linhas.length) showToast(linhas.join('\n'));
}

$('btn-add-meal').addEventListener('click', () => {
    $('meal-name').value = '';
    $('meal-prot').value = '';
    $('meal-carb').value = '';
    $('meal-fat').value = '';
    $('preview-cal').textContent = '0 kcal';
    showMealError('');
    $('meal-modal').showModal();
});

$('btn-close-modal').addEventListener('click', () => $('meal-modal').close());
$('meal-modal').addEventListener('click', (e) => { if (e.target === $('meal-modal')) $('meal-modal').close(); });

['meal-prot', 'meal-carb', 'meal-fat'].forEach(id => {
    $(id).addEventListener('input', () => {
        const kcal = calcularKcal({
            prot: Number($('meal-prot').value),
            carbo: Number($('meal-carb').value),
            gordura: Number($('meal-fat').value),
        });
        $('preview-cal').textContent = `${kcal} kcal`;
    });
});

/** Campo vazio vale 0; texto que não é número vira NaN e é recusado na validação. */
function lerMacro(id) {
    const campo = $(id);
    if (campo.validity.badInput) return NaN;
    return campo.value === '' ? 0 : Number(campo.value);
}

$('btn-save-meal').addEventListener('click', () => {
    const { erro, refeicao } = validarRefeicao({
        nome: $('meal-name').value,
        prot: lerMacro('meal-prot'),
        carbo: lerMacro('meal-carb'),
        gordura: lerMacro('meal-fat'),
    });
    if (erro) return showMealError(erro);

    const resultado = registrarRefeicao(currentUser, refeicao, diaLocal());
    $('meal-modal').close();
    aplicarRegistro(resultado, resultado.ganho
        ? `Refeição salva: +${resultado.ganho} XP`
        : `Refeição salva. O XP de refeição vai até a ${REFEICOES_COM_XP}ª do dia.`);
});

document.querySelectorAll('[data-litros]').forEach((botao) => {
    botao.addEventListener('click', () => {
        const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        aplicarRegistro(registrarAgua(currentUser, Number(botao.dataset.litros), diaLocal(), hora));
    });
});

$('btn-undo-water').addEventListener('click', () => {
    atualizarDia();
    currentUser = desfazerAgua(currentUser);
    DB.saveUser(currentUser);
    initDashboard();
});

// O aviso fica dentro da janela: um toast apareceria atrás dela.
function showMealError(mensagem) {
    $('meal-error').textContent = mensagem;
}

let depoisDoCapitulo = null;

function showCapitulo(depois) {
    depoisDoCapitulo = depois;
    $('capitulo-fim-title').textContent = `Capítulo ${currentUser.capitulos} completo`;
    $('capitulo-fim-text').textContent = 'As três missões de hoje. Toque para fechar.';
    $('capitulo-modal').showModal();
    playPowerSound();
}

$('btn-close-capitulo').addEventListener('click', () => $('capitulo-modal').close());
$('capitulo-modal').addEventListener('close', () => {
    depoisDoCapitulo?.();
    depoisDoCapitulo = null;
});

function showConquista(titulo, texto) {
    $('levelup-title').textContent = titulo;
    $('levelup-text').textContent = texto;
    if (!$('levelup-modal').open) $('levelup-modal').showModal();
    playPowerSound();
}

$('btn-close-levelup').addEventListener('click', () => $('levelup-modal').close());
$('btn-open-settings').addEventListener('click', () => $('settings-modal').showModal());
$('btn-close-settings').addEventListener('click', () => $('settings-modal').close());
$('settings-modal').addEventListener('click', (e) => { if (e.target === $('settings-modal')) $('settings-modal').close(); });

$('btn-export').addEventListener('click', () => {
    const hoje = diaLocal();
    const arquivo = new Blob([JSON.stringify(montarBackup(DB.getTodos(), hoje), null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(arquivo);
    link.download = `shape-hero-backup-${hoje}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    $('settings-modal').close();
    showToast('Backup gerado. Guarde uma cópia fora do celular.');
});

// O mesmo seletor de arquivo serve à tela de entrada e aos ajustes.
$('btn-import').addEventListener('click', () => $('import-file').click());
$('btn-import-login').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async (e) => {
    const [arquivo] = e.target.files;
    if (!arquivo) return;
    const { erro, usuarios, exportadoEm } = lerBackup(await arquivo.text());
    e.target.value = ''; // permite escolher o mesmo arquivo de novo
    if ($('settings-modal').open) $('settings-modal').close();
    if (erro) return showToast(erro);

    const nomes = Object.keys(usuarios);
    const data = exportadoEm.split('-').reverse().join('/');
    const temDados = Object.keys(DB.getTodos()).length > 0;
    if (temDados && !confirm(`Restaurar o backup de ${data} (${nomes.join(', ')})?\n\nTudo o que está salvo neste aparelho será substituído.`)) return;

    DB.trocarTodos(usuarios);
    currentUser = null;
    if (nomes.length === 1 && usuarios[nomes[0]].onboardingCompleted) abrirPerfilSalvo(nomes[0]);
    else showScreen('login');
    showToast('Backup restaurado!');
});

$('btn-logout').addEventListener('click', () => {
    $('settings-modal').close();
    currentUser = null;
    DB.setPerfilAberto(null);
    showScreen('login');
    showToast('Escolha ou crie um perfil.');
});

function playPowerSound() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(520, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        oscillator.frequency.exponentialRampToValueAtTime(720, audioCtx.currentTime + 0.12);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);
        oscillator.stop(audioCtx.currentTime + 0.18);
    } catch (error) {
        // Falha silenciosa se áudio não estiver disponível
    }
}

function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' })
            .then(() => console.log('Service Worker registrado.'))
            .catch(() => console.warn('Falha ao registrar Service Worker.'));
    }
}

function abrirPerfilSalvo(nome) {
    const salvo = nome && DB.getUser(nome);
    if (!salvo?.onboardingCompleted) return false;
    currentUser = salvo;
    entrarNoPainel();
    // Treino em andamento volta direto para a lista de séries.
    if (currentUser.treinoAtual) abrirTreino();
    return true;
}

/** Guarda uma mudança que não rende XP e redesenha. */
function salvarMudanca(usuario) {
    currentUser = usuario;
    DB.saveUser(currentUser);
    initDashboard();
}

iniciarHeroi({ usuario: () => currentUser, salvar: salvarMudanca });
desenharRetratos();
iniciarEditor({ usuario: () => currentUser, salvar: salvarMudanca });
iniciarTelaDeEvolucao({ usuario: () => currentUser, salvar: salvarMudanca });
iniciarTelaDeTreino({ usuario: () => currentUser, salvar: salvarMudanca, registrar: aplicarRegistro });

document.querySelectorAll('dialog [data-fechar]').forEach((botao) => {
    botao.addEventListener('click', () => botao.closest('dialog').close());
});

registerServiceWorker();
// Depois que a tela já abriu, para não disputar a internet com ela.
setTimeout(guardarDesenhos, 4000);
if (!abrirPerfilSalvo(DB.getPerfilAberto())) showScreen('login');
