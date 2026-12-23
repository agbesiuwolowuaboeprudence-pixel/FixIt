const mongoose = require('mongoose');
const { STATUSES, SEVERITIES, CATEGORIES, LOCATION_TYPES, PRIORITIES } = require('../utils/constants');

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true, index: true },
    category: { type: String, enum: CATEGORIES, required: true },
    locationType: { type: String, enum: LOCATION_TYPES, default: 'Hall of Residence' },
    building: { type: String, required: true, trim: true }, // hall / lecture theatre / lab name
    room: { type: String, trim: true },
    severity: { type: String, enum: SEVERITIES, required: true },
    priority: { type: String, enum: PRIORITIES, default: 'Normal' }, // set by staff in triage
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    photo: { type: String }, // public URL path, e.g. /uploads/abc123.jpg
    status: { type: String, enum: STATUSES, default: 'Reported', index: true },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    history: [historySchema],
    resolvedAt: Date,
  },
  { timestamps: true }
);

reportSchema.set('toJSON', {
  transform: (_d, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Report', reportSchema);
