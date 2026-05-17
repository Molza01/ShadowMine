const crypto = require('crypto');
const GameSession = require('../models/GameSession');
const User = require('../models/User');
const Analytics = require('../models/Analytics');
const { difficulties, BOARD_SIZE } = require('../config/constants');
const { generateServerSeed, hashSeed, deriveBombs } = require('../utils/provablyFair');
const { computeMultiplier } = require('../utils/multiplier');
const xpService = require('./xpService');
const missionService = require('./missionService');
const achievementService = require('./achievementService');

/**
 * Start a new game round.
 *  - mode: 'practice' | 'stake'
 *  - difficulty: 'easy' | 'medium' | 'hard' | 'insane'
 *  - stake: number (credits for practice, raw amount for stake)
 *  - clientSeed: player-supplied
 *  - txHash / contractRoundId: only for stake mode (on-chain reference)
 */
async function startGame({ walletAddress, mode, difficulty, stake, clientSeed, txHash, contractRoundId }) {
  const wallet = walletAddress.toLowerCase();
  const diff = difficulties[difficulty];
  if (!diff) throw Object.assign(new Error('Invalid difficulty'), { status: 400 });
  if (!['practice', 'stake'].includes(mode)) {
    throw Object.assign(new Error('Invalid mode'), { status: 400 });
  }
  if (mode === 'practice' && (!stake || stake <= 0)) {
    throw Object.assign(new Error('Stake must be > 0'), { status: 400 });
  }

  const user = await User.findOne({ walletAddress: wallet });
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  // Practice mode — deduct credits from the user balance
  if (mode === 'practice') {
    if (user.credits < stake) {
      throw Object.assign(new Error('Insufficient credits'), { status: 400 });
    }
    user.credits -= stake;
  }

  // Provably-fair commitment
  const serverSeed = generateServerSeed();
  const serverSeedHash = hashSeed(serverSeed);
  const finalClientSeed = clientSeed || crypto.randomBytes(8).toString('hex');
  const nonce = Date.now();
  const bombTiles = deriveBombs(serverSeed, finalClientSeed, nonce, diff.bombs);

  const session = await GameSession.create({
    walletAddress: wallet,
    mode,
    difficulty,
    stake,
    currency: mode === 'stake' ? 'NATIVE' : 'CREDITS',
    serverSeedHash,
    serverSeed, // stored privately, NEVER returned until the round ends
    clientSeed: finalClientSeed,
    nonce,
    bombs: diff.bombs,
    bombTiles, // stored privately; not returned to client until end
    selectedTiles: [],
    gemsFound: 0,
    multiplier: 1,
    profit: 0,
    payout: 0,
    result: 'active',
    txHash: txHash || null,
    contractRoundId: contractRoundId || null,
  });

  user.totalGames += 1;
  user.totalWagered += stake;
  await user.save();

  await Analytics.findOneAndUpdate(
    { scope: 'global' },
    { $inc: { gamesPlayed: 1, totalVolume: stake } },
    { upsert: true, new: true }
  );

  // mission tracking
  await missionService.trackEvent(wallet, 'games_played', 1);
  if (mode === 'practice') await missionService.trackEvent(wallet, 'practice_games', 1);
  else await missionService.trackEvent(wallet, 'stake_games', 1);

  return publicSessionView(session);
}

/** Reveal a tile. Returns updated state or busts the round. */
async function revealTile({ walletAddress, sessionId, tile }) {
  const wallet = walletAddress.toLowerCase();
  const session = await GameSession.findById(sessionId);
  if (!session) throw Object.assign(new Error('Session not found'), { status: 404 });
  if (session.walletAddress !== wallet) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (session.result !== 'active') throw Object.assign(new Error('Session ended'), { status: 400 });
  if (tile < 0 || tile >= BOARD_SIZE) throw Object.assign(new Error('Invalid tile'), { status: 400 });
  if (session.selectedTiles.includes(tile)) {
    throw Object.assign(new Error('Tile already revealed'), { status: 400 });
  }

  session.selectedTiles.push(tile);

  const isBomb = session.bombTiles.includes(tile);

  if (isBomb) {
    session.result = 'bust';
    session.endedAt = new Date();
    session.payout = 0;
    session.profit = -session.stake;
    // serverSeed is already stored — it gets revealed via endedSessionView
    await session.save();

    const user = await User.findOne({ walletAddress: wallet });
    if (user) {
      user.losses += 1;
      await user.save();
    }

    await Analytics.findOneAndUpdate(
      { scope: 'global' },
      { $inc: { bombsTriggered: 1 } },
      { upsert: true }
    );

    // Even a loss grants a small XP for participation
    await xpService.awardXp(wallet, 5, { reason: 'round_played' });

    return endedSessionView(session, { reason: 'bust', tile });
  }

  // Safe tile
  session.gemsFound += 1;
  session.multiplier = computeMultiplier({
    bombs: session.bombs,
    gemsFound: session.gemsFound,
  });
  session.profit = round2(session.stake * session.multiplier - session.stake);
  session.payout = round2(session.stake * session.multiplier);
  await session.save();

  // XP for finding a gem
  await xpService.awardXp(wallet, 2, { reason: 'gem_found' });
  await missionService.trackEvent(wallet, 'gems_found', 1);
  await missionService.trackEvent(wallet, 'multiplier_reached', 0, { multiplier: session.multiplier });

  await Analytics.findOneAndUpdate(
    { scope: 'global' },
    { $inc: { gemsRevealed: 1 } },
    { upsert: true }
  );

  return publicSessionView(session);
}

