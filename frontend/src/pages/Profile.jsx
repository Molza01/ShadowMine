import { useEffect, useState } from 'react';
import { Pencil, Wallet, ShieldCheck, Trophy } from 'lucide-react';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { StatCard } from '../components/ui/StatCard.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { LevelBar } from '../components/profile/LevelBar.jsx';
import { GameHistory } from '../components/profile/GameHistory.jsx';
import { StatsChart } from '../components/profile/StatsChart.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import * as userApi from '../api/user';
import * as achievementsApi from '../api/achievements';
import { fmtCredits, fmtMultiplier, fmtNum, shortWallet } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [avatar, setAvatar]     = useState(user?.avatar || 'avatar-01');

  useEffect(() => {
    userApi.getStats().then(setStats).catch(() => {});
    userApi.getProfile().then((p) => setRecent(p.recentGames || [])).catch(() => {});
    achievementsApi.list().then((r) => setAchievements(r.items || [])).catch(() => {});
  }, []);

  const saveProfile = async () => {
    try {
      await userApi.updateProfile({ username, avatar });
      toast.success('Profile updated');
      setEditOpen(false);
      refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    }
  };

  const winRate = user?.totalGames > 0 ? (user.wins / user.totalGames) * 100 : 0;

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-start gap-5 justify-between">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-neon-violet to-neon-cyan grid place-items-center text-2xl font-bold uppercase">
              {user?.username?.[0] || 'P'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-semibold">{user?.username}</h1>
                <Button variant="ghost" onClick={() => setEditOpen(true)} className="px-2 py-1 text-xs">
                  <Pencil size={12} /> Edit
                </Button>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-1 flex items-center gap-1">
                <Wallet size={12} /> {shortWallet(user?.walletAddress)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="cyan">Joined {new Date(user?.joinDate).toLocaleDateString()}</Badge>
                <Badge tone="violet">Ref code: {user?.referralCode}</Badge>
                <Badge tone="mint"><ShieldCheck size={12}/> Privacy-first</Badge>
              </div>
            </div>
          </div>
          <div className="w-full sm:max-w-sm">
            <LevelBar xp={user?.xp || 0} />
          </div>
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Games played"    value={fmtNum(user?.totalGames)}                accent="cyan" />
        <StatCard label="Wins"            value={fmtNum(user?.wins)}                     accent="mint" hint={`${winRate.toFixed(1)}% win rate`} />
        <StatCard label="Losses"          value={fmtNum(user?.losses)}                   accent="pink" />
        <StatCard label="Best multiplier" value={fmtMultiplier(user?.highestMultiplier)} accent="gold" />
        <StatCard label="Credits"         value={fmtCredits(user?.credits)}              accent="violet" />
        <StatCard label="Total wagered"   value={fmtNum(user?.totalWagered, 2)}          accent="cyan" />
        <StatCard label="Total won"       value={fmtNum(user?.totalWon, 2)}              accent="mint" />
        <StatCard label="Win streak"      value={fmtNum(user?.streak)}                   accent="gold" hint="Daily login streak" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <p className="text-xs uppercase tracking-wider text-slate-400">Profit trend</p>
          <p className="text-lg font-semibold">Last 30 days</p>
          <div className="mt-4">
            <StatsChart data={stats?.timeline || []} dataKey="profit" color="#34d399" />
          </div>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-slate-400">Recent achievements</p>
          <p className="text-lg font-semibold mb-3">Trophies</p>
          <ul className="space-y-2">
            {achievements.filter((a) => a.unlocked).slice(0, 5).map((a) => (
              <li key={a.key} className="flex items-center gap-2 text-sm">
                <Trophy className="text-neon-gold" size={14} />
                <span>{a.title}</span>
              </li>
            ))}
            {achievements.filter((a) => a.unlocked).length === 0 && (
              <p className="text-sm text-slate-500">Play your first round to unlock achievements.</p>
            )}
          </ul>
        </Card>
      </div>

      <Card>
        <p className="text-xs uppercase tracking-wider text-slate-400">Game history</p>
        <p className="text-lg font-semibold mb-3">Latest rounds</p>
        <GameHistory games={recent} />
      </Card>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit profile">
        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-400">Display name</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} maxLength={24}
              className="mt-1 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-neon-cyan/50" />
          </div>
          <div>
            <label className="text-xs text-slate-400">Avatar</label>
            <div className="mt-2 grid grid-cols-6 gap-2">
              {['avatar-01','avatar-02','avatar-03','avatar-04','avatar-05','avatar-06'].map((a) => (
                <button key={a} onClick={() => setAvatar(a)}
                  className={`aspect-square rounded-xl border ${avatar === a ? 'border-neon-cyan' : 'border-white/10'} bg-gradient-to-br from-neon-violet/30 to-neon-cyan/20 grid place-items-center font-bold`}>
                  {a.slice(-2)}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={saveProfile} className="w-full">Save</Button>
        </div>
      </Modal>
    </div>
  );
}
