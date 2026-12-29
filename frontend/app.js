import {
    MISSOES,
    arredondar,
    calcularMetas,
    diaLocal,
    getComboMultiplier,
    getForma,
    getRank,
    getTitulo,
    migrarUsuario,
    registrarAgua,
    registrarRefeicao,
    somarMacro,
    validarRefeicao,
    virarDia,
} from './regras.js';

const DB = {
    getUser(nome) {
        const users = JSON.parse(localStorage.getItem('esh_users') || '{}');
        return users[nome] || null;
    },
    saveUser(user) {
        const users = JSON.parse(localStorage.getItem('esh_users') || '{}');
        users[user.nome] = user;
        localStorage.setItem('esh_users', JSON.stringify(users));
    },
};

let currentUser = null;
let selectedGoalType = null;
let selectedDuration = null;
let selectedGoal = null;
let selectedEquipments = [];
let currentStep = 1;

const $ = (id) => document.getElementById(id);
const screens = {
    login: $('screen-login'),
    onboarding: $('screen-onboarding'),
    dashboard: $('screen-dashboard'),
};
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    showToast('Instalação disponível! Adicione à tela inicial.', '📱');
});

function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
    window.scrollTo(0, 0);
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
        stepEl.classList.toggle('active', number === step);
        stepEl.classList.toggle('done', number < step);
    });
    if (step === 3) {
        updateSummaryCard();
    }
}

function updateSummaryCard() {
    const summary = $('summary-text');
    if (!selectedDuration) {
        summary.textContent = 'Escolha a duração para ver seus objetivos.';
        return;
    }
    const goalName = {
        perder: 'Cut Radical',
        manter: 'Estabilidade',
        ganhar: 'Ganho de Força',
    }[selectedGoalType] || 'Objetivo';
    summary.textContent = `Agora você segue ${goalName} com prazo ${selectedDuration.replace('short', '1-3 meses').replace('medium', '3-6 meses').replace('long', '6+ meses')}.`;
}

function restoreOnboardingUI() {
    if (!currentUser) return;
    selectedGoalType = currentUser.goalType || null;
    selectedDuration = currentUser.duration || null;
    selectedEquipments = currentUser.equipamentos || [];
    selectedGoal = currentUser.objetivo || null;

    if (selectedGoalType) {
        document.querySelectorAll('.goal-option').forEach(el => el.classList.toggle('selected', el.dataset.goaltype === selectedGoalType));
    }
    if (currentUser.peso) {
        $('input-peso').value = currentUser.peso;
    }
    if (currentUser.altura) {
        $('input-altura').value = currentUser.altura;
    }
    if (selectedDuration) {
        document.querySelectorAll('.duration-option').forEach(el => el.classList.toggle('selected', el.dataset.duration === selectedDuration));
    }
    if (selectedEquipments.length) {
        document.querySelectorAll('.equip-option').forEach(el => el.classList.toggle('selected', selectedEquipments.includes(el.dataset.equip)));
    }
}

