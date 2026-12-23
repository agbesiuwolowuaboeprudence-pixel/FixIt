const asyncHandler = require('../utils/asyncHandler');
const { summary } = require('../services/dashboard.service');
const C = require('../utils/constants');

exports.summary = asyncHandler(async (_req, res) => res.json(await summary()));

// Dropdown values for the frontend forms/filters.
exports.meta = (_req, res) =>
  res.json({
    statuses: C.STATUSES, severities: C.SEVERITIES, priorities: C.PRIORITIES, categories: C.CATEGORIES,
    locationTypes: C.LOCATION_TYPES, halls: C.HALLS, lectureTheatres: C.LECTURE_THEATRES,
  });
