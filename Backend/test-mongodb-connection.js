// Test MongoDB connection
require('dotenv').config();
const mongoose = require('mongoose');

const testConnection = async () => {
  try {
    console.log('🔗 Testing MongoDB connection...');
    console.log('📍 MongoDB URI:', process.env.MONGO_URL?.replace(/\/\/.*@/, '//***:***@') || 'Not set');
    
    const options = {
      authSource: 'admin',
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      family: 4
    };

    const mongoURI = process.env.MONGO_URL || "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@mongodb:27017/mglotto?authSource=admin";
    
    await mongoose.connect(mongoURI, options);
    console.log("✅ MongoDB connected successfully!");
    console.log("📊 Database name:", mongoose.connection.db.databaseName);
    console.log("🌐 Host:", mongoose.connection.host);
    console.log("🔌 Port:", mongoose.connection.port);
    
    // Test a simple query
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log("📋 Available collections:", collections.map(c => c.name));
    
    await mongoose.disconnect();
    console.log("✅ Connection test completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ MongoDB connection test failed:", err.message);
    console.error("🔍 Full error:", err);
    process.exit(1);
  }
};

testConnection();

