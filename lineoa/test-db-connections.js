const mongoose = require('mongoose');
const config = require('./config');

// ทดสอบการเชื่อมต่อฐานข้อมูลต่างๆ
async function testDatabaseConnections() {
    console.log('🔍 ทดสอบการเชื่อมต่อฐานข้อมูล...\n');

    // ทดสอบฐานข้อมูล test (เดิม)
    console.log('1️⃣ ทดสอบฐานข้อมูล test:');
    try {
        const testUrl = 'mongodb://myAdminUser:cg9jwxzrco7ibf90@84.247.146.120:27017/test';
        await mongoose.connect(testUrl);
        console.log('✅ เชื่อมต่อฐานข้อมูล test สำเร็จ');
        console.log('🏛️ ชื่อฐานข้อมูล:', mongoose.connection.name);
        await mongoose.disconnect();
    } catch (error) {
        console.log('❌ เชื่อมต่อฐานข้อมูล test ไม่สำเร็จ:', error.message);
    }

    console.log('\n2️⃣ ทดสอบฐานข้อมูล max_lotto:');
    try {
        const maxLottoUrl = 'mongodb://myAdminUser:cg9jwxzrco7ibf90@84.247.146.120:27017/max_lotto';
        await mongoose.connect(maxLottoUrl);
        console.log('✅ เชื่อมต่อฐานข้อมูล max_lotto สำเร็จ');
        console.log('🏛️ ชื่อฐานข้อมูล:', mongoose.connection.name);

        // ตรวจสอบ collections ในฐานข้อมูล max_lotto
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📁 Collections ที่มีอยู่:');
        collections.forEach(collection => {
            console.log(`- ${collection.name}`);
        });

        await mongoose.disconnect();
    } catch (error) {
        console.log('❌ เชื่อมต่อฐานข้อมูล max_lotto ไม่สำเร็จ:', error.message);
    }

    console.log('\n3️⃣ ทดสอบการเชื่อมต่อโดยไม่ระบุชื่อฐานข้อมูล:');
    try {
        const noDbUrl = 'mongodb://myAdminUser:cg9jwxzrco7ibf90@84.247.146.120:27017/';
        await mongoose.connect(noDbUrl);
        console.log('✅ เชื่อมต่อสำเร็จ');
        console.log('🏛️ ชื่อฐานข้อมูล:', mongoose.connection.name);

        // ตรวจสอบฐานข้อมูลทั้งหมด
        const adminDb = mongoose.connection.db.admin();
        const databases = await adminDb.listDatabases();
        console.log('📊 ฐานข้อมูลทั้งหมดที่มีอยู่:');
        databases.databases.forEach(db => {
            console.log(`- ${db.name}`);
        });

        await mongoose.disconnect();
    } catch (error) {
        console.log('❌ เชื่อมต่อไม่สำเร็จ:', error.message);
    }

    console.log('\n4️⃣ ทดสอบการเชื่อมต่อด้วย URL จาก config:');
    try {
        console.log('📡 Database URL:', config.database.url.replace(/\/\/.*:.*@/, '//***:***@'));
        await mongoose.connect(config.database.url);
        console.log('✅ เชื่อมต่อสำเร็จ');
        console.log('🏛️ ชื่อฐานข้อมูล:', mongoose.connection.name);
        await mongoose.disconnect();
    } catch (error) {
        console.log('❌ เชื่อมต่อไม่สำเร็จ:', error.message);
    }
}

testDatabaseConnections();
