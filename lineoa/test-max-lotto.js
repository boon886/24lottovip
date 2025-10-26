const mongoose = require('mongoose');
const config = require('./config');
const LottoPeriod = require('./models/LottoPeriod');

// ทดสอบการเชื่อมต่อฐานข้อมูล max_lotto
async function testMaxLottoConnection() {
    try {
        console.log('🔍 ทดสอบการเชื่อมต่อฐานข้อมูล max_lotto...');
        console.log('📡 Database URL:', config.database.url.replace(/\/\/.*:.*@/, '//***:***@'));
        console.log('🏛️ Target Database:', config.database.name);

        // เชื่อมต่อฐานข้อมูลโดยไม่ระบุชื่อฐานข้อมูล
        const baseUrl = config.database.url.replace(/\/[^\/]*$/, '/');
        console.log('🔗 Base URL:', baseUrl.replace(/\/\/.*:.*@/, '//***:***@'));

        await mongoose.connect(baseUrl);
        console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');
        console.log('🏛️ ชื่อฐานข้อมูลเริ่มต้น:', mongoose.connection.name);

        // เปลี่ยนไปใช้ฐานข้อมูล max_lotto
        console.log(`🔄 Switching to database: ${config.database.name}`);
        const maxLottoDb = mongoose.connection.useDb(config.database.name);

        console.log('🏛️ ชื่อฐานข้อมูลปัจจุบัน:', maxLottoDb.databaseName);
        console.log('🌐 Host:', mongoose.connection.host);
        console.log('🔌 Port:', mongoose.connection.port);

        // ตรวจสอบ collections ในฐานข้อมูล max_lotto
        console.log('\n📁 ตรวจสอบ collections ในฐานข้อมูล max_lotto:');
        const collections = await maxLottoDb.db.listCollections().toArray();
        console.log('Collections ที่มีอยู่:');
        collections.forEach(collection => {
            console.log(`- ${collection.name}`);
        });

        // ตรวจสอบข้อมูลใน collection lottoperiods
        console.log('\n📊 ตรวจสอบข้อมูลใน collection lottoperiods:');
        const LottoPeriodModel = maxLottoDb.model('LottoPeriod', LottoPeriod.schema);
        const allData = await LottoPeriodModel.find({});
        console.log(`จำนวนข้อมูลทั้งหมด: ${allData.length}`);

        if (allData.length > 0) {
            console.log('\n📋 รายละเอียดข้อมูล:');
            allData.forEach((data, index) => {
                console.log(`${index + 1}. วันที่: ${data.day_rounds}`);
                console.log(`   จำนวนหวย: ${data.lotteries ? data.lotteries.length : 0}`);
                if (data.lotteries && data.lotteries.length > 0) {
                    console.log(`   รายการหวย: ${data.lotteries.map(l => l.name).join(', ')}`);
                }
                console.log('');
            });
        } else {
            console.log('❌ ไม่พบข้อมูลใดๆ ในฐานข้อมูล max_lotto');
        }

        // ทดสอบการค้นหาข้อมูลวันที่ 2025-10-26
        console.log('🎯 ทดสอบการค้นหาข้อมูลวันที่ 2025-10-26...');
        const lottoData = await LottoPeriodModel.findOne({ day_rounds: "2025-10-26" });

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

        await mongoose.disconnect();
        console.log('\n✅ การทดสอบเสร็จสิ้น');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
    }
}

testMaxLottoConnection();
