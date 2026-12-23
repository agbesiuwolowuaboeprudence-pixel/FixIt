// Run: npm run seed   (wipes users/reports/counters, then inserts demo data)
const env = require('../config/env');
const connectDB = require('../config/db');
const User = require('../models/user.model');
const Report = require('../models/report.model');
const Counter = require('../models/counter.model');
const nextTicketId = require('../utils/ticketId');
const { STATUSES } = require('../utils/constants');

const samples = [
  ['Plumbing', 'Unity Hall (Conti)', 'B214', 'High', 'Leaking tap in the washroom has been dripping for three days.'],
  ['Electrical', 'Queen Elizabeth II Hall (Queens)', 'C102', 'Medium', 'Socket near the study desk sparks when a charger is plugged in.'],
  ['Electrical', 'Africa Hall', 'A307', 'Low', 'Corridor bulb burnt out on the third floor.'],
  ['Doors, Locks & Windows', 'Independence Hall (Indece)', 'D55', 'Medium', 'Room door lock is damaged and will not close properly.'],
  ['Plumbing', 'University Hall (Katanga)', 'Block C', 'Critical', 'Blocked drain flooding the ground-floor bathroom area.'],
  ['Water Supply', 'Republic Hall (Republic)', 'E12', 'High', 'No running water on the second floor since Monday.'],
  ['Furniture & Fittings', 'Engineering Lecture Theatre', null, 'Low', 'Several broken seats in the middle rows.'],
  ['Lab / Equipment', 'Chemistry Laboratory', 'Lab 2', 'Medium', 'Fume cupboard extractor fan is not working.'],
];

(async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Report.deleteMany(), Counter.deleteMany()]);

  const [admin, staff, student] = await User.create([
    { name: 'Hall Admin', email: 'admin@fixit.knust.edu.gh', password: 'Admin@12345', role: 'admin' },
    { name: 'Kofi Porter', email: 'staff@fixit.knust.edu.gh', password: 'Staff@12345', role: 'staff' },
    { name: 'Ama Student', email: 'student@st.knust.edu.gh', password: 'Student@12345', role: 'student', studentId: '20123456', hall: 'Unity Hall (Conti)' },
  ]);

  for (const [i, [category, building, room, severity, description]] of samples.entries()) {
    const status = STATUSES[i % STATUSES.length];
    const history = STATUSES.slice(0, STATUSES.indexOf(status) + 1).map((s) => ({ status: s, by: s === 'Reported' ? student._id : staff._id }));
    await Report.create({
      ticketId: await nextTicketId(), category, building, room: room || undefined, severity, description,
      locationType: /Lecture/.test(building) ? 'Lecture Theatre' : /Laboratory/.test(building) ? 'Laboratory' : 'Hall of Residence',
      priority: { Low: 'Low', Medium: 'Normal', High: 'High', Critical: 'Urgent' }[severity],
      status, reporter: student._id, history, resolvedAt: status === 'Resolved' ? new Date() : undefined,
      assignedTo: status === 'Reported' ? undefined : staff._id,
    });
  }
  console.log(`Seeded ${samples.length} reports. Logins:\n admin: ${admin.email} / Admin@12345\n staff: ${staff.email} / Staff@12345\n student: ${student.email} / Student@12345`);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
