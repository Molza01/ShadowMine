import { motion } from 'framer-motion';
import { Trophy, Medal, Award } from 'lucide-react';
import { fmtMultiplier, fmtNum, shortWallet } from '../../utils/formatters';

const ICONS = { 0: Trophy, 1: Medal, 2: Award };
const TONES = { 0: 'text-neon-gold', 1: 'text-slate-300', 2: 'text-amber-700' };

export function LeaderboardTable({ items = [], type = 'profit' }) {
  if (!items.length) return <p className="text-sm text-slate-500">No data yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="text-left py-2">#</th>
            <th className="text-left py-2">Player</th>
            <th className="text-left py-2">Level</th>
            <th className="text-right py-2">{label(type)}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, idx) => {
            const Icon = ICONS[idx];
            return (
              <motion.tr
                key={it.walletAddress || it._id || idx}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.02 }}
                className="border-t border-white/5"
              >
                <td className="py-2">
                  <span className={`inline-flex items-center gap-1 ${TONES[idx] || 'text-slate-500'}`}>
                    {Icon ? <Icon size={14} /> : null}
                    {idx + 1}
                  </span>
                </td>
                <td className="py-2">
                  <p className="font-medium">{it.username || 'Anon'}</p>
                  <p className="text-xs text-slate-500 font-mono">{shortWallet(it.walletAddress)}</p>
                </td>
                <td className="py-2 text-slate-300">Lv {it.level || 1}</td>
                <td className="py-2 text-right font-mono gradient-text">
                  {valueFor(it, type)}
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function label(t) {
  return { profit: 'Profit', multiplier: 'Best ×', xp: 'XP', wins: 'Wins' }[t] || '';
}
function valueFor(it, t) {
  if (t === 'multiplier') return fmtMultiplier(it.highestMultiplier || it.bestMultiplier);
  if (t === 'xp')         return fmtNum(it.xp);
  if (t === 'wins')       return fmtNum(it.wins);
  return fmtNum(it.totalProfit, 2);
}
