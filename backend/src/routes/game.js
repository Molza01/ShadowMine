const express = require('express');
const ctrl = require('../controllers/gameController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.get('/config', ctrl.config);
router.get('/active', authRequired, ctrl.active);
router.get('/history', authRequired, ctrl.history);
router.post('/start', authRequired, ctrl.start);
router.post('/:id/reveal', authRequired, ctrl.reveal);
router.post('/:id/cashout', authRequired, ctrl.cashout);

module.exports = router;
