const { Router } = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/locations.controller');
const { requireAuth } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const v = require('./validators');

const router = Router();

const rules = (isUpdate = false) => {
  const opt = (chain) => (isUpdate ? chain.optional() : chain);
  return [
    ...(isUpdate ? [v.mongoId] : []),
    opt(body('name')).isString().trim().isLength({ min: 1, max: 120 }).withMessage('El nombre de la sede es obligatorio'),
    body('address').optional().isString().trim().isLength({ max: 200 }),
    body('mapsUrl')
      .optional({ values: 'falsy' })
      .isURL({ protocols: ['https'], require_protocol: true })
      .withMessage('El enlace de Google Maps debe empezar con https://'),
    body('ages').optional().isString().trim().isLength({ max: 120 }),
    body('schedule').optional().isArray({ max: 20 }).withMessage('Horarios inválidos'),
    body('schedule.*').optional().isString().trim().isLength({ max: 120 }),
    body('inscriptionContact').optional().isString().trim().isLength({ max: 120 }),
    body('inscriptionPhone').optional().isString().trim().isLength({ max: 40 }),
    body('inscriptionWhatsapp')
      .optional()
      .customSanitizer((v) => String(v || '').replace(/\D/g, ''))
      .isLength({ max: 20 })
      .withMessage('El WhatsApp debe tener solo números'),
    body('color').optional().isIn(['yellow', 'pink', 'blue']),
    body('visible').optional().isBoolean().toBoolean(),
    body('order').optional().isInt({ min: 0 }).toInt(),
  ];
};

router.get('/', ctrl.listPublic);
router.get('/all', requireAuth, ctrl.listAll);
router.post('/', requireAuth, rules(false), validate, ctrl.create);
router.patch('/reorder', requireAuth, v.reorderRules, validate, ctrl.reorder);
router.patch('/:id', requireAuth, rules(true), validate, ctrl.update);
router.delete('/:id', requireAuth, v.mongoId, validate, ctrl.remove);

module.exports = router;
