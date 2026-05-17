export const BOARD_SIZE = 16;

export const DIFFICULTIES = {
  easy:   { bombs: 3,  label: 'Easy',   color: 'mint',    description: 'Safer plays, lower multipliers.' },
  medium: { bombs: 5,  label: 'Medium', color: 'cyan',    description: 'Balanced risk and reward.' },
  hard:   { bombs: 8,  label: 'Hard',   color: 'gold',    description: 'High volatility, big payouts.' },
  insane: { bombs: 12, label: 'Insane', color: 'pink',    description: 'Only 4 safe tiles. Pure strategy.' },
};

export const AVATARS = [
  'avatar-01','avatar-02','avatar-03','avatar-04','avatar-05','avatar-06',
];