$('btn-login').addEventListener('click', () => {
    const nome = $('login-nome').value.trim();
    if (!nome) return showToast('Digite um nome de usuário.', '⚠️');

    const user = DB.getUser(nome);
    if (user) {
        currentUser = user;
        if (currentUser.onboardingCompleted) {
            currentUser = migrarUsuario(currentUser, diaLocal());
            atualizarDia();
            DB.saveUser(currentUser);
            initDashboard();
            showScreen('dashboard');
            showToast(`Bem-vindo de volta, ${user.nome}!`, '👋');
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
    document.querySelectorAll('.goal-option,.duration-option,.equip-option').forEach(el => el.classList.remove('selected'));
    setOnboardingStep(1);
}


$('btn-step1-next').addEventListener('click', () => {
    if (!selectedGoalType) return showToast('Escolha uma classe de jornada antes de prosseguir.', '⚠️');
    currentUser.goalType = selectedGoalType;
    currentUser.currentStep = 2;
    DB.saveUser(currentUser);
    setOnboardingStep(2);
});

$('btn-step2-next').addEventListener('click', () => {
    const peso = parseFloat($('input-peso').value);
    const altura = parseFloat($('input-altura').value);
    if (!peso || peso <= 0) return showToast('Insira um peso válido.', '⚠️');
    if (!altura || altura <= 0) return showToast('Insira uma altura válida.', '⚠️');
    currentUser.peso = peso;
    currentUser.altura = altura;
    currentUser.currentStep = 3;
    DB.saveUser(currentUser);
    setOnboardingStep(3);
});

$('btn-step3-next').addEventListener('click', () => {
    if (!selectedDuration) return showToast('Escolha um prazo para continuar.', '⚠️');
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
    document.querySelectorAll('.goal-option').forEach(el => el.classList.remove('selected'));
    option.classList.add('selected');
    selectedGoalType = option.dataset.goaltype;
    currentUser.goalType = selectedGoalType;
    DB.saveUser(currentUser);
});

$('duration-grid').addEventListener('click', (e) => {
    const option = e.target.closest('.duration-option');
    if (!option) return;
    document.querySelectorAll('.duration-option').forEach(el => el.classList.remove('selected'));
    option.classList.add('selected');
    selectedDuration = option.dataset.duration;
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
        document.querySelectorAll('.equip-option').forEach(el => el.classList.toggle('selected', el.dataset.equip === 'Nenhum'));
        return;
    }
    selectedEquipments = selectedEquipments.filter(e => e !== 'Nenhum');
    document.querySelector('.equip-option[data-equip="Nenhum"]')?.classList.remove('selected');
    option.classList.toggle('selected');
    if (selectedEquipments.includes(equip)) {
        selectedEquipments = selectedEquipments.filter(e => e !== equip);
    } else {
        selectedEquipments.push(equip);
    }
}
);

$('btn-step4-finish').addEventListener('click', () => {
    if (!selectedGoal && !selectedGoalType) return showToast('Selecione um objetivo.', '⚠️');
    if (!selectedGoal) selectedGoal = 4;
    if (selectedEquipments.length === 0) return showToast('Selecione ao menos um equipamento.', '⚠️');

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
        refeicoes: [],
        questStatus: [false, false, false, false],
        ultimoDiaAtivo: null,
        onboardingCompleted: true,
        currentStep: 5,
        updatedAt: diaLocal(),
    };
    DB.saveUser(currentUser);
    initDashboard();
    showScreen('dashboard');
    showToast('Build criada! Hora de subir de nível.', '✅');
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
    const rankLabel = getRank(currentUser.xpTotal);
    const forma = getForma(currentUser.streak);
    const titulo = getTitulo(rankLabel, forma);

    // Salvar no currentUser para persistência
    currentUser.rank = rankLabel;
    currentUser.forma = forma;
    currentUser.titulo = titulo;

    $('header-name').textContent = currentUser.nome;
    $('header-level').textContent = `Nv. ${currentUser.nivel}`;
    $('header-rank').textContent = `${rankLabel} Hunter • ${forma}`;
    $('rank-title').textContent = titulo;
    $('rank-badge').textContent = forma;
    $('xp-text').textContent = `${currentUser.xp} / 100 XP`;
    $('xp-progress').style.width = `${currentUser.xp}%`;
    const prot = somarMacro(currentUser.refeicoes, 'prot');
    const carbo = somarMacro(currentUser.refeicoes, 'carbo');
    $('atk-value').textContent = `${prot}g / ${arredondar(currentUser.metaProteina)}g`;
    $('hp-value').textContent = `${carbo}g / ${arredondar(currentUser.metaCarbo)}g`;
    $('mp-value').textContent = `${currentUser.water}L / ${arredondar(currentUser.metaAgua)}L`;
    $('dex-value').textContent = `${currentUser.streak} dias`;
    $('dex-multiplier').textContent = `+${Math.round((getComboMultiplier(currentUser.streak) - 1) * 100)}% XP`;
    renderQuestList();
    $('quests-status').textContent = `${currentUser.questStatus.filter(Boolean).length}/4 concluídas`;
    updateProgressBar('atk-bar', prot / currentUser.metaProteina);
    updateProgressBar('hp-bar', carbo / currentUser.metaCarbo);
    updateProgressBar('mp-bar', currentUser.water / currentUser.metaAgua);
    renderMeals();
}

/** Cria um elemento. O texto entra como texto puro, nunca como HTML. */
function criar(tag, { classe, texto } = {}, ...filhos) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    el.append(...filhos);
    return el;
}

function updateProgressBar(id, ratio) {
    const pct = Math.min(ratio * 100, 100);
    $(id).style.width = `${pct}%`;
}

function renderQuestList() {
    $('quest-list').replaceChildren(...MISSOES.map((missao, i) => {
        const feita = currentUser.questStatus[i];
        return criar('div', { classe: 'quest-item' },
            criar('div', { classe: 'quest-content' },
                criar('span', { texto: missao.nome }),
                criar('small', { texto: missao.detalhe(currentUser) }),
            ),
            criar('span', {
                classe: `quest-action ${feita ? 'completed' : ''}`,
                texto: feita ? 'Concluída' : `+${missao.xp} XP`,
            }),
        );
    }));
}

function renderMeals() {
    const meals = currentUser.refeicoes;
    if (!meals.length) {
        $('meals-list').replaceChildren(criar('div', { classe: 'empty-meals' },
            criar('span', { texto: '🍽️' }),
            criar('p', { texto: 'Nenhuma refeição registrada hoje.' }),
            criar('small', { texto: 'Adicione macros para começar sua jornada.' }),
        ));
        return;
    }
    $('meals-list').replaceChildren(...meals.map((meal) => {
        const kcal = Math.round(meal.prot * 4 + meal.carbo * 4 + meal.gordura * 9);
        return criar('div', { classe: 'meal-card' },
            criar('div', {},
                criar('strong', { texto: meal.nome }),
                criar('p', { texto: `P: ${meal.prot.toFixed(1)}g • C: ${meal.carbo.toFixed(1)}g • G: ${meal.gordura.toFixed(1)}g` }),
            ),
            criar('span', { texto: `${kcal} kcal` }),
        );
    }));
}

/** Salva o resultado de um registro, atualiza a tela e comemora só o XP que foi somado. */
function aplicarRegistro({ usuario, concluidas }) {
    const nivelAntes = currentUser.nivel;
    currentUser = usuario;
    DB.saveUser(currentUser);
    initDashboard();
    if (currentUser.nivel > nivelAntes) showLevelUp(currentUser.nivel);
    if (concluidas.length) {
        const total = concluidas.reduce((soma, missao) => soma + missao.ganho, 0);
        const titulo = concluidas.length === 1 ? 'Missão concluída!' : `${concluidas.length} missões concluídas!`;
        showReward(titulo, concluidas.map((missao) => missao.nome).join(' • '), total);
    }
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
        const p = parseFloat($('meal-prot').value) || 0;
        const c = parseFloat($('meal-carb').value) || 0;
        const f = parseFloat($('meal-fat').value) || 0;
        $('preview-cal').textContent = `${Math.round((p * 4) + (c * 4) + (f * 9))} kcal`;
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
    aplicarRegistro(resultado);
    showToast(`+${resultado.ganho} XP por registrar refeição!`, '⚡');
});

