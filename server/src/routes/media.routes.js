const { Router } = require('express');
const ctrl = require('../controllers/media.controller');
const { requireAuth } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const v = require('./validators');

const router = Router();

// Public (landing)
router.get('/', v.listMediaRules, validate, ctrl.listMedia);

// Admin — static paths before "/:id"
router.post('/', requireAuth, v.createMediaRules, validate, ctrl.createMedia);
router.patch('/reorder', requireAuth, v.reorderRules, validate, ctrl.reorderMedia);
router.put('/logo', requireAuth, v.logoRules, validate, ctrl.replaceLogo);
router.patch('/:id', requireAuth, v.updateMediaRules, validate, ctrl.updateMedia);
router.delete('/:id', requireAuth, v.mongoId, validate, ctrl.deleteMedia);

module.exports = router;
