const express = require('express');
const ctrl = require('../controllers/rewardController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.get('/daily/status', authRequired, ctrl.status);
router.post('/daily/claim', authRequired, ctrl.claim);

module.exports = router;
