// โหลด environment variables ก่อน
require('dotenv').config();

const mongoose = require('mongoose');
const config = require('../config');
const { connectDB } = require('../database');

/**
 * ตรวจสอบ collections ทั้งหมดในฐานข้อมูล
 */
async function checkCollections() {
    try {
        console.log('\n🔍 Checking Collections in Database...\n');
        
        // เชื่อมต่อฐานข้อมูล
        await connectDB();
        console.log('✅ Database connected\n');

        // ใช้ connection ที่เชื่อมต่ออยู่แล้ว
        const db = mongoose.connection.db;
        const dbName = mongoose.connection.name;
        
        console.log('📊 Database Information:');
        console.log(`   Name: ${dbName}`);
        console.log(`   Host: ${mongoose.connection.host}`);
        console.log(`   Port: ${mongoose.connection.port}`);
        console.log(`   Config Database Name: ${config.database.name}`);
        console.log('\n');

        // ดึงรายการ collections ทั้งหมด
        const collections = await db.listCollections().toArray();
        
        console.log(`📋 Total Collections: ${collections.length}\n`);
        
        if (collections.length === 0) {
            console.log('⚠️  No collections found in this database');
        } else {
            console.log('📚 Collections List:');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            
            for (const collection of collections) {
                const collectionName = collection.name;
                const count = await db.collection(collectionName).countDocuments();
                
                console.log(`\n📦 ${collectionName}`);
                console.log(`   Documents: ${count.toLocaleString()}`);
                
                // ตรวจสอบว่าเป็น chat_messages หรือไม่
                if (collectionName === 'chat_messages') {
                    console.log(`   ✅ Found chat_messages collection!`);
                    
                    // แสดงตัวอย่างข้อมูล
                    const sample = await db.collection(collectionName)
                        .findOne({}, { sort: { createdAt: -1 } });
                    
                    if (sample) {
                        console.log(`   📄 Latest document:`);
                        console.log(`      ID: ${sample._id}`);
                        console.log(`      Line User ID: ${sample.lineUserId}`);
                        console.log(`      Message Type: ${sample.messageType}`);
                        console.log(`      User Message: ${sample.userMessage || 'N/A'}`);
                        console.log(`      Created At: ${sample.createdAt}`);
                    }
                }
            }
            console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        }

        // ตรวจสอบใน database อื่นๆ (ถ้ามี)
        console.log('\n🔍 Checking other databases...');
        const adminDb = mongoose.connection.db.admin();
        
        try {
            const databases = await adminDb.listDatabases();
            console.log(`\n📊 Available Databases: ${databases.databases.length}`);
            
            for (const dbInfo of databases.databases) {
                if (dbInfo.name !== 'admin' && dbInfo.name !== 'local' && dbInfo.name !== 'config') {
                    console.log(`\n   📁 ${dbInfo.name} (${(dbInfo.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)`);
                    
                    // ตรวจสอบว่า chat_messages อยู่ใน database นี้หรือไม่
                    const tempDb = mongoose.connection.useDb(dbInfo.name);
                    const collections = await tempDb.db.listCollections().toArray();
                    const hasChatMessages = collections.some(c => c.name === 'chat_messages');
                    
                    if (hasChatMessages) {
                        const count = await tempDb.db.collection('chat_messages').countDocuments();
                        console.log(`      ✅ Has chat_messages collection (${count} documents)`);
                    }
                }
            }
        } catch (err) {
            console.log('   ⚠️  Cannot list other databases (may require admin privileges)');
        }

        console.log('\n✅ Check completed!\n');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error checking collections:', error);
        console.error('Full error:', error.stack);
        process.exit(1);
    }
}

// รัน script
checkCollections();

