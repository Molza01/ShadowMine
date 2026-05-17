const User = require('../models/User');
const GameSession = require('../models/GameSession');

const since = (hours) => new Date(Date.now() - hours * 3600 * 1000);

/** Aggregate top players by profit within a time window. */
async function topByProfit({ hours = 24, limit = 50 } = {}) {
  return GameSession.aggregate([
    { $match: { result: 'cashout', endedAt: { $gte: since(hours) } } },
    {
      $group: {
        _id: '$walletAddress',
        totalProfit: { $sum: '$profit' },
        wins: { $sum: 1 },
        bestMultiplier: { $max: '$multiplier' },
      },
    },
    { $sort: { totalProfit: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: 'walletAddress',
        as: 'user',
      },
    },
    { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        walletAddress: '$_id',
        totalProfit: 1,
        wins: 1,
        bestMultiplier: 1,
        username: '$user.username',
        avatar: '$user.avatar',
        level: '$user.level',
      },
    },
  ]);
}

async function topByMultiplier(limit = 50) {
  return User.find({ highestMultiplier: { $gt: 0 } })
    .sort({ highestMultiplier: -1 })
    .limit(limit)
    .select('walletAddress username avatar level highestMultiplier wins')
    .lean();
}

async function topByXp(limit = 50) {
  return User.find()
    .sort({ xp: -1 })
    .limit(limit)
    .select('walletAddress username avatar level xp wins')
    .lean();
}

async function topByWins(limit = 50) {
  return User.find()
    .sort({ wins: -1 })
    .limit(limit)
    .select('walletAddress username avatar level wins totalGames')
    .lean();
}

module.exports = {
  daily:   ({ limit } = {}) => topByProfit({ hours: 24, limit }),
  weekly:  ({ limit } = {}) => topByProfit({ hours: 24 * 7, limit }),
  multiplier: topByMultiplier,
  xp:      topByXp,
  wins:    topByWins,
};
