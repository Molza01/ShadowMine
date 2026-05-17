const mongoose = require('mongoose');

const GameSessionSchema = new mongoose.Schema(
  {
    walletAddress: { type: String, required: true, lowercase: true, index: true },

    mode: { type: String, enum: ['practice', 'stake'], required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'insane'], required: true },

    stake: { type: Number, default: 0 }, // in credits (practice) or wei units (stake)
    currency: { type: String, enum: ['CREDITS', 'NATIVE'], default: 'CREDITS' },

    // Provably fair
    serverSeedHash: { type: String, required: true },
    serverSeed:     { type: String, default: null },   // revealed after the round
    clientSeed:     { type: String, required: true },
    nonce:          { type: Number, required: true },

    bombs:        { type: Number, required: true },
    bombTiles:    [{ type: Number }],     // hidden until reveal/end
    selectedTiles:[{ type: Number }],     // tiles the player clicked, in order

    gemsFound:  { type: Number, default: 0 },
    multiplier: { type: Number, default: 1 },
    profit:     { type: Number, default: 0 },
    payout:     { type: Number, default: 0 },

    result: { type: String, enum: ['active', 'cashout', 'bust', 'abandoned'], default: 'active' },

    // On-chain reference (for stake mode)
    txHash:      { type: String, default: null },
    contractRoundId: { type: String, default: null },

    startedAt: { type: Date, default: Date.now },
    endedAt:   { type: Date, default: null },
  },
  { timestamps: true }
);

GameSessionSchema.index({ walletAddress: 1, createdAt: -1 });

module.exports = mongoose.model('GameSession', GameSessionSchema);
