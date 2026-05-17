const engine = require('../services/gameEngine');
const contractService = require('../services/contractService');
const { multiplierTable } = require('../utils/multiplier');
const { difficulties } = require('../config/constants');

exports.config = async (_req, res) => {
  res.json({
    difficulties: Object.fromEntries(
      Object.entries(difficulties).map(([k, v]) => [
        k,
        { ...v, multipliers: multiplierTable(v.bombs) },
      ])
    ),
    boardSize: 16,
  });
};

exports.start = async (req, res, next) => {
  try {
    const { mode, difficulty, stake, clientSeed, txHash } = req.body;

    if (mode === 'stake' && txHash) {
      // Optional on-chain verification
      try {
        await contractService.verifyDeposit(txHash, req.user.walletAddress);
      } catch (err) {
        return res.status(400).json({ error: err.message });
      }
    }

    const view = await engine.startGame({
      walletAddress: req.user.walletAddress,
      mode,
      difficulty,
      stake: Number(stake),
      clientSeed,
      txHash,
    });

    req.app.get('io')?.to(`user:${req.user.walletAddress}`).emit('game:start', view);
    res.json(view);
  } catch (err) { next(err); }
};

exports.reveal = async (req, res, next) => {
  try {
    const { tile } = req.body;
    const view = await engine.revealTile({
      walletAddress: req.user.walletAddress,
      sessionId: req.params.id,
      tile: Number(tile),
    });
    req.app.get('io')?.to(`user:${req.user.walletAddress}`).emit('game:reveal', view);
    res.json(view);
  } catch (err) { next(err); }
};

exports.cashout = async (req, res, next) => {
  try {
    const view = await engine.cashout({
      walletAddress: req.user.walletAddress,
      sessionId: req.params.id,
    });

    // For stake mode, attempt on-chain payout
    if (view.mode === 'stake' && view.payout > 0) {
      try {
        const tx = await contractService.payout(view.id, req.user.walletAddress, view.payout);
        view.txHash = tx?.txHash;
      } catch (err) {
        view.payoutError = err.message;
      }
    }

    req.app.get('io')?.to(`user:${req.user.walletAddress}`).emit('game:cashout', view);
    res.json(view);
  } catch (err) { next(err); }
};

exports.active = async (req, res, next) => {
  try {
    const view = await engine.getActive(req.user.walletAddress);
    res.json({ active: view });
  } catch (err) { next(err); }
};

exports.history = async (req, res, next) => {
  try {
    const items = await engine.history(req.user.walletAddress, Number(req.query.limit) || 20);
    res.json({ items });
  } catch (err) { next(err); }
};
