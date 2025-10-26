// ไฟล์ตัวอย่างข้อมูลสำหรับทดสอบระบบ
// ใช้สำหรับเพิ่มข้อมูลตัวอย่างลงในฐานข้อมูล

const mongoose = require('mongoose');
const LottoPeriod = require('./models/LottoPeriod');

// ข้อมูลตัวอย่างหวยสำหรับวันที่ 2025-10-26
const sampleLottoData = {
    day_rounds: '2025-10-26',
    lotteries: [
        {
            name: 'หวยรัฐบาล',
            type: 'หวยรัฐบาล',
            draw_time: '14:30',
            status: 'open',
            min_bet: 1,
            max_bet: 10000
        },
        {
            name: 'หวยหุ้นไทย',
            type: 'หวยหุ้น',
            draw_time: '16:30',
            status: 'open',
            min_bet: 1,
            max_bet: 5000
        },
        {
            name: 'หวยหุ้นต่างประเทศ',
            type: 'หวยหุ้น',
            draw_time: '18:30',
            status: 'open',
            min_bet: 1,
            max_bet: 5000
        },
        {
            name: 'หวยยี่กี',
            type: 'หวยยี่กี',
            draw_time: 'ทุก 5 นาที',
            status: 'open',
            min_bet: 1,
            max_bet: 2000
        },
        {
            name: 'หวยลาว',
            type: 'หวยต่างประเทศ',
            draw_time: '20:30',
            status: 'open',
            min_bet: 1,
            max_bet: 3000
        },
        {
            name: 'หวยเวียดนาม',
            type: 'หวยต่างประเทศ',
            draw_time: '21:30',
            status: 'open',
            min_bet: 1,
            max_bet: 3000
        }
    ]
};

// ฟังก์ชันสำหรับเพิ่มข้อมูลตัวอย่าง
async function insertSampleData() {
    try {
        // เชื่อมต่อฐานข้อมูล
        const { connectDB } = require('./database');
        await connectDB();

        // ลบข้อมูลเก่าถ้ามี
        await LottoPeriod.deleteOne({ day_rounds: '2025-10-26' });

        // เพิ่มข้อมูลใหม่
        const newLottoPeriod = new LottoPeriod(sampleLottoData);
        await newLottoPeriod.save();

        console.log('✅ เพิ่มข้อมูลตัวอย่างหวยเรียบร้อยแล้ว');
        console.log('📅 วันที่:', sampleLottoData.day_rounds);
        console.log('🎯 จำนวนหวย:', sampleLottoData.lotteries.length);

        process.exit(0);
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการเพิ่มข้อมูล:', error);
        process.exit(1);
    }
}

// รันฟังก์ชันถ้าไฟล์นี้ถูกเรียกโดยตรง
if (require.main === module) {
    insertSampleData();
}

module.exports = { sampleLottoData, insertSampleData };
