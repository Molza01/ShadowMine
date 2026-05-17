const jwt = require('../utils/jwt');
const logger = require('../utils/logger');

module.exports = function registerSockets(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(); // allow guest sockets for public leaderboards
    try {
      const payload = jwt.verify(token);
      socket.user = payload;
    } catch (_) { /* unauthenticated */ }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.user?.walletAddress) {
      socket.join(`user:${socket.user.walletAddress}`);
      logger.debug(`socket connected: ${socket.user.walletAddress}`);
    }

    socket.on('subscribe:leaderboard', () => socket.join('leaderboard'));
    socket.on('unsubscribe:leaderboard', () => socket.leave('leaderboard'));

    socket.on('disconnect', () => {
      logger.debug(`socket disconnected: ${socket.id}`);
    });
  });
};
