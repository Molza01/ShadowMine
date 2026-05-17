const crypto = require('crypto');
const User = require('../models/User');
const Referral = require('../models/Referral');
const jwt = require('../utils/jwt');
const contractService = require('../services/contractService');
const { STARTER_CREDITS, REFERRAL_NEW_USER, REFERRAL_REFERRER } = require('../config/constants');

/** GET /api/auth/nonce?walletAddress=0x... or mn_... */
exports.getNonce = async (req, res, next) => {
  try {
    const wallet = (req.query.walletAddress || '').toLowerCase();
    const isEthAddress = /^0x[a-f0-9]{40}$/.test(wallet);
    // Accept mn_ prefix (our normalised format, allows hyphens from UUID-style IDs),
    // raw 64-char hex public keys, or bech32-style midnight1... addresses
    const isMidnightAddress =
      /^mn_[a-z0-9_-]{10,}$/.test(wallet) ||
      /^[a-f0-9]{64,}$/.test(wallet) ||
      /^midnight[a-z0-9]{30,}$/.test(wallet);
    if (!isEthAddress && !isMidnightAddress) {
      return res.status(400).json({ error: 'Invalid wallet address' });
    }
    let user = await User.findOne({ walletAddress: wallet });
    if (!user) {
      // Defer creation until /verify — but we still need a nonce
      const nonce = crypto.randomBytes(16).toString('hex');
      return res.json({ nonce, message: buildMessage(wallet, nonce) });
    }
    user.authNonce = crypto.randomBytes(16).toString('hex');
    await user.save();
    res.json({ nonce: user.authNonce, message: buildMessage(wallet, user.authNonce) });
  } catch (err) { next(err); }
};

function buildMessage(wallet, nonce) {
  return `Shadow Mines — Sign in\n\nWallet: ${wallet}\nNonce: ${nonce}\n\nBy signing you authenticate this device. No transaction will be sent.`;
}

/** POST /api/auth/verify  { walletAddress, signature, username?, referralCode? } */
exports.verify = async (req, res, next) => {
  try {
    const { walletAddress, signature, username, referralCode } = req.body;
    if (!walletAddress || !signature) {
      return res.status(400).json({ error: 'walletAddress and signature required' });
    }
    const wallet = walletAddress.toLowerCase();

    let user = await User.findOne({ walletAddress: wallet });
    let isNewUser = false;

    if (!user) {
      // Need a nonce from prior /nonce call — for first-time users we accept the
      // nonce embedded in the signed message.
      const tmpNonce = (req.body.nonce || '').trim();
      if (!tmpNonce) return res.status(400).json({ error: 'Nonce required' });
      const message = buildMessage(wallet, tmpNonce);
      const ok = await contractService.verifySignature(message, signature, wallet);
      if (!ok) return res.status(401).json({ error: 'Signature verification failed' });

      user = await User.create({
        walletAddress: wallet,
        username: (username || (
          wallet.startsWith('mn_')
            ? `Player_${wallet.slice(3, 11).replace(/-/g, '')}`   // strip hyphens from UUID body
            : `Player_${wallet.slice(2, 8)}`
        )).trim().slice(0, 24),
        credits: STARTER_CREDITS,
        authNonce: crypto.randomBytes(16).toString('hex'),
      });
      isNewUser = true;

      // Referral handling
      if (referralCode) {
        const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() });
        if (referrer && referrer.walletAddress !== wallet) {
          user.referredBy = referrer.referralCode;
          user.credits += REFERRAL_NEW_USER;
          referrer.credits += REFERRAL_REFERRER;
          referrer.referredUsers.push(user.walletAddress);
          await Promise.all([
            user.save(),
            referrer.save(),
            Referral.create({
              referrer: referrer.walletAddress,
              referredUser: user.walletAddress,
              referralCode: referrer.referralCode,
              referrerReward: REFERRAL_REFERRER,
              refereeReward: REFERRAL_NEW_USER,
            }),
          ]);
        }
      }
    } else {
      const message = buildMessage(wallet, user.authNonce);
      const ok = await contractService.verifySignature(message, signature, wallet);
      if (!ok) return res.status(401).json({ error: 'Signature verification failed' });
      // rotate nonce so the signature can't be re-used
      user.authNonce = crypto.randomBytes(16).toString('hex');
      user.lastLoginAt = new Date();
      await user.save();
    }

    const token = jwt.sign({ walletAddress: user.walletAddress });
    res.json({ token, user: safeUser(user), isNewUser });
  } catch (err) { next(err); }
};

/** GET /api/auth/me */
exports.me = async (req, res, next) => {
  try {
    const user = await User.findOne({ walletAddress: req.user.walletAddress });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user: safeUser(user) });
  } catch (err) { next(err); }
};

function safeUser(u) {
  const o = u.toObject ? u.toObject() : u;
  delete o.authNonce;
  delete o.__v;
  return o;
}