/** Cash out the current round. */
async function cashout({ walletAddress, sessionId }) {
  const wallet = walletAddress.toLowerCase();
  const session = await GameSession.findById(sessionId);
  if (!session) throw Object.assign(new Error('Session not found'), { status: 404 });
  if (session.walletAddress !== wallet) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (session.result !== 'active') throw Object.assign(new Error('Session ended'), { status: 400 });
  if (session.gemsFound === 0) {
    throw Object.assign(new Error('Reveal at least one tile before cashing out'), { status: 400 });
  }

  session.result = 'cashout';
  session.endedAt = new Date();
  session.payout = round2(session.stake * session.multiplier);
  session.profit = round2(session.payout - session.stake);
  // serverSeed already stored — revealed via endedSessionView
  await session.save();

  const user = await User.findOne({ walletAddress: wallet });
  if (user) {
    if (session.mode === 'practice') user.credits += session.payout;
    user.wins += 1;
    user.totalWon += session.payout;
    if (session.multiplier > user.highestMultiplier) {
      user.highestMultiplier = session.multiplier;
    }
    await user.save();
  }

  await Analytics.findOneAndUpdate(
    { scope: 'global' },
    {
      $inc: { totalPayout: session.payout },
      $max: { highestWin: session.payout, highestMultiplier: session.multiplier },
    },
    { upsert: true }
  );

  // XP rewards based on multiplier reached
  const xpGain = Math.round(10 + session.multiplier * 5);
  await xpService.awardXp(wallet, xpGain, { reason: 'cashout' });

  await missionService.trackEvent(wallet, 'wins', 1);
  await missionService.trackEvent(wallet, 'cashouts', 1);

  // Achievements
  const recentCashouts = await GameSession.countDocuments({
    walletAddress: wallet,
    result: 'cashout',
    difficulty: { $in: ['hard', 'insane'] },
  });
  const lifetimeGems = await GameSession.aggregate([
    { $match: { walletAddress: wallet } },
    { $group: { _id: null, total: { $sum: '$gemsFound' } } },
  ]).then((r) => (r[0] ? r[0].total : 0));
  const cashoutStreak = await _streak(wallet);
  const newly = await achievementService.evaluate(wallet, {
    hardCashouts: recentCashouts,
    lifetimeGems,
    cashoutStreak,
  });

  return { ...endedSessionView(session, { reason: 'cashout' }), achievements: newly };
}

/** Reveal the seed for verification — included in endedSessionView. */
async function _streak(wallet) {
  const last = await GameSession.find({ walletAddress: wallet, result: { $in: ['cashout', 'bust'] } })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();
  let streak = 0;
  for (const s of last) {
    if (s.result === 'cashout') streak += 1;
    else break;
  }
  return streak;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function publicSessionView(session) {
  return {
    id: session._id,
    mode: session.mode,
    difficulty: session.difficulty,
    stake: session.stake,
    bombs: session.bombs,
    gemsFound: session.gemsFound,
    multiplier: session.multiplier,
    profit: session.profit,
    payout: session.payout,
    selectedTiles: session.selectedTiles,
    serverSeedHash: session.serverSeedHash,
    clientSeed: session.clientSeed,
    nonce: session.nonce,
    result: session.result,
    startedAt: session.startedAt,
  };
}

function endedSessionView(session, extra = {}) {
  return {
    ...publicSessionView(session),
    bombTiles: session.bombTiles,
    serverSeed: session.serverSeed,
    endedAt: session.endedAt,
    ...extra,
  };
}

async function getActive(walletAddress) {
  const session = await GameSession.findOne({
    walletAddress: walletAddress.toLowerCase(),
    result: 'active',
  }).sort({ createdAt: -1 });
  return session ? publicSessionView(session) : null;
}

async function history(walletAddress, limit = 20) {
  return GameSession.find({ walletAddress: walletAddress.toLowerCase() })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
}

module.exports = { startGame, revealTile, cashout, getActive, history };
