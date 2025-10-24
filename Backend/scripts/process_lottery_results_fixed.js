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

const processLotteryResults = async () => {
    try {
        console.log('เริ่มต้นประมวลผลผลหวย...');

        // 1. ดึงข้อมูลจาก lotto_categories และสร้าง array ของ lottos._id
        const categories = await LotteryCategory.find({});
        let lottoIds = [];

        console.log(`พบ categories ทั้งหมด: ${categories.length} รายการ`);

        // ตรวจสอบและดึง lottery IDs จาก categories
        categories.forEach((category, index) => {
            console.log(`Category ${index + 1}: ${category.name?.th || category.name?.en || 'ไม่มีชื่อ'}`);
            if (category.items && category.items.length > 0) {
                category.items.forEach((item, itemIndex) => {
                    if (item._id) {
                        lottoIds.push(item._id);
                        console.log(`  Item ${itemIndex + 1}: ${item.name?.th || item.name?.en || 'ไม่มีชื่อ'} (ID: ${item._id})`);
                    } else {
                        console.log(`  Item ${itemIndex + 1}: ไม่มี ID`);
                    }
                });
            }
        });

        // ถ้าไม่พบ lottery IDs จาก categories ให้ดึงทั้งหมดจาก lottos collection
        if (lottoIds.length === 0) {
            console.log('\nไม่พบ lottery IDs จาก categories กำลังดึงทั้งหมดจาก lottos collection...');
            const allLottos = await Lottery.find({});
            lottoIds = allLottos.map(lotto => lotto._id);
            console.log(`ดึง lottery IDs ทั้งหมด: ${lottoIds.length} รายการ`);
        }

        console.log(`\nจำนวน lottery IDs ที่จะใช้ค้นหา: ${lottoIds.length}`);
        console.log('Lottery IDs:', lottoIds);

        // 2. ค้นหา lotto_periods ที่มี lottoId ตรงกับ array และ day_round เป็นวันนี้ และ status เป็น closed
        const today = moment().tz('Asia/Bangkok').format('YYYY-MM-DD');
        console.log(`\nวันที่ปัจจุบัน: ${today}`);

        const closedPeriods = await LotteryPeriod.find({
            lottoId: { $in: lottoIds },
            day_rounds: today,
            status: 'closed'
        }).populate('lottoId');

        console.log(`พบ periods ที่ปิดแล้ว: ${closedPeriods.length} รายการ`);

        // 3. แสดงผลลัพธ์และบันทึกข้อมูล
        const results = [];

        closedPeriods.forEach((period, index) => {
            const result = {
                periodId: period._id,
                lottoId: period.lottoId._id,
                lottoName: period.lottoId.name,
                round: period.round,
                status: period.status,
                dayRound: period.day_rounds,
                result: period.result || {},
                openAt: period.openAt,
                closeAt: period.closeAt
            };

            results.push(result);
            console.log(`\nผลหวยที่ ${index + 1}:`);
            console.log(`  Lottery: ${JSON.stringify(result.lottoName)}`);
            console.log(`  Round: ${result.round}`);
            console.log(`  Status: ${result.status}`);
            console.log(`  Day Round: ${result.dayRound}`);
            console.log(`  Result: ${JSON.stringify(result.result)}`);
        });

        // 4. บันทึกผลลัพธ์ลงไฟล์
        const fs = require('fs');
        const timestamp = moment().format('YYYY-MM-DD_HH-mm-ss');
        const filename = `lottery_results_${timestamp}.json`;

        fs.writeFileSync(filename, JSON.stringify(results, null, 2));
        console.log(`\nบันทึกผลลัพธ์ลงไฟล์: ${filename}`);

        // 5. สรุปผลลัพธ์
        console.log('\n=== สรุปผลการประมวลผล ===');
        console.log(`จำนวน lottery categories: ${categories.length}`);
        console.log(`จำนวน lottery IDs ที่ใช้: ${lottoIds.length}`);
        console.log(`จำนวน periods ที่ปิดแล้ว: ${closedPeriods.length}`);
        console.log(`จำนวนผลลัพธ์ที่บันทึก: ${results.length}`);

        return results;

    } catch (error) {
        console.error('เกิดข้อผิดพลาดในการประมวลผล:', error);
        throw error;
    }
};

const main = async () => {
    try {
        // เชื่อมต่อฐานข้อมูล
        await connectDB();

        // ประมวลผลผลหวย
        const results = await processLotteryResults();

        console.log('\nประมวลผลเสร็จสิ้น!');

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

module.exports = { connectDB, processLotteryResults }; 