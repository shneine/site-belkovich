const $ = id => document.getElementById(id);
const playerName = getCurrentPlayer();
if (!playerName) window.location.href = 'index.html';

const LEVEL_TIME = { 1: 75, 2: 60, 3: 55 };
const LEVEL_NAMES = {
    1: 'Уровень 1: Планеты Солнечной системы',
    2: 'Уровень 2: Звёзды и плечи рычага',
    3: 'Уровень 3: Космический микс и аномалии'
};

$('hud-player').textContent = playerName;
const levelBtns = Array.from(document.querySelectorAll('.lvl-btn'));

let currentLevel = 0, currentRound = 0, score = 30, timeLeft = 0;
let timerId = null, isPaused = false, isTransitioning = false, levelQuestions = [];
let dragItem = null, dragSource = '', trayItems = [], rightItems = [], rightSlots = [null, null];
let rafId = null, lastFrameTime = 0, spawnElapsed = 0, beamX = 180;
let leftMass3 = 0, rightMass3 = 0, caughtExtreme = false, lives3 = 3;
let fallingItems = [], keysPressed = {}, spaceCooldown = 0;

function updateHud() {
    $('level-title').textContent = LEVEL_NAMES[currentLevel];
    $('hud-level').textContent = `${currentLevel} / 3`;
    $('hud-round').textContent = `${Math.min(currentRound + 1, levelQuestions.length)} / ${levelQuestions.length}`;
    $('hud-score').textContent = score;
    $('timer-val').textContent = timeLeft;
    $('hud-timer').classList.toggle('low', timeLeft <= 15);
    levelBtns.forEach(b => b.classList.toggle('active', Number(b.dataset.level) === currentLevel));
}

