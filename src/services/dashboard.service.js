const Report = require('../models/report.model');
const { STATUSES, CATEGORIES } = require('../utils/constants');

const countBy = async (field) => {
  const rows = await Report.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
  return rows.map((r) => ({ name: r._id, count: r.count }));
};

exports.summary = async () => {
  const [total, byStatusRows, byCategoryRows, byBuilding, resolution, recent] = await Promise.all([
    Report.countDocuments(),
    countBy('status'),
    countBy('category'),
    countBy('building'),
    Report.aggregate([
      { $match: { status: 'Resolved', resolvedAt: { $exists: true } } },
      { $group: { _id: null, avgMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } } } },
    ]),
    Report.find().sort({ createdAt: -1 }).limit(5).select('ticketId category building status createdAt'),
  ]);

  // Zero-fill so charts always show every status/category.
  const fill = (rows, names) => names.map((n) => ({ name: n, count: rows.find((r) => r.name === n)?.count || 0 }));
  const byStatus = fill(byStatusRows, STATUSES);
  const get = (n) => byStatus.find((s) => s.name === n).count;

  return {
    total,
    open: total - get('Resolved'),
    resolved: get('Resolved'),
    avgResolutionHours: resolution[0] ? Math.round((resolution[0].avgMs / 36e5) * 10) / 10 : null,
    byStatus,
    byCategory: fill(byCategoryRows, CATEGORIES),
    byBuilding, // "by hall"
    recent,
  };
};
