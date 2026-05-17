const User = require('../models/User');

/**
 * Definitions of achievements with auto-evaluation rules.
 *  Each rule receives the user (post-game) and a context describing the round.
 */
const ACHIEVEMENT_DEFS = [
  {
    key: 'first_win',
    title: 'First Win',
    description: 'Win your first round by cashing out.',
    badge: 'medal-bronze',
    rarity: 'common',
    xpReward: 20,
    test: (user) => user.wins === 1,
  },
  {
    key: 'gem_collector',
    title: 'Gem Collector',
    description: 'Find 50 gems across all games.',
    badge: 'gem-cluster',
    rarity: 'common',
    xpReward: 50,
    test: (_user, ctx) => ctx.lifetimeGems >= 50,
  },
  {
    key: 'bomb_dodger',
    title: 'Bomb Dodger',
    description: 'Cash out 5 times on Hard or Insane difficulty.',
    badge: 'shield-spark',
    rarity: 'rare',
    xpReward: 100,
    test: (_user, ctx) => ctx.hardCashouts >= 5,
  },
  {
    key: 'high_roller',
    title: 'High Roller',
    description: 'Reach a multiplier of 10x or higher.',
    badge: 'flame',
    rarity: 'epic',
    xpReward: 150,
    test: (user) => user.highestMultiplier >= 10,
  },
  {
    key: 'risk_master',
    title: 'Risk Master',
    description: 'Cash out 3 games in a row.',
    badge: 'chess-knight',
    rarity: 'rare',
    xpReward: 120,
    test: (_user, ctx) => ctx.cashoutStreak >= 3,
  },
  {
    key: 'legend_player',
    title: 'Legend Player',
    description: 'Reach level 10 — Gem Legend.',
    badge: 'crown',
    rarity: 'legendary',
    xpReward: 500,
    test: (user) => user.level >= 10,
  },
];

/**
 * Evaluate which achievements should now be unlocked.
 * Returns array of newly unlocked achievement definitions.
 */
async function evaluate(walletAddress, ctx = {}) {
  const user = await User.findOne({ walletAddress: walletAddress.toLowerCase() });
  if (!user) return [];

  const unlocked = new Set(user.achievements || []);
  const newly = [];

  for (const def of ACHIEVEMENT_DEFS) {
    if (unlocked.has(def.key)) continue;
    try {
      if (def.test(user, ctx)) {
        unlocked.add(def.key);
        newly.push(def);
      }
    } catch (_) { /* ignore */ }
  }

  if (newly.length) {
    user.achievements = Array.from(unlocked);
    user.xp += newly.reduce((s, a) => s + (a.xpReward || 0), 0);
    await user.save();
  }
  return newly;
}

module.exports = { evaluate, ACHIEVEMENT_DEFS };
