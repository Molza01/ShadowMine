const express = require('express');
const ctrl = require('../controllers/leaderboardController');

const router = express.Router();
router.get('/daily', ctrl.daily);
router.get('/weekly', ctrl.weekly);
router.get('/multiplier', ctrl.multiplier);
router.get('/xp', ctrl.xp);
router.get('/wins', ctrl.wins);

module.exports = router;
