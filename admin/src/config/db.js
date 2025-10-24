const mongoose = require('mongoose');
require('dotenv').config();

async function connectDB() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGO_URL;
  if (!mongoUri) {
    throw new Error('MONGO_URI or MONGO_URL is not set in environment');
  }

  await mongoose.connect(mongoUri, {
    // Admin app needs read/write access for user management and lottery operations
    readPreference: 'primary',
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10
  });

  console.log('MongoDB connected (admin app with read/write access)');
}

module.exports = { connectDB };

