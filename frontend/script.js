const API_URL = 'http://localhost:3000/api';

async function loadStats() {
    const playerId = document.getElementById('playerIdInput').value;

    if (!playerId) {
        alert('Por favor ingresa tu ID de jugador');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/load/${playerId}`);
        const data = await response.json();

        if (data.success) {
            displayStats(data.data);
        } else {
            alert('Jugador no encontrado');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar estadísticas');
    }
}

function displayStats(gameData) {
    document.getElementById('playerName').textContent = gameData.playerName;
    document.getElementById('totalTime').textContent =
        `Tiempo total: ${formatTime(gameData.totalTimePlayed)}`;

    const gamesList = document.getElementById('gamesList');
    gamesList.innerHTML = '';

    gameData.minigames.forEach(game => {
        const gameDiv = document.createElement('div');
        gameDiv.className = 'game-card';
        gameDiv.innerHTML = `
            <h4>${game.gameId}</h4>
            <p>Mejor puntuación: ${game.bestScore}</p>
            <p>Tiempo jugado: ${formatTime(game.timePlayed)}</p>
            <p>Última vez: ${new Date(game.lastPlayed).toLocaleDateString()}</p>
        `;
        gamesList.appendChild(gameDiv);
    });
}

function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
}