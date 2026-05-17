const express = require('express');
const ctrl = require('../controllers/achievementController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.get('/', authRequired, ctrl.list);

module.exports = router;
