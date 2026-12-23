const COLUMNS = [
  ['Ticket ID', (r) => r.ticketId],
  ['Category', (r) => r.category],
  ['Location Type', (r) => r.locationType],
  ['Building', (r) => r.building],
  ['Room', (r) => r.room],
  ['Severity', (r) => r.severity],
  ['Priority', (r) => r.priority],
  ['Status', (r) => r.status],
  ['Description', (r) => r.description],
  ['Reported By', (r) => r.reporter?.name],
  ['Created', (r) => r.createdAt?.toISOString()],
  ['Resolved', (r) => r.resolvedAt?.toISOString()],
];

// Quote every cell and neutralise spreadsheet formula injection (=, +, -, @).
const cell = (v) => {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

exports.toCsv = (reports) =>
  [COLUMNS.map(([h]) => cell(h)).join(',')]
    .concat(reports.map((r) => COLUMNS.map(([, fn]) => cell(fn(r))).join(',')))
    .join('\r\n');
