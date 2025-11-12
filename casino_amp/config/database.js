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
        const databaseUrl = process.env.DATABASE_URL || 'mongodb://myAdminUser:cg9jwxzrco7ibf90@84.247.146.120:27017/';
        const databaseName = process.env.DATABASE_NAME || 'max_lotto';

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

