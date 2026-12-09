const playerName = getCurrentPlayer();
if (!playerName) {
    window.location.href = 'index.html';
}

const levelTitleEl = document.getElementById('level-title');
const hudPlayer = document.getElementById('hud-player');
const hudLevel = document.getElementById('hud-level');
const hudRound = document.getElementById('hud-round');
const hudScore = document.getElementById('hud-score');
const hudTimerBox = document.getElementById('hud-timer');
const timerVal = document.getElementById('timer-val');
const pauseBtn = document.getElementById('pause-btn');
const finishLevelBtn = document.getElementById('finish-level-btn');
const levelBtns = Array.from(document.querySelectorAll('.lvl-btn'));
const questionText = document.getElementById('question-text');
const controlsHint = document.getElementById('controls-hint');
const feedbackEl = document.getElementById('feedback');
const arena = document.getElementById('arena');
const tray = document.getElementById('objects-tray');
const hoverInfo = document.getElementById('hover-info');
const levelModal = document.getElementById('level-modal');
const modalTitle = document.getElementById('modal-title');
const modalText = document.getElementById('modal-text');
const modalButtons = document.getElementById('modal-buttons');

hudPlayer.textContent = playerName;

// Состояние игры
let currentLevel = 1;
let currentRound = 0;
let score = 30;
let timeLeft = 75;
let timerId = null;
let isPaused = false;
let isTransitioning = false;
let levelQuestions = [];

// Настройки времени и названий уровней
const LEVEL_TIME = { 1: 75, 2: 60, 3: 55 };
const LEVEL_NAMES = {
    1: 'Уровень 1: Планеты Солнечной системы',
    2: 'Уровень 2: Звёзды и плечи рычага',
    3: 'Уровень 3: Космический микс и аномалии'
};

// Переменные уровней 1 и 2
let dragItem = null;
let dragSource = '';
let trayItems = [];
let rightItems = [];
let rightSlots = [null, null];

// Переменные уровня 3
let rafId = null;
let lastFrameTime = 0;
let spawnElapsed = 0;
let beamX = 180;
let leftMass3 = 0;
let rightMass3 = 0;
let caughtExtreme = false;
let lives3 = 3;
let fallingItems = [];
let keysPressed = {};
let spaceCooldown = 0;

function updateHud() {
    levelTitleEl.textContent = LEVEL_NAMES[currentLevel];
    hudLevel.textContent = `${currentLevel} / 3`;
    hudRound.textContent = `${Math.min(currentRound + 1, levelQuestions.length)} / ${levelQuestions.length}`;
    hudScore.textContent = score;
    timerVal.textContent = timeLeft;

    if (timeLeft <= 15) {
        hudTimerBox.classList.add('low');
    } else {
        hudTimerBox.classList.remove('low');
    }

    levelBtns.forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.level) === currentLevel);
    });

    if (pauseBtn) {
        pauseBtn.style.display = currentLevel === 3 ? 'block' : 'none';
    }
}

function showFeedback(msg, isOk) {
    feedbackEl.textContent = msg;
    feedbackEl.className = 'feedback-line ' + (isOk ? 'feedback-ok' : 'feedback-err');
}

function addScore(delta) {
    score += delta;
    updateHud();
    if (score <= 0) {
        endGame(false, 'Баллы опустились до 0 или ниже из-за штрафов.');
        return false;
    }
    return true;
}

function shakeCurrentBeam() {
    const beam = document.getElementById('beam');
    if (!beam) return;
    beam.classList.remove('shake');
    void beam.offsetWidth;
    beam.classList.add('shake');
}

