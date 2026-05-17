const mongoose = require('mongoose');

const UserMissionSchema = new mongoose.Schema(
  {
    walletAddress: { type: String, required: true, lowercase: true, index: true },
    missionKey:    { type: String, required: true },
    progress:      { type: Number, default: 0 },
    completed:     { type: Boolean, default: false },
    claimed:       { type: Boolean, default: false },
    cycleKey:      { type: String, default: null }, // e.g. "2026-05-16" for daily
  },
  { timestamps: true }
);

UserMissionSchema.index(
  { walletAddress: 1, missionKey: 1, cycleKey: 1 },
  { unique: true }
);

module.exports = mongoose.model('UserMission', UserMissionSchema);
