require('dotenv').config();
const mongoose = require('mongoose');
const Mission = require('../models/Mission');
const Achievement = require('../models/Achievement');
const { ACHIEVEMENT_DEFS } = require('../services/achievementService');
const logger = require('../utils/logger');

const MISSIONS = [
  { key: 'daily_play_3',    title: 'Daily Grinder',  description: 'Play 3 matches today.',          type: 'daily',  metric: 'games_played', target: 3,  rewardXp: 30, rewardCredits: 20 },
  { key: 'daily_find_5',    title: 'Gem Spotter',    description: 'Find 5 gems today.',             type: 'daily',  metric: 'gems_found',   target: 5,  rewardXp: 25, rewardCredits: 15 },
  { key: 'daily_win_2',     title: 'Two for Two',    description: 'Win 2 games today.',             type: 'daily',  metric: 'wins',         target: 2,  rewardXp: 40, rewardCredits: 30 },
  { key: 'daily_cashout',   title: 'Steady Hands',   description: 'Cash out successfully today.',   type: 'daily',  metric: 'cashouts',     target: 1,  rewardXp: 15, rewardCredits: 10 },
  { key: 'daily_practice_5',title: 'Practice Pays',  description: 'Play 5 practice games today.',   type: 'daily',  metric: 'practice_games', target: 5, rewardXp: 25, rewardCredits: 25 },
  { key: 'weekly_play_20',  title: 'Field Veteran',  description: 'Play 20 matches this week.',     type: 'weekly', metric: 'games_played', target: 20, rewardXp: 200, rewardCredits: 150 },
  { key: 'weekly_high_5x',  title: 'High Roller',    description: 'Hit a 5x multiplier this week.', type: 'weekly', metric: 'multiplier_reached', target: 5, rewardXp: 150, rewardCredits: 100 },
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  logger.info('Seeding missions & achievements…');
  for (const m of MISSIONS) {
    await Mission.findOneAndUpdate({ key: m.key }, m, { upsert: true, new: true });
  }
  for (const a of ACHIEVEMENT_DEFS) {
    const doc = { ...a }; delete doc.test;
    await Achievement.findOneAndUpdate({ key: doc.key }, doc, { upsert: true, new: true });
  }
  logger.info('Seed complete.');
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });
