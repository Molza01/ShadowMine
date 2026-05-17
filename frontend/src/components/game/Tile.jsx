import { motion } from 'framer-motion';
import { Gem, Bomb, HelpCircle } from 'lucide-react';
import { cn } from '../../utils/formatters';

/**
 * Tile — a single board cell.
 *
 *  States:
 *    - hidden    (default)
 *    - revealed=gem
 *    - revealed=bomb
 *    - disabled  (round ended, this tile wasn't picked)
 */
export function Tile({ index, state = 'hidden', onClick, disabled, revealedAsBomb, picked }) {
  const isHidden  = state === 'hidden';
  const isGem     = state === 'gem';
  const isBomb    = state === 'bomb';
  const inactive  = disabled && !picked;

  return (
    <motion.button
      onClick={() => isHidden && !disabled && onClick?.(index)}
      whileHover={isHidden && !disabled ? { scale: 1.04, y: -2 } : {}}
      whileTap={isHidden && !disabled ? { scale: 0.96 } : {}}
      initial={false}
      animate={
        isGem  ? { rotateY: [0, 180, 360], scale: [1, 1.08, 1] } :
        isBomb ? { x: [-4, 4, -4, 4, 0],   scale: [1, 1.08, 1] } :
        {}
      }
      transition={{ duration: 0.55 }}
      className={cn(
        'aspect-square rounded-xl border relative overflow-hidden grid place-items-center',
        'transition-all duration-200',
        isHidden && !disabled && 'glass hover:border-neon-cyan/40 cursor-pointer',
        isHidden && disabled && 'glass opacity-40 cursor-not-allowed',
        isGem   && 'bg-gradient-to-br from-neon-mint/30 to-neon-cyan/20 border-neon-mint/60 shadow-gem',
        isBomb  && 'bg-gradient-to-br from-rose-500/30 to-orange-500/20 border-rose-500/60 shadow-bomb',
        revealedAsBomb && !picked && 'bg-rose-500/10 border-rose-500/30',
      )}
    >
      {isHidden && !inactive && (
        <span className="text-slate-500 font-mono text-xs">{String(index + 1).padStart(2,'0')}</span>
      )}
      {isHidden && inactive && (
        <HelpCircle className="text-slate-600" size={18} />
      )}
      {isGem && <Gem className="text-neon-mint drop-shadow-[0_0_10px_rgba(16,185,129,0.6)]" size={28} />}
      {isBomb && <Bomb className="text-rose-300 drop-shadow-[0_0_10px_rgba(239,68,68,0.6)]" size={28} />}
      {revealedAsBomb && !picked && <Bomb className="text-rose-400/60" size={20} />}
    </motion.button>
  );
}
