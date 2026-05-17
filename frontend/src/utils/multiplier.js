// Mirror of backend multiplier formula (so the UI can preview before server).
import { BOARD_SIZE } from './constants';

const HOUSE_EDGE = 0.01;

export function computeMultiplier({ bombs, gemsFound, boardSize = BOARD_SIZE }) {
  if (gemsFound <= 0) return 1;
  let m = 1;
  for (let k = 0; k < gemsFound; k++) {
    m *= (boardSize - k) / (boardSize - bombs - k);
  }
  m *= 1 - HOUSE_EDGE;
  return Math.max(1, Number(m.toFixed(4)));
}

export function nextMultiplier({ bombs, gemsFound }) {
  return computeMultiplier({ bombs, gemsFound: gemsFound + 1 });
}