function showFeedback(msg, isOk) {
    $('feedback').textContent = msg;
    $('feedback').className = 'feedback-line ' + (isOk ? 'feedback-ok' : 'feedback-err');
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


// тряска балки
function shakeBeam() {
    const beam = $('beam');
    if (!beam) return;
    beam.classList.remove('shake');
    void beam.offsetWidth;
    beam.classList.add('shake');
}

// собирает HTML шарика(объекта)
function orbHtml(obj) {
    const cls = ['obj-orb', obj.rings ? 'has-rings' : '', obj.id === 'blackhole' ? 'black-hole' : '', obj.category === 'star' ? 'star-glow' : '']
        .filter(Boolean).join(' ');
    return `<div class="${cls}" style="background:${obj.color};color:${obj.color}"></div>`;
}

// создание карточки 
function createCard(obj, extraClass, cursor) {
    const card = document.createElement('div');
    card.className = 'space-obj' + (extraClass ? ' ' + extraClass : '');
    if (cursor) card.style.cursor = cursor;

    card.innerHTML = `${orbHtml(obj)}<div class="obj-name">${obj.name}</div><div class="obj-mass">Вес: ${obj.mass}</div>`;

    card.addEventListener('mouseenter', () => {
        $('hover-info').textContent = `${obj.name} — Тип: ${obj.type} | Игровой вес: ${obj.mass} | Реальная масса: ${obj.realMass}`;
    });
    card.addEventListener('mouseleave', () => {
        $('hover-info').textContent = 'Наведите на космический объект, чтобы увидеть его свойства';
    });
    return card;
}

// таймер
function startTimer() {
    clearInterval(timerId);
    timeLeft = LEVEL_TIME[currentLevel];
    updateHud();
    timerId = setInterval(() => {
        if (isPaused || isTransitioning) return;
        timeLeft--;
        updateHud();
        if (timeLeft <= 0) endGame(false, `Время на уровень ${currentLevel} вышло!`);
    }, 1000);
}

// запуск уровня
function startLevel(level) {
    stopLevel3Loop();
    $('level-modal').classList.remove('show');
    currentLevel = level;
    currentRound = 0;
    isPaused = isTransitioning = false;
    levelQuestions = generateQuestionsForLevel(level);
    startTimer();
    startRound();
}

// запуск раунда
function startRound() {
    if (currentRound >= levelQuestions.length) return onLevelCompleted();
    isPaused = isTransitioning = false;
    showFeedback('', true);
    $('arena').classList.remove('level-3-arena');
    $('objects-tray').style.display = 'flex';
    $('caught-panel').style.display = 'none';
    updateHud();

    const q = levelQuestions[currentRound];
    $('question-text').textContent = currentLevel === 3 ? '' : q.text;

    if (currentLevel === 1) initLevel1(q);
    else if (currentLevel === 2) initLevel2(q);
    else initLevel3(q);
}

function advanceRound() {
    isTransitioning = true;
    setTimeout(() => {
        if (score <= 0) return;
        currentRound++;
        startRound();
    }, 850);
}

levelBtns.forEach(btn => btn.addEventListener('click', () => startLevel(Number(btn.dataset.level))));

// УРОВЕНЬ 1 
function initLevel1(q) {
    $('controls-hint').textContent = 'Двойной клик, чтобы переместить/убрать планету на правую чашу весов';
    const leftIds = new Set(q.leftObjects.map(p => p.id));
    trayItems = shuffleArray(SPACE_OBJECTS.filter(o => o.category === 'planet' && !leftIds.has(o.id)));
    rightItems = [];
    renderLevel1(q);
}

function renderLevel1(q) {
    const rightMass = rightItems.reduce((s, p) => s + p.mass, 0);
    const angle = Math.max(-16, Math.min(16, (rightMass - q.targetMass) * 2.5));

    $('arena').innerHTML = `
        <div class="balance-status center-only"><span>Крен: <strong>${Math.round(angle)}°</strong></span></div>
        <div class="beam-wrapper">
            <div id="beam" class="beam" style="transform: rotate(${angle}deg);">
                <div class="beam-sides">
                    <div id="left-zone" class="beam-side"><div class="side-label">Эталон (${q.targetMass})</div></div>
                    <div id="right-zone" class="beam-side"><div class="side-label">Правая чаша (${rightMass})</div></div>
                </div>
            </div>
            <div class="fulcrum"></div>
        </div>`;

    q.leftObjects.forEach(p => $('left-zone').appendChild(createCard(p, 'in-slot', 'default')));

    rightItems.forEach((p, idx) => {
        const card = createCard(p, 'in-slot', 'pointer');
        card.addEventListener('dblclick', () => {
            if (isTransitioning) return;
            rightItems.splice(idx, 1);
            trayItems.push(p);
            renderLevel1(q);
            checkLevel1Win(q);
        });
        $('right-zone').appendChild(card);
    });
    // карточки для лотка снизу
    const tray = $('objects-tray');
    tray.innerHTML = '';
    trayItems.forEach((p, idx) => {
        const card = createCard(p, '', 'pointer');
        card.addEventListener('dblclick', () => {
            if (isTransitioning) return;
            const err = q.rule === 'giant' && p.subType !== 'giant' ? 'ТОЛЬКО газовые гиганты! (-5 баллов)'
                : q.rule === 'rocky' && p.subType !== 'rocky' ? 'ТОЛЬКО каменистые планеты! (-5 баллов)'
                : q.rule === 'count2' && rightItems.length >= 2 ? 'Ровно 2 планеты! (-5 баллов)' : '';
            if (err) { shakeBeam(); showFeedback(err, false); return addScore(-5); }

            trayItems.splice(idx, 1);
            rightItems.push(p);
            renderLevel1(q);
            checkLevel1Win(q);
        });
        tray.appendChild(card);
    });
}

// проверка на успех
function checkLevel1Win(q) {
    const rightMass = rightItems.reduce((s, p) => s + p.mass, 0);
    if (rightMass > q.targetMass) {
        shakeBeam(); showFeedback('Перевес! (-5 баллов)', false); return addScore(-5);
    }
    if (rightMass === q.targetMass) {
        if (q.rule === 'count2' && rightItems.length !== 2) return showFeedback('Нужно 2 планеты!', false);
        $('beam').classList.add('balanced');
        showFeedback('Успех! (+15 баллов)', true);
        if (addScore(15)) advanceRound();
    }
}

// УРОВЕНЬ 2: Перетаскивание на плечи (×1 / ×2)

// перетаскивание
function enableDrag2(card, info, source) {
    card.draggable = true;
    card.addEventListener('dragstart', () => {
        dragItem = info;
        dragSource = source;
        setTimeout(() => { card.style.visibility = 'hidden'; }, 0);
    });
    card.addEventListener('dragend', () => {
        card.style.visibility = 'visible';
        dragItem = null;
    });
}

function initLevel2(q) {
    $('controls-hint').textContent = 'Перетаскивайте звёзды на плечи (×1 или ×2), меняйте местами или возвращайте в лоток.';
    const used = new Set([q.leftSlot1?.id, q.leftSlot2?.id, q.initRight1?.id, q.initRight2?.id].filter(Boolean));
    rightSlots = [q.initRight1, q.initRight2];
    trayItems = shuffleArray(SPACE_OBJECTS.filter(o => o.category === 'star' && !used.has(o.id)));
    renderLevel2(q);
}

function renderLevel2(q) {
    const rightMoment = (rightSlots[0] ? rightSlots[0].mass : 0) + (rightSlots[1] ? rightSlots[1].mass * 2 : 0);
    const angle = Math.max(-16, Math.min(16, (rightMoment - q.targetMoment) * 2));

    $('arena').innerHTML = `
        <div class="balance-status center-only"><span>Крен: <strong>${Math.round(angle)}°</strong></span></div>
        <div class="beam-wrapper">
            <div id="beam" class="beam" style="transform: rotate(${angle}deg);">
                <div class="beam-sides">
                    <div class="beam-side">
                        <div class="side-label">Эталон (момент ${q.targetMoment})</div>
                        <div class="lever-slots">
                            <div id="left-s2" class="lever-slot"><span class="lever-slot-tag">×2</span></div>
                            <div id="left-s1" class="lever-slot"><span class="lever-slot-tag">×1</span></div>
                        </div>
                    </div>
                    <div class="beam-side">
                        <div class="side-label">Ваши плечи (${rightMoment})</div>
                        <div class="lever-slots">
                            <div id="right-s1" class="lever-slot"><span class="lever-slot-tag">×1</span></div>
                            <div id="right-s2" class="lever-slot"><span class="lever-slot-tag">×2</span></div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="fulcrum"></div>
        </div>`;

    if (q.leftSlot1) $('left-s1').appendChild(createCard(q.leftSlot1, 'in-slot', 'default'));
    if (q.leftSlot2) $('left-s2').appendChild(createCard(q.leftSlot2, 'in-slot', 'default'));

    [$('right-s1'), $('right-s2')].forEach((slotEl, slotIdx) => {
        slotEl.addEventListener('dragover', e => { e.preventDefault(); slotEl.classList.add('drop-target'); });
        slotEl.addEventListener('dragleave', () => slotEl.classList.remove('drop-target'));
        slotEl.addEventListener('drop', e => {
            e.preventDefault();
            slotEl.classList.remove('drop-target');
            if (isTransitioning || !dragItem) return;

            if (dragSource === 'tray') {
                if (q.rule === 'no_red' && dragItem.obj.subType === 'red') {
                    shakeBeam(); showFeedback('Красные звёзды запрещены! (-10 баллов)', false); return addScore(-10);
                }
                trayItems.splice(dragItem.index, 1);
                if (rightSlots[slotIdx]) trayItems.push(rightSlots[slotIdx]); // если переместили в занятый слот, старая звезда возвращается в лоток
                rightSlots[slotIdx] = dragItem.obj; // ставит новую звезду в слот
            } else if (dragSource === 'slot' && dragItem.slotIdx !== slotIdx) {
                [rightSlots[slotIdx], rightSlots[dragItem.slotIdx]] = [rightSlots[dragItem.slotIdx], rightSlots[slotIdx]]; // меняем местами при переносе между слотами
            }
            dragItem = null;
            renderLevel2(q);
            checkLevel2Win(q);
        });

        const star = rightSlots[slotIdx];
        if (!star) return;
        const card = createCard(star, 'in-slot');
        enableDrag2(card, { obj: star, slotIdx }, 'slot');
        slotEl.appendChild(card);
    });

    const tray = $('objects-tray');
    tray.innerHTML = '';
    trayItems.forEach((star, idx) => {
        const card = createCard(star, '');
        enableDrag2(card, { obj: star, index: idx }, 'tray');
        tray.appendChild(card);
    });

    tray.ondragover = e => e.preventDefault();
    tray.ondrop = e => {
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
        if (q.rule === 'use_x2' && !rightSlots[1]) return showFeedback('Используйте плечо ×2!', false);
        $('beam').classList.add('balanced');
        showFeedback('Успех! (+25 баллов)', true);
        if (addScore(25)) advanceRound();
    } else if (rightSlots[0] && rightSlots[1]) {
        shakeBeam(); showFeedback('Момент не совпал! (-10 баллов)', false); addScore(-10);
    }
}

// УРОВЕНЬ 3: Плашка + Клавиатура + Падение
function initLevel3(q) {
    $('controls-hint').textContent = '← → (A / D) — двигать балку | Пробел — импульс';
    $('objects-tray').style.display = 'none';
    $('caught-list').innerHTML = '';
    $('caught-panel').style.display = 'flex';
    const arena = $('arena');
    arena.classList.add('level-3-arena');

    leftMass3 = q.startLeft;
    rightMass3 = q.startRight;
    caughtExtreme = false;
    lives3 = 3;
    fallingItems = [];
    keysPressed = {};
    spawnElapsed = spaceCooldown = 0;
    beamX = Math.max(20, ((arena.clientWidth || 700) - 300) / 2);

    renderLevel3Arena();
    isPaused = true;

    const screen = document.createElement('div');
    screen.id = 'l3-start-screen';
    screen.className = 'l3-start-screen';
    screen.innerHTML = `<div class="l3-start-title">Задание ${currentRound + 1} из ${levelQuestions.length}</div>
        <p class="l3-start-desc">${q.text}</p>
        <button id="l3-start-btn" class="btn btn-primary">Начать</button>`;
    arena.appendChild(screen);

    $('l3-start-btn').addEventListener('click', () => {
        screen.remove();
        isPaused = false;
        window.addEventListener('keydown', handleKeyDown3);
        window.addEventListener('keyup', handleKeyUp3);
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(loopLevel3);
    });
}

// остановка уровня
function stopLevel3Loop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    window.removeEventListener('keydown', handleKeyDown3);
    window.removeEventListener('keyup', handleKeyUp3);
    fallingItems = [];
    const arena = $('arena');
    if (arena) arena.querySelectorAll('.falling-obj, .pulse-wave').forEach(el => el.remove());
    if ($('l3-start-screen')) $('l3-start-screen').remove();
}

