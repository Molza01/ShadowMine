const User = require('../models/User');
const { levelFromXp } = require('./levelService');

/**
 * Award XP and recompute level. Returns { xp, level, leveledUp }.
 */
async function awardXp(walletAddress, amount, { reason } = {}) {
  const user = await User.findOne({ walletAddress: walletAddress.toLowerCase() });
  if (!user) return null;

  const prevLevel = user.level;
  user.xp += amount;
  const newLevel = levelFromXp(user.xp).level;
  const leveledUp = newLevel > prevLevel;
  user.level = newLevel;

  await user.save();
  return { xp: user.xp, level: user.level, leveledUp, reason };
}

/** Reward credits (cannot be withdrawn — internal balance). */
async function awardCredits(walletAddress, amount, { reason } = {}) {
  const user = await User.findOneAndUpdate(
    { walletAddress: walletAddress.toLowerCase() },
    { $inc: { credits: amount } },
    { new: true }
  );
  return user ? { credits: user.credits, reason } : null;
}

module.exports = { awardXp, awardCredits };
