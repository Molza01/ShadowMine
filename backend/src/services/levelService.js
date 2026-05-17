const { levels } = require('../config/constants');

function levelFromXp(xp) {
  let current = levels[0];
  for (const l of levels) {
    if (xp >= l.xpRequired) current = l;
    else break;
  }
  return current;
}

function nextLevel(currentLevel) {
  return levels.find((l) => l.level === currentLevel + 1) || null;
}

/** XP progress towards next level — returns { current, next, percent } */
function progress(xp) {
  const current = levelFromXp(xp);
  const next = nextLevel(current.level);
  if (!next) return { current, next: null, percent: 100, intoLevel: 0, span: 0 };
  const intoLevel = xp - current.xpRequired;
  const span = next.xpRequired - current.xpRequired;
  return {
    current,
    next,
    percent: Math.min(100, Math.round((intoLevel / span) * 100)),
    intoLevel,
    span,
  };
}

module.exports = { levels, levelFromXp, nextLevel, progress };