// уничтожение объекта
function destroyObject3(target) {
    const arena = $('arena');
    const wave = document.createElement('div');
    wave.className = 'pulse-wave';
    wave.style.left = (beamX + 150) + 'px';
    wave.style.top = ((arena.clientHeight || 400) - 60) + 'px';
    arena.appendChild(wave);
    void wave.offsetWidth;

    wave.style.left = (target.x + (target.el.offsetWidth || 80) / 2) + 'px';
    wave.style.top = (target.y + (target.el.offsetHeight || 60) / 2) + 'px';
    console.log('Летит')
    wave.classList.add('hit');

    setTimeout(() => {
        wave.remove();
        if (!target.el.isConnected) return;

        // анимация уничтожения
        const shard = target.el.cloneNode(true);
        arena.appendChild(shard);
        target.el.classList.add('shard-left');
        shard.classList.add('shard-right');
        setTimeout(() => { target.el.remove(); shard.remove(); }, 350);
    }, 1000);
}

// обработка кнопок
function handleKeyDown3(e) {
    if (isPaused) return;
    keysPressed[e.code] = true;
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'Space' && currentLevel === 3 && !isTransitioning && spaceCooldown <= 0 && fallingItems.length) {
        let lowest = 0;
        fallingItems.forEach((f, i) => { if (f.y > fallingItems[lowest].y) lowest = i; });
        const removed = fallingItems.splice(lowest, 1)[0];
        destroyObject3(removed);
        spaceCooldown = 0.5;
        showFeedback(`Сбит: ${removed.obj.name}`, true);
    }
}

