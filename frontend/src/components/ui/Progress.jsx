import { motion } from 'framer-motion';
import { cn } from '../../utils/formatters';

export function Progress({ value = 0, max = 100, className, gradient = 'from-neon-cyan to-neon-violet' }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-white/10', className)}>
      <motion.div
        className={cn('h-full bg-gradient-to-r', gradient)}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </div>
  );
}
