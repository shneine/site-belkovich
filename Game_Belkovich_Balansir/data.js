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

// Генерация 4 случайных вопросов для выбранного уровня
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

function buildLevel1Question(rule, planets) {
    let picked = [];
    let text = '';

    if (rule === 'giant') {
        const giants = shuffleArray(planets.filter(p => p.subType === 'giant'));
        picked = giants.slice(0, Math.random() < 0.5 ? 1 : 2);
        const targetMass = picked.reduce((s, p) => s + p.mass, 0);
        text = `Уравновесь массу ${targetMass}, используя ТОЛЬКО газовые гиганты`;
        return { rule, targetMass, leftObjects: picked, text };
    }

    if (rule === 'rocky') {
        const rocky = shuffleArray(planets.filter(p => p.subType === 'rocky'));
        picked = rocky.slice(0, 2);
        const targetMass = picked.reduce((s, p) => s + p.mass, 0);
        text = `Уравновесь массу ${targetMass}, используя ТОЛЬКО каменистые планеты`;
        return { rule, targetMass, leftObjects: picked, text };
    }

    if (rule === 'count2') {
        picked = shuffleArray(planets).slice(0, 2);
        const targetMass = picked.reduce((s, p) => s + p.mass, 0);
        text = `Уравновесь массу ${targetMass}, поставив справа РОВНО 2 планеты`;
        return { rule, targetMass, leftObjects: picked, text };
    }

    picked = shuffleArray(planets).slice(0, Math.random() < 0.4 ? 1 : 2);
    const targetMass = picked.reduce((s, p) => s + p.mass, 0);
    text = `Уравновесь массу ${targetMass} любыми планетами`;
    return { rule: 'any', targetMass, leftObjects: picked, text };
}

function buildLevel2Question(rule, stars) {
    const pool = rule === 'no_red'
        ? stars.filter(s => s.subType !== 'red')
        : stars;

    const shuffled = shuffleArray(pool);
    const leftSlot1 = Math.random() < 0.5 ? shuffled[0] : null;
    const leftSlot2 = shuffled[1];
    const targetMoment = (leftSlot1 ? leftSlot1.mass : 0) + leftSlot2.mass * 2;

    let initRight1 = null;
    let initRight2 = null;
    let text = '';

    if (rule === 'clear_wrong') {
        // Ставим лишнюю тяжёлую звезду на правую сторону, чтобы её убрали ПКМ
        const decoy = stars.find(s => s !== leftSlot1 && s !== leftSlot2 && s.mass * 2 > targetMoment)
            || stars.find(s => s.mass * 2 !== targetMoment && s.mass !== targetMoment)
            || stars[stars.length - 1];
        initRight2 = decoy;
        text = `Сбрось лишнюю звезду (ПКМ) и уравновесь момент ${targetMoment} (2× клик)`;
    } else if (rule === 'move_arm') {
        // Кладём нужную звезду не на то плечо (×1 вместо ×2)
        const solo = shuffled[0];
        const moment = solo.mass * 2;
        initRight1 = solo;
        return {
            rule,
            targetMoment: moment,
            leftSlot1: null,
            leftSlot2: solo,
            initRight1,
            initRight2: null,
            text: `Переложи звезду на нужное плечо (2× клик), чтобы момент стал ${moment}`
        };
    } else if (rule === 'no_red') {
        text = `Уравновесь момент ${targetMoment}, НЕ используя красные звёзды`;
    } else {
        text = `Уравновесь момент ${targetMoment}, обязательно используя дальнее плечо (×2)`;
    }

    return {
        rule,
        targetMoment,
        leftSlot1,
        leftSlot2,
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