function createObjectCard(obj, extraClass) {
    const card = document.createElement('div');
    card.className = 'space-obj' + (extraClass ? ' ' + extraClass : '');

    const orb = document.createElement('div');
    orb.className = 'obj-orb';
    orb.style.backgroundColor = obj.color;
    orb.style.color = obj.color;
    if (obj.rings) orb.classList.add('has-rings');
    if (obj.id === 'blackhole') orb.classList.add('black-hole');
    if (obj.category === 'star') orb.classList.add('star-glow');

    const name = document.createElement('div');
    name.className = 'obj-name';
    name.textContent = obj.name;

    const mass = document.createElement('div');
    mass.className = 'obj-mass';
    mass.textContent = `Вес: ${obj.mass}`;

    card.appendChild(orb);
    card.appendChild(name);
    card.appendChild(mass);

    card.addEventListener('mouseenter', () => {
        hoverInfo.textContent = `${obj.name} — Тип: ${obj.type} | Игровой вес: ${obj.mass} | Реальная масса: ${obj.realMass}`;
    });

    card.addEventListener('mouseleave', () => {
        hoverInfo.textContent = 'Наведите на космический объект, чтобы увидеть его свойства';
    });

    return card;
}

function startTimer() {
    clearInterval(timerId);
    timeLeft = LEVEL_TIME[currentLevel];
    updateHud();

    timerId = setInterval(() => {
        if (isPaused || isTransitioning) return;
        timeLeft--;
        updateHud();
        if (timeLeft <= 0) {
            clearInterval(timerId);
            endGame(false, `Время на уровень ${currentLevel} вышло!`);
        }
    }, 1000);
}

function startLevel(level) {
    stopLevel3Loop();
    levelModal.classList.remove('show');
    currentLevel = level;
    currentRound = 0;
    isPaused = false;
    isTransitioning = false;
    if (pauseBtn) pauseBtn.textContent = 'Пауза (P)';
    levelQuestions = generateQuestionsForLevel(level);
    startTimer();
    startRound();
}

function startRound() {
    if (currentRound >= levelQuestions.length) {
        onLevelCompleted();
        return;
    }

    isPaused = false;
    isTransitioning = false;
    if (pauseBtn) pauseBtn.textContent = 'Пауза (P)';
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback-line';
    arena.classList.remove('level-3-arena');
    tray.style.display = 'flex';
    updateHud();

    const q = levelQuestions[currentRound];
    questionText.textContent = q.text;

    if (currentLevel === 1) {
        initRoundLevel1(q);
    } else if (currentLevel === 2) {
        initRoundLevel2(q);
    } else {
        initRoundLevel3(q);
    }
}

function advanceRoundWithDelay() {
    isTransitioning = true;
    setTimeout(() => {
        if (score <= 0) return;
        currentRound++;
        startRound();
    }, 850);
}

// Свободный переход между уровнями по кнопкам слева
levelBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const targetLvl = Number(btn.dataset.level);
        if (targetLvl) startLevel(targetLvl);
    });
});

// ==================== УРОВЕНЬ 1: Drag & Drop + Hover ====================
function initRoundLevel1(q) {
    controlsHint.textContent = '';
    const leftIds = new Set(q.leftObjects.map(p => p.id));
    const planets = SPACE_OBJECTS.filter(o => o.category === 'planet' && !leftIds.has(o.id));
    trayItems = shuffleArray(planets);
    rightItems = [];
    renderLevel1(q);
}

