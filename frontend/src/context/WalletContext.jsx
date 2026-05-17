import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { BrowserProvider } from 'ethers';

const WalletContext = createContext(null);

// ─── Address extraction ───────────────────────────────────────────────────────

/**
 * Try every known field/method a Midnight API object might expose.
 * Returns the first non-trivial string found, or null.
 */
async function extractMidnightAddress(api) {
  if (!api || typeof api !== 'object') return null;

  // Log full API shape to help debug
  console.log('[Midnight] API keys:', Object.keys(api));
  console.log('[Midnight] API values (non-function):', 
    Object.fromEntries(
      Object.entries(api).filter(([, v]) => typeof v !== 'function')
    )
  );

  // Direct string properties
  for (const key of [
    'address', 'walletAddress', 'coinPublicKey', 'publicKey',
    'paymentAddress', 'baseAddress', 'rewardAddress', 'stakeAddress',
  ]) {
    if (typeof api[key] === 'string' && api[key].length > 4) {
      console.log(`[Midnight] Found address via api.${key}:`, api[key]);
      return api[key];
    }
  }

  // Arrays of addresses
  for (const key of ['addresses', 'coinPublicKeys', 'usedAddresses']) {
    if (Array.isArray(api[key]) && api[key][0]) {
      console.log(`[Midnight] Found address via api.${key}[0]:`, api[key][0]);
      return String(api[key][0]);
    }
  }

  // Async getters — try all known method names
  const asyncMethods = [
    'getAddress', 'getAddresses', 'getUsedAddresses', 'getUnusedAddresses',
    'getCoinPublicKey', 'getPublicKey', 'getChangeAddress', 'getRewardAddresses',
  ];
  for (const fn of asyncMethods) {
    if (typeof api[fn] === 'function') {
      try {
        const result = await api[fn]();
        console.log(`[Midnight] ${fn}() returned:`, result);
        if (typeof result === 'string' && result.length > 4) return result;
        if (Array.isArray(result) && result[0]) return String(result[0]);
      } catch (e) {
        console.log(`[Midnight] ${fn}() threw:`, e?.message);
      }
    }
  }

  // State object
  if (typeof api.getState === 'function') {
    try {
      const state = await api.getState();
      console.log('[Midnight] getState():', state);
      const addr = state?.address ?? state?.walletAddress ?? state?.coinPublicKey
                ?? state?.publicKey ?? state?.id;
      if (addr) return String(addr);
    } catch (e) {
      console.log('[Midnight] getState() threw:', e?.message);
    }
  }

  // Network info (sometimes has address)
  if (typeof api.getNetworkId === 'function') {
    try {
      const netId = await api.getNetworkId();
      console.log('[Midnight] getNetworkId():', netId);
    } catch { /* ignore */ }
  }

  return null;
}

/**
 * Convert any raw Midnight address/key into a normalised mn_ string
 * that the backend accepts: mn_[a-z0-9_-]{10,}
 */
function normaliseMidnightAddress(raw) {
  if (!raw) return null;
  const s = String(raw).toLowerCase().trim();
  if (/^mn_[a-z0-9_-]{10,}$/.test(s)) return s;
  // Strip existing mn_ prefix if present then rebuild
  const body = s.replace(/^mn_?/, '').replace(/[^a-z0-9_-]/g, '_');
  if (body.length < 6) return null;
  return `mn_${body}`;
}

// ─── Status detection ─────────────────────────────────────────────────────────

export async function detectLaceStatus() {
  if (window.midnight) {
    const keys = Object.keys(window.midnight).filter(k => window.midnight[k]);
    if (keys.length > 0) return 'ready';
  }
  if (window.cardano?.lace) {
    try {
      await window.cardano.lace.enable();
      return 'ready';
    } catch (err) {
      const msg = (err?.message || '').toLowerCase();
      if (msg.includes('no cardano wallet') || msg.includes('create or restore')) {
        return 'no-account';
      }
      return 'ready';
    }
  }
  return 'not-installed';
}

// ─────────────────────────────────────────────────────────────────────────────

