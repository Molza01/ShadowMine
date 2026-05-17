import { motion } from 'framer-motion';
import { Award, Lock } from 'lucide-react';
import { Badge } from '../ui/Badge.jsx';

const rarityTone = {
  common: 'default',
  rare: 'cyan',
  epic: 'violet',
  legendary: 'gold',
};

export function AchievementCard({ achievement: a }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`panel p-4 ${a.unlocked ? '' : 'opacity-60'}`}
    >
      <div className="flex items-start gap-3">
        <div className={`h-12 w-12 rounded-xl grid place-items-center border ${a.unlocked ? 'bg-gradient-to-br from-neon-gold/30 to-neon-pink/20 border-white/10' : 'bg-white/[0.03] border-white/5'}`}>
          {a.unlocked ? <Award className="text-neon-gold" size={22} /> : <Lock className="text-slate-500" size={20} />}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="font-semibold">{a.title}</p>
            <Badge tone={rarityTone[a.rarity] || 'default'}>{a.rarity}</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{a.description}</p>
          {a.xpReward ? (
            <p className="text-[11px] text-neon-violet mt-1.5">+{a.xpReward} XP reward</p>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