function handleKeyUp3(e) { keysPressed[e.code] = false; }

function renderLevel3Arena() {
    $('arena').innerHTML = `
        <div class="balance-status center-only">
            <span>Крен: <strong id="l3-angle">0°</strong> | Защита: <strong id="l3-lives">${lives3}/3</strong></span>
        </div>
        <div id="moving-beam" class="beam-wrapper moving-beam" style="left: ${beamX}px;">
            <div id="beam" class="beam"><span id="l3-mass" class="beam-wing-badge">${leftMass3}</span><span id="r3-mass" class="beam-wing-badge">${rightMass3}</span></div>
            <div class="fulcrum"></div>
        </div>`;
    updateLevel3Beam();
}

function updateLevel3Beam() {
    const beam = $('beam');
    if (!beam) return;
    const angle = Math.max(-28, Math.min(28, (rightMass3 - leftMass3) * 2.3));
    $('moving-beam').style.left = beamX + 'px';
    beam.style.transform = `rotate(${angle}deg)`;
    $('l3-mass').textContent = leftMass3;
    $('r3-mass').textContent = rightMass3;
    $('l3-angle').textContent = Math.round(angle) + '°';
    $('l3-lives').textContent = `${lives3}/3`;
}

function spawnFallingObject(q) {
    let pool = SPACE_OBJECTS;
    if (q.needExtreme && Math.random() < 0.6) pool = SPACE_OBJECTS.filter(o => o.category === 'extreme');
    else if (q.forbidDanger && Math.random() < 0.35) pool = SPACE_OBJECTS.filter(o => o.subType === 'danger');

    const obj = pool[Math.floor(Math.random() * pool.length)];
    const el = createCard(obj, 'falling-obj in-slot');
    const x = 15 + Math.random() * Math.max(60, $('arena').clientWidth - 110);
    el.style.left = x + 'px';
    el.style.top = '-60px';
    $('arena').appendChild(el);
    fallingItems.push({ obj, el, x, y: -60, speed: 95 + obj.mass * 18 + currentRound * 25 });
}

