const fs = require('fs');
const path = require('path');
const service = require('../services/report.service');
const { toCsv } = require('../services/export.service');
const asyncHandler = require('../utils/asyncHandler');
const { UPLOAD_DIR } = require('../middleware/upload');

exports.create = asyncHandler(async (req, res) => {
  try {
    const report = await service.create(req.body, req.user, req.file);
    res.status(201).json({ report });
  } catch (err) {
    // Don't leave an orphaned photo if the DB insert failed.
    if (req.file) fs.unlink(path.join(UPLOAD_DIR, req.file.filename), () => {});
    throw err;
  }
});

exports.list = asyncHandler(async (req, res) => res.json(await service.list(req.query)));

exports.mine = asyncHandler(async (req, res) => res.json(await service.list(req.query, { reporter: req.user._id })));

exports.publicBoard = asyncHandler(async (req, res) => {
  const result = await service.list(req.query);
  res.json({ ...result, items: result.items.map(service.toPublic) });
});

exports.get = asyncHandler(async (req, res) => res.json({ report: await service.getById(req.params.id, req.user) }));

exports.updateStatus = asyncHandler(async (req, res) =>
  res.json({ report: await service.updateStatus(req.params.id, req.body, req.user) }));

exports.triage = asyncHandler(async (req, res) => res.json({ report: await service.triage(req.params.id, req.body) }));

exports.remove = asyncHandler(async (req, res) => {
  await service.remove(req.params.id, req.user);
  res.status(204).end();
});

exports.exportCsv = asyncHandler(async (req, res) => {
  const { items } = await service.list({ ...req.query, page: 1, limit: 100000 });
  res.set({
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="fixit-reports.csv"',
  });
  res.send('﻿' + toCsv(items)); // BOM so Excel reads UTF-8
});
