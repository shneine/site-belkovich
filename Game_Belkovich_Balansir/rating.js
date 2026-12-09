const lastResultBox = document.getElementById('last-result');
const ratingBody = document.getElementById('rating-body');
const lastResult = getLastResult();
const ratingList = getRatingList();

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

lastResultBox.innerHTML = lastResult
    ? `<h2>${esc(lastResult.status)}</h2>
       <p>Пилот: <strong>${esc(lastResult.player)}</strong> | Баллы: <strong>${lastResult.score}</strong> | Уровень: <strong>${lastResult.level} / 3</strong></p>
       <p class="muted">${esc(lastResult.reason)}</p>`
    : `<h2>Рейтинг космических пилотов</h2>
       <p class="muted">Сыграйте партию, чтобы увидеть здесь свой результат.</p>`;

ratingBody.innerHTML = ratingList.length
    ? ratingList.map((entry, idx) => {
        const isCurr = lastResult && entry.date === lastResult.date && entry.player === lastResult.player;
        return `<tr class="${isCurr ? 'current-row' : ''}">
            <td>${idx + 1}</td>
            <td><strong>${esc(entry.player)}</strong></td>
            <td>${entry.score}</td>
            <td>${entry.level} / 3</td>
            <td>${esc(entry.status)}</td>
            <td>${esc(entry.date)}</td>
        </tr>`;
    }).join('')
    : '<tr><td colspan="6" class="empty-cell">Пока нет сохранённых результатов</td></tr>';

document.getElementById('play-again-btn').addEventListener('click', () => {
    window.location.href = getCurrentPlayer() ? 'game.html' : 'index.html';
});

document.getElementById('clear-rating-btn').addEventListener('click', () => {
    clearRatingList();
    window.location.reload();
});
