const mongoose = require('mongoose');
const config = require('../config');
const { connectDB } = require('../database');

/**
 * ตรวจสอบขนาดและสถิติของ chat_messages collection
 */
async function checkStorageSize() {
    try {
        await connectDB();
        const db = mongoose.connection.useDb(config.database.name);
        
        // ตรวจสอบ stats
        const stats = await db.db.command({ collStats: 'chat_messages' });
        
        console.log('\n📊 Chat Messages Collection Statistics:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`📝 Total Documents: ${stats.count.toLocaleString()}`);
        console.log(`💾 Data Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
        console.log(`🗄️  Storage Size: ${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`);
        console.log(`📑 Index Size: ${(stats.totalIndexSize / 1024 / 1024).toFixed(2)} MB`);
        console.log(`📦 Average Document Size: ${(stats.size / stats.count).toFixed(2)} bytes`);
        
        // ตรวจสอบ TTL indexes
        const indexes = await db.collection('chat_messages').indexes();
        const ttlIndexes = indexes.filter(idx => idx.expireAfterSeconds);
        
        if (ttlIndexes.length > 0) {
            console.log('\n⏰ TTL Indexes:');
            ttlIndexes.forEach(idx => {
                const days = idx.expireAfterSeconds / (24 * 60 * 60);
                console.log(`   - ${idx.name}: ${days} days`);
            });
        } else {
            console.log('\n⚠️  No TTL indexes found');
        }
        
        // ตรวจสอบข้อมูลตาม messageType
        const messageTypeStats = await db.collection('chat_messages').aggregate([
            {
                $group: {
                    _id: '$messageType',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]).toArray();
        
        console.log('\n📋 Messages by Type:');
        messageTypeStats.forEach(stat => {
            const percentage = ((stat.count / stats.count) * 100).toFixed(2);
            console.log(`   - ${stat._id}: ${stat.count.toLocaleString()} (${percentage}%)`);
        });
        
        // ตรวจสอบข้อมูลเก่าสุดและใหม่สุด
        const oldest = await db.collection('chat_messages')
            .findOne({}, { sort: { createdAt: 1 } });
        const newest = await db.collection('chat_messages')
            .findOne({}, { sort: { createdAt: -1 } });
        
        if (oldest && newest) {
            console.log('\n📅 Date Range:');
            console.log(`   - Oldest: ${oldest.createdAt.toISOString()}`);
            console.log(`   - Newest: ${newest.createdAt.toISOString()}`);
            
            const daysDiff = (new Date(newest.createdAt) - new Date(oldest.createdAt)) / (1000 * 60 * 60 * 24);
            console.log(`   - Range: ${daysDiff.toFixed(1)} days`);
        }
        
        // ตรวจสอบ unique users
        const uniqueUsers = await db.collection('chat_messages').distinct('lineUserId');
        console.log(`\n👥 Unique Users: ${uniqueUsers.length.toLocaleString()}`);
        
        // คำนวณข้อความต่อวัน (เฉลี่ย)
        if (oldest && newest) {
            const avgMessagesPerDay = stats.count / Math.max(daysDiff, 1);
            console.log(`📈 Average Messages per Day: ${avgMessagesPerDay.toFixed(0)}`);
        }
        
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error checking storage:', error);
        process.exit(1);
    }
}

// รัน script
checkStorageSize();

