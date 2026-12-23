const router = require('express').Router();
const c = require('../controllers/dashboard.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/meta', c.meta); // public
router.get('/dashboard', protect, authorize('staff', 'admin'), c.summary);

module.exports = router;
