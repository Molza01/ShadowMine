const svc = require('../services/leaderboardService');

exports.daily      = async (_req, res, next) => { try { res.json({ items: await svc.daily({ limit: 50 }) }); } catch (e) { next(e); } };
exports.weekly     = async (_req, res, next) => { try { res.json({ items: await svc.weekly({ limit: 50 }) }); } catch (e) { next(e); } };
exports.multiplier = async (_req, res, next) => { try { res.json({ items: await svc.multiplier(50) }); } catch (e) { next(e); } };
exports.xp         = async (_req, res, next) => { try { res.json({ items: await svc.xp(50) }); } catch (e) { next(e); } };
exports.wins       = async (_req, res, next) => { try { res.json({ items: await svc.wins(50) }); } catch (e) { next(e); } };
