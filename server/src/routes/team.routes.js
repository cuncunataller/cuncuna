const { Router } = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/team.controller');
const { requireAuth } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const v = require('./validators');

const router = Router();

const rules = (isUpdate = false) => {
  const opt = (chain) => (isUpdate ? chain.optional() : chain);
  return [
    ...(isUpdate ? [v.mongoId] : []),
    opt(body('name')).isString().trim().isLength({ min: 1, max: 120 }).withMessage('El nombre es obligatorio'),
    body('shortName').optional().isString().trim().isLength({ max: 40 }),
    body('role').optional().isString().trim().isLength({ max: 300 }),
    body('bio').optional().isString().trim().isLength({ max: 1500 }),
    body(['founder', 'seno', 'composer', 'former', 'guest', 'visible']).optional().isBoolean().toBoolean(),
    body('color').optional().isIn(['yellow', 'pink', 'blue']),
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
