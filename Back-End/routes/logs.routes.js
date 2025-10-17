const express = require('express');
const auth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const { listLogs, deleteLogByIndex } = require('../controllers/logs.controller');

const router = express.Router();

// Admin-only logs APIs
router.get('/', auth, requireRole('admin'), listLogs);
router.delete('/:index', auth, requireRole('admin'), deleteLogByIndex);

module.exports = router;
