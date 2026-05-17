const mongoose = require('mongoose');

const ReferralSchema = new mongoose.Schema(
  {
    referrer:      { type: String, required: true, lowercase: true, index: true }, // wallet
    referredUser:  { type: String, required: true, lowercase: true, unique: true }, // wallet (one referral per user)
    referralCode:  { type: String, required: true },
    referrerReward: { type: Number, default: 25 },
    refereeReward:  { type: Number, default: 50 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Referral', ReferralSchema);
