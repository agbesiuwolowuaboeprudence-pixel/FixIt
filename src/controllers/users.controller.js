const User = require('../models/user.model');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  res.json({ users: await User.find(filter).sort({ createdAt: -1 }) });
});

exports.create = asyncHandler(async (req, res) => res.status(201).json({ user: await User.create(req.body) }));

exports.update = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) throw new ApiError(400, 'You cannot change your own role or status');
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ user });
});
