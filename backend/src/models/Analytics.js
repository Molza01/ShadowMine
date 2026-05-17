const mongoose = require('mongoose');

/**
 * Aggregate analytics (single document, upserted).
 * Per-user analytics can be computed via aggregation on GameSession.
 */
const AnalyticsSchema = new mongoose.Schema(
  {
    scope:           { type: String, default: 'global', unique: true },
    gamesPlayed:     { type: Number, default: 0 },
    bombsTriggered:  { type: Number, default: 0 },
    gemsRevealed:    { type: Number, default: 0 },
    totalVolume:     { type: Number, default: 0 },
    totalPayout:     { type: Number, default: 0 },
    highestWin:      { type: Number, default: 0 },
    highestMultiplier: { type: Number, default: 0 },
    uniquePlayers:   { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Analytics', AnalyticsSchema);
