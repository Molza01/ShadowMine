import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coins, RotateCcw } from 'lucide-react';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { ModeSelector } from '../components/game/ModeSelector.jsx';
import { DifficultySelector } from '../components/game/DifficultySelector.jsx';
import { GameBoard } from '../components/game/GameBoard.jsx';
import { GameHUD } from '../components/game/GameHUD.jsx';
import { GameControls } from '../components/game/GameControls.jsx';
import { ResultModal } from '../components/game/ResultModal.jsx';
import { useGame } from '../hooks/useGame.js';
import { useAuth } from '../context/AuthContext.jsx';
import { DIFFICULTIES } from '../utils/constants';
import { fmtMultiplier } from '../utils/formatters';
import { computeMultiplier } from '../utils/multiplier';

export default function Game() {
  const { user, refreshUser } = useAuth();
  const { session, ended, loading, start, reveal, cashout, reset } = useGame();

  const [mode, setMode] = useState('practice');
  const [difficulty, setDifficulty] = useState('medium');
  const [stake, setStake] = useState(10);
  const [resultOpen, setResultOpen] = useState(false);

  useEffect(() => { if (ended) setResultOpen(true); }, [ended]);

  const diff = DIFFICULTIES[difficulty];

  const canStart = useMemo(() => {
    if (mode === 'practice') return stake > 0 && user && user.credits >= stake;
    return stake > 0;
  }, [stake, user, mode]);

  const onStart = async () => {
    try {
      await start({ mode, difficulty, stake });
    } finally { refreshUser(); }
  };

  const onReveal = async (tile) => { await reveal(tile); };
  const onCashout = async () => { await cashout(); refreshUser(); };
  const onExit = () => { reset(); };

  const multipliersPreview = useMemo(() => {
    const arr = [];
    for (let g = 1; g <= 16 - diff.bombs; g++) {
      arr.push(computeMultiplier({ bombs: diff.bombs, gemsFound: g }));
    }
    return arr;
  }, [diff.bombs]);

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {!session ? (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            <Card>
              <p className="text-xs uppercase tracking-wider text-slate-400">Game mode</p>
              <p className="text-lg font-semibold mb-3">Choose how you play</p>
              <ModeSelector value={mode} onChange={setMode} />
            </Card>

            <Card>
              <p className="text-xs uppercase tracking-wider text-slate-400">Difficulty</p>
              <p className="text-lg font-semibold mb-3">Pick your risk profile</p>
              <DifficultySelector value={difficulty} onChange={setDifficulty} />

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge tone="cyan">Bombs: {diff.bombs}</Badge>
                <Badge tone="mint">Safe tiles: {16 - diff.bombs}</Badge>
                <Badge>Max multiplier ≈ {fmtMultiplier(multipliersPreview[multipliersPreview.length - 1])}</Badge>
              </div>
            </Card>

            <Card>
              <p className="text-xs uppercase tracking-wider text-slate-400">Stake</p>
              <p className="text-lg font-semibold mb-3">
                {mode === 'practice' ? 'Credits (free, non-withdrawable)' : 'Wallet stake'}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 panel px-3 py-2">
                  <Coins size={16} className="text-neon-gold" />
                  <input
                    type="number"
                    min={1}
                    value={stake}
                    onChange={(e) => setStake(Math.max(0, Number(e.target.value)))}
                    className="bg-transparent w-28 font-mono outline-none"
                  />
                </div>
                {[10, 25, 50, 100].map((v) => (
                  <button key={v} onClick={() => setStake(v)} className="chip hover:bg-white/10">
                    {v}
                  </button>
                ))}
                {mode === 'practice' && (
                  <Badge tone={user && user.credits >= stake ? 'mint' : 'rose'}>
                    Balance: {user?.credits || 0} CR
                  </Badge>
                )}
              </div>

              <div className="mt-5">
                <GameControls
                  active={false}
                  canStart={canStart}
                  loading={loading}
                  onStart={onStart}
                />
              </div>
            </Card>

            {/* Multiplier preview */}
            <Card>
              <p className="text-xs uppercase tracking-wider text-slate-400">Multiplier ladder</p>
              <p className="text-lg font-semibold mb-3">Reward at each gem</p>
              <div className="flex flex-wrap gap-2">
                {multipliersPreview.map((m, i) => (
                  <span key={i} className="chip font-mono">
                    +{i + 1}: {fmtMultiplier(m)}
                  </span>
                ))}
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="round"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <GameHUD session={session} mode={mode} stake={stake} difficulty={diff} />
            <Card>
              <GameBoard
                selectedTiles={session.selectedTiles}
                onTileClick={onReveal}
                disabled={loading}
              />
            </Card>
            <GameControls
              active
              gemsFound={session.gemsFound}
              multiplier={session.multiplier}
              payout={session.payout}
              loading={loading}
              onCashout={onCashout}
              onExit={onExit}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <ResultModal
        open={resultOpen}
        ended={ended}
        onClose={() => setResultOpen(false)}
        onPlayAgain={() => { setResultOpen(false); reset(); }}
      />
    </div>
  );
}
