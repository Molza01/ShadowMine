import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Card } from '../components/ui/Card.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { MissionCard } from '../components/missions/MissionCard.jsx';
import * as missionsApi from '../api/missions';
import { useAuth } from '../context/AuthContext.jsx';

export default function Missions() {
  const { refreshUser } = useAuth();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');

  const load = () => missionsApi.list().then((r) => setItems(r.items || []));
  useEffect(() => { load(); }, []);

  const claim = async (key) => {
    try {
      await missionsApi.claim(key);
      toast.success('Reward claimed');
      refreshUser();
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    }
  };

  const filtered = items.filter((m) => filter === 'all' ? true : m.type === filter);

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Missions</p>
            <h1 className="text-2xl font-semibold">Daily & weekly objectives</h1>
            <p className="text-sm text-slate-400 mt-1">Complete missions to earn XP, credits and badges.</p>
          </div>
          <Tabs
            tabs={[
              { value: 'all',    label: 'All' },
              { value: 'daily',  label: 'Daily' },
              { value: 'weekly', label: 'Weekly' },
            ]}
            defaultValue="all"
            onChange={setFilter}
          />
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((m) => <MissionCard key={m.key} mission={m} onClaim={claim} />)}
        {filtered.length === 0 && <p className="text-sm text-slate-500">No missions for this filter.</p>}
      </div>
    </div>
  );
}