function renderLevel1(q) {
    const rightMass = rightItems.reduce((s, p) => s + p.mass, 0);
    const diff = rightMass - q.targetMass;
    const angle = Math.max(-16, Math.min(16, diff * 2.5));

    arena.innerHTML = `
        <div class="balance-status">
            <span>Слева (эталон): <strong>${q.targetMass}</strong></span>
            <span>Крен: <strong>${Math.round(angle)}°</strong></span>
            <span>Справа: <strong>${rightMass}</strong></span>
        </div>
        <div class="beam-wrapper">
            <div id="beam" class="beam" style="transform: rotate(${angle}deg);">
                <div class="beam-sides">
                    <div id="left-zone" class="beam-side">
                        <div class="side-label">Эталон (${q.targetMass})</div>
                    </div>
                    <div id="right-zone" class="beam-side">
                        <div class="side-label">Правая чаша (${rightMass})</div>
                    </div>
                </div>
            </div>
            <div class="fulcrum"></div>
        </div>
    `;

    const leftZone = document.getElementById('left-zone');
    const rightZone = document.getElementById('right-zone');

    q.leftObjects.forEach(p => {
        const card = createObjectCard(p, 'in-slot');
        card.style.cursor = 'default';
        leftZone.appendChild(card);
    });

    rightItems.forEach((p, idx) => {
        const card = createObjectCard(p, 'in-slot');
        card.draggable = true;
        card.addEventListener('dragstart', () => {
            dragItem = { obj: p, index: idx };
            dragSource = 'right';
        });
        card.addEventListener('dragend', () => {
            dragItem = null;
        });
        card.addEventListener('click', () => {
            if (isTransitioning) return;
            rightItems.splice(idx, 1);
            trayItems.push(p);
            renderLevel1(q);
            checkLevel1Win(q);
        });
        rightZone.appendChild(card);
    });

    tray.innerHTML = '';
    trayItems.forEach((p, idx) => {
        const card = createObjectCard(p, '');
        card.draggable = true;
        card.addEventListener('dragstart', () => {
            dragItem = { obj: p, index: idx };
            dragSource = 'tray';
        });
        card.addEventListener('dragend', () => {
            dragItem = null;
        });
        tray.appendChild(card);
    });

    rightZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        rightZone.classList.add('drop-target');
    });
    rightZone.addEventListener('dragleave', () => {
        rightZone.classList.remove('drop-target');
    });
    rightZone.addEventListener('drop', (e) => {
        e.preventDefault();
        rightZone.classList.remove('drop-target');
        if (isTransitioning || !dragItem || dragSource !== 'tray') return;

        const dropped = dragItem.obj;
        if (q.rule === 'giant' && dropped.subType !== 'giant') {
            shakeCurrentBeam();
            showFeedback('Ошибка: нужны только газовые гиганты! (-5 баллов)', false);
            addScore(-5);
            return;
        }
        if (q.rule === 'rocky' && dropped.subType !== 'rocky') {
            shakeCurrentBeam();
            showFeedback('Ошибка: нужны только каменистые планеты! (-5 баллов)', false);
            addScore(-5);
            return;
        }
        if (q.rule === 'count2' && rightItems.length >= 2) {
            shakeCurrentBeam();
            showFeedback('По условию можно поставить ровно 2 планеты! (-5 баллов)', false);
            addScore(-5);
            return;
        }

        trayItems.splice(dragItem.index, 1);
        rightItems.push(dropped);
        dragItem = null;
        renderLevel1(q);
        checkLevel1Win(q);
    });

    tray.ondragover = (e) => e.preventDefault();
    tray.ondrop = (e) => {
        e.preventDefault();
        if (isTransitioning || !dragItem || dragSource !== 'right') return;
        const returned = dragItem.obj;
        rightItems.splice(dragItem.index, 1);
        trayItems.push(returned);
        dragItem = null;
        renderLevel1(q);
        checkLevel1Win(q);
    };
}

function checkLevel1Win(q) {
    const rightMass = rightItems.reduce((s, p) => s + p.mass, 0);
    if (rightMass > q.targetMass) {
        shakeCurrentBeam();
        showFeedback(`Перевес справа (${rightMass} > ${q.targetMass})! Уберите лишнее (-5 баллов)`, false);
        addScore(-5);
        return;
    }

    if (rightMass === q.targetMass) {
        if (q.rule === 'count2' && rightItems.length !== 2) {
            showFeedback('Масса совпала, но должно быть ровно 2 планеты!', false);
            return;
        }
        document.getElementById('beam').classList.add('balanced');
        showFeedback('Баланс достигнут! +15 баллов', true);
        addScore(15);
        advanceRoundWithDelay();
    }
}

