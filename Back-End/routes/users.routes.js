const express = require('express');
const auth = require('../middlewares/auth.middleware');
const paginate = require('../middlewares/paginate.middleware');
const User = require('../models/user.model');
const requireRole = require('../middlewares/requireRole.middleware');
const { getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/user.controller');
const { updateUserRules, validate, commonValidations } = require('../middlewares/user.validation');

const router = express.Router();

// GET /api/users (paginated)
router.get('/', auth, requireRole('admin'), paginate(User), (req, res) => {
  return res.json({ success: true, ...res.paginatedResults });
});

// GET /api/users/:id (admin)
router.get(
  '/:id',
  auth,
  requireRole('admin'),
  commonValidations.idParam('id'),
  validate,
  getUserById
);

// PATCH /api/users/:id (admin)
router.patch(
  '/:id',
  auth,
  requireRole('admin'),
  commonValidations.idParam('id'),
  updateUserRules,
  validate,
  updateUser
);

// DELETE /api/users/:id (admin)
router.delete(
  '/:id',
  auth,
  requireRole('admin'),
  commonValidations.idParam('id'),
  validate,
  deleteUser
);

module.exports = router;