// движок уровня
function loopLevel3(now) {
    if (isPaused || isTransitioning || currentLevel !== 3) return;
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    if (spaceCooldown > 0) spaceCooldown -= dt;

    const arena = $('arena'), beamWidth = 300, maxBeamX = Math.max(0, arena.clientWidth - beamWidth);
    if (keysPressed.ArrowLeft || keysPressed.KeyA) beamX = Math.max(0, beamX - 440 * dt);
    if (keysPressed.ArrowRight || keysPressed.KeyD) beamX = Math.min(maxBeamX, beamX + 440 * dt);

    const q = levelQuestions[currentRound];
    spawnElapsed += dt;
    if (spawnElapsed >= Math.max(0.75, 1.35 - currentRound * 0.15) && fallingItems.length < 4) {
        spawnElapsed = 0;
        spawnFallingObject(q);
    }

    const arenaH = arena.clientHeight || 400, beamTopY = arenaH - 60;
    for (let i = fallingItems.length - 1; i >= 0; i--) {
        const f = fallingItems[i];
        f.y += f.speed * dt;
        f.el.style.top = f.y + 'px';
        const cx = f.x + (f.el.offsetWidth || 80) / 2, by = f.y + (f.el.offsetHeight || 60);

        if (by >= beamTopY && f.y <= beamTopY + 30 && cx >= beamX && cx <= beamX + beamWidth) {
            f.el.remove();
            fallingItems.splice(i, 1);
            if (handleCatchLevel3(q, f.obj, cx < beamX + beamWidth / 2)) return;
        } else if (f.y > arenaH + 20) {
            f.el.remove();
            fallingItems.splice(i, 1);
        }
    }

    updateLevel3Beam();
    rafId = requestAnimationFrame(loopLevel3);
}

