const levels = [
  { level: 1,  name: 'Rookie Explorer',  xpRequired: 0,    icon: 'compass' },
  { level: 2,  name: 'Gem Seeker',       xpRequired: 100,  icon: 'gem' },
  { level: 3,  name: 'Treasure Hunter',  xpRequired: 300,  icon: 'chest' },
  { level: 4,  name: 'Mine Navigator',   xpRequired: 700,  icon: 'map' },
  { level: 5,  name: 'Bomb Survivor',    xpRequired: 1200, icon: 'shield' },
  { level: 6,  name: 'Crystal Raider',   xpRequired: 2000, icon: 'crystal' },
  { level: 7,  name: 'Risk Strategist',  xpRequired: 3000, icon: 'chess' },
  { level: 8,  name: 'Shadow Walker',    xpRequired: 4500, icon: 'ghost' },
  { level: 9,  name: 'Vault Master',     xpRequired: 6500, icon: 'vault' },
  { level: 10, name: 'Gem Legend',       xpRequired: 10000, icon: 'crown' },
];

module.exports = {
  levels,
  // Difficulty defines bomb count on a 16-tile board
  difficulties: {
    easy:   { bombs: 3,  label: 'Easy' },
    medium: { bombs: 5,  label: 'Medium' },
    hard:   { bombs: 8,  label: 'Hard' },
    insane: { bombs: 12, label: 'Insane' },
  },
  BOARD_SIZE: 16,
  STARTER_CREDITS: Number(process.env.STARTER_CREDITS || 100),
  HOUSE_EDGE: Number(process.env.HOUSE_EDGE || 0.01),
  REFERRAL_NEW_USER: 50,
  REFERRAL_REFERRER: 25,
  DAILY_REWARDS: [
    { day: 1, credits: 20 },
    { day: 2, credits: 30 },
    { day: 3, credits: 50 },
    { day: 4, credits: 60 },
    { day: 5, credits: 80 },
    { day: 6, credits: 100 },
    { day: 7, credits: 200, mystery: true },
  ],
};
