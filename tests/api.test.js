process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let server, base, mongod;
const tokens = {};

const call = async (method, path, { token, json, form } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let body;
  if (json) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(json); }
  if (form) body = form;
  const res = await fetch(base + path, { method, headers, body });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data };
};

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  const User = require('../src/models/user.model');
  await User.create([
    { name: 'Staff', email: 'staff@x.com', password: 'Passw0rd!!', role: 'staff' },
    { name: 'Admin', email: 'admin@x.com', password: 'Passw0rd!!', role: 'admin' },
  ]);
  server = require('../src/app').listen(0);
  base = `http://localhost:${server.address().port}`;
  for (const e of ['staff', 'admin']) {
    tokens[e] = (await call('POST', '/api/auth/login', { json: { email: `${e}@x.com`, password: 'Passw0rd!!' } })).data.token;
  }
});

after(async () => {
  server.close();
  await mongoose.disconnect();
  await mongod.stop();
});

test('student registers, reports with photo, staff moves it forward', async () => {
  const reg = await call('POST', '/api/auth/register', {
    json: { name: 'Ama', email: 'ama@st.knust.edu.gh', password: 'Passw0rd!!', role: 'admin' },
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.data.user.role, 'student'); // cannot self-assign role
  assert.equal(reg.data.user.password, undefined);
  tokens.student = reg.data.token;

  const form = new FormData();
  form.append('category', 'Plumbing');
  form.append('building', 'Unity Hall (Conti)');
  form.append('room', 'B214');
  form.append('severity', 'High');
  form.append('description', 'Leaking tap in the washroom for days');
  form.append('photo', new Blob([Buffer.from([0xff, 0xd8, 0xff])], { type: 'image/jpeg' }), 'tap.jpg');
  const created = await call('POST', '/api/reports', { token: tokens.student, form });
  assert.equal(created.status, 201);
  assert.match(created.data.report.ticketId, /^FIX-\d{4}-0001$/);
  assert.match(created.data.report.photo, /^\/uploads\/[a-f0-9]{32}\.jpg$/);
  const id = created.data.report._id;

  const img = await fetch(base + created.data.report.photo);
  assert.equal(img.status, 200);

  // validation + bad file type
  const bad = await call('POST', '/api/reports', { token: tokens.student, json: { category: 'Nope' } });
  assert.equal(bad.status, 400);
  const f2 = new FormData();
  f2.append('photo', new Blob(['x'], { type: 'text/html' }), 'x.html');
  assert.equal((await call('POST', '/api/reports', { token: tokens.student, form: f2 })).status, 400);

  // role enforcement
  assert.equal((await call('GET', '/api/reports', { token: tokens.student })).status, 403);
  assert.equal((await call('PATCH', `/api/reports/${id}/status`, { token: tokens.student, json: { status: 'Resolved' } })).status, 403);
  assert.equal((await call('GET', '/api/reports')).status, 401);

  // workflow
  const ack = await call('PATCH', `/api/reports/${id}/status`, { token: tokens.staff, json: { status: 'Acknowledged' } });
  assert.equal(ack.data.report.status, 'Acknowledged');
  const back = await call('PATCH', `/api/reports/${id}/status`, { token: tokens.staff, json: { status: 'Reported' } });
  assert.equal(back.status, 400);
  const done = await call('PATCH', `/api/reports/${id}/status`, { token: tokens.staff, json: { status: 'Resolved' } });
  assert.ok(done.data.report.resolvedAt);

  // lists
  assert.equal((await call('GET', '/api/reports/mine', { token: tokens.student })).data.total, 1);
  const q = await call('GET', '/api/reports?search=tap&status=Resolved&sort=severity', { token: tokens.staff });
  assert.equal(q.data.total, 1);
  const pub = await call('GET', '/api/reports/public');
  assert.equal(pub.data.items[0].reporter, undefined);
  assert.equal(pub.data.items[0].photo, undefined);

  // dashboard + csv + meta
  const dash = await call('GET', '/api/dashboard', { token: tokens.staff });
  assert.equal(dash.data.resolved, 1);
  assert.equal(dash.data.byStatus.length, 4);
  const csv = await call('GET', '/api/reports/export.csv', { token: tokens.staff });
  assert.match(csv.data, /FIX-\d{4}-0001/);
  assert.ok((await call('GET', '/api/meta')).data.halls.length > 5);

  // admin-only user management
  assert.equal((await call('GET', '/api/users', { token: tokens.staff })).status, 403);
  assert.equal((await call('GET', '/api/users', { token: tokens.admin })).status, 200);
});
