import { useEffect, useState } from 'react';
import { Copy, Share2, Users, Coins } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { StatCard } from '../components/ui/StatCard.jsx';
import * as referralsApi from '../api/referrals';
import { fmtDate, shortWallet } from '../utils/formatters';

export default function Referrals() {
  const [data, setData] = useState(null);

  useEffect(() => { referralsApi.summary().then(setData).catch(() => {}); }, []);

  const link = data ? `${window.location.origin}/?ref=${data.referralCode}` : '';

  const copy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Referrals</p>
            <h1 className="text-2xl font-semibold">Grow the community.</h1>
            <p className="text-sm text-slate-400 mt-1">
              Earn 25 credits per referral. Your friends get 50 credits when they join.
            </p>
          </div>
        </div>

        <div className="mt-5 grid lg:grid-cols-2 gap-3">
          <div className="panel p-4">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Your code</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="font-mono text-xl gradient-text">{data?.referralCode || '—'}</span>
              <Button variant="ghost" onClick={() => copy(data?.referralCode || '')}>
                <Copy size={14} /> Copy
              </Button>
            </div>
          </div>
          <div className="panel p-4">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Share link</p>
            <div className="mt-2 flex items-center gap-2">
              <code className="bg-white/5 px-2 py-1.5 rounded-md text-xs flex-1 truncate">{link}</code>
              <Button variant="ghost" onClick={() => copy(link)}>
                <Share2 size={14} /> Copy
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total referrals" value={data?.totalReferrals || 0} icon={Users}  accent="cyan" />
        <StatCard label="Credits earned"  value={data?.totalEarned || 0}    icon={Coins}  accent="gold" />
        <StatCard label="Per referral"    value={'25 + 50'}                 icon={Share2} accent="violet" hint="You + your friend" />
      </div>

      <Card>
        <p className="text-xs uppercase tracking-wider text-slate-400">Recent referrals</p>
        {!data?.referrals?.length
          ? <p className="text-sm text-slate-500 mt-2">No referrals yet. Share your code!</p>
          : <ul className="mt-3 divide-y divide-white/5">
              {data.referrals.map((r, i) => (
                <li key={i} className="py-3 flex justify-between text-sm">
                  <span className="font-mono">{shortWallet(r.referredUser)}</span>
                  <span className="text-slate-400">{fmtDate(r.date)}</span>
                  <span className="font-mono text-neon-mint">+{r.reward} CR</span>
                </li>
              ))}
            </ul>}
      </Card>
    </div>
  );
}
