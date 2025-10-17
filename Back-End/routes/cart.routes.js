const express = require('express');
const auth = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/user.validation');
const {
  getCart,
  addItem,
  updateItemQty,
  removeItem,
  clearCart,
  validateAddToCart,
  validateUpdateQty,
} = require('../controllers/cart.controller');

const router = express.Router();

router.use(auth);

router.get('/', getCart);
router.post('/items', validateAddToCart, validate, addItem);
router.patch('/items/:productId', validateUpdateQty, validate, updateItemQty);
router.delete('/items/:productId', removeItem);
router.delete('/', clearCart);

module.exports = router;
