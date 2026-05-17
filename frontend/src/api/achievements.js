import api from './axios';
export const list = () => api.get('/achievements').then((r) => r.data);
