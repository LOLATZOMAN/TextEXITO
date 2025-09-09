const mongoose = require('mongoose');

const miniGameStatsSchema = new mongoose.Schema({
    gameId: String,
    bestScore: Number,
    timePlayed: Number,
    lastPlayed: Date
});

const gameDataSchema = new mongoose.Schema({
    playerId: { type: String, required: true, unique: true },
    playerName: String,
    lastPlayed: Date,
    totalTimePlayed: Number,
    minigames: [miniGameStatsSchema],
    lastSync: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GameData', gameDataSchema);