import { fmtDate, fmtMultiplier, fmtNum } from '../../utils/formatters';
import { Badge } from '../ui/Badge.jsx';

export function GameHistory({ games = [] }) {
  if (!games.length) {
    return <p className="text-sm text-slate-500">No games yet. Start your first round!</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="text-left py-2 font-medium">Date</th>
            <th className="text-left py-2 font-medium">Mode</th>
            <th className="text-left py-2 font-medium">Difficulty</th>
            <th className="text-right py-2 font-medium">Stake</th>
            <th className="text-right py-2 font-medium">×</th>
            <th className="text-right py-2 font-medium">Profit</th>
            <th className="text-right py-2 font-medium">Result</th>
          </tr>
        </thead>
        <tbody>
          {games.map((g) => (
            <tr key={g._id} className="border-t border-white/5">
              <td className="py-2 text-slate-400">{fmtDate(g.createdAt)}</td>
              <td className="py-2 capitalize">{g.mode}</td>
              <td className="py-2 capitalize">{g.difficulty}</td>
              <td className="py-2 text-right font-mono">{fmtNum(g.stake, 2)}</td>
              <td className="py-2 text-right font-mono">{fmtMultiplier(g.multiplier)}</td>
              <td className={`py-2 text-right font-mono ${g.profit > 0 ? 'text-neon-mint' : g.profit < 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                {g.profit > 0 ? '+' : ''}{fmtNum(g.profit, 2)}
              </td>
              <td className="py-2 text-right">
                <Badge tone={g.result === 'cashout' ? 'mint' : g.result === 'bust' ? 'rose' : 'default'}>
                  {g.result}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
