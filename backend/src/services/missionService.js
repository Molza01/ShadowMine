const Mission = require('../models/Mission');
const UserMission = require('../models/UserMission');

const todayKey = () => new Date().toISOString().slice(0, 10);
const weekKey = () => {
  const d = new Date();
  const onejan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d - onejan) / 86400000 + onejan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${week}`;
};

const cycleKeyFor = (type) =>
  type === 'daily' ? todayKey() : type === 'weekly' ? weekKey() : 'permanent';

/**
 * Update mission progress for a user given an event metric + value.
 * Returns { progressed: [...], completed: [...] }.
 */
async function trackEvent(walletAddress, metric, value = 1, payload = {}) {
  const wallet = walletAddress.toLowerCase();
  const missions = await Mission.find({ metric, active: true });

  const progressed = [];
  const completed = [];

  for (const m of missions) {
    const cycleKey = cycleKeyFor(m.type);
    let um = await UserMission.findOne({ walletAddress: wallet, missionKey: m.key, cycleKey });
    if (!um) {
      um = new UserMission({ walletAddress: wallet, missionKey: m.key, cycleKey, progress: 0 });
    }
    if (um.completed) continue;

    // Some metrics use the payload value directly (e.g. multiplier_reached)
    if (m.metric === 'multiplier_reached') {
      if ((payload.multiplier || 0) >= m.target) {
        um.progress = m.target;
        um.completed = true;
      }
    } else {
      um.progress += value;
      if (um.progress >= m.target) {
        um.progress = m.target;
        um.completed = true;
      }
    }
    await um.save();
    progressed.push({ mission: m, progress: um.progress });
    if (um.completed) completed.push(m);
  }
  return { progressed, completed };
}

async function listForUser(walletAddress) {
  const wallet = walletAddress.toLowerCase();
  const missions = await Mission.find({ active: true });
  const results = [];
  for (const m of missions) {
    const cycleKey = cycleKeyFor(m.type);
    const um = await UserMission.findOne({ walletAddress: wallet, missionKey: m.key, cycleKey });
    results.push({
      ...m.toObject(),
      progress: um ? um.progress : 0,
      completed: um ? um.completed : false,
      claimed: um ? um.claimed : false,
    });
  }
  return results;
}

async function claim(walletAddress, missionKey) {
  const wallet = walletAddress.toLowerCase();
  const mission = await Mission.findOne({ key: missionKey, active: true });
  if (!mission) throw Object.assign(new Error('Mission not found'), { status: 404 });
  const cycleKey = cycleKeyFor(mission.type);
  const um = await UserMission.findOne({ walletAddress: wallet, missionKey, cycleKey });
  if (!um || !um.completed) throw Object.assign(new Error('Mission not completed'), { status: 400 });
  if (um.claimed) throw Object.assign(new Error('Already claimed'), { status: 400 });
  um.claimed = true;
  await um.save();
  return mission;
}

module.exports = { trackEvent, listForUser, claim, cycleKeyFor };
