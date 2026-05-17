const { BOARD_SIZE, HOUSE_EDGE } = require('../config/constants');

/**
 * Multiplier formula for a Mines-style game on a fixed-size board.
 *
 *  - boardSize: total tiles (16)
 *  - bombs:     number of bombs hidden
 *  - gemsFound: number of safe tiles successfully revealed
 *
 *  multiplier = (1 - houseEdge) * product over k in [0..gemsFound-1] of
 *      (boardSize - k) / (boardSize - bombs - k)
 *
 * This is the classical fair-Mines multiplier scaled by the house edge.
 */
function computeMultiplier({ boardSize = BOARD_SIZE, bombs, gemsFound }) {
  if (gemsFound <= 0) return 1;
  let m = 1;
  for (let k = 0; k < gemsFound; k++) {
    m *= (boardSize - k) / (boardSize - bombs - k);
  }
  m *= 1 - HOUSE_EDGE;
  return Math.max(1, Number(m.toFixed(4)));
}

/** Pre-compute full table for a given bomb count (used in HUD). */
function multiplierTable(bombs, boardSize = BOARD_SIZE) {
  const safe = boardSize - bombs;
  const table = [];
  for (let g = 1; g <= safe; g++) table.push(computeMultiplier({ boardSize, bombs, gemsFound: g }));
  return table;
}

module.exports = { computeMultiplier, multiplierTable };
