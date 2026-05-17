import api from './axios';

export const getProfile     = (wallet) => api.get(wallet ? `/user/${wallet}` : '/user/me').then((r) => r.data);
export const updateProfile  = (body)   => api.put('/user/me', body).then((r) => r.data);
export const getStats       = ()       => api.get('/user/stats').then((r) => r.data);
