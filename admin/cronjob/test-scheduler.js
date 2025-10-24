const { createDailyLotteryPeriods, cleanupOldPeriods } = require('./lottery-scheduler');
const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
async function connectDB() {
    try {
        const mongoUrl = process.env.MONGO_URL || 'mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017/mglotto?authSource=admin';
        await mongoose.connect(mongoUrl, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('🗄️ MongoDB เชื่อมต่อสำเร็จ (Test Mode)');
    } catch (error) {
        console.error('❌ เชื่อมต่อ MongoDB ไม่สำเร็จ:', error);
        process.exit(1);
    }
}

async function testScheduler() {
    try {
        console.log('🧪 เริ่มทดสอบ Lottery Scheduler');

        // เชื่อมต่อฐานข้อมูล
        await connectDB();

        // ทดสอบการสร้างหวยประจำวัน
        console.log('\n📅 ทดสอบการสร้างหวยประจำวัน...');
        await createDailyLotteryPeriods();

        // ทดสอบการทำความสะอาดข้อมูลเก่า
        console.log('\n🧹 ทดสอบการทำความสะอาดข้อมูลเก่า...');
        await cleanupOldPeriods();

        console.log('\n✅ การทดสอบเสร็จสิ้น');

        // ปิดการเชื่อมต่อฐานข้อมูล
        await mongoose.connection.close();
        console.log('🔒 ปิดการเชื่อมต่อฐานข้อมูลแล้ว');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการทดสอบ:', error);
        process.exit(1);
    }
}

// รันการทดสอบ
testScheduler();
