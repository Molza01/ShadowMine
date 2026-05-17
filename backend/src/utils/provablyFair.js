const crypto = require('crypto');
const { BOARD_SIZE } = require('../config/constants');

/**
 * Provably fair board generation.
 *
 *  - serverSeed: secret, hashed and committed BEFORE the round.
 *  - clientSeed: provided by the player (any string).
 *  - nonce:      incremented per round.
 *
 * After cashout/bust, the server reveals serverSeed so the player can verify
 * the board with: bombs === deriveBombs(serverSeed, clientSeed, nonce, bombCount).
 */

function generateServerSeed() {
  return crypto.randomBytes(32).toString('hex');
}

function hashSeed(seed) {
  return crypto.createHash('sha256').update(seed).digest('hex');
}

function hmacBytes(serverSeed, clientSeed, nonce) {
  return crypto
    .createHmac('sha256', serverSeed)
    .update(`${clientSeed}:${nonce}`)
    .digest();
}

/**
 * Fisher-Yates shuffle driven by an HMAC byte stream — deterministic & verifiable.
 * Returns the indices (0..BOARD_SIZE-1) chosen as bombs.
 */
function deriveBombs(serverSeed, clientSeed, nonce, bombCount) {
  // HMAC-SHA256 produces 32 bytes — enough for a 16-tile shuffle (needs 15).
  // For larger boards we chain HMACs on a counter.
  let pool = hmacBytes(serverSeed, clientSeed, nonce);
  let counter = 0;
  let cursor = 0;
  const nextByte = () => {
    if (cursor >= pool.length) {
      counter += 1;
      pool = crypto
        .createHmac('sha256', serverSeed)
        .update(`${clientSeed}:${nonce}:${counter}`)
        .digest();
      cursor = 0;
    }
    return pool[cursor++];
  };

  const tiles = Array.from({ length: BOARD_SIZE }, (_, i) => i);
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = nextByte() % (i + 1);
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  return tiles.slice(0, bombCount).sort((a, b) => a - b);
}

module.exports = { generateServerSeed, hashSeed, deriveBombs };
