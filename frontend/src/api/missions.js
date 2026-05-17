import api from './axios';
export const list  = ()    => api.get('/missions').then((r) => r.data);
export const claim = (key) => api.post(`/missions/${key}/claim`).then((r) => r.data);
