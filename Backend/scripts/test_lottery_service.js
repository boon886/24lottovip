const mongoose = require('mongoose');
const lotteryService = require('../services/lotteryService');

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

// ฟังก์ชันทดสอบ getTodayLotteriesByCategory
const testGetTodayLotteriesByCategory = async () => {
    try {
        console.log('\n🔍 === ทดสอบฟังก์ชัน getTodayLotteriesByCategory ===\n');

        const result = await lotteryService.getTodayLotteriesByCategory();

        console.log('\n📊 === ผลลัพธ์การทดสอบ ===');
        console.log(`จำนวน categories ที่มีข้อมูล: ${result.length}`);

        result.forEach((category, index) => {
            console.log(`\n📋 Category ${index + 1}: ${category.name}`);
            console.log(`  จำนวนหวย: ${category.lottodialy.length}`);

            if (category.lottodialy.length > 0) {
                console.log('  รายการหวย:');
                category.lottodialy.forEach((lottery, lotteryIndex) => {
                    console.log(`    ${lotteryIndex + 1}. ${lottery.lottoName} (${lottery.dmy})`);
                    console.log(`       สถานะ: ${lottery.status}`);
                    console.log(`       เวลาเปิด: ${lottery.open_at}`);
                    console.log(`       เวลาปิด: ${lottery.close_at}`);
                });
            }
        });

        console.log('\n✅ การทดสอบเสร็จสิ้น');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการทดสอบ:', error.message);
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
        await testGetTodayLotteriesByCategory();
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
    testGetTodayLotteriesByCategory,
    disconnectDB
}; 