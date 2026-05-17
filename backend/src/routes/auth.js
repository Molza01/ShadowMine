const express = require('express');
const ctrl = require('../controllers/authController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.get('/nonce', ctrl.getNonce);
router.post('/verify', ctrl.verify);
router.get('/me', authRequired, ctrl.me);

module.exports = router;
