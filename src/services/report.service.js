const fs = require('fs');
const path = require('path');
const Report = require('../models/report.model');
const nextTicketId = require('../utils/ticketId');
const ApiError = require('../utils/ApiError');
const { STATUSES, SEVERITIES, PRIORITIES, ROLES } = require('../utils/constants');
const { UPLOAD_DIR } = require('../middleware/upload');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PRIORITY_FROM_SEVERITY = { Low: 'Low', Medium: 'Normal', High: 'High', Critical: 'Urgent' };

exports.create = async (data, user, file) => {
  const ticketId = await nextTicketId();
  return Report.create({
    ...data,
    ticketId,
    photo: file ? `/uploads/${file.filename}` : undefined,
    priority: PRIORITY_FROM_SEVERITY[data.severity],
    reporter: user._id,
    history: [{ status: 'Reported', by: user._id, note: 'Report submitted' }],
  });
};

// Builds list/search/filter/sort/paginate. `base` restricts scope (e.g. { reporter: id }).
exports.list = async (query, base = {}) => {
  const { search, status, category, building, severity, priority, sort, page, limit } = query;
  const match = { ...base };
  if (status) match.status = status;
  if (category) match.category = category;
  if (severity) match.severity = severity;
  if (priority) match.priority = priority;
  if (building) match.building = new RegExp(`^${escapeRegex(building)}$`, 'i');
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    match.$or = [{ ticketId: rx }, { description: rx }, { building: rx }, { room: rx }];
  }

  const sorts = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    severity: { severityRank: -1, createdAt: -1 },
    priority: { priorityRank: -1, createdAt: -1 },
    status: { statusRank: 1, createdAt: -1 },
  };

  const [result] = await Report.aggregate([
    { $match: match },
    {
      $addFields: {
        severityRank: { $indexOfArray: [SEVERITIES, '$severity'] },
        priorityRank: { $indexOfArray: [PRIORITIES, '$priority'] },
        statusRank: { $indexOfArray: [STATUSES, '$status'] },
      },
    },
    { $sort: sorts[sort] },
    {
      $facet: {
        items: [{ $skip: (page - 1) * limit }, { $limit: limit }, { $project: { severityRank: 0, priorityRank: 0, statusRank: 0, __v: 0 } }],
        total: [{ $count: 'n' }],
      },
    },
  ]);

  const total = result.total[0]?.n || 0;
  const items = await Report.populate(result.items, [
    { path: 'reporter', select: 'name studentId hall' },
    { path: 'assignedTo', select: 'name' },
  ]);
  return { items, page, limit, total, pages: Math.ceil(total / limit) };
};

exports.getById = async (id, user) => {
  const report = await Report.findById(id)
    .populate('reporter', 'name studentId hall phone')
    .populate('assignedTo', 'name')
    .populate('history.by', 'name role');
  if (!report) throw new ApiError(404, 'Report not found');
  const isOwner = String(report.reporter._id) === String(user._id);
  if (!isOwner && user.role === ROLES.STUDENT) throw new ApiError(403, 'You can only view your own reports');
  return report;
};

exports.updateStatus = async (id, { status, note }, user) => {
  const report = await Report.findById(id);
  if (!report) throw new ApiError(404, 'Report not found');
  const from = STATUSES.indexOf(report.status);
  const to = STATUSES.indexOf(status);
  if (to <= from) throw new ApiError(400, `Cannot move a report from "${report.status}" back to "${status}"`);

  report.status = status;
  if (status === 'Resolved') report.resolvedAt = new Date();
  if (!report.assignedTo && user.role === ROLES.STAFF) report.assignedTo = user._id;
  report.history.push({ status, by: user._id, note: note || undefined });
  await report.save();
  return report;
};

exports.triage = async (id, patch) => {
  const report = await Report.findByIdAndUpdate(id, patch, { new: true, runValidators: true });
  if (!report) throw new ApiError(404, 'Report not found');
  return report;
};

exports.remove = async (id, user) => {
  const report = await Report.findById(id);
  if (!report) throw new ApiError(404, 'Report not found');
  const isOwner = String(report.reporter) === String(user._id);
  if (user.role !== ROLES.ADMIN && !(isOwner && report.status === 'Reported')) {
    throw new ApiError(403, 'Only admins, or the reporter before it is acknowledged, can delete a report');
  }
  if (report.photo) fs.unlink(path.join(UPLOAD_DIR, path.basename(report.photo)), () => {});
  await report.deleteOne();
};

// Public status board: no reporter identity, no photo, no room number.
exports.toPublic = (r) => ({
  ticketId: r.ticketId,
  category: r.category,
  building: r.building,
  severity: r.severity,
  status: r.status,
  createdAt: r.createdAt,
  updatedAt: r.updatedAt,
});