// ==================== УРОВЕНЬ 2: Перетаскивание на плечи (×1 / ×2) + 2×ЛКМ + ПКМ ====================
function initRoundLevel2(q) {
    controlsHint.textContent = 'Перетаскивайте звёзды на плечи (×1 или ×2) или между ними. Также работают двойной клик и правый клик.';
    const leftIds = new Set([q.leftSlot1?.id, q.leftSlot2?.id].filter(Boolean));
    const rightInitIds = new Set([q.initRight1?.id, q.initRight2?.id].filter(Boolean));
    const stars = SPACE_OBJECTS.filter(o => o.category === 'star' && !leftIds.has(o.id) && !rightInitIds.has(o.id));
    rightSlots = [q.initRight1, q.initRight2];
    trayItems = shuffleArray(stars);
    renderLevel2(q);
}

function renderLevel2(q) {
    const m1 = rightSlots[0] ? rightSlots[0].mass * 1 : 0;
    const m2 = rightSlots[1] ? rightSlots[1].mass * 2 : 0;
    const rightMoment = m1 + m2;
    const diff = rightMoment - q.targetMoment;
    const angle = Math.max(-16, Math.min(16, diff * 2));

    arena.innerHTML = `
        <div class="balance-status">
            <span>Момент слева: <strong>${q.targetMoment}</strong></span>
            <span>Крен: <strong>${Math.round(angle)}°</strong></span>
            <span>Момент справа: <strong>${rightMoment}</strong></span>
        </div>
        <div class="beam-wrapper beam-turbulence">
            <div id="beam" class="beam" style="transform: rotate(${angle}deg);">
                <div class="beam-sides">
                    <div class="beam-side">
                        <div class="side-label">Эталон (момент ${q.targetMoment})</div>
                        <div class="lever-slots">
                            <div id="left-s2" class="lever-slot"><span class="lever-slot-tag">×2</span></div>
                            <div id="left-s1" class="lever-slot"><span class="lever-slot-tag">×1</span></div>
                        </div>
                    </div>
                    <div id="right-lever" class="beam-side">
                        <div class="side-label">Ваши плечи (${rightMoment})</div>
                        <div class="lever-slots">
                            <div id="right-s1" class="lever-slot"><span class="lever-slot-tag">×1</span></div>
                            <div id="right-s2" class="lever-slot"><span class="lever-slot-tag">×2</span></div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="fulcrum"></div>
        </div>
    `;

    const leftS1 = document.getElementById('left-s1');
    const leftS2 = document.getElementById('left-s2');
    if (q.leftSlot1) {
        const c1 = createObjectCard(q.leftSlot1, 'in-slot');
        c1.style.cursor = 'default';
        leftS1.appendChild(c1);
    }
    if (q.leftSlot2) {
        const c2 = createObjectCard(q.leftSlot2, 'in-slot');
        c2.style.cursor = 'default';
        leftS2.appendChild(c2);
    }

    const rightSlotElems = [
        document.getElementById('right-s1'),
        document.getElementById('right-s2')
    ];

    rightSlotElems.forEach((slotEl, slotIdx) => {
        slotEl.addEventListener('contextmenu', (e) => e.preventDefault());

        slotEl.addEventListener('dragover', (e) => {
            e.preventDefault();
            slotEl.classList.add('drop-target');
        });
        slotEl.addEventListener('dragleave', () => {
            slotEl.classList.remove('drop-target');
        });
        slotEl.addEventListener('drop', (e) => {
            e.preventDefault();
            slotEl.classList.remove('drop-target');
            if (isTransitioning || !dragItem) return;

            if (dragSource === 'tray') {
                const droppedStar = dragItem.obj;
                if (q.rule === 'no_red' && droppedStar.subType === 'red') {
                    shakeCurrentBeam();
                    showFeedback('Красные звёзды запрещены в этом раунде! (-10 баллов)', false);
                    addScore(-10);
                    return;
                }
                trayItems.splice(dragItem.index, 1);
                if (rightSlots[slotIdx]) {
                    trayItems.push(rightSlots[slotIdx]);
                }
                rightSlots[slotIdx] = droppedStar;
            } else if (dragSource === 'slot') {
                const fromIdx = dragItem.slotIdx;
                if (fromIdx === slotIdx) return;
                const temp = rightSlots[slotIdx];
                rightSlots[slotIdx] = rightSlots[fromIdx];
                rightSlots[fromIdx] = temp;
            }

            dragItem = null;
            renderLevel2(q);
            checkLevel2Win(q);
        });

        const star = rightSlots[slotIdx];
        if (!star) return;

        const card = createObjectCard(star, 'in-slot');
        card.draggable = true;

        card.addEventListener('dragstart', () => {
            dragItem = { obj: star, slotIdx };
            dragSource = 'slot';
        });
        card.addEventListener('dragend', () => {
            dragItem = null;
        });

        card.addEventListener('dblclick', () => {
            if (isTransitioning) return;
            const otherIdx = slotIdx === 0 ? 1 : 0;
            const temp = rightSlots[otherIdx];
            rightSlots[otherIdx] = star;
            rightSlots[slotIdx] = temp;
            renderLevel2(q);
            checkLevel2Win(q);
        });

        card.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (isTransitioning) return;
            rightSlots[slotIdx] = null;
            trayItems.push(star);
            showFeedback(`Звезда «${star.name}» убрана с балки`, true);
            renderLevel2(q);
            checkLevel2Win(q);
        });

        slotEl.appendChild(card);
    });

    tray.innerHTML = '';
    trayItems.forEach((star, idx) => {
        const card = createObjectCard(star, '');
        card.draggable = true;

        card.addEventListener('dragstart', () => {
            dragItem = { obj: star, index: idx };
            dragSource = 'tray';
        });
        card.addEventListener('dragend', () => {
            dragItem = null;
        });

        card.addEventListener('dblclick', () => {
            if (isTransitioning) return;
            if (q.rule === 'no_red' && star.subType === 'red') {
                shakeCurrentBeam();
                showFeedback('Красные звёзды запрещены в этом раунде! (-10 баллов)', false);
                addScore(-10);
                return;
            }

            if (!rightSlots[0]) {
                rightSlots[0] = star;
            } else if (!rightSlots[1]) {
                rightSlots[1] = star;
            } else {
                shakeCurrentBeam();
                showFeedback('Оба слота заняты! Перетащите поверх или уберите правым кликом (-5 баллов)', false);
                addScore(-5);
                return;
            }

            trayItems.splice(idx, 1);
            renderLevel2(q);
            checkLevel2Win(q);
        });
        tray.appendChild(card);
    });

    tray.ondragover = (e) => e.preventDefault();
    tray.ondrop = (e) => {
        e.preventDefault();
        if (isTransitioning || !dragItem || dragSource !== 'slot') return;
        const returned = rightSlots[dragItem.slotIdx];
        if (!returned) return;
        rightSlots[dragItem.slotIdx] = null;
        trayItems.push(returned);
        dragItem = null;
        renderLevel2(q);
        checkLevel2Win(q);
    };
}

