import { motion } from 'framer-motion';
import { DIFFICULTIES } from '../../utils/constants';
import { cn } from '../../utils/formatters';

const toneFor = (k) => ({
  easy:   'border-neon-mint/40 shadow-[0_0_25px_rgba(52,211,153,0.18)]',
  medium: 'border-neon-cyan/40 shadow-[0_0_25px_rgba(34,211,238,0.18)]',
  hard:   'border-neon-gold/40 shadow-[0_0_25px_rgba(245,158,11,0.18)]',
  insane: 'border-neon-pink/40 shadow-[0_0_25px_rgba(236,72,153,0.18)]',
}[k]);

export function DifficultySelector({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {Object.entries(DIFFICULTIES).map(([k, d]) => {
        const active = value === k;
        return (
          <motion.button
            key={k}
            whileHover={{ y: -2 }}
            onClick={() => onChange(k)}
            className={cn(
              'panel p-4 text-left border',
              active ? toneFor(k) : 'border-white/10'
            )}
          >
            <p className="font-semibold">{d.label}</p>
            <p className="text-xs text-slate-500 mt-0.5">{d.bombs} bombs · {16 - d.bombs} gems</p>
            <p className="text-[11px] text-slate-500 mt-1">{d.description}</p>
          </motion.button>
        );
      })}
    </div>
  );
}
