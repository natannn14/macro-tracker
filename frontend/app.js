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

function calcularMetas(peso, opcao) {
    const metas = {
        1: { prot: 2.5, carbo: 1.5, gordura: 0.7 },
        2: { prot: 2.2, carbo: 2.5, gordura: 0.8 },
        3: { prot: 2.0, carbo: 3.0, gordura: 0.9 },
        4: { prot: 1.8, carbo: 3.5, gordura: 0.9 },
        5: { prot: 1.8, carbo: 4.5, gordura: 0.9 },
        6: { prot: 1.9, carbo: 5.5, gordura: 1.0 },
        7: { prot: 2.0, carbo: 6.5, gordura: 1.1 },
    };
    const m = metas[opcao];
    return {
        metaProteina: peso * m.prot,
        metaCarbo: peso * m.carbo,
        metaGordura: peso * m.gordura,
        metaAgua: Number((peso * 0.04).toFixed(2)),
    };
}

function getRank(xpTotal) {
    if (xpTotal >= 4200) return 'SS-Rank';
    if (xpTotal >= 2800) return 'S-Rank';
    if (xpTotal >= 1800) return 'A-Rank';
    if (xpTotal >= 1000) return 'B-Rank';
    if (xpTotal >= 500) return 'C-Rank';
    if (xpTotal >= 200) return 'D-Rank';
    return 'E-Rank';
}

function getForma(streak) {
    if (streak >= 21) return 'Deus';
    if (streak >= 14) return 'Lendário';
    if (streak >= 7) return 'Elite';
    if (streak >= 4) return 'Avançado';
    return 'Iniciante';
}

function getTitulo(rank, forma) {
    if (rank === 'SS-Rank' || forma === 'Deus') return 'Mestre do Shape';
    if (rank === 'S-Rank') return 'Senhor da Rotina';
    if (forma === 'Lendário') return 'Guardião da Consistência';
    if (forma === 'Elite') return 'Herói do Hábito';
    return 'Neófito';
}

function getComboMultiplier(streak) {
    if (streak >= 14) return 1.5;
    if (streak >= 7) return 1.25;
    if (streak >= 3) return 1.1;
    return 1.0;
}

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
    if (name === 'onboarding') {
        document.body.classList.add('onboarding-active');
    } else {
        document.body.classList.remove('onboarding-active');
    }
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
            refreshDailyQuests();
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
        proteinUnlocked: false,
        waterUnlocked: false,
        onboardingCompleted: true,
        currentStep: 5,
        updatedAt: new Date().toISOString().slice(0, 10),
    };
    DB.saveUser(currentUser);
    refreshDailyQuests();
    initDashboard();
    showScreen('dashboard');
    showToast('Build criada! Hora de subir de nível.', '✅');
});

function refreshDailyQuests() {
    if (!currentUser) return;
    const today = new Date().toISOString().slice(0, 10);
    if (currentUser.updatedAt !== today) {
        currentUser.questStatus = [false, false, false, false];
        currentUser.refeicoes = [];
        currentUser.water = 0;
        currentUser.proteinUnlocked = false;
        currentUser.waterUnlocked = false;
        currentUser.updatedAt = today;
        DB.saveUser(currentUser);
    }
}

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
    $('header-rank').textContent = `${rankLabel} Hunter • ${forma}${currentUser.premium ? ' • Passe S-Rank' : ''}`;
    $('rank-title').textContent = titulo;
    $('rank-badge').textContent = currentUser.premium ? 'Premium' : forma;
    $('xp-text').textContent = `${currentUser.xp} / 100 XP`;
    $('xp-progress').style.width = `${currentUser.xp}%`;
    $('atk-value').textContent = `${sumMacro('prot')}g / ${currentUser.metaProteina.toFixed(0)}g`;
    $('hp-value').textContent = `${sumMacro('carbo')}g / ${currentUser.metaCarbo.toFixed(0)}g`;
    $('mp-value').textContent = `${currentUser.water.toFixed(1)}L / ${currentUser.metaAgua.toFixed(1)}L`;
    $('dex-value').textContent = `${currentUser.streak} dias`;
    $('dex-multiplier').textContent = `+${Math.round((getComboMultiplier(currentUser.streak) - 1) * 100)}% XP`;
    $('quest-list').innerHTML = renderQuestList();
    $('quests-status').textContent = `${currentUser.questStatus.filter(Boolean).length}/4 concluídas`;
    updateProgressBar('atk-bar', sumMacro('prot') / currentUser.metaProteina);
    updateProgressBar('hp-bar', sumMacro('carbo') / currentUser.metaCarbo);
    updateProgressBar('mp-bar', currentUser.water / currentUser.metaAgua);
    renderMeals();
}

function sumMacro(key) {
    return (currentUser.refeicoes || []).reduce((sum, meal) => sum + (meal[key] || 0), 0);
}

function updateProgressBar(id, ratio) {
    const pct = Math.min(ratio * 100, 100);
    $(id).style.width = `${pct}%`;
}

function renderQuestList() {
    const quests = [
        {
            label: 'Bater meta de proteína',
            detail: `${currentUser.metaProteina.toFixed(0)}g`,
            check: () => sumMacro('prot') >= currentUser.metaProteina,
        },
        {
            label: 'Completar carbs diários',
            detail: `${currentUser.metaCarbo.toFixed(0)}g`,
            check: () => sumMacro('carbo') >= currentUser.metaCarbo,
        },
        {
            label: 'Hidratar o corpo',
            detail: `${currentUser.metaAgua.toFixed(1)}L`,
            check: () => currentUser.water >= currentUser.metaAgua,
        },
        {
            label: 'Manter streak diário',
            detail: 'Entrar no app hoje',
            check: () => currentUser.questStatus[3],
        },
    ];

    return quests.map((quest, index) => {
        const completed = currentUser.questStatus[index] || quest.check();
        return `
            <div class="quest-item">
                <div class="quest-content">
                    <span>${quest.label}</span>
                    <small>${quest.detail}</small>
                </div>
                <button class="quest-action ${completed ? 'completed' : ''}" onclick="completeQuest(${index})">
                    ${completed ? 'Concluído' : 'Marcar'}
                </button>
            </div>
        `;
    }).join('');
}

