const router = require('express').Router();
const c = require('../controllers/reports.controller');
const v = require('../validators/report.validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { uploadPhoto } = require('../middleware/upload');

const staff = authorize('staff', 'admin');

router.get('/public', validate(v.listQuery, 'query'), c.publicBoard);          // no login needed

router.use(protect);
router.post('/', uploadPhoto, validate(v.createReport), c.create);               // multipart: fields + "photo"
router.get('/mine', validate(v.listQuery, 'query'), c.mine);
router.get('/export.csv', staff, validate(v.listQuery, 'query'), c.exportCsv);
router.get('/', staff, validate(v.listQuery, 'query'), c.list);                  // triage queue
router.get('/:id', c.get);
router.patch('/:id/status', staff, validate(v.updateStatus), c.updateStatus);
router.patch('/:id/triage', staff, validate(v.triage), c.triage);
router.delete('/:id', c.remove);

module.exports = router;
