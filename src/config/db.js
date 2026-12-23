const mongoose = require('mongoose');
const env = require('./env');

async function connectDB(uri = env.mongoUri) {
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

module.exports = connectDB;
