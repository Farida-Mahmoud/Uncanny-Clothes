const express = require('express');
const { param } = require('express-validator');
const auth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const { validate } = require('../middlewares/user.validation');
const {
  createSubCategory,
  getSubCategories,
  getSubCategoryById,
  updateSubCategory,
  deleteSubCategory,
} = require('../controllers/subcategory.controller');

const router = express.Router();

// Public
router.get('/', getSubCategories);
router.get('/:id', param('id').isMongoId(), validate, getSubCategoryById);

// Admin-protected
router.post('/', auth, requireRole('admin'), createSubCategory);
router.patch('/:id', auth, requireRole('admin'), param('id').isMongoId(), validate, updateSubCategory);
router.delete('/:id', auth, requireRole('admin'), param('id').isMongoId(), validate, deleteSubCategory);

module.exports = router;
