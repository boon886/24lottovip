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

    // ใช้ connection string แบบ full URL
    const mongoURI = "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@mongodb:27017/mglotto?authSource=admin";

    await mongoose.connect(mongoURI, options);
    console.log("✅ MongoDB connected successfully! -->", nows);
    console.log("📊 Database name:", mongoose.connection.db.databaseName);
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    console.error("🔍 Full error:", err);
    process.exit(1);
  }
};

module.exports = connectDB;
