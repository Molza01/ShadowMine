import { useEffect, useState } from 'react';
import { Gamepad2, Trophy, Bomb, Gem, TrendingUp, Percent } from 'lucide-react';
import { Card } from '../components/ui/Card.jsx';
import { StatCard } from '../components/ui/StatCard.jsx';
import { StatsChart } from '../components/profile/StatsChart.jsx';
import * as analyticsApi from '../api/analytics';
import { fmtMultiplier, fmtNum } from '../utils/formatters';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
} from 'recharts';

const COLORS = ['#22d3ee', '#8b5cf6', '#f59e0b', '#ec4899'];

export default function Analytics() {
  const [me, setMe] = useState(null);
  const [global, setGlobal] = useState(null);

  useEffect(() => {
    analyticsApi.me().then(setMe).catch(() => {});
    analyticsApi.global().then((r) => setGlobal(r.analytics)).catch(() => {});
  }, []);

  const s = me?.summary || {};
  const winRate = s.totalGames > 0 ? (s.wins / s.totalGames) * 100 : 0;

  const distribution = (me?.distribution || []).map((d) => ({
    name: (d._id || 'unknown').toUpperCase(),
    value: d.count,
  }));

  return (
    <div className="space-y-6">
      <Card>
        <p className="text-xs uppercase tracking-wider text-slate-400">Analytics</p>
        <h1 className="text-2xl font-semibold">Your gameplay insights</h1>
        <p className="text-sm text-slate-400 mt-1">Rolling metrics, success ratio and global pulse.</p>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total games"     value={fmtNum(s.totalGames)}              icon={Gamepad2}   accent="cyan" />
        <StatCard label="Wins"            value={fmtNum(s.wins)}                    icon={Trophy}     accent="mint" hint={`${winRate.toFixed(1)}% win rate`} />
        <StatCard label="Losses"          value={fmtNum(s.losses)}                  icon={Bomb}       accent="pink" />
        <StatCard label="Avg multiplier"  value={fmtMultiplier(s.avgMultiplier || 1)} icon={TrendingUp} accent="gold" />
        <StatCard label="Gems revealed"   value={fmtNum(s.totalGems)}               icon={Gem}        accent="mint" />
        <StatCard label="Total profit"    value={fmtNum(s.totalProfit, 2)}          icon={Percent}    accent="violet" />
        <StatCard label="Best multiplier" value={fmtMultiplier(s.maxMultiplier || 1)} accent="gold" />
        <StatCard label="Success ratio"   value={`${winRate.toFixed(1)}%`}          accent="mint" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <p className="text-xs uppercase tracking-wider text-slate-400">Games over time</p>
          <p className="text-lg font-semibold">Activity (30d)</p>
          <div className="mt-4">
            <StatsChart data={me?.timeline || []} dataKey="games" color="#22d3ee" />
          </div>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-slate-400">Difficulty mix</p>
          <p className="text-lg font-semibold">Where you play</p>
          <div className="h-56 mt-2">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={distribution} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>
                  {distribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'rgba(15,20,38,0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#cbd5e1' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <p className="text-xs uppercase tracking-wider text-slate-400">Global stats</p>
        <p className="text-lg font-semibold">Community pulse</p>
        <div className="grid sm:grid-cols-4 gap-4 mt-4">
          <Mini label="Games played"     value={fmtNum(global?.gamesPlayed)} />
          <Mini label="Bombs triggered"  value={fmtNum(global?.bombsTriggered)} />
          <Mini label="Gems revealed"    value={fmtNum(global?.gemsRevealed)} />
          <Mini label="Highest payout"   value={fmtNum(global?.highestWin, 2)} />
        </div>
      </Card>
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div className="panel p-3">
      <p className="text-xs text-slate-500 uppercase tracking-wider">{label}</p>
      <p className="font-mono text-xl gradient-text">{value}</p>
    </div>
  );
}
