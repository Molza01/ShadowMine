import { Progress } from '../ui/Progress.jsx';
import { progress } from '../../utils/levels';

export function LevelBar({ xp }) {
  const p = progress(xp || 0);
  return (
    <div>
      <div className="flex justify-between items-end">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400">Level {p.current.level}</p>
          <p className="font-semibold">{p.current.icon} {p.current.name}</p>
        </div>
        <p className="text-xs text-slate-500 font-mono">
          {p.next ? `${p.intoLevel} / ${p.span} XP` : 'MAX LEVEL'}
        </p>
      </div>
      <Progress value={p.percent} className="mt-2" />
      {p.next && (
        <p className="text-[10px] text-slate-500 mt-1">Next: {p.next.name}</p>
      )}
    </div>
  );
}
