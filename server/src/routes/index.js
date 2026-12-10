const { Router } = require('express');

const router = Router();

router.use('/auth', require('./auth.routes'));
router.use('/cloudinary', require('./cloudinary.routes'));
router.use('/media', require('./media.routes'));
router.use('/resources', require('./resources.routes'));
router.use('/locations', require('./locations.routes'));
router.use('/team', require('./team.routes'));

module.exports = router;
