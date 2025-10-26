const mongoose = require('mongoose');
const config = require('./config');
const LottoPeriod = require('./models/LottoPeriod');

// ทดสอบการทำงานของระบบ
async function testSystem() {
    try {
        console.log('🔍 ตรวจสอบการเชื่อมต่อฐานข้อมูล...');
        console.log('📡 Database URL:', config.database.url.replace(/\/\/.*:.*@/, '//***:***@'));

        // เชื่อมต่อฐานข้อมูล
        await mongoose.connect(config.database.url);
        console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');

        // ตรวจสอบชื่อฐานข้อมูล
        console.log('🏛️ ชื่อฐานข้อมูล:', mongoose.connection.name);
        console.log('🌐 Host:', mongoose.connection.host);
        console.log('🔌 Port:', mongoose.connection.port);

        // ตรวจสอบข้อมูลในฐานข้อมูล
        console.log('\n📊 ตรวจสอบข้อมูลในฐานข้อมูล...');
        const allData = await LottoPeriod.find({});
        console.log(`จำนวนข้อมูลทั้งหมด: ${allData.length}`);

        if (allData.length > 0) {
            console.log('\n📋 รายละเอียดข้อมูล:');
            allData.forEach((data, index) => {
                console.log(`${index + 1}. วันที่: ${data.day_rounds}`);
                console.log(`   Collection: ${data.collection.name}`);
                console.log(`   จำนวนหวย: ${data.lotteries ? data.lotteries.length : 0}`);
                if (data.lotteries && data.lotteries.length > 0) {
                    console.log(`   รายการหวย: ${data.lotteries.map(l => l.name).join(', ')}`);
                }
                console.log('');
            });
        }

        // ทดสอบการค้นหาข้อมูลวันที่ 2025-10-26
        console.log('🎯 ทดสอบการค้นหาข้อมูลวันที่ 2025-10-26...');
        const lottoData = await LottoPeriod.findOne({ day_rounds: "2025-10-26" });

        if (lottoData) {
            console.log('✅ พบข้อมูลสำหรับวันที่ 2025-10-26');
            console.log('📋 รายละเอียด:', {
                day_rounds: lottoData.day_rounds,
                lotteries_count: lottoData.lotteries ? lottoData.lotteries.length : 0,
                lotteries: lottoData.lotteries ? lottoData.lotteries.map(l => l.name) : []
            });
        } else {
            console.log('❌ ไม่พบข้อมูลสำหรับวันที่ 2025-10-26');
        }

        // ตรวจสอบ collections ทั้งหมด
        console.log('\n🗂️ ตรวจสอบ collections ทั้งหมด:');
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Collections ที่มีอยู่:');
        collections.forEach(collection => {
            console.log(`- ${collection.name}`);
        });

        await mongoose.disconnect();
        console.log('\n✅ การทดสอบเสร็จสิ้น');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
    }
}

testSystem();
