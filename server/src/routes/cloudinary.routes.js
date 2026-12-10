const { Router } = require('express');
const { body } = require('express-validator');
const { createSignature } = require('../controllers/cloudinary.controller');
const { requireAuth } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { CLOUDINARY_FOLDERS } = require('../config/constants');

const router = Router();

router.post(
  '/signature',
  requireAuth,
  body('folder')
    .isIn(Object.values(CLOUDINARY_FOLDERS))
    .withMessage(`Carpeta inválida. Permitidas: ${Object.values(CLOUDINARY_FOLDERS).join(', ')}`),
  validate,
  createSignature
);

module.exports = router;
