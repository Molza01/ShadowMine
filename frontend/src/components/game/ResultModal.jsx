import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { fmtMultiplier, fmtNum } from '../../utils/formatters';

export function ResultModal({ open, onClose, ended, onPlayAgain }) {
  if (!ended) return <Modal open={false} onClose={onClose} />;
  const win = ended.result === 'cashout';
  return (
    <Modal open={open} onClose={onClose} title={win ? 'You cashed out!' : 'Round ended'}>
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center space-y-4"
      >
        {win ? (
          <CheckCircle2 className="mx-auto text-neon-mint" size={56} />
        ) : (
          <XCircle className="mx-auto text-rose-400" size={56} />
        )}
        <div>
          <p className="text-3xl font-semibold gradient-text">
            {win ? `+${fmtNum(ended.profit, 2)} CR` : `−${fmtNum(ended.stake, 2)} CR`}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            {win
              ? `Cashed out at ${fmtMultiplier(ended.multiplier)} · ${ended.gemsFound} gems`
              : `Hit a bomb after ${ended.gemsFound} gem${ended.gemsFound === 1 ? '' : 's'}`}
          </p>
        </div>

        {ended.achievements?.length > 0 && (
          <div className="panel p-3 text-left">
            <p className="text-xs uppercase tracking-wider text-slate-400 mb-2">Achievements unlocked</p>
            <ul className="space-y-1">
              {ended.achievements.map((a) => (
                <li key={a.key} className="text-sm flex items-center gap-2">
                  <span className="text-neon-gold">🏆</span> {a.title}
                </li>
              ))}
            </ul>
          </div>
        )}

        <details className="text-left text-xs text-slate-500 panel p-3">
          <summary className="cursor-pointer text-slate-300 flex items-center gap-2">
            <ShieldCheck size={14} /> Provable fairness
          </summary>
          <div className="mt-2 space-y-1 font-mono break-all">
            <p>serverSeedHash: {ended.serverSeedHash}</p>
            <p>serverSeed: {ended.serverSeed}</p>
            <p>clientSeed: {ended.clientSeed}</p>
            <p>nonce: {ended.nonce}</p>
            <p>bombTiles: [{(ended.bombTiles || []).join(', ')}]</p>
          </div>
        </details>

        <div className="flex gap-2 justify-center">
          <Button variant="ghost" onClick={onClose}>Close</Button>
          <Button onClick={onPlayAgain}>Play again</Button>
        </div>
      </motion.div>
    </Modal>
  );
}
