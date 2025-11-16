// โหลด environment variables ก่อน
require('dotenv').config();

const mongoose = require('mongoose');
const config = require('../config');
const { connectDB } = require('../database');

/**
 * ย้ายข้อมูล chat_messages จาก database test ไป maxlotto_db
 */
async function migrateChatMessages() {
    try {
        console.log('\n🔄 Migrating chat_messages collection...\n');
        
        // เชื่อมต่อฐานข้อมูล
        await connectDB();
        console.log('✅ Database connected\n');

        // เชื่อมต่อกับ database test เพื่อดึงข้อมูล
        const testDb = mongoose.connection.useDb('test');
        const maxlottoDb = mongoose.connection.useDb(config.database.name);

        // ตรวจสอบว่ามี collection ใน test หรือไม่
        const testCollections = await testDb.db.listCollections().toArray();
        const hasChatMessagesInTest = testCollections.some(c => c.name === 'chat_messages');

        if (!hasChatMessagesInTest) {
            console.log('⚠️  No chat_messages collection found in test database');
            console.log('✅ Nothing to migrate\n');
            process.exit(0);
        }

        // นับจำนวน documents ใน test
        const countInTest = await testDb.db.collection('chat_messages').countDocuments();
        console.log(`📊 Found ${countInTest} documents in test.chat_messages`);

        if (countInTest === 0) {
            console.log('⚠️  No documents to migrate');
            process.exit(0);
        }

        // ตรวจสอบว่ามี collection ใน maxlotto_db หรือไม่
        const maxlottoCollections = await maxlottoDb.db.listCollections().toArray();
        const hasChatMessagesInMaxlotto = maxlottoCollections.some(c => c.name === 'chat_messages');
        const countInMaxlotto = hasChatMessagesInMaxlotto 
            ? await maxlottoDb.db.collection('chat_messages').countDocuments()
            : 0;

        console.log(`📊 Current documents in ${config.database.name}.chat_messages: ${countInMaxlotto}\n`);

        // ดึงข้อมูลทั้งหมดจาก test
        console.log('📥 Fetching documents from test database...');
        const documents = await testDb.db.collection('chat_messages')
            .find({})
            .toArray();

        console.log(`✅ Fetched ${documents.length} documents\n`);

        // บันทึกข้อมูลไปยัง maxlotto_db
        if (documents.length > 0) {
            console.log(`📤 Inserting documents to ${config.database.name}.chat_messages...`);
            
            // ใช้ insertMany (ถ้ามี duplicate จะ error แต่ไม่เป็นไร)
            try {
                const result = await maxlottoDb.db.collection('chat_messages').insertMany(documents, {
                    ordered: false // ไม่หยุดเมื่อมี duplicate
                });
                console.log(`✅ Inserted ${result.insertedCount} documents`);
                
                if (result.insertedCount < documents.length) {
                    console.log(`⚠️  ${documents.length - result.insertedCount} documents were duplicates (skipped)`);
                }
            } catch (error) {
                if (error.code === 11000 || error.writeErrors) {
                    // มี duplicate documents
                    const inserted = error.insertedCount || 0;
                    const duplicates = documents.length - inserted;
                    console.log(`✅ Inserted ${inserted} documents`);
                    console.log(`⚠️  ${duplicates} documents were duplicates (skipped)`);
                } else {
                    throw error;
                }
            }
        }

        // ตรวจสอบผลลัพธ์
        const finalCount = await maxlottoDb.db.collection('chat_messages').countDocuments();
        console.log(`\n📊 Final count in ${config.database.name}.chat_messages: ${finalCount}`);

        // แสดงตัวอย่างข้อมูล
        if (finalCount > 0) {
            const sample = await maxlottoDb.db.collection('chat_messages')
                .findOne({}, { sort: { createdAt: -1 } });
            
            console.log('\n📄 Latest document:');
            console.log(`   ID: ${sample._id}`);
            console.log(`   Line User ID: ${sample.lineUserId}`);
            console.log(`   Message Type: ${sample.messageType}`);
            console.log(`   User Message: ${sample.userMessage || 'N/A'}`);
            console.log(`   Created At: ${sample.createdAt}`);
        }

        console.log('\n✅ Migration completed!\n');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error migrating chat messages:', error);
        console.error('Full error:', error.stack);
        process.exit(1);
    }
}

// รัน migration
migrateChatMessages();

