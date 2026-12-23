const Counter = require('../models/counter.model');

// Atomic, collision-free ticket IDs like FIX-2026-0001 (resets each year).
async function nextTicketId() {
  const year = new Date().getFullYear();
  const c = await Counter.findByIdAndUpdate(
    `ticket-${year}`,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `FIX-${year}-${String(c.seq).padStart(4, '0')}`;
}

module.exports = nextTicketId;