function checkLevel2Win(q) {
    const rightMoment = (rightSlots[0] ? rightSlots[0].mass : 0) + (rightSlots[1] ? rightSlots[1].mass * 2 : 0);

    if (rightMoment === q.targetMoment) {
        if (q.rule === 'use_x2' && !rightSlots[1]) {
            showFeedback('Момент совпал, но обязательно поставьте звезду на плечо ×2!', false);
            return;
        }
        document.getElementById('beam').classList.add('balanced');
        showFeedback('Идеальный момент сил! +25 баллов', true);
        addScore(25);
        advanceRoundWithDelay();
    } else if (rightSlots[0] && rightSlots[1]) {
        shakeCurrentBeam();
        showFeedback(`Момент ${rightMoment} ≠ ${q.targetMoment}! (-10 баллов) Переставьте или уберите лишнее.`, false);
        addScore(-10);
    }
}

// ==================== УРОВЕНЬ 3: Клавиатура + Падающие объекты + Пауза ====================
function initRoundLevel3(q) {
    controlsHint.textContent = 'Клавиши ← → (или A / D) двигают балку. Пробел — импульс. P — пауза.';
    tray.style.display = 'none';
    arena.classList.add('level-3-arena');

    leftMass3 = q.startLeft;
    rightMass3 = q.startRight;
    caughtExtreme = false;
    lives3 = 3;
    fallingItems = [];
    keysPressed = {};
    spawnElapsed = 0;
    spaceCooldown = 0;

    const arenaWidth = arena.clientWidth || 700;
    beamX = Math.max(20, (arenaWidth - 300) / 2);

    renderLevel3Arena();

    window.addEventListener('keydown', handleKeyDown3);
    window.addEventListener('keyup', handleKeyUp3);

    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(loopLevel3);
}

