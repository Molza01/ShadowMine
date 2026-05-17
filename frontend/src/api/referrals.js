import api from './axios';
export const summary = () => api.get('/referrals/summary').then((r) => r.data);
