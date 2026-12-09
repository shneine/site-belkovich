// Единая коллекция космических объектов для всех уровней
const SPACE_OBJECTS = [
    // Планеты (Уровень 1 и Уровень 3)
    { id: 'mercury', name: 'Меркурий', category: 'planet', subType: 'rocky', mass: 1, realMass: '0.055 M⊕', type: 'Каменистая', rings: false, color: '#9ca3af' },
    { id: 'mars', name: 'Марс', category: 'planet', subType: 'rocky', mass: 1, realMass: '0.107 M⊕', type: 'Каменистая', rings: false, color: '#ef4444' },
    { id: 'venus', name: 'Венера', category: 'planet', subType: 'rocky', mass: 2, realMass: '0.815 M⊕', type: 'Каменистая', rings: false, color: '#eab308' },
    { id: 'earth', name: 'Земля', category: 'planet', subType: 'rocky', mass: 2, realMass: '1 M⊕', type: 'Каменистая', rings: false, color: '#3b82f6' },
    { id: 'uranus', name: 'Уран', category: 'planet', subType: 'giant', mass: 4, realMass: '14.5 M⊕', type: 'Газовый гигант', rings: true, color: '#22d3ee' },
    { id: 'neptune', name: 'Нептун', category: 'planet', subType: 'giant', mass: 5, realMass: '17.1 M⊕', type: 'Газовый гигант', rings: false, color: '#2563eb' },
    { id: 'saturn', name: 'Сатурн', category: 'planet', subType: 'giant', mass: 7, realMass: '95 M⊕', type: 'Газовый гигант', rings: true, color: '#fde047' },
    { id: 'jupiter', name: 'Юпитер', category: 'planet', subType: 'giant', mass: 10, realMass: '318 M⊕', type: 'Газовый гигант', rings: false, color: '#fb923c' },

    // Звёзды (Уровень 2 и Уровень 3)
    { id: 'proxima', name: 'Проксима', category: 'star', subType: 'red', mass: 1, realMass: '0.12 M☉', type: 'Красный карлик', rings: false, color: '#ef4444' },
    { id: 'barnard', name: 'Барнарда', category: 'star', subType: 'red', mass: 2, realMass: '0.16 M☉', type: 'Красный карлик', rings: false, color: '#f87171' },
    { id: 'sun', name: 'Солнце', category: 'star', subType: 'yellow', mass: 3, realMass: '1 M☉', type: 'Жёлтый карлик', rings: false, color: '#facc15' },
    { id: 'alpha', name: 'Альфа Центавра', category: 'star', subType: 'yellow', mass: 4, realMass: '1.1 M☉', type: 'Жёлтый карлик', rings: false, color: '#fde047' },
    { id: 'sirius', name: 'Сириус', category: 'star', subType: 'hot', mass: 5, realMass: '2.1 M☉', type: 'Белая звезда', rings: false, color: '#93c5fd' },
    { id: 'vega', name: 'Вега', category: 'star', subType: 'hot', mass: 6, realMass: '2.2 M☉', type: 'Голубая звезда', rings: false, color: '#60a5fa' },
    { id: 'arcturus', name: 'Арктур', category: 'star', subType: 'red', mass: 8, realMass: '1.1 M☉ (гигант)', type: 'Красный гигант', rings: false, color: '#fb923c' },
    { id: 'rigel', name: 'Ригель', category: 'star', subType: 'hot', mass: 10, realMass: '21 M☉', type: 'Голубой сверхгигант', rings: false, color: '#38bdf8' },

    // Сверхмассивные объекты (Уровень 3)
    { id: 'pulsar', name: 'Пульсар', category: 'extreme', subType: 'extreme', mass: 6, realMass: '1.8 M☉', type: 'Нейтронная звезда', rings: false, color: '#22d3ee' },
    { id: 'magnetar', name: 'Магнетар', category: 'extreme', subType: 'extreme', mass: 7, realMass: '2.1 M☉', type: 'Магнитная звезда', rings: false, color: '#c084fc' },
    { id: 'supernova', name: 'Сверхновая', category: 'extreme', subType: 'extreme', mass: 8, realMass: '15 M☉', type: 'Взрыв звезды', rings: false, color: '#f97316' },
    { id: 'blackhole', name: 'Чёрная дыра', category: 'extreme', subType: 'danger', mass: 9, realMass: '4 млн M☉', type: 'Сингулярность', rings: false, color: '#000000' },
    { id: 'quasar', name: 'Квазар', category: 'extreme', subType: 'danger', mass: 10, realMass: '1 млрд M☉', type: 'Активное ядро', rings: false, color: '#e879f9' },
    { id: 'andromeda', name: 'Андромеда', category: 'extreme', subType: 'extreme', mass: 12, realMass: '1 трлн M☉', type: 'Галактика', rings: false, color: '#a855f7' }
];

