const { Router } = require('express');
const ctrl = require('../controllers/resources.controller');
const { requireAuth } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const v = require('./validators');

const router = Router();

router.get('/', ctrl.listPublic);
router.get('/all', requireAuth, ctrl.listAll);
router.post('/', requireAuth, v.resourceRules(false), validate, ctrl.createResource);
router.patch('/reorder', requireAuth, v.reorderRules, validate, ctrl.reorderResources);
router.patch('/:id', requireAuth, v.resourceRules(true), validate, ctrl.updateResource);
router.delete('/:id', requireAuth, v.mongoId, validate, ctrl.deleteResource);

module.exports = router;
