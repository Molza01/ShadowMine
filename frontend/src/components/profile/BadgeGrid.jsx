import { Award } from 'lucide-react';

export function BadgeGrid({ achievements = [], unlocked = [] }) {
  const set = new Set(unlocked);
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
      {achievements.map((a) => {
        const got = set.has(a.key);
        return (
          <div
            key={a.key}
            className={`panel p-3 text-center ${got ? '' : 'opacity-40 grayscale'}`}
            title={a.description}
          >
            <div className="mx-auto h-10 w-10 rounded-xl grid place-items-center bg-gradient-to-br from-neon-gold/30 to-neon-pink/20 border border-white/10">
              <Award className="text-neon-gold" size={20} />
            </div>
            <p className="mt-2 text-xs font-medium truncate">{a.title}</p>
          </div>
        );
      })}
    </div>
  );
}
