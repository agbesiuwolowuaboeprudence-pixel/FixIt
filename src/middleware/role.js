const ApiError = require('../utils/ApiError');

// Usage: router.patch('/x', protect, authorize('staff', 'admin'), handler)
exports.authorize = (...roles) => (req, _res, next) =>
  roles.includes(req.user.role) ? next() : next(new ApiError(403, 'You do not have permission to do this'));
