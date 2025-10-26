const mongoose = require('mongoose');
const config = require('./config');
const LottoPeriod = require('./models/LottoPeriod');

// เชื่อมต่อฐานข้อมูล
async function connectDB() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        const connection = await mongoose.connect(config.database.url);
        console.log('✅ MongoDB connected successfully!');
        return connection;
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        process.exit(1);
    }
}

// ตรวจสอบข้อมูลในฐานข้อมูล
async function checkDatabaseData() {
    try {
        await connectDB();

        console.log('\n🔍 ตรวจสอบข้อมูลในฐานข้อมูล...');

        // ค้นหาข้อมูลทั้งหมด
        const allData = await LottoPeriod.find({});
        console.log(`📊 จำนวนข้อมูลทั้งหมด: ${allData.length}`);

        if (allData.length > 0) {
            console.log('\n📋 ข้อมูลที่มีอยู่ในฐานข้อมูล:');
            allData.forEach((data, index) => {
                console.log(`${index + 1}. วันที่: ${data.day_rounds}`);
                console.log(`   จำนวนหวย: ${data.lotteries ? data.lotteries.length : 0}`);
                if (data.lotteries && data.lotteries.length > 0) {
                    console.log(`   รายการหวย: ${data.lotteries.map(l => l.name).join(', ')}`);
                }
                console.log('');
            });
        } else {
            console.log('❌ ไม่พบข้อมูลใดๆ ในฐานข้อมูล');
        }

        // ค้นหาข้อมูลเฉพาะวันที่ 2025-10-26
        console.log('\n🎯 ค้นหาข้อมูลสำหรับวันที่ 2025-10-26...');
        const specificData = await LottoPeriod.findOne({ day_rounds: "2025-10-26" });

        if (specificData) {
            console.log('✅ พบข้อมูลสำหรับวันที่ 2025-10-26');
            console.log('📋 รายละเอียด:', {
                day_rounds: specificData.day_rounds,
                lotteries_count: specificData.lotteries ? specificData.lotteries.length : 0,
                lotteries: specificData.lotteries ? specificData.lotteries.map(l => l.name) : []
            });
        } else {
            console.log('❌ ไม่พบข้อมูลสำหรับวันที่ 2025-10-26');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
        process.exit(1);
    }
}

// เพิ่มข้อมูลตัวอย่าง
async function addSampleData() {
    try {
        await connectDB();

        console.log('\n📝 เพิ่มข้อมูลตัวอย่าง...');

        // ลบข้อมูลเก่าถ้ามี
        await LottoPeriod.deleteOne({ day_rounds: "2025-10-26" });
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
                }
            ]
        };

        const newLottoPeriod = new LottoPeriod(sampleData);
        await newLottoPeriod.save();

        console.log('✅ เพิ่มข้อมูลตัวอย่างเรียบร้อย');
        console.log('📅 วันที่:', sampleData.day_rounds);
        console.log('🎯 จำนวนหวย:', sampleData.lotteries.length);

        process.exit(0);
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการเพิ่มข้อมูล:', error);
        process.exit(1);
    }
}

// รันฟังก์ชันตาม argument
const command = process.argv[2];

if (command === 'check') {
    checkDatabaseData();
} else if (command === 'add') {
    addSampleData();
} else {
    console.log('📖 วิธีการใช้งาน:');
    console.log('  node debug-db.js check  - ตรวจสอบข้อมูลในฐานข้อมูล');
    console.log('  node debug-db.js add    - เพิ่มข้อมูลตัวอย่าง');
}
