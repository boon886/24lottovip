const mongoose = require('mongoose');

// MongoDB connection options
const options = {
    maxPoolSize: 10, // Maintain up to 10 socket connections
    serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
    socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    connectTimeoutMS: 10000, // Connection timeout
    authSource: 'admin', // Authentication database
    retryWrites: true,
    retryReads: true,
};

// Connect to MongoDB
async function connectDB() {
    try {
        const databaseUrl = process.env.DATABASE_URL || '';
        const databaseName = process.env.DATABASE_NAME || '';

        // ตรวจสอบว่ามี DATABASE_URL หรือไม่
        if (!databaseUrl || databaseUrl.trim() === '') {
            throw new Error('DATABASE_URL environment variable is not set or is empty. Please set DATABASE_URL in your .env file or environment variables.');
        }

        // ตรวจสอบว่า DATABASE_URL เริ่มต้นด้วย mongodb:// หรือ mongodb+srv://
        if (!databaseUrl.startsWith('mongodb://') && !databaseUrl.startsWith('mongodb+srv://')) {
            throw new Error(`Invalid DATABASE_URL format. Expected to start with "mongodb://" or "mongodb+srv://", but got: ${databaseUrl.substring(0, 20)}...`);
        }

        // ตรวจสอบว่ามี DATABASE_NAME หรือไม่
        if (!databaseName || databaseName.trim() === '') {
            throw new Error('DATABASE_NAME environment variable is not set or is empty. Please set DATABASE_NAME in your .env file or environment variables.');
        }

        console.log('🔄 Connecting to MongoDB...');
        console.log('📡 Database URL:', databaseUrl.replace(/\/\/.*:.*@/, '//***:***@')); // Hide credentials in log
        console.log('🏛️ Target Database:', databaseName);

        // เชื่อมต่อฐานข้อมูลโดยไม่ระบุชื่อฐานข้อมูลใน URL
        const baseUrl = databaseUrl.endsWith('/') ? databaseUrl : databaseUrl + '/';
        const connection = await mongoose.connect(baseUrl, {
            ...options,
            dbName: databaseName
        });

        console.log('✅ MongoDB connected successfully!');
        console.log('🏛️  Database:', databaseName);
        console.log('🌐 Host:', connection.connection.host);
        console.log('🔌 Port:', connection.connection.port);
        console.log('📊 Connection State:', connection.connection.readyState === 1 ? 'Connected' : 'Disconnected');

        return connection;
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        console.error('🔍 Error details:', error);
        throw error;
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

process.on('SIGTERM', async () => {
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