function stopLevel3Loop() {
    if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
    }
    window.removeEventListener('keydown', handleKeyDown3);
    window.removeEventListener('keyup', handleKeyUp3);
    fallingItems.forEach(f => f.el.remove());
    fallingItems = [];
    const oldOverlay = document.getElementById('pause-overlay');
    if (oldOverlay) oldOverlay.remove();
}

function togglePauseLevel3() {
    if (currentLevel !== 3 || isTransitioning) return;

    isPaused = !isPaused;
    keysPressed = {};

    if (isPaused) {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        if (pauseBtn) pauseBtn.textContent = 'Продолжить (P)';

        const overlay = document.createElement('div');
        overlay.id = 'pause-overlay';
        overlay.className = 'pause-overlay';
        overlay.innerHTML = '<div class="pause-title">ПАУЗА</div>';

        const resumeBtn = document.createElement('button');
        resumeBtn.className = 'btn btn-primary';
        resumeBtn.textContent = 'Продолжить игру';
        resumeBtn.addEventListener('click', togglePauseLevel3);
        overlay.appendChild(resumeBtn);

        arena.appendChild(overlay);
    } else {
        if (pauseBtn) pauseBtn.textContent = 'Пауза (P)';
        const overlay = document.getElementById('pause-overlay');
        if (overlay) overlay.remove();

        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(loopLevel3);
    }
}

if (pauseBtn) {
    pauseBtn.addEventListener('click', togglePauseLevel3);
}

function handleKeyDown3(e) {
    if (e.code === 'KeyP' || e.code === 'Escape') {
        if (currentLevel === 3 && !isTransitioning) {
            e.preventDefault();
            togglePauseLevel3();
        }
        return;
    }

    if (isPaused) return;

    keysPressed[e.code] = true;
    if (e.code === 'Space' && currentLevel === 3 && !isTransitioning) {
        e.preventDefault();
        triggerGravityPulse();
    }
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
    }
}

function handleKeyUp3(e) {
    keysPressed[e.code] = false;
}

function triggerGravityPulse() {
    if (spaceCooldown > 0 || fallingItems.length === 0) return;

    let lowestIdx = 0;
    for (let i = 1; i < fallingItems.length; i++) {
        if (fallingItems[i].y > fallingItems[lowestIdx].y) {
            lowestIdx = i;
        }
    }

    const removed = fallingItems.splice(lowestIdx, 1)[0];
    removed.el.remove();
    spaceCooldown = 0.9;
    showFeedback(`Импульс оттолкнул объект: ${removed.obj.name}`, true);
}

function renderLevel3Arena() {
    const diff = rightMass3 - leftMass3;
    const angle = Math.max(-28, Math.min(28, diff * 2.3));

    arena.innerHTML = `
        <div class="balance-status">
            <span>Лево: <strong id="l3-mass">${leftMass3}</strong></span>
            <span>Крен: <strong id="l3-angle">${Math.round(angle)}°</strong> | Защита: <strong id="l3-lives">${lives3}/3</strong></span>
            <span>Право: <strong id="r3-mass">${rightMass3}</strong></span>
        </div>
        <div id="moving-beam" class="beam-wrapper moving-beam" style="left: ${beamX}px;">
            <div id="beam" class="beam" style="transform: rotate(${angle}deg);">
                <span class="beam-wing-badge">← ЛЕВО</span>
                <span class="beam-wing-badge">ПРАВО →</span>
            </div>
            <div class="fulcrum"></div>
        </div>
    `;
}

