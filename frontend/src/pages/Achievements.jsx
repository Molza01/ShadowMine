import { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card.jsx';
import { AchievementCard } from '../components/achievements/AchievementCard.jsx';
import * as achievementsApi from '../api/achievements';

export default function Achievements() {
  const [items, setItems] = useState([]);
  useEffect(() => { achievementsApi.list().then((r) => setItems(r.items || [])); }, []);

  const unlocked = items.filter((a) => a.unlocked).length;
  return (
    <div className="space-y-6">
      <Card>
        <p className="text-xs uppercase tracking-wider text-slate-400">Achievements</p>
        <h1 className="text-2xl font-semibold">Your trophy cabinet</h1>
        <p className="text-sm text-slate-400 mt-1">
          Unlocked <span className="gradient-text font-mono">{unlocked}</span> / {items.length}
        </p>
      </Card>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((a) => <AchievementCard key={a.key} achievement={a} />)}
      </div>
    </div>
  );
}
