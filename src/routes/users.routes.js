const router = require('express').Router();
const c = require('../controllers/users.controller');
const v = require('../validators/auth.validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect, authorize('admin'));
router.get('/', c.list);
router.post('/', validate(v.createUser), c.create);
router.patch('/:id', validate(v.updateUser), c.update);

module.exports = router;
