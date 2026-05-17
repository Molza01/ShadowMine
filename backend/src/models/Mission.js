const mongoose = require('mongoose');

const MissionSchema = new mongoose.Schema(
  {
    key:         { type: String, required: true, unique: true },
    title:       { type: String, required: true },
    description: { type: String, required: true },
    type:        { type: String, enum: ['daily', 'weekly', 'permanent'], default: 'daily' },
    // What event triggers progress
    metric:      { type: String, enum: [
      'games_played',
      'gems_found',
      'wins',
      'cashouts',
      'practice_games',
      'stake_games',
      'consecutive_wins',
      'multiplier_reached',
    ], required: true },
    target:      { type: Number, required: true },
    rewardXp:    { type: Number, default: 0 },
    rewardCredits: { type: Number, default: 0 },
    rewardBadge: { type: String, default: null },
    active:      { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mission', MissionSchema);
