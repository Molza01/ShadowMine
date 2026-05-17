import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Gamepad2, User, Trophy, Award, Target, Users, BarChart3, LogOut, Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { shortWallet, fmtCredits, cn } from '../../utils/formatters';
import { progress } from '../../utils/levels';
import { Progress } from '../ui/Progress.jsx';
import { Badge } from '../ui/Badge.jsx';
import { DailyRewardModal } from '../common/DailyRewardModal.jsx';

const NAV = [
  { to: '/dashboard',    label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/game',         label: 'Play',         icon: Gamepad2 },
  { to: '/missions',     label: 'Missions',     icon: Target },
  { to: '/achievements', label: 'Achievements', icon: Award },
  { to: '/leaderboard',  label: 'Leaderboard',  icon: Trophy },
  { to: '/referrals',    label: 'Referrals',    icon: Users },
  { to: '/analytics',    label: 'Analytics',    icon: BarChart3 },
  { to: '/profile',      label: 'Profile',      icon: User },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const p = progress(user?.xp || 0);

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-[1400px] grid grid-cols-12 gap-6 px-4 lg:px-8 py-6">
        {/* Sidebar */}
        <aside className="col-span-12 lg:col-span-2">
          <div className="panel p-4 sticky top-6">
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => navigate('/dashboard')}
            >
              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-neon-violet to-neon-cyan grid place-items-center font-bold">
                SM
              </div>
              <div>
                <p className="font-semibold leading-none">Shadow Mines</p>
                <p className="text-[10px] text-slate-500 tracking-wider uppercase">Privacy-first</p>
              </div>
            </div>

            <nav className="mt-6 space-y-1">
              {NAV.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                      isActive
                        ? 'bg-gradient-to-r from-neon-violet/20 to-neon-cyan/10 text-white border border-white/10'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                    )
                  }
                >
                  <Icon size={16} />
                  {label}
                </NavLink>
              ))}
            </nav>

            <button
              onClick={logout}
              className="mt-6 w-full flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300 px-3 py-2"
            >
              <LogOut size={14} /> Disconnect
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="col-span-12 lg:col-span-10 space-y-6">
          {/* Topbar */}
          <header className="panel px-5 py-4 flex flex-wrap items-center gap-4 justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-neon-cyan to-neon-violet grid place-items-center font-bold uppercase">
                {user?.username?.[0] || 'P'}
              </div>
              <div>
                <p className="text-sm font-semibold">{user?.username}</p>
                <p className="text-xs text-slate-500">{shortWallet(user?.walletAddress)}</p>
              </div>
              <Badge tone="violet">{p.current.icon} Lv {p.current.level} · {p.current.name}</Badge>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:block w-44">
                <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                  <span>XP {user?.xp || 0}</span>
                  <span>{p.next ? `${p.next.xpRequired} →` : 'MAX'}</span>
                </div>
                <Progress value={p.percent} />
              </div>

              <Badge tone="gold"><Wallet size={12} /> {fmtCredits(user?.credits || 0)}</Badge>
            </div>
          </header>

          <Outlet />
        </main>
      </div>

      <DailyRewardModal />
    </div>
  );
}
