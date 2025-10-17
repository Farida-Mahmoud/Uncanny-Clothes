const express = require('express');
const { body, param } = require('express-validator');
const auth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const { validate } = require('../middlewares/user.validation');
const {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require('../controllers/category.controller');

const router = express.Router();

router.get('/', getCategories);
router.get('/:id', param('id').isMongoId(), validate, getCategoryById);

router.post('/', auth, requireRole('admin'), body('name').isString().trim().notEmpty(), validate, createCategory);
router.patch('/:id', auth, requireRole('admin'), param('id').isMongoId(), body('name').optional().isString().trim().notEmpty(), validate, updateCategory);
router.delete('/:id', auth, requireRole('admin'), param('id').isMongoId(), validate, deleteCategory);

module.exports = router;
