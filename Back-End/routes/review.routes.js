const express = require('express');
const auth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const { list, create, remove } = require('../controllers/review.controller');

const router = express.Router();

// Public list
router.get('/', list);

// Auth user can create
router.post('/', auth, create);

// Admin can delete
router.delete('/:id', auth, requireRole('admin'), remove);

module.exports = router;