function addCaughtItem(obj) {
    const item = document.createElement('div');
    item.className = 'caught-item';
    item.innerHTML = `${orbHtml(obj)}<span>${obj.name}</span>`;
    $('caught-list').appendChild(item);
}

function handleCatchLevel3(q, obj, onLeft) {
    if (q.forbidDanger && obj.subType === 'danger') {
        lives3--; shakeBeam(); showFeedback('Аномалия! (-15 баллов)', false);
        if (!addScore(-15)) return true;
        if (lives3 <= 0) { endGame(false, 'Стабилизатор разрушен опасными аномалиями!'); return true; }
        return false;
    }

    if (onLeft) leftMass3 += obj.mass; else rightMass3 += obj.mass;
    if (obj.category === 'extreme') caughtExtreme = true;
    addCaughtItem(obj);
    updateLevel3Beam();

    const diff = Math.abs(rightMass3 - leftMass3);
    if (diff <= 2 && (!q.needExtreme || caughtExtreme)) {
        $('beam').classList.add('balanced');
        showFeedback('Успех! (+40 баллов)', true);
        if (!addScore(40)) return true;
        stopLevel3Loop();
        advanceRound();
        return true;
    }

    if (diff > 15) {
        lives3--; shakeBeam(); showFeedback('Перекос! (-15 баллов)', false);
        if (!addScore(-15)) return true;
        if (lives3 <= 0) { endGame(false, 'Критический перекос: балка перевернулась!'); return true; }
        leftMass3 = q.startLeft; rightMass3 = q.startRight;
        $('caught-list').innerHTML = '';
    }
    return false;
}

// Завершение и переходы
function showModal(title, text, buttons) {
    $('modal-title').textContent = title;
    $('modal-text').textContent = text;
    const box = $('modal-buttons');
    box.innerHTML = '';
    buttons.forEach(([label, cls, fn]) => {
        const b = document.createElement('button');
        b.className = 'btn ' + cls;
        b.textContent = label;
        b.addEventListener('click', fn);
        box.appendChild(b);
    });
    $('level-modal').classList.add('show');
}

function onLevelCompleted() {
    clearInterval(timerId);
    stopLevel3Loop();
    isTransitioning = true;
    const bonus = Math.max(0, Math.floor(timeLeft / 3));
    score += bonus;
    updateHud();

    if (currentLevel < 3) {
        showModal(
            `Уровень ${currentLevel} пройден!`,
            `Бонус за скорость: +${bonus} баллов. Счёт: ${score}.`,
            [[`Перейти на Уровень ${currentLevel + 1}`, 'btn-primary', () => startLevel(currentLevel + 1)]]
        );
    } else {
        endGame(true, 'Поздравляем! Вы прошли все 3 уровня!');
    }
}

$('finish-level-btn').addEventListener('click', () => {
    clearInterval(timerId);
    stopLevel3Loop();
    isTransitioning = true;
    if (currentRound >= 3) return onLevelCompleted();

    const btns = [];
    if (currentLevel < 3) btns.push([`Уровень ${currentLevel + 1}`, 'btn-primary', () => startLevel(currentLevel + 1)]);
    btns.push(['Перейти к рейтингу', '', () => endGame(false, `Завершено на уровне ${currentLevel} (${currentRound}/${levelQuestions.length} заданий).`)]);
    showModal(`Уровень ${currentLevel} завершён`, `Решено заданий: ${currentRound} из ${levelQuestions.length}.`, btns);
});

function endGame(isVictory, reason) {
    clearInterval(timerId);
    stopLevel3Loop();
    isTransitioning = true;
    const now = new Date();
    const date = now.toLocaleDateString('ru-RU') + ' ' + now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    saveGameResult({ player: playerName, score: Math.max(0, score), level: currentLevel, status: isVictory ? 'Победа' : 'Игра окончена', reason, date });
    window.location.href = 'rating.html';
}

startLevel(1);
