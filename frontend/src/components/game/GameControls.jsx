import { motion } from 'framer-motion';
import { Coins, DoorClosed, Play, Zap } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { fmtMultiplier, fmtNum } from '../../utils/formatters';

export function GameControls({
  active, gemsFound, multiplier, payout,
  onStart, onCashout, onExit,
  canStart, loading,
}) {
  if (!active) {
    return (
      <div className="flex justify-center">
        <Button onClick={onStart} disabled={!canStart || loading} className="px-8 py-3 text-base">
          <Play size={18} /> {loading ? 'Starting…' : 'Start Round'}
        </Button>
      </div>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="panel p-4 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2">
        <Zap className="text-neon-gold" size={18} />
        <p className="text-sm text-slate-300">
          Gems <span className="font-mono font-semibold">{gemsFound}</span> ·
          {' '}<span className="font-mono">{fmtMultiplier(multiplier)}</span>
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={onExit} disabled={loading}>
          <DoorClosed size={16} /> Exit
        </Button>
        <Button onClick={onCashout} disabled={loading || gemsFound === 0}>
          <Coins size={16} /> Cash out <span className="font-mono">{fmtNum(payout, 2)}</span>
        </Button>
      </div>
    </motion.div>
  );
}
