const express = require('express');
const { param } = require('express-validator');
const auth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const { validate } = require('../middlewares/user.validation');
const {
  createTestmonial,
  getTestmonials,
  getTestmonialById,
  updateTestmonial,
  deleteTestmonial,
} = require('../controllers/testimonials.controller');

const router = express.Router();

// Public
router.get('/', getTestmonials);
router.get('/:id', param('id').isMongoId(), validate, getTestmonialById);
// Public POST (user-submitted testimonials)
router.post('/', createTestmonial);
// Admin-protected writes
router.patch('/:id', auth, requireRole('admin'), param('id').isMongoId(), validate, updateTestmonial);
router.delete('/:id', auth, requireRole('admin'), param('id').isMongoId(), validate, deleteTestmonial);

module.exports = router;
