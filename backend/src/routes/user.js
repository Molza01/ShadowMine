const express = require('express');
const ctrl = require('../controllers/userController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.get('/me', authRequired, ctrl.getProfile);
router.put('/me', authRequired, ctrl.updateProfile);
router.get('/stats', authRequired, ctrl.stats);
router.get('/:wallet', authRequired, ctrl.getProfile);

module.exports = router;
