const { Router } = require('express');
const { body } = require('express-validator');
const { login, me } = require('../controllers/auth.controller');
const { requireAuth } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { loginLimiter } = require('../middlewares/rateLimit');

const router = Router();

router.post(
  '/login',
  loginLimiter,
  body('email').isEmail().withMessage('Email inválido').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isString().isLength({ min: 1, max: 200 }).withMessage('Contraseña requerida'),
  validate,
  login
);

router.get('/me', requireAuth, me);

module.exports = router;
