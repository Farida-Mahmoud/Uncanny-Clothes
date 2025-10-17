const express = require('express');
const { param } = require('express-validator');
const auth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const { getFaqs, getFaqById, createFaq, updateFaq, deleteFaq } = require('../controllers/faq.controller');
const { validate } = require('../middlewares/user.validation');

const router = express.Router();

router.get('/', getFaqs);
router.get('/:id', param('id').isMongoId(), validate, getFaqById);
router.post('/submit', createFaq);

router.post('/', auth, requireRole('admin'), createFaq);
router.patch('/:id', auth, requireRole('admin'), param('id').isMongoId(), validate, updateFaq);
router.delete('/:id', auth, requireRole('admin'), param('id').isMongoId(), validate, deleteFaq);

module.exports = router;
