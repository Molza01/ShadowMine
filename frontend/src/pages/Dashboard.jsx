import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Gamepad2, Trophy, Coins, Target, ArrowUpRight, Gem, BarChart3, Flame, ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { StatCard } from '../components/ui/StatCard.jsx';
import { Card } from '../components/ui/Card.jsx';
import { LevelBar } from '../components/profile/LevelBar.jsx';
import { StatsChart } from '../components/profile/StatsChart.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { AnimatedSection, StaggerContainer, StaggerItem } from '../components/common/AnimatedSection.jsx';
import * as analyticsApi from '../api/analytics';
import * as gameApi from '../api/game';
import { fmtCredits, fmtMultiplier, fmtNum } from '../utils/formatters';

export default function Dashboard() {
  const { user } = useAuth();
  const [me, setMe] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    analyticsApi.me().then(setMe).catch(() => {});
    gameApi.history(5).then((r) => setRecent(r.items || [])).catch(() => {});
  }, []);

  const s = me?.summary || {};

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero strip */}
      <AnimatedSection>
        <Card className="overflow-hidden">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-6">
            <div className="flex-1">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Badge tone="violet" className="text-sm px-3 py-1.5">
                  <Flame size={12} /> Welcome back
                </Badge>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight mt-3 sm:mt-4"
              >
                Hello, <span className="gradient-text">{user?.username}</span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 mt-2 text-sm sm:text-base"
              >
                Sharp eyes today. The mines won't dig themselves.
              </motion.p>
              
              <motion.div 
                className="mt-5 sm:mt-6 flex flex-wrap gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Link to="/game">
                  <motion.button 
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-primary px-6 py-2.5 text-sm sm:text-base"
                  >
                    <Gamepad2 size={18} /> Play now
                  </motion.button>
                </Link>
                <Link to="/missions">
                  <motion.button 
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-ghost px-5 py-2.5 text-sm sm:text-base"
                  >
                    <Target size={18} /> Today's missions
                  </motion.button>
                </Link>
              </motion.div>
            </div>
            
            <div className="w-full lg:w-80 xl:w-96">
              <LevelBar xp={user?.xp || 0} />
            </div>
          </div>
        </Card>
      </AnimatedSection>

      {/* Stat grid */}
      <StaggerContainer staggerDelay={0.1} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StaggerItem>
          <StatCard 
            label="Total games" 
            value={fmtNum(user?.totalGames)} 
            icon={Gamepad2} 
            accent="cyan" 
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard 
            label="Wins" 
            value={fmtNum(user?.wins)} 
            icon={Trophy} 
            accent="mint"
            hint={`${(user?.totalGames > 0 ? (user.wins / user.totalGames) * 100 : 0).toFixed(0)}% win rate`} 
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard 
            label="Best multiplier" 
            value={fmtMultiplier(user?.highestMultiplier || 1)} 
            icon={ArrowUpRight} 
            accent="gold" 
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard 
            label="Credits" 
            value={fmtCredits(user?.credits || 0)} 
            icon={Coins} 
            accent="violet" 
          />
        </StaggerItem>
      </StaggerContainer>

      {/* Two-column */}
      <div className="grid lg:grid-cols-3 gap-6">
        <AnimatedSection className="lg:col-span-2">
          <Card>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">Activity (last 30 days)</p>
                <p className="text-lg font-semibold mt-1">Games per day</p>
              </div>
              <Link 
                to="/analytics" 
                className="text-xs text-neon-cyan hover:underline flex items-center gap-1 whitespace-nowrap"
              >
                View analytics <BarChart3 size={14} />
              </Link>
            </div>
            <div className="mt-4">
              <StatsChart data={me?.timeline || []} dataKey="games" />
            </div>
          </Card>
        </AnimatedSection>

        <AnimatedSection delay={0.2}>
          <Card>
            <p className="text-xs uppercase tracking-wider text-slate-400">Quick stats</p>
            <ul className="mt-4 space-y-3 sm:space-y-4 text-sm">
              <li className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-slate-400">Lifetime gems</span>
                <span className="font-mono font-semibold">{fmtNum(s.totalGems)}</span>
              </li>
              <li className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-slate-400">Avg multiplier</span>
                <span className="font-mono font-semibold">{fmtMultiplier(s.avgMultiplier || 1)}</span>
              </li>
              <li className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-slate-400">Total profit</span>
                <span className="font-mono font-semibold">{fmtNum(s.totalProfit || 0, 2)}</span>
              </li>
              <li className="flex justify-between items-center py-2">
                <span className="text-slate-400">Losses</span>
                <span className="font-mono font-semibold">{fmtNum(user?.losses)}</span>
              </li>
            </ul>
            <motion.div 
              className="mt-4 panel p-3 text-xs text-slate-400 flex items-center gap-2"
              whileHover={{ scale: 1.02 }}
            >
              <ShieldCheck size={14} className="text-neon-mint flex-shrink-0" />
              <span>Provably fair · Every round is verifiable.</span>
            </motion.div>
          </Card>
        </AnimatedSection>
      </div>

      {/* Recent activity */}
      <AnimatedSection>
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Recent rounds</p>
              <p className="text-lg font-semibold mt-1">Latest 5 games</p>
            </div>
            <Link 
              to="/profile" 
              className="text-xs text-neon-cyan hover:underline whitespace-nowrap"
            >
              See full history →
            </Link>
          </div>
          
          {recent.length === 0 ? (
            <div className="text-center py-10 sm:py-14">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <Gem className="mx-auto text-slate-600" size={40} />
              </motion.div>
              <p className="mt-4 text-slate-400">No rounds yet — your story starts now.</p>
              <Link to="/game">
                <motion.button 
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className="mt-5 btn-primary"
                >
                  <Gamepad2 size={18} /> Play your first round
                </motion.button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left py-3 font-medium">Date</th>
                    <th className="text-left py-3 font-medium hidden sm:table-cell">Mode</th>
                    <th className="text-left py-3 font-medium">Diff</th>
                    <th className="text-right py-3 font-medium">Stake</th>
                    <th className="text-right py-3 font-medium hidden md:table-cell">×</th>
                    <th className="text-right py-3 font-medium">Profit</th>
                    <th className="text-right py-3 font-medium">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((g, i) => (
                    <motion.tr 
                      key={g._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="border-t border-white/5"
                    >
                      <td className="py-3 text-slate-400 whitespace-nowrap">{new Date(g.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 capitalize hidden sm:table-cell">{g.mode}</td>
                      <td className="py-3 capitalize">{g.difficulty}</td>
                      <td className="py-3 text-right font-mono">{fmtNum(g.stake, 2)}</td>
                      <td className="py-3 text-right font-mono hidden md:table-cell">{fmtMultiplier(g.multiplier)}</td>
                      <td className={`py-3 text-right font-mono ${g.profit > 0 ? 'text-neon-mint' : g.profit < 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                        {g.profit > 0 ? '+' : ''}{fmtNum(g.profit, 2)}
                      </td>
                      <td className="py-3 text-right">
                        <Badge tone={g.result === 'cashout' ? 'mint' : g.result === 'bust' ? 'rose' : 'default'}>
                          {g.result}
                        </Badge>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </AnimatedSection>
    </div>
  );
}