function updateLevel3BeamView() {
    const beamWrap = document.getElementById('moving-beam');
    const beam = document.getElementById('beam');
    if (!beamWrap || !beam) return;

    const diff = rightMass3 - leftMass3;
    const angle = Math.max(-28, Math.min(28, diff * 2.3));

    beamWrap.style.left = beamX + 'px';
    beam.style.transform = `rotate(${angle}deg)`;
    document.getElementById('l3-mass').textContent = leftMass3;
    document.getElementById('r3-mass').textContent = rightMass3;
    document.getElementById('l3-angle').textContent = Math.round(angle) + '°';
    document.getElementById('l3-lives').textContent = `${lives3}/3`;
}

function spawnFallingObject(q) {
    let pool = [...SPACE_OBJECTS];
    if (q.needExtreme && Math.random() < 0.6) {
        pool = SPACE_OBJECTS.filter(o => o.category === 'extreme');
    } else if (q.forbidDanger && Math.random() < 0.35) {
        pool = SPACE_OBJECTS.filter(o => o.subType === 'danger');
    }

    const obj = pool[Math.floor(Math.random() * pool.length)];
    const el = createObjectCard(obj, 'falling-obj in-slot');

    const maxX = Math.max(60, arena.clientWidth - 110);
    const x = 15 + Math.random() * maxX;
    const speed = 155 + currentRound * 30 + Math.random() * 40;

    el.style.left = x + 'px';
    el.style.top = '-60px';
    arena.appendChild(el);

    fallingItems.push({ obj, el, x, y: -60, speed });
}

function loopLevel3(now) {
    if (isPaused || isTransitioning || currentLevel !== 3) return;

    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (spaceCooldown > 0) spaceCooldown -= dt;

    const beamWidth = 300;
    const maxBeamX = Math.max(0, arena.clientWidth - beamWidth);
    if (keysPressed['ArrowLeft'] || keysPressed['KeyA']) {
        beamX = Math.max(0, beamX - 440 * dt);
    }
    if (keysPressed['ArrowRight'] || keysPressed['KeyD']) {
        beamX = Math.min(maxBeamX, beamX + 440 * dt);
    }

    const q = levelQuestions[currentRound];
    const spawnRate = Math.max(0.75, 1.35 - currentRound * 0.15);
    spawnElapsed += dt;
    if (spawnElapsed >= spawnRate && fallingItems.length < 4) {
        spawnElapsed = 0;
        spawnFallingObject(q);
    }

    const arenaH = arena.clientHeight || 400;
    const beamTopY = arenaH - 60;

    for (let i = fallingItems.length - 1; i >= 0; i--) {
        const f = fallingItems[i];
        f.y += f.speed * dt;
        f.el.style.top = f.y + 'px';

        const centerX = f.x + (f.el.offsetWidth || 80) / 2;
        const bottomY = f.y + (f.el.offsetHeight || 60);

        if (bottomY >= beamTopY && f.y <= beamTopY + 30 && centerX >= beamX && centerX <= beamX + beamWidth) {
            const onLeft = centerX < beamX + beamWidth / 2;
            f.el.remove();
            fallingItems.splice(i, 1);

            if (handleCatchLevel3(q, f.obj, onLeft)) {
                return;
            }
            continue;
        }

        if (f.y > arenaH + 20) {
            f.el.remove();
            fallingItems.splice(i, 1);
        }
    }

    updateLevel3BeamView();
    rafId = requestAnimationFrame(loopLevel3);
}

