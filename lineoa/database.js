const mongoose = require('mongoose');
const config = require('./config');

// MongoDB connection options
const options = {
    maxPoolSize: 10, // Maintain up to 10 socket connections
    serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
    socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
};

// Connect to MongoDB
async function connectDB() {
    try {
        // ตรวจสอบว่า connection string ถูกต้องหรือไม่
        if (!config.database.url) {
            throw new Error('DATABASE_URL is not set in environment variables');
        }

        // ตรวจสอบว่า connection string เริ่มต้นด้วย mongodb:// หรือ mongodb+srv://
        const url = config.database.url.trim();
        if (!url.startsWith('mongodb://') && !url.startsWith('mongodb+srv://')) {
            throw new Error(`Invalid MongoDB connection string. Expected to start with "mongodb://" or "mongodb+srv://", but got: ${url.substring(0, 20)}...`);
        }

        console.log('🔄 Connecting to MongoDB...');
        console.log('📡 Database URL:', url.replace(/\/\/.*:.*@/, '//***:***@')); // Hide credentials in log
        console.log('🏛️ Target Database:', config.database.name);

        // เชื่อมต่อฐานข้อมูลโดยไม่ระบุชื่อฐานข้อมูล
        const baseUrl = url.replace(/\/[^\/]*$/, '/');
        const connection = await mongoose.connect(baseUrl, options);

        // เปลี่ยนไปใช้ฐานข้อมูล max_lotto
        if (config.database.name && config.database.name !== connection.connection.name) {
            console.log(`🔄 Switching to database: ${config.database.name}`);
            connection.connection.useDb(config.database.name);
        }

        console.log('✅ MongoDB connected successfully!');
        console.log('🏛️  Database:', config.database.name);
        console.log('🌐 Host:', connection.connection.host);
        console.log('🔌 Port:', connection.connection.port);

        return connection;
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        console.error('🔍 Error details:', error);
        process.exit(1);
    }
}

// Handle connection events
mongoose.connection.on('connected', () => {
    console.log('📶 Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
    console.error('🚨 Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('🔌 Mongoose disconnected from MongoDB');
});

// Graceful shutdown
process.on('SIGINT', async () => {
    try {
        await mongoose.connection.close();
        console.log('👋 MongoDB connection closed through app termination');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during MongoDB disconnection:', error);
        process.exit(1);
    }
});

module.exports = {
    connectDB,
    mongoose
};