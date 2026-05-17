const { ACHIEVEMENT_DEFS } = require('../services/achievementService');
const User = require('../models/User');

exports.list = async (req, res, next) => {
  try {
    const user = await User.findOne({ walletAddress: req.user.walletAddress });
    const unlocked = new Set(user?.achievements || []);
    res.json({
      items: ACHIEVEMENT_DEFS.map((a) => ({
        ...a,
        unlocked: unlocked.has(a.key),
        test: undefined,
      })),
    });
  } catch (e) { next(e); }
};