function handleCatchLevel3(q, obj, onLeft) {
    if (q.forbidDanger && obj.subType === 'danger') {
        lives3--;
        shakeCurrentBeam();
        showFeedback(`Поймана аномалия ${obj.name}! -15 баллов`, false);
        if (!addScore(-15)) return true;
        if (lives3 <= 0) {
            endGame(false, 'Стабилизатор разрушен опасными аномалиями!');
            return true;
        }
        return false;
    }

    if (onLeft) {
        leftMass3 += obj.mass;
    } else {
        rightMass3 += obj.mass;
    }

    if (obj.category === 'extreme') {
        caughtExtreme = true;
    }

    updateLevel3BeamView();

    const diff = Math.abs(rightMass3 - leftMass3);
    if (diff <= 2 && (!q.needExtreme || caughtExtreme)) {
        document.getElementById('beam').classList.add('balanced');
        showFeedback('Гравитация уравновешена! +40 баллов', true);
        if (!addScore(40)) return true;
        stopLevel3Loop();
        advanceRoundWithDelay();
        return true;
    }

    if (diff > 15) {
        lives3--;
        shakeCurrentBeam();
        showFeedback(`Критический перекос! -15 баллов (осталось защиты: ${lives3})`, false);
        if (!addScore(-15)) return true;
        if (lives3 <= 0) {
            endGame(false, 'Критический перекос: балка перевернулась!');
            return true;
        }
        leftMass3 = q.startLeft;
        rightMass3 = q.startRight;
    }

    return false;
}

// ==================== Завершение уровня и игры ====================
function onLevelCompleted() {
    clearInterval(timerId);
    stopLevel3Loop();
    isTransitioning = true;

    const bonus = Math.max(0, Math.floor(timeLeft / 3));
    score += bonus;
    updateHud();

    if (currentLevel < 3) {
        modalTitle.textContent = `Уровень ${currentLevel} пройден!`;
        modalText.textContent = `Вы успешно удержали равновесие. Бонус за скорость: +${bonus} баллов. Текущий счёт: ${score}.`;
        modalButtons.innerHTML = '';

        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-primary';
        nextBtn.textContent = `Перейти на Уровень ${currentLevel + 1}`;
        nextBtn.addEventListener('click', () => {
            startLevel(currentLevel + 1);
        });

        modalButtons.appendChild(nextBtn);
        levelModal.classList.add('show');
    } else {
        endGame(true, 'Поздравляем! Вы успешно прошли все 3 уровня космического балансира!');
    }
}

finishLevelBtn.addEventListener('click', () => {
    clearInterval(timerId);
    stopLevel3Loop();
    isTransitioning = true;

    if (currentRound >= 3) {
        onLevelCompleted();
        return;
    }

    modalTitle.textContent = `Уровень ${currentLevel} завершён`;
    modalText.textContent = `Решено заданий: ${currentRound} из ${levelQuestions.length}. Выберите дальнейшее действие:`;
    modalButtons.innerHTML = '';

    if (currentLevel < 3) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-primary';
        nextBtn.textContent = `Уровень ${currentLevel + 1}`;
        nextBtn.addEventListener('click', () => startLevel(currentLevel + 1));
        modalButtons.appendChild(nextBtn);
    }

    const ratingBtn = document.createElement('button');
    ratingBtn.className = 'btn';
    ratingBtn.textContent = 'К рейтингу (завершить)';
    ratingBtn.addEventListener('click', () => {
        endGame(false, `Завершено на уровне ${currentLevel} (${currentRound}/${levelQuestions.length} заданий).`);
    });
    modalButtons.appendChild(ratingBtn);

    levelModal.classList.add('show');
});

function endGame(isVictory, reason) {
    clearInterval(timerId);
    stopLevel3Loop();
    isTransitioning = true;

    const now = new Date();
    const dateStr = now.toLocaleDateString('ru-RU') + ' ' + now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    saveGameResult({
        player: playerName,
        score: Math.max(0, score),
        level: currentLevel,
        status: isVictory ? 'Победа' : 'Игра окончена',
        reason: reason,
        date: dateStr
    });

    window.location.href = 'rating.html';
}

// Запуск игры с 1 уровня
startLevel(1);
