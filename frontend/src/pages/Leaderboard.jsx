import { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { LeaderboardTable } from '../components/leaderboard/LeaderboardTable.jsx';
import * as lbApi from '../api/leaderboard';

const TABS = [
  { value: 'daily',      label: 'Daily',      type: 'profit',     fetch: lbApi.daily },
  { value: 'weekly',     label: 'Weekly',     type: 'profit',     fetch: lbApi.weekly },
  { value: 'multiplier', label: 'Highest ×',  type: 'multiplier', fetch: lbApi.multiplier },
  { value: 'xp',         label: 'Top XP',     type: 'xp',         fetch: lbApi.xp },
  { value: 'wins',       label: 'Top wins',   type: 'wins',       fetch: lbApi.wins },
];

export default function Leaderboard() {
  const [tab, setTab] = useState('daily');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const t = TABS.find((x) => x.value === tab);
    t.fetch().then((r) => setItems(r.items || [])).catch(() => setItems([])).finally(() => setLoading(false));
  }, [tab]);

  const current = TABS.find((x) => x.value === tab);

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Leaderboards</p>
            <h1 className="text-2xl font-semibold">Top players</h1>
            <p className="text-sm text-slate-400 mt-1">Compete on profit, multiplier, XP and wins.</p>
          </div>
          <Tabs tabs={TABS.map((t) => ({ value: t.value, label: t.label }))} defaultValue="daily" onChange={setTab} />
        </div>
        <div className="mt-5">
          {loading
            ? <p className="text-sm text-slate-500">Loading…</p>
            : <LeaderboardTable items={items} type={current.type} />}
        </div>
      </Card>
    </div>
  );
}
