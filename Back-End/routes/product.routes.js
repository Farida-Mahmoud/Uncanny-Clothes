const express = require('express');
const { param } = require('express-validator');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  uploadProductImage,
} = require('../controllers/product.controller');

const router = express.Router();

// Multer setup for simple disk storage under /uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  }
});
// Ensure uploads directory exists
try { fs.mkdirSync(path.join(__dirname, '..', 'uploads'), { recursive: true }); } catch {}
const upload = multer({
  storage,
  limits: { files: 3, fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) return cb(null, true);
    cb(new Error('Only image uploads are allowed'));
  }
});

router.get('/', getProducts);
router.get('/:id', param('id').isMongoId(), getProductById);

// Allow multipart on create/update: up to 3 images via field name 'images'
router.post('/', upload.array('images', 3), createProduct);
router.patch('/:id', param('id').isMongoId(), upload.array('images', 3), updateProduct);
router.delete('/:id', param('id').isMongoId(), deleteProduct);
router.post('/:id/image', param('id').isMongoId(), upload.single('image'), uploadProductImage);

module.exports = router;
