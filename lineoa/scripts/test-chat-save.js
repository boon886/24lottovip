// โหลด environment variables ก่อน
require('dotenv').config();

const mongoose = require('mongoose');
const config = require('../config');
const { connectDB } = require('../database');
const { saveChatMessage } = require('../services/chatService');

// แก้ไข connection string สำหรับ local testing (ถ้าจำเป็น)
// ถ้า connection string ใช้ Docker hostname ให้เปลี่ยนเป็น localhost
if (config.database.url && config.database.url.includes('ultra7-project-ultra7db')) {
    console.log('⚠️  Detected Docker hostname, trying to use localhost instead...');
    // เปลี่ยน hostname เป็น localhost
    const localUrl = config.database.url.replace(/ultra7-project-ultra7db-[^:]+/, 'localhost');
    config.database.url = localUrl;
    console.log('📡 Using local connection:', localUrl.replace(/\/\/.*:.*@/, '//***:***@'));
}

/**
 * ทดสอบการบันทึกข้อความการสนทนา
 */
async function testChatSave() {
    try {
        console.log('\n🧪 Testing Chat Message Save...\n');

        // เชื่อมต่อฐานข้อมูล
        await connectDB();
        console.log('✅ Database connected\n');

        // ทดสอบบันทึกข้อความ
        const testData = {
            lineUserId: 'U1234567890_TEST',
            messageType: 'text',
            userMessage: 'ทดสอบการบันทึกข้อความ',
            botReply: {
                type: 'text',
                text: 'ข้อความทดสอบตอบกลับ'
            },
            context: {
                action: 'test',
                metadata: { test: true }
            },
            messageTimestamp: new Date()
        };

        console.log('📝 Test Data:');
        console.log(JSON.stringify(testData, null, 2));
        console.log('\n');

        // บันทึกข้อความ
        const result = await saveChatMessage(testData);

        if (result) {
            console.log('✅ Chat message saved successfully!');
            console.log('📄 Saved Document:');
            console.log(JSON.stringify({
                _id: result._id,
                lineUserId: result.lineUserId,
                messageType: result.messageType,
                userMessage: result.userMessage,
                messageTimestamp: result.messageTimestamp,
                createdAt: result.createdAt
            }, null, 2));
        } else {
            console.log('❌ Failed to save chat message');
        }

        // ตรวจสอบว่า collection มีข้อมูลหรือไม่
        // ใช้ connection ที่เชื่อมต่ออยู่แล้ว (ไม่ต้อง useDb อีก)
        const db = mongoose.connection.db;
        const count = await db.collection('chat_messages').countDocuments();
        console.log(`\n📊 Total documents in chat_messages collection: ${count}`);
        console.log(`📊 Current database: ${mongoose.connection.name}`);

        // แสดงข้อมูลล่าสุด 5 รายการ
        if (count > 0) {
            const recentMessages = await db.collection('chat_messages')
                .find({})
                .sort({ createdAt: -1 })
                .limit(5)
                .toArray();

            console.log('\n📋 Recent 5 messages:');
            recentMessages.forEach((msg, index) => {
                console.log(`\n${index + 1}. ID: ${msg._id}`);
                console.log(`   Line User ID: ${msg.lineUserId}`);
                console.log(`   Message Type: ${msg.messageType}`);
                console.log(`   User Message: ${msg.userMessage || 'N/A'}`);
                console.log(`   Created At: ${msg.createdAt}`);
            });
        }

        console.log('\n✅ Test completed!\n');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error testing chat save:', error);
        console.error('Full error:', error.stack);
        process.exit(1);
    }
}

// รัน test
testChatSave();

