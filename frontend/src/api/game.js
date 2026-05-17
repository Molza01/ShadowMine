import api from './axios';

export const config   = ()                       => api.get('/game/config').then((r) => r.data);
export const start    = (payload)                => api.post('/game/start', payload).then((r) => r.data);
export const reveal   = (sessionId, tile)        => api.post(`/game/${sessionId}/reveal`, { tile }).then((r) => r.data);
export const cashout  = (sessionId)              => api.post(`/game/${sessionId}/cashout`).then((r) => r.data);
export const active   = ()                       => api.get('/game/active').then((r) => r.data);
export const history  = (limit = 20)             => api.get('/game/history', { params: { limit } }).then((r) => r.data);
