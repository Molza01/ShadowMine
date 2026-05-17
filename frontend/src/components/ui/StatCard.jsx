import { motion } from 'framer-motion';
import { cn } from '../../utils/formatters';

/**
 * StatCard — number-first dashboard card with optional trend / icon.
 */
export function StatCard({ label, value, hint, icon: Icon, accent = 'cyan', className }) {
  const ring = {
    cyan:   'from-neon-cyan/30 to-transparent',
    violet: 'from-neon-violet/30 to-transparent',
    mint:   'from-neon-mint/30 to-transparent',
    gold:   'from-neon-gold/30 to-transparent',
    pink:   'from-neon-pink/30 to-transparent',
  }[accent];
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className={cn('panel p-5 relative overflow-hidden', className)}
    >
      <div className={cn('absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl bg-gradient-to-br', ring)} />
      <div className="flex items-center justify-between relative">
        <p className="text-sm text-slate-400">{label}</p>
        {Icon && <Icon size={18} className="text-slate-400" />}
      </div>
      <p className="stat-num mt-2 gradient-text">{value}</p>
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    </motion.div>
  );
}