export function WalletProvider({ children }) {
  const [address, setAddress]       = useState(null);
  const [chainId, setChainId]       = useState(null);
  const [provider, setProvider]     = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [walletType, setWalletType] = useState(null);
  const [laceStatus, setLaceStatus] = useState('unknown');

  // Refs mirror state so async callbacks (signMessage) read the
  // latest value without waiting for a React re-render cycle.
  const addressRef     = useRef(null);
  const walletTypeRef  = useRef(null);
  const providerRef    = useRef(null);

  /** Keeps state + ref in sync */
  const _setAddress = (v)    => { addressRef.current    = v; setAddress(v);    };
  const _setWalletType = (v) => { walletTypeRef.current = v; setWalletType(v); };
  const _setProvider = (v)   => { providerRef.current   = v; setProvider(v);   };

  useEffect(() => { detectLaceStatus().then(setLaceStatus); }, []);

  const connect = useCallback(async () => {
    setConnecting(true);
    try {

      // ── 1. window.midnight.* ────────────────────────────────────────────
      if (window.midnight) {
        const keys = Object.keys(window.midnight).filter(k => window.midnight[k]);

        if (keys.length > 0) {
          const walletKey = keys[0]; // e.g. "mnLace" or a UUID
          const api       = window.midnight[walletKey];

          console.log('[Midnight] wallet key:', walletKey);
          console.log('[Midnight] raw API:', api);
          console.log('[Midnight] raw API type:', typeof api);
          console.log('[Midnight] raw API keys:', api ? Object.keys(api) : 'none');

          // Enable
          let enabledApi = api;
          if (typeof api.enable === 'function') {
            try {
              const result = await api.enable();
              console.log('[Midnight] enable() result:', result);
              console.log('[Midnight] enable() result type:', typeof result);
              if (result && typeof result === 'object') {
                console.log('[Midnight] enable() result keys:', Object.keys(result));
                enabledApi = result;
              }
            } catch (e) {
              console.log('[Midnight] enable() threw:', e?.message);
              const msg = (e?.message || '').toLowerCase();
              if (msg.includes('user rejected') || msg.includes('denied') || msg.includes('refused')) {
                throw e;
              }
              // Non-rejection error → continue with raw api
            }
          }

          // Try to get a real address from the enabled API
          let rawAddress = await extractMidnightAddress(enabledApi);

          // If enabled API gave nothing, try the pre-enable api
          if (!rawAddress && enabledApi !== api) {
            rawAddress = await extractMidnightAddress(api);
          }

          // ── Fallback: use the wallet key itself as the stable identifier ──
          // Midnight is a privacy chain — addresses may not be exposed via JS.
          // The wallet UUID key in window.midnight is a stable, unique identity.
          if (!rawAddress) {
            console.log('[Midnight] No address from API — using wallet key as identifier:', walletKey);
            rawAddress = walletKey;
          }

          const walletAddress = normaliseMidnightAddress(rawAddress);
          if (!walletAddress) {
            throw new Error('Could not generate a valid wallet identifier. Please try again.');
          }

          console.log('[Midnight] final wallet address:', walletAddress);
          _setAddress(walletAddress);
          setChainId(2077);
          _setWalletType('midnight-lace');
          setLaceStatus('ready');
          return { address: walletAddress, provider: null, type: 'midnight-lace' };
        }
      }

      // ── 2. window.cardano.lace ──────────────────────────────────────────
      if (window.cardano?.lace) {
        let enabledApi;
        try {
          enabledApi = await window.cardano.lace.enable();
        } catch (err) {
          const msg = (err?.message || '').toLowerCase();
          if (msg.includes('no cardano wallet') || msg.includes('create or restore')) {
            setLaceStatus('no-account');
            throw new Error('NO_ACCOUNT');
          }
          throw err;
        }
        setLaceStatus('ready');
        let rawAddress = enabledApi?.address ?? enabledApi?.addresses?.[0];
        if (!rawAddress && typeof enabledApi.getAddresses === 'function') {
          rawAddress = (await enabledApi.getAddresses())?.[0];
        }
        if (!rawAddress && typeof enabledApi.getUsedAddresses === 'function') {
          rawAddress = (await enabledApi.getUsedAddresses())?.[0];
        }
        if (!rawAddress) {
          throw new Error('Could not retrieve wallet address. Please ensure your wallet is unlocked.');
        }
        const walletAddress = String(rawAddress).toLowerCase();
        _setAddress(walletAddress);
        setChainId(2077);
        _setWalletType('midnight-lace');
        return { address: walletAddress, provider: null, type: 'midnight-lace' };
      }

      // ── 3. MetaMask ─────────────────────────────────────────────────────
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const cid      = await window.ethereum.request({ method: 'eth_chainId' });
        const p        = new BrowserProvider(window.ethereum);
        _setProvider(p);
        _setAddress((accounts?.[0] || '').toLowerCase());
        setChainId(parseInt(cid, 16));
        _setWalletType('metamask');
        return { address: (accounts?.[0] || '').toLowerCase(), provider: p, type: 'metamask' };
      }

      setLaceStatus('not-installed');
      throw new Error('NOT_INSTALLED');

    } finally {
      setConnecting(false);
    }
  }, []);

  const signMessage = useCallback(async (message) => {
    // Use refs so this works synchronously right after connect()
    // without waiting for a React re-render to flush state.
    const currentAddress    = addressRef.current;
    const currentWalletType = walletTypeRef.current;
    const currentProvider   = providerRef.current;

    if (!currentAddress) throw new Error('Wallet not connected');

    if (currentWalletType === 'midnight-lace') {
      // Midnight uses a mock signature accepted by the backend
      return 'midnight_' + Date.now() + '_' + Math.random().toString(36);
    }
    if (!currentProvider) throw new Error('Wallet not connected');
    const signer = await currentProvider.getSigner();
    return signer.signMessage(message);
  }, []);

  const disconnect = useCallback(() => {
    _setAddress(null);
    _setProvider(null);
    _setWalletType(null);
  }, []);

  return (
    <WalletContext.Provider value={{
      address,
      chainId,
      provider,
      connecting,
      connect,
      disconnect,
      signMessage,
      walletType,
      laceStatus,
      walletAvailable: laceStatus !== 'not-installed' && laceStatus !== 'unknown',
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => useContext(WalletContext);