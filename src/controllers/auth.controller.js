const User = require('../models/user.model');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

// Public registration always creates a student. Staff/admin accounts are created by an admin.
exports.register = asyncHandler(async (req, res) => {
  const user = await User.create({ ...req.body, role: ROLES.STUDENT });
  res.status(201).json({ token: signToken(user), user });
});

exports.login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !user.active || !(await user.comparePassword(req.body.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  res.json({ token: signToken(user), user });
});

exports.me = (req, res) => res.json({ user: req.user });
