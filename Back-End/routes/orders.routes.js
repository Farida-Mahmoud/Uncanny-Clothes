const express = require('express');
const { param } = require('express-validator');
const auth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const { validate } = require('../middlewares/user.validation');
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus,
  markOrderPaid,
} = require('../controllers/purchase.controller');

const router = express.Router();

// Public: allow guest checkout
router.post('/', createOrder);

// Public: guest lookup by email/phone
router.get('/lookup', (req, res, next) => require('../controllers/purchase.controller').lookupOrders(req, res, next));

// Authenticated routes below
router.use(auth);

// Customer (requires auth)
router.get('/me', getMyOrders);
router.get('/:id', param('id').isMongoId(), validate, getOrderById);
router.patch('/:id/cancel', param('id').isMongoId(), validate, cancelOrder);
router.patch('/:id/paid', param('id').isMongoId(), validate, markOrderPaid);

// Admin
router.get('/', requireRole('admin'), getAllOrders);
router.patch('/:id/status', requireRole('admin'), param('id').isMongoId(), validate, updateOrderStatus);

module.exports = router;
