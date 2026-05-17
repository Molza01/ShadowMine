import { motion } from 'framer-motion';
import { Gem, Coins, TrendingUp, Wallet } from 'lucide-react';
import { fmtMultiplier, fmtNum } from '../../utils/formatters';
import { computeMultiplier, nextMultiplier } from '../../utils/multiplier';

export function GameHUD({ session, mode, stake, difficulty }) {
  const bombs = session?.bombs ?? (difficulty?.bombs || 0);
  const gems = session?.gemsFound || 0;
  const multiplier = session?.multiplier || computeMultiplier({ bombs, gemsFound: gems });
  const next = nextMultiplier({ bombs, gemsFound: gems });
  const payout = (session?.stake || stake || 0) * multiplier;

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <Stat label="Stake"            value={fmtNum(session?.stake ?? stake ?? 0, 2)} icon={Wallet}     accent="cyan" />
      <Stat label="Multiplier"       value={fmtMultiplier(multiplier)}                 icon={TrendingUp} accent="violet" />
      <Stat label="Gems found"       value={`${gems} / ${16 - bombs}`}                 icon={Gem}        accent="mint" />
      <Stat label="Potential payout" value={fmtNum(payout, 2)}                         icon={Coins}      accent="gold" hint={`Next: ${fmtMultiplier(next)}`} />
    </div>
  );
}

function Stat({ label, value, hint, icon: Icon, accent }) {
  const ring = {
    cyan:   'from-neon-cyan/30',
    violet: 'from-neon-violet/30',
    mint:   'from-neon-mint/30',
    gold:   'from-neon-gold/30',
  }[accent];
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      className="panel p-4 relative overflow-hidden"
    >
      <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-gradient-to-br ${ring} to-transparent`} />
      <div className="flex justify-between items-center relative">
        <p className="text-xs uppercase tracking-wider text-slate-400">{label}</p>
        <Icon size={16} className="text-slate-400" />
      </div>
      <p className="stat-num gradient-text mt-1">{value}</p>
      {hint && <p className="text-[10px] text-slate-500 mt-0.5">{hint}</p>}
    </motion.div>
  );
}
