const User = require('../models/User');
const DailyClaim = require('../models/DailyClaim');
const { DAILY_REWARDS } = require('../config/constants');

const sameDay = (a, b) => a.toDateString() === b.toDateString();
const oneDay = 24 * 3600 * 1000;

exports.status = async (req, res, next) => {
  try {
    const user = await User.findOne({ walletAddress: req.user.walletAddress });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const canClaim = !user.lastClaimAt || !sameDay(user.lastClaimAt, new Date());
    const nextDay = ((user.streak || 0) % 7) + 1;
    const reward = DAILY_REWARDS.find((r) => r.day === nextDay);
    res.json({
      streak: user.streak || 0,
      canClaim,
      nextDay,
      nextReward: reward,
      schedule: DAILY_REWARDS,
    });
  } catch (e) { next(e); }
};

exports.claim = async (req, res, next) => {
  try {
    const user = await User.findOne({ walletAddress: req.user.walletAddress });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const now = new Date();
    if (user.lastClaimAt && sameDay(user.lastClaimAt, now)) {
      return res.status(400).json({ error: 'Already claimed today' });
    }
    // Reset streak if missed > 1 day
    if (user.lastClaimAt && now - user.lastClaimAt > 2 * oneDay) {
      user.streak = 0;
    }
    const day = ((user.streak || 0) % 7) + 1;
    const reward = DAILY_REWARDS.find((r) => r.day === day) || DAILY_REWARDS[0];

    user.credits += reward.credits;
    user.streak = (user.streak || 0) + 1;
    user.lastClaimAt = now;
    await user.save();

    await DailyClaim.create({
      walletAddress: user.walletAddress,
      day,
      credits: reward.credits,
      mystery: !!reward.mystery,
    });

    req.app.get('io')?.to(`user:${user.walletAddress}`).emit('reward:daily', { day, reward });
    res.json({ ok: true, reward, streak: user.streak, credits: user.credits });
  } catch (e) { next(e); }
};
