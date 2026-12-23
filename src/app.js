const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./config/env');
const { UPLOAD_DIR } = require('./middleware/upload');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // allow frontend to show /uploads images
app.use(cors({ origin: env.clientOrigin === '*' ? true : env.clientOrigin.split(',') }));
app.use(express.json({ limit: '100kb' }));
if (env.nodeEnv !== 'test') app.use(morgan('dev'));

app.use('/uploads', express.static(UPLOAD_DIR, { index: false }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'fixit-knust-api' }));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/users.routes'));
app.use('/api/reports', require('./routes/reports.routes'));
app.use('/api', require('./routes/dashboard.routes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
