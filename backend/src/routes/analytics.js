const express = require('express');
const ctrl = require('../controllers/analyticsController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.get('/global', ctrl.global);
router.get('/me', authRequired, ctrl.user);

module.exports = router;
