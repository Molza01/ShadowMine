import { motion } from 'framer-motion';
import { Sparkles, Sword } from 'lucide-react';
import { cn } from '../../utils/formatters';

export function ModeSelector({ value, onChange }) {
  const opts = [
    { v: 'practice', label: 'Practice Mode', icon: Sparkles, hint: 'Free credits, build skill. No wallet deduction.' },
    { v: 'stake',    label: 'Stake Mode',    icon: Sword,    hint: 'Real stake via smart contract. Provably fair payouts.' },
  ];
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {opts.map(({ v, label, icon: Icon, hint }) => {
        const active = value === v;
        return (
          <motion.button
            key={v}
            onClick={() => onChange(v)}
            whileHover={{ y: -2 }}
            className={cn(
              'panel p-4 text-left relative overflow-hidden border',
              active ? 'border-neon-cyan/40 shadow-glow' : 'border-white/10'
            )}
          >
            <Icon className={active ? 'text-neon-cyan' : 'text-slate-400'} size={20} />
            <p className="mt-2 font-semibold">{label}</p>
            <p className="text-xs text-slate-500 mt-1">{hint}</p>
          </motion.button>
        );
      })}
    </div>
  );
}
