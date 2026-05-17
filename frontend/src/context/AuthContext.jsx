import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useWallet } from './WalletContext.jsx';
import * as authApi from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { address, signMessage, connect } = useWallet();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('sm_token'));
  const [loading, setLoading] = useState(false);

  // Try to hydrate session
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      if (!token) { setUser(null); return; }
      try {
        const { user } = await authApi.me();
        if (!cancelled) setUser(user);
      } catch {
        localStorage.removeItem('sm_token');
        if (!cancelled) { setToken(null); setUser(null); }
      }
    }
    hydrate();
    return () => { cancelled = true; };
  }, [token]);

  const login = useCallback(async ({ username, referralCode } = {}) => {
    setLoading(true);
    try {
      // Always call connect() to get the freshest address from the wallet.
      // If the wallet is already connected, connect() is a no-op that returns
      // the current address without showing a popup again.
      let wallet = address;
      if (!wallet) {
        const result = await connect();
        wallet = result?.address;
      }
      if (!wallet) throw new Error('Wallet not connected');
      const { nonce, message } = await authApi.getNonce(wallet);
      const signature = await signMessage(message);
      const { token, user, isNewUser } = await authApi.verifySignature({
        walletAddress: wallet,
        signature,
        nonce,
        username,
        referralCode,
      });
      localStorage.setItem('sm_token', token);
      setToken(token);
      setUser(user);
      return { user, isNewUser };
    } finally {
      setLoading(false);
    }
  }, [address, connect, signMessage]);

  const logout = useCallback(() => {
    localStorage.removeItem('sm_token');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { user } = await authApi.me();
      setUser(user);
      return user;
    } catch { /* noop */ }
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);