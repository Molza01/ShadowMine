const express = require('express');
const ctrl = require('../controllers/missionController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.get('/', authRequired, ctrl.list);
router.post('/:key/claim', authRequired, ctrl.claim);

module.exports = router;
