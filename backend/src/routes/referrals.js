const express = require('express');
const ctrl = require('../controllers/referralController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.get('/summary', authRequired, ctrl.summary);

module.exports = router;
