import api from './axios';

export const getNonce = (walletAddress) =>
  api.get('/auth/nonce', { params: { walletAddress } }).then((r) => r.data);

export const verifySignature = (payload) =>
  api.post('/auth/verify', payload).then((r) => r.data);

export const me = () => api.get('/auth/me').then((r) => r.data);