$('btn-add-water').addEventListener('click', () => {
    aplicarRegistro(registrarAgua(currentUser, 0.5, diaLocal()));
    showToast('+0.5L adicionados à sua mana.', '💧');
});

// O aviso fica dentro da janela: um toast apareceria atrás dela.
function showMealError(mensagem) {
    $('meal-error').textContent = mensagem;
}

function showLevelUp(level) {
    $('levelup-message').textContent = `Você agora é Nível ${level}. Continue sua ascensão!`;
    $('levelup-modal').showModal();
    playPowerSound();
    triggerPowerUpEffect();
}

function showReward(title, description, xp) {
    $('reward-title').textContent = title;
    $('reward-description').textContent = description;
    $('reward-xp').textContent = `+${xp} XP`;
    $('reward-modal').showModal();
    playPowerSound();
    triggerPowerUpEffect();
}

$('btn-close-levelup').addEventListener('click', () => $('levelup-modal').close());
$('btn-close-reward').addEventListener('click', () => $('reward-modal').close());
$('btn-logout').addEventListener('click', () => {
    currentUser = null;
    showScreen('login');
    showToast('Sessão encerrada.', '🔒');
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

function triggerPowerUpEffect() {
    document.body.classList.add('power-up');
    setTimeout(() => document.body.classList.remove('power-up'), 900);
}

function showToast(message, icon = '✅') {
    const container = $('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.append(criar('span', { texto: icon }), criar('span', { texto: message }));
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 400);
    }, 2800);
}

function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' })
            .then(() => console.log('Service Worker registrado.'))
            .catch(() => console.warn('Falha ao registrar Service Worker.'));
    }
}

registerServiceWorker();
showScreen('login');
