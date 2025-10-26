const mongoose = require('mongoose');
const config = require('./config');
const LottoPeriod = require('./models/LottoPeriod');

// เพิ่มข้อมูลตัวอย่างลงในฐานข้อมูล max_lotto
async function addSampleDataToMaxLotto() {
    try {
        console.log('🔍 เพิ่มข้อมูลตัวอย่างลงในฐานข้อมูล max_lotto...');

        // เชื่อมต่อฐานข้อมูลโดยไม่ระบุชื่อฐานข้อมูล
        const baseUrl = config.database.url.replace(/\/[^\/]*$/, '/');
        console.log('🔗 Base URL:', baseUrl.replace(/\/\/.*:.*@/, '//***:***@'));

        await mongoose.connect(baseUrl);
        console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');

        // เปลี่ยนไปใช้ฐานข้อมูล max_lotto
        console.log(`🔄 Switching to database: ${config.database.name}`);
        const maxLottoDb = mongoose.connection.useDb(config.database.name);

        console.log('🏛️ ชื่อฐานข้อมูลปัจจุบัน:', maxLottoDb.databaseName);

        // สร้าง model สำหรับฐานข้อมูล max_lotto
        const LottoPeriodModel = maxLottoDb.model('LottoPeriod', LottoPeriod.schema);

        // ลบข้อมูลเก่าถ้ามี
        await LottoPeriodModel.deleteOne({ day_rounds: "2025-10-26" });
        console.log('🗑️ ลบข้อมูลเก่าเรียบร้อย');

        // เพิ่มข้อมูลใหม่
        const sampleData = {
            day_rounds: "2025-10-26",
            lotteries: [
                {
                    name: "หวยรัฐบาล",
                    type: "หวยรัฐบาล",
                    draw_time: "14:30",
                    status: "open",
                    min_bet: 1,
                    max_bet: 10000
                },
                {
                    name: "หวยหุ้นไทย",
                    type: "หวยหุ้น",
                    draw_time: "16:30",
                    status: "open",
                    min_bet: 1,
                    max_bet: 5000
                },
                {
                    name: "หวยยี่กี",
                    type: "หวยยี่กี",
                    draw_time: "ทุก 5 นาที",
                    status: "open",
                    min_bet: 1,
                    max_bet: 2000
                },
                {
                    name: "หวยลาว",
                    type: "หวยต่างประเทศ",
                    draw_time: "20:30",
                    status: "open",
                    min_bet: 1,
                    max_bet: 3000
                },
                {
                    name: "หวยเวียดนาม",
                    type: "หวยต่างประเทศ",
                    draw_time: "21:30",
                    status: "open",
                    min_bet: 1,
                    max_bet: 3000
                }
            ]
        };

        const newLottoPeriod = new LottoPeriodModel(sampleData);
        await newLottoPeriod.save();

        console.log('✅ เพิ่มข้อมูลตัวอย่างเรียบร้อย');
        console.log('📅 วันที่:', sampleData.day_rounds);
        console.log('🎯 จำนวนหวย:', sampleData.lotteries.length);
        console.log('📋 รายการหวย:', sampleData.lotteries.map(l => l.name).join(', '));

        // ตรวจสอบข้อมูลที่เพิ่มเข้าไป
        console.log('\n🔍 ตรวจสอบข้อมูลที่เพิ่มเข้าไป:');
        const allData = await LottoPeriodModel.find({});
        console.log(`จำนวนข้อมูลทั้งหมด: ${allData.length}`);

        if (allData.length > 0) {
            allData.forEach((data, index) => {
                console.log(`${index + 1}. วันที่: ${data.day_rounds}`);
                console.log(`   จำนวนหวย: ${data.lotteries ? data.lotteries.length : 0}`);
                if (data.lotteries && data.lotteries.length > 0) {
                    console.log(`   รายการหวย: ${data.lotteries.map(l => l.name).join(', ')}`);
                }
            });
        }

        await mongoose.disconnect();
        console.log('\n✅ การเพิ่มข้อมูลเสร็จสิ้น');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
    }
}

addSampleDataToMaxLotto();
