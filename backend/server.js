require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const registerSockets = require('./src/sockets');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || '*',
      credentials: true,
    },
  });

  // Make io accessible inside routes/controllers
  app.set('io', io);
  registerSockets(io);

  server.listen(PORT, () => {
    logger.info(`Shadow Mines API listening on :${PORT}`);
  });

  process.on('unhandledRejection', (err) => {
    logger.error('UnhandledRejection: ' + err.message);
  });
}

start();
