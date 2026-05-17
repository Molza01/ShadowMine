const svc = require('../services/missionService');
const xpService = require('../services/xpService');

exports.list = async (req, res, next) => {
  try { res.json({ items: await svc.listForUser(req.user.walletAddress) }); } catch (e) { next(e); }
};

exports.claim = async (req, res, next) => {
  try {
    const mission = await svc.claim(req.user.walletAddress, req.params.key);
    if (mission.rewardXp) await xpService.awardXp(req.user.walletAddress, mission.rewardXp, { reason: 'mission' });
    if (mission.rewardCredits) await xpService.awardCredits(req.user.walletAddress, mission.rewardCredits, { reason: 'mission' });
    res.json({ ok: true, mission });
  } catch (e) { next(e); }
};
