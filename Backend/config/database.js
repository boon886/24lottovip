const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const nows = new Date();

    // MongoDB connection options
    const options = {
      authSource: 'admin',
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      family: 4
    };

    // ใช้ environment variable สำหรับ MongoDB connection
    const mongoURI = process.env.MONGO_URL || 'mongodb://localhost:27017/mglotto';

    console.log("🔗 Connecting to MongoDB...");
    console.log("📍 MongoDB URI:", mongoURI.replace(/\/\/.*@/, '//***:***@')); // Hide credentials in logs

    await mongoose.connect(mongoURI, options);
    console.log("✅ MongoDB connected successfully! -->", nows);
    console.log("📊 Database name:", mongoose.connection.db.databaseName);
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    console.error("🔍 Full error:", err);
    console.log("⚠️  Continuing without MongoDB connection for testing...");
    // Don't exit process for testing purposes
    // process.exit(1);
  }
};

module.exports = connectDB;
