const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: String, // e.g. "ticket-2026"
  seq: { type: Number, default: 0 },
});

module.exports = mongoose.model('Counter', counterSchema);
