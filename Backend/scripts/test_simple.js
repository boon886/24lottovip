console.log("Starting test...");

const mongoose = require('mongoose');

async function testConnection() {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(
            "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
            { 'dbName': 'mglotto' }
        );
        console.log("✅ MongoDB connected successfully!");

        // ตรวจสอบ collections
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log("📋 Available collections:");
        collections.forEach(col => {
            console.log(`   - ${col.name}`);
        });

        await mongoose.disconnect();
        console.log("🔌 Disconnected from MongoDB");
    } catch (error) {
        console.error("❌ Error:", error.message);
    }
}

testConnection(); 