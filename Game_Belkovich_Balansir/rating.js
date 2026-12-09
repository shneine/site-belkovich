const lastResultBox = document.getElementById('last-result');
const ratingBody = document.getElementById('rating-body');
const playAgainBtn = document.getElementById('play-again-btn');
const clearRatingBtn = document.getElementById('clear-rating-btn');

const lastResult = getLastResult();
const ratingList = getRatingList();

if (lastResult) {
    const title = document.createElement('h2');
    title.textContent = lastResult.status;

    const info = document.createElement('p');
    info.textContent = `Пилот: ${lastResult.player} | Баллы: ${lastResult.score} | Уровень: ${lastResult.level} / 3`;

    const reason = document.createElement('p');
    reason.style.color = '#94a3b8';
    reason.style.fontSize = '13px';
    reason.style.marginTop = '4px';
    reason.textContent = lastResult.reason;

    lastResultBox.appendChild(title);
    lastResultBox.appendChild(info);
    lastResultBox.appendChild(reason);
} else {
    const title = document.createElement('h2');
    title.textContent = 'Рейтинг космических пилотов';
    const desc = document.createElement('p');
    desc.style.color = '#94a3b8';
    desc.style.fontSize = '14px';
    desc.textContent = 'Сыграйте партию, чтобы увидеть здесь свой результат.';
    lastResultBox.appendChild(title);
    lastResultBox.appendChild(desc);
}

if (ratingList.length === 0) {
    ratingBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #94a3b8;">Пока нет сохранённых результатов</td></tr>';
} else {
    ratingList.forEach((entry, idx) => {
        const tr = document.createElement('tr');
        if (lastResult && entry.date === lastResult.date && entry.player === lastResult.player) {
            tr.className = 'current-row';
        }

        const cells = [
            idx + 1,
            entry.player,
            entry.score,
            `${entry.level} / 3`,
            entry.status,
            entry.date
        ];

        cells.forEach((val, colIdx) => {
            const td = document.createElement('td');
            td.textContent = val;
            if (colIdx === 1) td.style.fontWeight = 'bold';
            tr.appendChild(td);
        });

        ratingBody.appendChild(tr);
    });
}

playAgainBtn.addEventListener('click', () => {
    if (getCurrentPlayer()) {
        window.location.href = 'game.html';
    } else {
        window.location.href = 'index.html';
    }
});

clearRatingBtn.addEventListener('click', () => {
    clearRatingList();
    window.location.reload();
});
