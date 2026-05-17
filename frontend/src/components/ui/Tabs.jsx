import { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/formatters';

export function Tabs({ tabs, defaultValue, onChange, className }) {
  const [active, setActive] = useState(defaultValue || tabs[0]?.value);
  return (
    <div className={cn('flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10 w-fit', className)}>
      {tabs.map((t) => {
        const isActive = active === t.value;
        return (
          <button
            key={t.value}
            onClick={() => { setActive(t.value); onChange?.(t.value); }}
            className={cn(
              'relative px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors',
              isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            )}
          >
            {isActive && (
              <motion.span
                layoutId="tab-pill"
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-neon-violet/40 to-neon-cyan/40 border border-white/10"
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              />
            )}
            <span className="relative">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
