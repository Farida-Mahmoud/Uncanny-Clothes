const express = require('express');
const { registerUser, loginUser, getMe } = require('../controllers/auth.controller');
const auth = require('../middlewares/auth.middleware');
const { registerRules, loginRules, validate } = require('../middlewares/user.validation');

const router = express.Router();

router.post('/register', registerRules, validate, registerUser);
router.post('/login', loginRules, validate, loginUser);
router.get('/me', auth, getMe);

module.exports = router;
