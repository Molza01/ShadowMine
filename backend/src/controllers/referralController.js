const User = require('../models/User');
const Referral = require('../models/Referral');

exports.summary = async (req, res, next) => {
  try {
    const wallet = req.user.walletAddress;
    const user = await User.findOne({ walletAddress: wallet });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const referrals = await Referral.find({ referrer: wallet }).sort({ createdAt: -1 }).lean();
    const totalEarned = referrals.reduce((s, r) => s + (r.referrerReward || 0), 0);

    res.json({
      referralCode: user.referralCode,
      totalReferrals: referrals.length,
      totalEarned,
      referrals: referrals.map((r) => ({
        referredUser: r.referredUser,
        reward: r.referrerReward,
        date: r.createdAt,
      })),
    });
  } catch (err) { next(err); }
};
