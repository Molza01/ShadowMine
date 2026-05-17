import { motion } from 'framer-motion';

export function Loader({ label = 'Loading…' }) {
  return (
    <div className="flex items-center gap-3 text-slate-400">
      <motion.div
        className="h-3 w-3 rounded-full bg-neon-cyan"
        animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.2, repeat: Infinity }}
      />
      <span className="text-sm">{label}</span>
    </div>
  );
}
