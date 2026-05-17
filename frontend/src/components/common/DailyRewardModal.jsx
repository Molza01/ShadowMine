import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Gift } from 'lucide-react';
import toast from 'react-hot-toast';
import * as rewardsApi from '../../api/rewards';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function DailyRewardModal() {
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    rewardsApi.dailyStatus().then((s) => {
      setStatus(s);
      if (s.canClaim) setOpen(true);
    }).catch(() => {});
  }, []);

  const claim = async () => {
    setBusy(true);
    try {
      const res = await rewardsApi.dailyClaim();
      toast.success(`+${res.reward.credits} credits · streak ${res.streak} 🔥`);
      await refreshUser();
      setOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally { setBusy(false); }
  };

  if (!status) return null;
  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Daily Reward">
      <div className="text-center space-y-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="mx-auto h-20 w-20 rounded-2xl bg-gradient-to-br from-neon-gold/30 to-neon-violet/30 grid place-items-center"
        >
          <Gift className="text-neon-gold" size={36} />
        </motion.div>
        <p className="text-2xl font-semibold gradient-text">
          Day {status.nextDay} · {status.nextReward?.mystery ? 'Mystery Reward' : `+${status.nextReward?.credits} credits`}
        </p>
        <p className="text-sm text-slate-400">
          Keep your daily streak alive to unlock bigger rewards on day 7.
        </p>
        <div className="grid grid-cols-7 gap-1.5 mt-3">
          {status.schedule.map((d) => (
            <div
              key={d.day}
              className={`text-[10px] py-1.5 rounded-lg border ${
                d.day === status.nextDay
                  ? 'bg-neon-cyan/15 border-neon-cyan/40 text-neon-cyan'
                  : 'bg-white/[0.03] border-white/10 text-slate-400'
              }`}
            >
              D{d.day}
              <div className="font-mono">{d.mystery ? '?' : d.credits}</div>
            </div>
          ))}
        </div>
        <Button onClick={claim} disabled={busy} className="w-full mt-2">
          {busy ? 'Claiming…' : 'Claim'}
        </Button>
      </div>
    </Modal>
  );
}