// Единая коллекция шаблонов вопросов
const QUESTION_COLLECTION = {
    1: ['any', 'giant', 'rocky', 'count2'],
    2: ['clear_wrong', 'move_arm', 'no_red', 'use_x2'],
    3: ['balance_any', 'catch_extreme', 'avoid_danger', 'final_storm']
};

function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function generateQuestionsForLevel(level) {
    const rules = shuffleArray(QUESTION_COLLECTION[level]);

    if (level === 1) {
        const planets = SPACE_OBJECTS.filter(o => o.category === 'planet');
        return rules.map(rule => buildLevel1Question(rule, planets));
    }

    if (level === 2) {
        const stars = SPACE_OBJECTS.filter(o => o.category === 'star');
        return rules.map(rule => buildLevel2Question(rule, stars));
    }

    return rules.map(rule => buildLevel3Question(rule));
}

function getPlanetSubsets(planets) {
    const subsets = [];
    for (let mask = 1; mask < (1 << planets.length); mask++) {
        const group = [];
        for (let i = 0; i < planets.length; i++) {
            if (mask & (1 << i)) group.push(planets[i]);
        }
        if (group.length <= 3) subsets.push(group);
    }
    return subsets;
}

function massSignature(arr) {
    return arr.map(p => p.mass).sort((a, b) => a - b).join('+');
}

function buildLevel1Question(rule, planets) {
    const subsets = shuffleArray(getPlanetSubsets(planets));
    let chosenLeft = null;
    let targetMass = 0;

    // Подбираем пару для левой и правой чаши без пересечения планет и с разными комбинациями весов
    for (const right of subsets) {
        if (rule === 'giant' && !right.every(p => p.subType === 'giant')) continue;
        if (rule === 'rocky' && !right.every(p => p.subType === 'rocky')) continue;
        if (rule === 'count2' && right.length !== 2) continue;

        const sum = right.reduce((s, p) => s + p.mass, 0);
        if (rule === 'any' && sum < 3) continue;

        const rightIds = new Set(right.map(p => p.id));
        const rSig = massSignature(right);

        const left = subsets.find(l => {
            if (l.some(p => rightIds.has(p.id))) return false;
            if (l.reduce((s, p) => s + p.mass, 0) !== sum) return false;
            return massSignature(l) !== rSig;
        });

        if (left) {
            chosenLeft = left;
            targetMass = sum;
            break;
        }
    }

    let text = `Уравновесь массу ${targetMass} любыми оставшимися планетами`;
    if (rule === 'giant') text = `Набери массу ${targetMass}, используя ТОЛЬКО газовые гиганты`;
    if (rule === 'rocky') text = `Набери массу ${targetMass}, используя ТОЛЬКО каменистые планеты`;
    if (rule === 'count2') text = `Уравновесь массу ${targetMass}, поставив справа РОВНО 2 планеты`;

    return { rule, targetMass, leftObjects: chosenLeft, text };
}

function getStarConfigs(stars) {
    const configs = [];
    for (let i = -1; i < stars.length; i++) {
        for (let j = -1; j < stars.length; j++) {
            if (i === -1 && j === -1) continue;
            if (i === j) continue;
            const s1 = i >= 0 ? stars[i] : null;
            const s2 = j >= 0 ? stars[j] : null;
            const moment = (s1 ? s1.mass : 0) + (s2 ? s2.mass * 2 : 0);
            configs.push({ s1, s2, moment });
        }
    }
    return configs;
}

