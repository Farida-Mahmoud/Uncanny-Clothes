const express = require('express');
const { param } = require('express-validator');
const auth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const { getSettings, getFAQs, createFAQ, updateFAQ, deleteFAQ } = require('../controllers/settings.controller');

const router = express.Router();

// Public settings and FAQs view
router.get('/', getSettings);
router.get('/faqs', getFAQs);

// Admin-protected FAQ management via settings controller
router.post('/faqs', auth, requireRole('admin'), createFAQ);
router.patch('/faqs/:id', auth, requireRole('admin'), param('id').isMongoId(), updateFAQ);
router.delete('/faqs/:id', auth, requireRole('admin'), param('id').isMongoId(), deleteFAQ);

module.exports = router;
