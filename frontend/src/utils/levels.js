export const LEVELS = [
  { level: 1,  name: 'Rookie Explorer',  xpRequired: 0,    icon: '🧭' },
  { level: 2,  name: 'Gem Seeker',       xpRequired: 100,  icon: '💎' },
  { level: 3,  name: 'Treasure Hunter',  xpRequired: 300,  icon: '🗝️' },
  { level: 4,  name: 'Mine Navigator',   xpRequired: 700,  icon: '🧱' },
  { level: 5,  name: 'Bomb Survivor',    xpRequired: 1200, icon: '🛡️' },
  { level: 6,  name: 'Crystal Raider',   xpRequired: 2000, icon: '🔮' },
  { level: 7,  name: 'Risk Strategist',  xpRequired: 3000, icon: '♟️' },
  { level: 8,  name: 'Shadow Walker',    xpRequired: 4500, icon: '👤' },
  { level: 9,  name: 'Vault Master',     xpRequired: 6500, icon: '🏛️' },
  { level: 10, name: 'Gem Legend',       xpRequired: 10000, icon: '👑' },
];

export const levelFromXp = (xp) => {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.xpRequired) cur = l; else break;
  return cur;
};

export const progress = (xp) => {
  const cur = levelFromXp(xp);
  const next = LEVELS.find((l) => l.level === cur.level + 1);
  if (!next) return { current: cur, next: null, percent: 100, intoLevel: 0, span: 0 };
  const intoLevel = xp - cur.xpRequired;
  const span = next.xpRequired - cur.xpRequired;
  return { current: cur, next, percent: Math.min(100, Math.round((intoLevel / span) * 100)), intoLevel, span };
};
