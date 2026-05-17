import api from './axios';

export const daily      = () => api.get('/leaderboard/daily').then((r) => r.data);
export const weekly     = () => api.get('/leaderboard/weekly').then((r) => r.data);
export const multiplier = () => api.get('/leaderboard/multiplier').then((r) => r.data);
export const xp         = () => api.get('/leaderboard/xp').then((r) => r.data);
export const wins       = () => api.get('/leaderboard/wins').then((r) => r.data);
