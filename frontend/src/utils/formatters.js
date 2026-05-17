export const shortWallet = (addr) =>
  addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : '';

export const fmtNum = (n, digits = 0) =>
  Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: digits });

export const fmtCredits = (n) => `${fmtNum(n, 2)} CR`;

export const fmtMultiplier = (m) => `${Number(m || 1).toFixed(2)}x`;

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export const fmtTime = (d) =>
  new Date(d).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

export const cn = (...args) => args.filter(Boolean).join(' ');
