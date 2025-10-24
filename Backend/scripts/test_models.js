const mongoose = require('mongoose');

// เชื่อมต่อฐานข้อมูล MongoDB
const connectDB = async () => {
    try {
        console.log('เชื่อมต่อฐานข้อมูล MongoDB...');
        await mongoose.connect(
            "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
            { 'dbName': 'mglotto' }
        );
        console.log('✅ เชื่อมต่อฐานข้อมูล MongoDB สำเร็จ');
    } catch (error) {
        console.error('❌ ไม่สามารถเชื่อมต่อฐานข้อมูลได้:', error.message);
        process.exit(1);
    }
};

// ทดสอบโมเดล
const testModels = async () => {
    try {
        console.log('\n🔍 === ทดสอบโมเดล ===\n');

        // Import โมเดล
        const Lottery = require('../models/Lottery');
        const LotteryCategory = require('../models/LotteryCategory');
        const LotteryPeriod = require('../models/LotteryPeriod');

        console.log('✅ โมเดลถูก import สำเร็จ');

        // ทดสอบการดึงข้อมูลจาก Lottery
        console.log('\n📋 === ทดสอบ Lottery Model ===');
        const lotteries = await Lottery.find().limit(3);
        console.log(`พบข้อมูล Lottery: ${lotteries.length} รายการ`);
        if (lotteries.length > 0) {
            console.log('ตัวอย่างข้อมูล:', JSON.stringify(lotteries[0], null, 2));
        }

        // ทดสอบการดึงข้อมูลจาก LotteryCategory
        console.log('\n📋 === ทดสอบ LotteryCategory Model ===');
        const categories = await LotteryCategory.find().limit(3);
        console.log(`พบข้อมูล LotteryCategory: ${categories.length} รายการ`);
        if (categories.length > 0) {
            console.log('ตัวอย่างข้อมูล:', JSON.stringify(categories[0], null, 2));
        }

        // ทดสอบการดึงข้อมูลจาก LotteryPeriod
        console.log('\n📋 === ทดสอบ LotteryPeriod Model ===');
        const periods = await LotteryPeriod.find().limit(3);
        console.log(`พบข้อมูล LotteryPeriod: ${periods.length} รายการ`);
        if (periods.length > 0) {
            console.log('ตัวอย่างข้อมูล:', JSON.stringify(periods[0], null, 2));
        }

        console.log('\n✅ การทดสอบโมเดลสำเร็จ!');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการทดสอบโมเดล:', error.message);
        console.error('Stack trace:', error.stack);
    }
};

// ฟังก์ชันสำหรับปิดการเชื่อมต่อ
const disconnectDB = async () => {
    try {
        await mongoose.disconnect();
        console.log('\n✅ ปิดการเชื่อมต่อฐานข้อมูลสำเร็จ');
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการปิดการเชื่อมต่อ:', error.message);
    }
};

// ฟังก์ชันหลัก
const main = async () => {
    try {
        await connectDB();
        await testModels();
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
    } finally {
        await disconnectDB();
    }
};

// เรียกใช้ฟังก์ชันหลัก
if (require.main === module) {
    main();
}

module.exports = {
    connectDB,
    testModels,
    disconnectDB
}; 