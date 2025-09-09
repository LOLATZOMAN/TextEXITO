const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Conectar a MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Conectado a MongoDB Atlas'))
    .catch(err => console.error('Error conectando a MongoDB:', err));

// Rutas
app.post('/api/save', async (req, res) => {
    try {
        const { playerId, playerName, lastPlayed, totalTimePlayed, minigames } = req.body;

        // Buscar o crear datos del jugador
        let gameData = await GameData.findOne({ playerId });

        if (gameData) {
            // Actualizar datos existentes
            gameData.playerName = playerName;
            gameData.lastPlayed = new Date(lastPlayed);
            gameData.totalTimePlayed = totalTimePlayed;

            // Actualizar minijuegos
            minigames.forEach(newStats => {
                const existingGame = gameData.minigames.find(m => m.gameId === newStats.gameId);
                if (existingGame) {
                    if (newStats.bestScore > existingGame.bestScore) {
                        existingGame.bestScore = newStats.bestScore;
                    }
                    existingGame.timePlayed += newStats.timePlayed;
                    existingGame.lastPlayed = new Date(newStats.lastPlayed);
                } else {
                    gameData.minigames.push({
                        gameId: newStats.gameId,
                        bestScore: newStats.bestScore,
                        timePlayed: newStats.timePlayed,
                        lastPlayed: new Date(newStats.lastPlayed)
                    });
                }
            });
        } else {
            // Crear nuevo jugador
            gameData = new GameData({
                playerId,
                playerName,
                lastPlayed: new Date(lastPlayed),
                totalTimePlayed,
                minigames: minigames.map(m => ({
                    gameId: m.gameId,
                    bestScore: m.bestScore,
                    timePlayed: m.timePlayed,
                    lastPlayed: new Date(m.lastPlayed)
                }))
            });
        }

        gameData.lastSync = new Date();
        await gameData.save();

        res.json({ success: true, message: 'Datos guardados correctamente' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/load/:playerId', async (req, res) => {
    try {
        const gameData = await GameData.findOne({ playerId: req.params.playerId });

        if (!gameData) {
            return res.status(404).json({ success: false, error: 'Jugador no encontrado' });
        }

        res.json({ success: true, data: gameData });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});