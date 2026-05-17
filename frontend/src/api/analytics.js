import api from './axios';
export const global = () => api.get('/analytics/global').then((r) => r.data);
export const me     = () => api.get('/analytics/me').then((r) => r.data);
