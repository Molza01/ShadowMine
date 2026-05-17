import { useCallback, useEffect, useRef, useState } from 'react';
import * as gameApi from '../api/game';
import toast from 'react-hot-toast';

/**
 * useGame — orchestrates a single round lifecycle.
 *   start({ mode, difficulty, stake })
 *   reveal(tile)
 *   cashout()
 *   reset()
 */
export function useGame() {
  const [session, setSession] = useState(null);     // active session view
  const [ended, setEnded] = useState(null);         // last ended session
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState(null);
  const seedRef = useRef(null);

  useEffect(() => {
    gameApi.config().then(setConfig).catch(() => {});
    gameApi.active().then(({ active }) => active && setSession(active)).catch(() => {});
  }, []);

  const start = useCallback(async (payload) => {
    setLoading(true);
    setEnded(null);
    try {
      const view = await gameApi.start({ ...payload, clientSeed: seedRef.current });
      setSession(view);
      return view;
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
      throw err;
    } finally { setLoading(false); }
  }, []);

  const reveal = useCallback(async (tile) => {
    if (!session) return;
    setLoading(true);
    try {
      const view = await gameApi.reveal(session.id, tile);
      if (view.result === 'bust') {
        setEnded(view);
        setSession(null);
        toast.error('💥 Bomb! Round ended.');
      } else {
        setSession(view);
      }
      return view;
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
      throw err;
    } finally { setLoading(false); }
  }, [session]);

  const cashout = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    try {
      const view = await gameApi.cashout(session.id);
      setEnded(view);
      setSession(null);
      toast.success(`💎 Cashed out ${view.payout.toFixed(2)} CR @ ${view.multiplier.toFixed(2)}x`);
      return view;
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
      throw err;
    } finally { setLoading(false); }
  }, [session]);

  const reset = useCallback(() => { setEnded(null); setSession(null); }, []);

  return { session, ended, loading, config, start, reveal, cashout, reset };
}
