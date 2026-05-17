import api from './axios';
export const dailyStatus = () => api.get('/rewards/daily/status').then((r) => r.data);
export const dailyClaim  = () => api.post('/rewards/daily/claim').then((r) => r.data);
