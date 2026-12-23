const ROLES = { STUDENT: 'student', STAFF: 'staff', ADMIN: 'admin' };

// Workflow order matters: index = progress.
const STATUSES = ['Reported', 'Acknowledged', 'In Progress', 'Resolved'];

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

const CATEGORIES = [
  'Plumbing',            // leaking taps, blocked drains, toilets, showers
  'Electrical',          // faulty sockets, burnt-out bulbs, wiring, fans
  'Doors, Locks & Windows',
  'Furniture & Fittings', // beds, wardrobes, desks, lecture-hall seats
  'Water Supply',
  'Sanitation & Cleaning',
  'Structural',          // ceilings, walls, floors, roofs
  'Lab / Equipment',
  'Internet / Network',
  'Other',
];

const LOCATION_TYPES = ['Hall of Residence', 'Lecture Theatre', 'Laboratory', 'Other'];

// Suggested names for the frontend dropdowns (GET /api/meta). Building is stored as free text
// so new hostels/theatres never require a code change.
const HALLS = [
  'Unity Hall (Conti)',
  'Queen Elizabeth II Hall (Queens)',
  'Africa Hall',
  'Independence Hall (Indece)',
  'University Hall (Katanga)',
  'Republic Hall (Republic)',
  'Hall 7',
  'Unity Hall Annex',
  'Brunei Hostel',
  'GetFund Hostel',
  'Obuasi Hostel',
  'Graduate Students Hostel (GUSSS)',
];

const LECTURE_THEATRES = [
  'Engineering Lecture Theatre',
  'Great Hall',
  'Nana Agyemang Prempeh Lecture Theatre',
  'Kwame Nkrumah Lecture Theatre',
  'Science Lecture Theatre',
  'College of Art Lecture Hall',
];

const PRIORITIES = ['Low', 'Normal', 'High', 'Urgent'];

module.exports = {
  ROLES, STATUSES, SEVERITIES, CATEGORIES, LOCATION_TYPES, HALLS, LECTURE_THEATRES, PRIORITIES,
};
