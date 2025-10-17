const express = require('express');
const auth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const { getSalesReport, getProductReport, getUserReport } = require('../controllers/reports.controller');

const router = express.Router();

// All report routes are admin-only
router.use(auth, requireRole('admin'));

router.get('/sales', getSalesReport);
router.get('/products', getProductReport);
router.get('/users', getUserReport);

module.exports = router;