window.completeQuest = function (index) {
    if (!currentUser) return;
    const questChecks = [
        () => sumMacro('prot') >= currentUser.metaProteina,
        () => sumMacro('carbo') >= currentUser.metaCarbo,
        () => currentUser.water >= currentUser.metaAgua,
        () => currentUser.questStatus[3] || currentUser.refeicoes.length > 0,
    ];
    if (currentUser.questStatus[index]) return showToast('Quest já concluída.', '✨');
    if (!questChecks[index]()) return showToast('Ainda não atingiu os requisitos.', '⚠️');
    currentUser.questStatus[index] = true;
    const bonus = index === 3 ? 20 : 15;
    addXp(bonus);
    DB.saveUser(currentUser);
    initDashboard();
    showReward('Missão concluída!', `Você ganhou +${bonus} XP.`, bonus);
};

function addXp(amount) {
    const multiplier = getComboMultiplier(currentUser.streak);
    const earned = Math.round(amount * multiplier);
    currentUser.xp += earned;
    currentUser.xpTotal += earned;
    if (currentUser.xp >= 100) {
        const leveled = Math.floor(currentUser.xp / 100);
        currentUser.nivel += leveled;
        currentUser.xp %= 100;
        showLevelUp(currentUser.nivel);
    }
}

function checkGoalProgress() {
    if (!currentUser) return;
    if (!currentUser.proteinUnlocked && sumMacro('prot') >= currentUser.metaProteina) {
        currentUser.proteinUnlocked = true;
        showReward('Meta de Proteína!', 'Você bateu sua meta diária de proteína.', 14);
    }
    if (!currentUser.waterUnlocked && currentUser.water >= currentUser.metaAgua) {
        currentUser.waterUnlocked = true;
        showReward('Hidratação Completa!', 'Sua meta diária de água foi atingida.', 12);
    }
}

function renderMeals() {
    const list = $('meals-list');
    const meals = currentUser.refeicoes || [];
    if (!meals.length) {
        list.innerHTML = `<div class="empty-meals"><span>🍽️</span><p>Nenhuma refeição registrada hoje.</p><small>Adicione macros para começar sua jornada.</small></div>`;
        return;
    }
    list.innerHTML = meals.map(meal => {
        const kcal = Math.round(meal.prot * 4 + meal.carbo * 4 + meal.gordura * 9);
        return `
            <div class="meal-card">
                <div>
                    <strong>${meal.nome}</strong>
                    <p>P: ${meal.prot.toFixed(1)}g • C: ${meal.carbo.toFixed(1)}g • G: ${meal.gordura.toFixed(1)}g</p>
                </div>
                <span>${kcal} kcal</span>
            </div>`;
    }).join('');
}

$('btn-add-meal').addEventListener('click', () => {
    $('meal-name').value = '';
    $('meal-prot').value = '';
    $('meal-carb').value = '';
    $('meal-fat').value = '';
    $('preview-cal').textContent = '0 kcal';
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

$('btn-save-meal').addEventListener('click', () => {
    const nome = $('meal-name').value.trim();
    const prot = parseFloat($('meal-prot').value) || 0;
    const carbo = parseFloat($('meal-carb').value) || 0;
    const gordura = parseFloat($('meal-fat').value) || 0;
    if (!nome) return showToast('Nome da refeição obrigatório.', '⚠️');
    if (prot + carbo + gordura === 0) return showToast('Insira pelo menos um valor nutricional.', '⚠️');

    currentUser.refeicoes.push({ nome, prot, carbo, gordura });
    currentUser.streak = Math.max(currentUser.streak, 1);
    addXp(10);
    checkGoalProgress();
    DB.saveUser(currentUser);
    $('meal-modal').close();
    initDashboard();
    showToast('+10 XP por registrar refeição!', '⚡');
});

$('btn-add-water').addEventListener('click', () => {
    currentUser.water = Number((currentUser.water + 0.5).toFixed(1));
    checkGoalProgress();
    DB.saveUser(currentUser);
    initDashboard();
    showToast('+0.5L adicionados à sua mana.', '💧');
});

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

function unlockPremium() {
    if (!currentUser) return;
    currentUser.premium = true;
    DB.saveUser(currentUser);
    initDashboard();
    showToast('Passe S-Rank desbloqueado!', '🏅');
}

$('btn-close-levelup').addEventListener('click', () => $('levelup-modal').close());
$('btn-open-upgrade').addEventListener('click', () => $('upgrade-modal').showModal());
$('btn-close-upgrade').addEventListener('click', () => $('upgrade-modal').close());
$('btn-later-upgrade').addEventListener('click', () => $('upgrade-modal').close());
$('btn-buy-upgrade').addEventListener('click', () => {
    unlockPremium();
    $('upgrade-modal').close();
});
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
    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 400);
    }, 2800);
}

function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js')
            .then(() => console.log('Service Worker registrado.'))
            .catch(() => console.warn('Falha ao registrar Service Worker.'));
    }
}

registerServiceWorker();
showScreen('login');
