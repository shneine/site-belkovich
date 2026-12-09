const nameInput = document.getElementById('player-name');
const errorBox = document.getElementById('auth-error');
nameInput.value = getCurrentPlayer();

function startGame() {
    const name = nameInput.value.trim();
    if (!name) {
        errorBox.textContent = 'Введите имя перед началом игры!';
        return nameInput.focus();
    }
    saveCurrentPlayer(name);
    window.location.href = 'game.html';
}

document.getElementById('start-btn').addEventListener('click', startGame);
nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') startGame(); });
