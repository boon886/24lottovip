const mongoose = require('mongoose');
const moment = require('moment-timezone');

// ใช้การเชื่อมต่อฐานข้อมูลจาก database.js
const connectDB = async () => {
    try {
        const nows = new Date();
        await mongoose.connect(
            "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
            { 'dbName': 'mglotto' }
        );
        console.log("MongoDB connected!-->" + nows);
    } catch (err) {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    }
};

// Import models
const LotteryCategory = require('../models/LotteryCategory');
const LotteryPeriod = require('../models/LotteryPeriod');
const Lottery = require('../models/Lottery');

const testLotteryData = async () => {
    try {
        console.log('=== เริ่มต้นทดสอบข้อมูล ===');

        // 1. ตรวจสอบ lotto_categories
        console.log('\n1. ตรวจสอบ lotto_categories:');
        const categories = await LotteryCategory.find({});
        console.log(`พบ categories ทั้งหมด: ${categories.length} รายการ`);

        categories.forEach((category, index) => {
            console.log(`Category ${index + 1}: ${category.name?.th || category.name?.en || 'ไม่มีชื่อ'}`);
            console.log(`  จำนวน items: ${category.items?.length || 0}`);
            if (category.items && category.items.length > 0) {
                category.items.forEach((item, itemIndex) => {
                    console.log(`    Item ${itemIndex + 1}: ${item.name?.th || item.name?.en || 'ไม่มีชื่อ'} (ID: ${item._id})`);
                });
            }
        });

        // 2. สร้าง array ของ lottery IDs
        const lottoIds = [];
        categories.forEach(category => {
            if (category.items && category.items.length > 0) {
                category.items.forEach(item => {
                    if (item._id) {
                        lottoIds.push(item._id);
                    }
                });
            }
        });

        console.log(`\n2. สร้าง lottery IDs array:`);
        console.log(`จำนวน lottery IDs: ${lottoIds.length}`);
        console.log('Lottery IDs:', lottoIds);

        // 3. ตรวจสอบ lotto_periods สำหรับวันนี้
        const today = moment().tz('Asia/Bangkok').format('YYYY-MM-DD');
        console.log(`\n3. ตรวจสอบ lotto_periods สำหรับวันที่: ${today}`);

        const todayPeriods = await LotteryPeriod.find({
            day_rounds: today
        }).populate('lottoId');

        console.log(`พบ periods สำหรับวันนี้: ${todayPeriods.length} รายการ`);

        todayPeriods.forEach((period, index) => {
            console.log(`Period ${index + 1}:`);
            console.log(`  Lotto: ${period.lottoId?.name || 'ไม่มีชื่อ'}`);
            console.log(`  Round: ${period.round}`);
            console.log(`  Status: ${period.status}`);
            console.log(`  Day Round: ${period.day_rounds}`);
            console.log(`  Result: ${JSON.stringify(period.result || {})}`);
        });

        // 4. ตรวจสอบ periods ที่ปิดแล้ว
        console.log(`\n4. ตรวจสอบ periods ที่ปิดแล้ว (status: closed):`);
        const closedPeriods = await LotteryPeriod.find({
            lottoId: { $in: lottoIds },
            day_rounds: today,
            status: 'closed'
        }).populate('lottoId');

        console.log(`พบ periods ที่ปิดแล้ว: ${closedPeriods.length} รายการ`);

        closedPeriods.forEach((period, index) => {
            console.log(`Closed Period ${index + 1}:`);
            console.log(`  Lotto: ${period.lottoId?.name || 'ไม่มีชื่อ'}`);
            console.log(`  Round: ${period.round}`);
            console.log(`  Status: ${period.status}`);
            console.log(`  Day Round: ${period.day_rounds}`);
            console.log(`  Result: ${JSON.stringify(period.result || {})}`);
        });

        // 5. ตรวจสอบ lottos ทั้งหมด
        console.log(`\n5. ตรวจสอบ lottos ทั้งหมด:`);
        const allLottos = await Lottery.find({});
        console.log(`พบ lottos ทั้งหมด: ${allLottos.length} รายการ`);

        allLottos.forEach((lotto, index) => {
            console.log(`Lotto ${index + 1}: ${JSON.stringify(lotto.name)} (ID: ${lotto._id})`);
        });

        // 6. สรุปผลการทดสอบ
        console.log('\n=== สรุปผลการทดสอบ ===');
        console.log(`จำนวน categories: ${categories.length}`);
        console.log(`จำนวน lottery IDs ที่ได้จาก categories: ${lottoIds.length}`);
        console.log(`จำนวน periods สำหรับวันนี้: ${todayPeriods.length}`);
        console.log(`จำนวน periods ที่ปิดแล้ว: ${closedPeriods.length}`);
        console.log(`จำนวน lottos ทั้งหมด: ${allLottos.length}`);

        return {
            categories: categories.length,
            lottoIds: lottoIds.length,
            todayPeriods: todayPeriods.length,
            closedPeriods: closedPeriods.length,
            allLottos: allLottos.length
        };

    } catch (error) {
        console.error('เกิดข้อผิดพลาดในการทดสอบ:', error);
        throw error;
    }
};

const main = async () => {
    try {
        // เชื่อมต่อฐานข้อมูล
        await connectDB();

        // ทดสอบข้อมูล
        const results = await testLotteryData();

        console.log('\nการทดสอบเสร็จสิ้น!');

        // ปิดการเชื่อมต่อฐานข้อมูล
        await mongoose.connection.close();
        console.log('ปิดการเชื่อมต่อฐานข้อมูลแล้ว');

    } catch (error) {
        console.error('เกิดข้อผิดพลาด:', error);
        process.exit(1);
    }
};

// เรียกใช้ main function
if (require.main === module) {
    main();
}

module.exports = { connectDB, testLotteryData }; 