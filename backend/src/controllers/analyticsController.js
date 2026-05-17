const Analytics = require('../models/Analytics');
const GameSession = require('../models/GameSession');

exports.global = async (_req, res, next) => {
  try {
    const a = (await Analytics.findOne({ scope: 'global' })) || {};
    res.json({ analytics: a.toObject ? a.toObject() : a });
  } catch (e) { next(e); }
};

exports.user = async (req, res, next) => {
  try {
    const wallet = req.user.walletAddress;
    const agg = await GameSession.aggregate([
      { $match: { walletAddress: wallet } },
      {
        $group: {
          _id: null,
          totalGames: { $sum: 1 },
          wins: { $sum: { $cond: [{ $eq: ['$result', 'cashout'] }, 1, 0] } },
          losses: { $sum: { $cond: [{ $eq: ['$result', 'bust'] }, 1, 0] } },
          avgMultiplier: { $avg: '$multiplier' },
          maxMultiplier: { $max: '$multiplier' },
          totalProfit: { $sum: '$profit' },
          totalGems: { $sum: '$gemsFound' },
        },
      },
    ]);

    const timeline = await GameSession.aggregate([
      { $match: { walletAddress: wallet, createdAt: { $gte: new Date(Date.now() - 30 * 86400 * 1000) } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          games: { $sum: 1 },
          wins: { $sum: { $cond: [{ $eq: ['$result', 'cashout'] }, 1, 0] } },
          profit: { $sum: '$profit' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const distribution = await GameSession.aggregate([
      { $match: { walletAddress: wallet } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } },
    ]);

    res.json({
      summary: agg[0] || {},
      timeline,
      distribution,
    });
  } catch (e) { next(e); }
};