function buildLevel2Question(rule, stars) {
    const allConfigs = shuffleArray(getStarConfigs(stars));

    if (rule === 'move_arm') {
        for (const solo of shuffleArray(stars)) {
            const moment = solo.mass * 2;
            const left = allConfigs.find(c =>
                c.moment === moment &&
                c.s1?.id !== solo.id &&
                c.s2?.id !== solo.id
            );
            if (left) {
                return {
                    rule,
                    targetMoment: moment,
                    leftSlot1: left.s1,
                    leftSlot2: left.s2,
                    initRight1: solo,
                    initRight2: null,
                    text: `Перетащи звезду на плечо ×2 (или дополни балку), чтобы момент стал ${moment}`
                };
            }
        }
    }

    let chosenRight = null;
    let chosenLeft = null;

    for (const right of allConfigs) {
        if (rule === 'use_x2' && !right.s2) continue;
        if (rule === 'no_red') {
            if ((right.s1 && right.s1.subType === 'red') || (right.s2 && right.s2.subType === 'red')) continue;
        }

        const rightIds = new Set([right.s1?.id, right.s2?.id].filter(Boolean));
        const left = allConfigs.find(l => {
            if (l.moment !== right.moment) return false;
            const lIds = [l.s1?.id, l.s2?.id].filter(Boolean);
            return !lIds.some(id => rightIds.has(id));
        });

        if (left) {
            chosenRight = right;
            chosenLeft = left;
            break;
        }
    }

    let initRight1 = null;
    let initRight2 = null;
    let text = '';

    if (rule === 'clear_wrong') {
        const leftIds = new Set([chosenLeft.s1?.id, chosenLeft.s2?.id].filter(Boolean));
        const decoy = stars.find(s => !leftIds.has(s.id) && s.mass * 2 > chosenLeft.moment)
            || stars.find(s => !leftIds.has(s.id) && s.mass * 2 !== chosenLeft.moment)
            || stars[stars.length - 1];
        initRight2 = decoy;
        text = `Убери лишнюю звезду (перетащи в лоток) и уравновесь момент ${chosenLeft.moment}`;
    } else if (rule === 'no_red') {
        text = `Уравновесь момент ${chosenLeft.moment}, НЕ используя красные звёзды`;
    } else {
        text = `Уравновесь момент ${chosenLeft.moment}, обязательно используя дальнее плечо (×2)`;
    }

    return {
        rule,
        targetMoment: chosenLeft.moment,
        leftSlot1: chosenLeft.s1,
        leftSlot2: chosenLeft.s2,
        initRight1,
        initRight2,
        text
    };
}

function buildLevel3Question(rule) {
    if (rule === 'catch_extreme') {
        return {
            rule,
            startLeft: 8,
            startRight: 0,
            needExtreme: true,
            forbidDanger: false,
            text: 'Поймай сверхмассивный объект (Пульсар, Дыру и т.д.) и выровняй крен (разница ≤ 2)'
        };
    }
    if (rule === 'avoid_danger') {
        return {
            rule,
            startLeft: 0,
            startRight: 6,
            needExtreme: false,
            forbidDanger: true,
            text: 'Выровняй баланс (разница ≤ 2), уворачиваясь или сбивая Пробелом Чёрные дыры и Квазары!'
        };
    }
    if (rule === 'final_storm') {
        return {
            rule,
            startLeft: 9,
            startRight: 0,
            needExtreme: false,
            forbidDanger: false,
            text: 'Финальный шторм на высокой скорости! Добейся разницы не более ±2'
        };
    }
    return {
        rule: 'balance_any',
        startLeft: 6,
        startRight: 0,
        needExtreme: false,
        forbidDanger: false,
        text: 'Выровняй гравитационный баланс (разница ≤ 2), ловя падающие объекты левой/правой стороной'
    };
}

// Работа с localStorage (JSON)
const KEY_PLAYER = 'balansir_current_player';
const KEY_LAST_RESULT = 'balansir_last_result';
const KEY_RATING = 'balansir_rating';

function saveCurrentPlayer(name) {
    localStorage.setItem(KEY_PLAYER, name);
}

function getCurrentPlayer() {
    return localStorage.getItem(KEY_PLAYER) || '';
}

function getRatingList() {
    const raw = localStorage.getItem(KEY_RATING);
    if (!raw) return [];
    try {
        return JSON.parse(raw);
    } catch (e) {
        return [];
    }
}

function saveGameResult(resultObj) {
    localStorage.setItem(KEY_LAST_RESULT, JSON.stringify(resultObj));

    const list = getRatingList();
    list.push(resultObj);
    list.sort((a, b) => b.score - a.score);
    localStorage.setItem(KEY_RATING, JSON.stringify(list));
}

function getLastResult() {
    const raw = localStorage.getItem(KEY_LAST_RESULT);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch (e) {
        return null;
    }
}

function clearRatingList() {
    localStorage.removeItem(KEY_RATING);
    localStorage.removeItem(KEY_LAST_RESULT);
}
