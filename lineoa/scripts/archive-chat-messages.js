// โหลด environment variables ก่อน
require('dotenv').config();

const mongoose = require('mongoose');
const config = require('../config');
const { connectDB } = require('../database');
const ChatMessage = require('../models/ChatMessage');

/**
 * Archive ข้อความเก่าไปยัง collection อื่น
 * @param {number} daysOld - จำนวนวันที่ต้องการ archive (default: 90)
 */
async function archiveOldMessages(daysOld = 90) {
    try {
        await connectDB();
        const db = mongoose.connection.useDb(config.database.name);
        
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);
        
        console.log(`\n🔄 Archiving messages older than ${daysOld} days (before ${cutoffDate.toISOString()})...`);
        
        // นับจำนวนข้อความที่จะ archive
        const count = await ChatMessage.countDocuments({
            createdAt: { $lt: cutoffDate }
        });
        
        if (count === 0) {
            console.log('✅ No messages to archive');
            process.exit(0);
        }
        
        console.log(`📦 Found ${count.toLocaleString()} messages to archive`);
        
        // สร้าง collection สำหรับ archive (ถ้ายังไม่มี)
        const archivedCollection = db.collection('chat_messages_archived');
        
        // Batch processing - ทำงานทีละ 1000 ข้อความ
        const batchSize = 1000;
        let processed = 0;
        let hasMore = true;
        
        while (hasMore) {
            // ดึงข้อมูล
            const messages = await ChatMessage.find({
                createdAt: { $lt: cutoffDate }
            })
            .limit(batchSize)
            .lean();
            
            if (messages.length === 0) {
                hasMore = false;
                break;
            }
            
            // ย้ายไปยัง collection archive
            await archivedCollection.insertMany(messages);
            
            // ลบจาก collection หลัก
            const ids = messages.map(m => m._id);
            await ChatMessage.deleteMany({ _id: { $in: ids } });
            
            processed += messages.length;
            console.log(`   ✅ Processed ${processed.toLocaleString()} / ${count.toLocaleString()} messages`);
            
            if (messages.length < batchSize) {
                hasMore = false;
            }
        }
        
        console.log(`\n✅ Successfully archived ${processed.toLocaleString()} messages`);
        console.log(`📁 Archived messages are stored in: chat_messages_archived\n`);
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error archiving messages:', error);
        process.exit(1);
    }
}

// รับ parameter จาก command line
const daysOld = process.argv[2] ? parseInt(process.argv[2]) : 90;

if (isNaN(daysOld) || daysOld < 1) {
    console.error('❌ Invalid days parameter. Please provide a positive number.');
    console.log('Usage: node archive-chat-messages.js [daysOld]');
    console.log('Example: node archive-chat-messages.js 90');
    process.exit(1);
}

archiveOldMessages(daysOld);

