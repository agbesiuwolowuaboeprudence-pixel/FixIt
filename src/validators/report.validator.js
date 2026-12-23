const Joi = require('joi');
const { STATUSES, SEVERITIES, CATEGORIES, LOCATION_TYPES, PRIORITIES } = require('../utils/constants');

exports.createReport = Joi.object({
  category: Joi.string().valid(...CATEGORIES).required(),
  locationType: Joi.string().valid(...LOCATION_TYPES).default('Hall of Residence'),
  building: Joi.string().trim().min(2).max(80).required(),
  room: Joi.string().trim().max(30).allow(''),
  severity: Joi.string().valid(...SEVERITIES).required(),
  description: Joi.string().trim().min(10).max(1000).required(),
});

exports.updateStatus = Joi.object({
  status: Joi.string().valid(...STATUSES).required(),
  note: Joi.string().trim().max(300).allow(''),
});

exports.triage = Joi.object({
  priority: Joi.string().valid(...PRIORITIES),
  assignedTo: Joi.string().hex().length(24).allow(null),
}).min(1);

exports.listQuery = Joi.object({
  search: Joi.string().trim().max(100),
  status: Joi.string().valid(...STATUSES),
  category: Joi.string().valid(...CATEGORIES),
  building: Joi.string().trim().max(80),
  severity: Joi.string().valid(...SEVERITIES),
  priority: Joi.string().valid(...PRIORITIES),
  sort: Joi.string().valid('newest', 'oldest', 'severity', 'priority', 'status').default('newest'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});
