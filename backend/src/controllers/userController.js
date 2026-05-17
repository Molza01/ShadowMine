const User = require('../models/User');
const GameSession = require('../models/GameSession');
const { progress } = require('../services/levelService');

exports.getProfile = async (req, res, next) => {
  try {
    const wallet = (req.params.wallet || req.user.walletAddress).toLowerCase();
    const user = await User.findOne({ walletAddress: wallet });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const recentGames = await GameSession.find({ walletAddress: wallet })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.json({
      user: user.toObject(),
      progress: progress(user.xp),
      recentGames,
    });
  } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const wallet = req.user.walletAddress;
    const { username, avatar } = req.body;
    const update = {};
    if (username) update.username = String(username).trim().slice(0, 24);
    if (avatar) update.avatar = String(avatar).slice(0, 32);
    const user = await User.findOneAndUpdate({ walletAddress: wallet }, update, { new: true });
    res.json({ user });
  } catch (err) { next(err); }
};

exports.stats = async (req, res, next) => {
  try {
    const wallet = req.user.walletAddress;
    const user = await User.findOne({ walletAddress: wallet });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const agg = await GameSession.aggregate([
      { $match: { walletAddress: wallet } },
      {
        $group: {
          _id: null,
          totalGames: { $sum: 1 },
          totalGems: { $sum: '$gemsFound' },
          totalProfit: { $sum: '$profit' },
          avgMultiplier: { $avg: '$multiplier' },
          maxMultiplier: { $max: '$multiplier' },
        },
      },
    ]);

    const byDay = await GameSession.aggregate([
      { $match: { walletAddress: wallet, createdAt: { $gte: new Date(Date.now() - 30 * 86400 * 1000) } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          games: { $sum: 1 },
          profit: { $sum: '$profit' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      user: user.toObject(),
      stats: agg[0] || {},
      timeline: byDay,
      progress: progress(user.xp),
    });
  } catch (err) { next(err); }
};
