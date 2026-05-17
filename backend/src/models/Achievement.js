const mongoose = require('mongoose');

const AchievementSchema = new mongoose.Schema(
  {
    key:         { type: String, required: true, unique: true },
    title:       { type: String, required: true },
    description: { type: String, required: true },
    badge:       { type: String, required: true },     // icon key
    rarity:      { type: String, enum: ['common', 'rare', 'epic', 'legendary'], default: 'common' },
    xpReward:    { type: Number, default: 0 },
    creditsReward: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Achievement', AchievementSchema);
