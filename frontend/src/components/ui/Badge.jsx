import { cn } from '../../utils/formatters';

const tones = {
  default:  'bg-white/5 border-white/10 text-slate-200',
  cyan:     'bg-neon-cyan/15 border-neon-cyan/30 text-neon-cyan',
  mint:     'bg-neon-mint/15 border-neon-mint/30 text-neon-mint',
  violet:   'bg-neon-violet/15 border-neon-violet/30 text-neon-violet',
  pink:     'bg-neon-pink/15 border-neon-pink/30 text-neon-pink',
  gold:     'bg-neon-gold/15 border-neon-gold/30 text-neon-gold',
  rose:     'bg-rose-500/15 border-rose-500/30 text-rose-300',
};

export function Badge({ tone = 'default', children, className }) {
  return <span className={cn('chip', tones[tone], className)}>{children}</span>;
}
