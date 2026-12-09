const nameInput = document.getElementById('player-name');
const startBtn = document.getElementById('start-btn');
const errorBox = document.getElementById('auth-error');

const savedName = getCurrentPlayer();
if (savedName) {
    nameInput.value = savedName;
}

function startGame() {
    const name = nameInput.value.trim();
    if (!name) {
        errorBox.textContent = 'Пожалуйста, введите имя перед началом игры!';
        nameInput.focus();
        return;
    }
    saveCurrentPlayer(name);
    window.location.href = 'game.html';
}

startBtn.addEventListener('click', startGame);

nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        startGame();
    }
});
