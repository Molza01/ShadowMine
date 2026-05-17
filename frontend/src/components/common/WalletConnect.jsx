import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet, Loader2, ExternalLink, Wallet2, CheckCircle2,
  AlertCircle, ArrowRight, RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWallet, detectLaceStatus } from '../../context/WalletContext.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';

// ─── Lace-Midnight connection modal ──────────────────────────────────────────

function LaceConnectModal({ open, onClose, onSuccess }) {
  const { connect, connecting } = useWallet();
  const [step, setStep]         = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const reset      = () => { setStep('idle'); setErrorMsg(''); };
  const handleClose = () => { reset(); onClose(); };

  const handleConnect = async () => {
    setStep('connecting');
    setErrorMsg('');
    try {
      // Re-detect live so we give the most accurate guidance
      const status = await detectLaceStatus();
      if (status === 'not-installed') { setStep('not-installed'); return; }
      if (status === 'no-account')    { setStep('no-account');    return; }

      // connect() returns { address, provider, type } — pass address directly
      // to onSuccess so the parent never has to read stale React state.
      const result = await connect();
      setStep('idle');
      onSuccess(result?.address ?? null);
    } catch (err) {
      if (err.message === 'NOT_INSTALLED') { setStep('not-installed'); return; }
      if (err.message === 'NO_ACCOUNT')    { setStep('no-account');    return; }
      setErrorMsg(err.message || 'Connection failed. Please try again.');
      setStep('error');
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title="Connect Midnight Wallet">
      <div className="space-y-5">

        {/* ── Idle / default ─────────────────────────────────────────── */}
        {step === 'idle' && (
          <>
            <div className="panel p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center shrink-0">
                <Wallet2 className="text-white" size={22} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white">Lace — Midnight Wallet</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  The official wallet for the Midnight network
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-400">
              Click below to authorise Shadow Mines inside your Lace wallet.
              A popup from the extension will appear — click{' '}
              <strong className="text-white">Allow</strong>.
            </p>

            <Button onClick={handleConnect} className="w-full" disabled={connecting}>
              {connecting
                ? <><Loader2 size={16} className="animate-spin mr-2" />Waiting for wallet…</>
                : <><Wallet size={16} className="mr-2" />Connect with Lace</>}
            </Button>

            <p className="text-center text-xs text-slate-500">
              Don't have Lace?{' '}
              <a
                href="https://www.lace.io"
                target="_blank"
                rel="noreferrer"
                className="text-neon-cyan hover:underline inline-flex items-center gap-1"
              >
                Install it here <ExternalLink size={11} />
              </a>
            </p>
          </>
        )}

        {/* ── Connecting spinner ─────────────────────────────────────── */}
        {step === 'connecting' && (
          <div className="flex flex-col items-center py-6 gap-4">
            <Loader2 size={40} className="animate-spin text-neon-cyan" />
            <p className="text-slate-300 text-sm text-center">
              Waiting for Lace wallet…<br />
              <span className="text-slate-500 text-xs">
                Check the extension popup and click{' '}
                <strong className="text-white">Allow</strong>.
              </span>
            </p>
          </div>
        )}

        {/* ── Lace not installed ─────────────────────────────────────── */}
        {step === 'not-installed' && (
          <>
            <div className="panel p-4 bg-yellow-500/10 border-yellow-500/30 flex gap-3 items-start">
              <AlertCircle size={18} className="text-yellow-400 mt-0.5 shrink-0" />
              <p className="text-sm text-yellow-300">
                Lace Wallet extension was not detected in your browser.
              </p>
            </div>

            <div className="space-y-2 text-sm text-slate-400">
              <p className="font-medium text-white">How to install:</p>
              {[
                'Click "Install Lace" below — it opens the browser store.',
                'Install the extension and pin it to your toolbar.',
                'Open Lace and create a new Midnight account.',
                'Come back here and click Connect again.',
              ].map((s, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-neon-cyan font-bold shrink-0">{i + 1}.</span>
                  <span>{s}</span>
                </div>
              ))}
            </div>

            <a
              href="https://www.lace.io"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-gradient-to-r from-purple-600 to-blue-500 text-white font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Install Lace Wallet <ExternalLink size={14} />
            </a>

            <Button variant="ghost" onClick={reset} className="w-full">
              <RefreshCw size={14} className="mr-2" />I've installed it — try again
            </Button>
          </>
        )}

        {/* ── Lace installed but NO account at all ──────────────────── */}
        {step === 'no-account' && (
          <>
            <div className="panel p-4 bg-orange-500/10 border-orange-500/30 flex gap-3 items-start">
              <AlertCircle size={18} className="text-orange-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-orange-300 font-semibold">
                  Lace is installed, but no wallet account was found.
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Please create a Midnight account inside Lace first.
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm text-slate-400">
              <p className="font-medium text-white">Create your Midnight account:</p>
              {[
                'Click the Lace extension icon in your browser toolbar.',
                'Choose "Add Account" → "Create new wallet".',
                'Select Midnight network and complete the setup.',
                'Write down your seed phrase and keep it safe.',
                'Return here and click Try Again.',
              ].map((s, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <span className="text-neon-cyan font-bold shrink-0 mt-0.5">{i + 1}.</span>
                  <span>{s}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <a
                href="https://www.lace.io"
                target="_blank"
                rel="noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-white/10 text-slate-300 text-sm hover:bg-white/5 transition"
              >
                Open Lace <ExternalLink size={12} />
              </a>
              <Button onClick={reset} className="flex-1">
                <ArrowRight size={14} className="mr-1.5" />Try Again
              </Button>
            </div>
          </>
        )}

        {/* ── Generic error ──────────────────────────────────────────── */}
        {step === 'error' && (
          <>
            <div className="panel p-4 bg-red-500/10 border-red-500/30 flex gap-3 items-start">
              <AlertCircle size={18} className="text-red-400 mt-0.5 shrink-0" />
              <p className="text-sm text-red-300">{errorMsg}</p>
            </div>

            <div className="text-xs text-slate-500 space-y-1">
              <p className="font-medium text-slate-400">Checklist:</p>
              <p>• Lace is unlocked (enter password if prompted)</p>
              <p>• You clicked <strong className="text-white">Allow</strong> in the Lace popup</p>
              <p>• Your Midnight account is active in Lace</p>
            </div>

            <Button onClick={reset} className="w-full">
              <RefreshCw size={14} className="mr-2" />Try Again
            </Button>
          </>
        )}

      </div>
    </Modal>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function WalletConnect({ children, className }) {
  const { user, login, loading } = useAuth();
  const { address, connecting }  = useWallet();
  const [showLaceModal, setShowLaceModal] = useState(false);
  const [showProfile,   setShowProfile]   = useState(false);
  const [username,      setUsername]      = useState('');
  const [referralCode,  setReferralCode]  = useState(
    new URLSearchParams(window.location.search).get('ref') || ''
  );
  // Holds the address returned directly from connect() so we never rely on
  // potentially-stale React state during the login flow.
  const freshAddressRef = useRef(null);
  const navigate = useNavigate();

  const handleClick = () => {
    if (user) { navigate('/dashboard'); return; }
    setShowLaceModal(true);
  };

  // freshAddress comes from connect()'s return value — never stale React state.
  const handleWalletConnected = async (freshAddress) => {
    setShowLaceModal(false);
    const wallet = freshAddress || address; // freshAddress preferred; address as last resort
    freshAddressRef.current = wallet;       // store for submitProfile too
    try {
      if (!user) {
        if (wallet && !username) {
          setShowProfile(true);
        } else {
          const { isNewUser } = await login({
            username:     username     || undefined,
            referralCode: referralCode || undefined,
          });
          if (isNewUser) toast.success('Welcome to Shadow Mines! 🎉');
          navigate('/dashboard');
        }
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || err.message || 'Login failed');
    }
  };

  const submitProfile = async () => {
    try {
      const { isNewUser } = await login({ username, referralCode });
      if (isNewUser) toast.success('Welcome to Shadow Mines! 🎉');
      setShowProfile(false);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    }
  };

  return (
    <>
      <Button
        onClick={handleClick}
        disabled={loading || connecting}
        className={className}
      >
        {loading || connecting
          ? <Loader2 className="h-4 w-4 animate-spin" />
          : <Wallet size={16} />}
        {user
          ? 'Open Dashboard'
          : address
          ? 'Sign In'
          : connecting
          ? 'Connecting…'
          : 'Connect Wallet'}
        {children}
      </Button>

      <LaceConnectModal
        open={showLaceModal}
        onClose={() => setShowLaceModal(false)}
        onSuccess={handleWalletConnected}
      />

      <Modal open={showProfile} onClose={() => setShowProfile(false)} title="Create your profile">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-green-400 text-sm">
            <CheckCircle2 size={16} />
            Midnight wallet connected!
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-slate-400">Display name</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={24}
              placeholder="e.g. ShadowAce"
              className="mt-1 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-neon-cyan/50"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-slate-400">Referral code (optional)</label>
            <input
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              maxLength={12}
              placeholder="e.g. ABC123"
              className="mt-1 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 outline-none focus:border-neon-cyan/50"
            />
          </div>
          <Button onClick={submitProfile} disabled={!username || loading} className="w-full">
            {loading ? 'Signing…' : 'Enter Shadow Mines'}
          </Button>
          <p className="text-xs text-slate-500">
            Signing is free — you'll authorise a message, not a transaction.
          </p>
        </div>
      </Modal>
    </>
  );
}