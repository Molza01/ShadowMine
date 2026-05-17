import { Target, CheckCircle2, Gift } from 'lucide-react';
import { Progress } from '../ui/Progress.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';

export function MissionCard({ mission, onClaim }) {
  const pct = Math.min(100, (mission.progress / mission.target) * 100);
  return (
    <div className="panel p-4">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl grid place-items-center bg-gradient-to-br from-neon-cyan/30 to-neon-violet/20 border border-white/10">
          <Target className="text-neon-cyan" size={18} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="font-semibold">{mission.title}</p>
            <Badge tone={mission.type === 'daily' ? 'cyan' : mission.type === 'weekly' ? 'violet' : 'default'}>
              {mission.type}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{mission.description}</p>

          <div className="mt-3">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>{mission.progress} / {mission.target}</span>
              <span>{mission.rewardXp ? `+${mission.rewardXp} XP` : ''} {mission.rewardCredits ? ` · +${mission.rewardCredits} CR` : ''}</span>
            </div>
            <Progress value={pct} />
          </div>
        </div>
      </div>

      <div className="mt-3 flex justify-end">
        {mission.completed && !mission.claimed && (
          <Button onClick={() => onClaim(mission.key)}>
            <Gift size={14} /> Claim
          </Button>
        )}
        {mission.claimed && (
          <Badge tone="mint"><CheckCircle2 size={12} /> Claimed</Badge>
        )}
      </div>
    </div>
  );
}
