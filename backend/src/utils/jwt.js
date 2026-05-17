const jwt = require('jsonwebtoken');

const sign = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET || 'dev-secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const verify = (token) => jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');

module.exports = { sign, verify };
