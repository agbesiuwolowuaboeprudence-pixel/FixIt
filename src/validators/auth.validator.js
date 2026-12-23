const Joi = require('joi');
const { ROLES } = require('../utils/constants');

exports.register = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(8).max(72).required(),
  studentId: Joi.string().trim().max(20),
  hall: Joi.string().trim().max(80),
  phone: Joi.string().trim().max(20),
});

exports.login = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().required(),
});

// Admin creating staff/admin accounts
exports.createUser = exports.register.keys({
  role: Joi.string().valid(...Object.values(ROLES)).default(ROLES.STAFF),
});

exports.updateUser = Joi.object({
  role: Joi.string().valid(...Object.values(ROLES)),
  active: Joi.boolean(),
}).min(1);
