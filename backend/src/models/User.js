const mongoose = require('mongoose');
const crypto = require('crypto');

const ACHIEVEMENT_KEYS = [
  'first_win',
  'gem_collector',
  'bomb_dodger',
  'high_roller',
  'risk_master',
  'legend_player',
];

const UserSchema = new mongoose.Schema(
  {
    walletAddress: { type: String, required: true, unique: true, lowercase: true, index: true },
    username:      { type: String, required: true, trim: true, maxlength: 24 },
    avatar:        { type: String, default: 'avatar-01' },

    level: { type: Number, default: 1, min: 1, max: 10 },
    xp:    { type: Number, default: 0, min: 0 },

    credits: { type: Number, default: 0, min: 0 },

    totalGames:        { type: Number, default: 0 },
    wins:              { type: Number, default: 0 },
    losses:            { type: Number, default: 0 },
    highestMultiplier: { type: Number, default: 0 },
    totalWagered:      { type: Number, default: 0 },
    totalWon:          { type: Number, default: 0 },

    // Engagement
    streak:       { type: Number, default: 0 },
    lastClaimAt:  { type: Date, default: null },
    lastLoginAt:  { type: Date, default: Date.now },

    // Referrals
    referralCode:    { type: String, unique: true, index: true },
    referredBy:      { type: String, default: null }, // referralCode of referrer
    referredUsers:   [{ type: String }], // list of walletAddresses

    // Achievements unlocked (keys)
    achievements: [{ type: String, enum: ACHIEVEMENT_KEYS }],

    // Auth nonce for SIWE / signed message login
    authNonce: { type: String, default: () => crypto.randomBytes(16).toString('hex') },

    joinDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

UserSchema.pre('save', function (next) {
  if (!this.referralCode) {
    this.referralCode = crypto.randomBytes(4).toString('hex').toUpperCase();
  }
  next();
});

UserSchema.virtual('winRate').get(function () {
  return this.totalGames > 0 ? (this.wins / this.totalGames) * 100 : 0;
});

UserSchema.set('toJSON', { virtuals: true });
UserSchema.set('toObject', { virtuals: true });

UserSchema.statics.ACHIEVEMENT_KEYS = ACHIEVEMENT_KEYS;

module.exports = mongoose.model('User', UserSchema);
