const mongoose = require('mongoose');

const DailyClaimSchema = new mongoose.Schema(
  {
    walletAddress: { type: String, required: true, lowercase: true },
    day:           { type: Number, required: true, min: 1, max: 7 },
    credits:       { type: Number, default: 0 },
    mystery:       { type: Boolean, default: false },
    claimedAt:     { type: Date, default: Date.now },
  },
  { timestamps: true }
);

DailyClaimSchema.index({ walletAddress: 1, claimedAt: -1 });

module.exports = mongoose.model('DailyClaim', DailyClaimSchema);
