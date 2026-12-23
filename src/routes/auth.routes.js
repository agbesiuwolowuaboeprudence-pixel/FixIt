const router = require('express').Router();
const c = require('../controllers/auth.controller');
const v = require('../validators/auth.validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.post('/register', validate(v.register), c.register);
router.post('/login', validate(v.login), c.login);
router.get('/me', protect, c.me);

module.exports = router;
