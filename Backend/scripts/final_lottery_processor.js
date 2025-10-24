const mongoose = require('mongoose');
const moment = require('moment-timezone');
const fs = require('fs');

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

/**
 * ฟังก์ชันหลักสำหรับประมวลผลผลหวย
 * @param {string} date - วันที่ที่ต้องการประมวลผล (YYYY-MM-DD) ถ้าไม่ระบุจะใช้วันนี้
 * @returns {Array} ผลลัพธ์การประมวลผล
 */
const processLotteryResults = async (date = null) => {
    try {
        const targetDate = date || moment().tz('Asia/Bangkok').format('YYYY-MM-DD');
        console.log(`เริ่มต้นประมวลผลผลหวยสำหรับวันที่: ${targetDate}`);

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

        // 2. ค้นหา lotto_periods ที่มี lottoId ตรงกับ array และ day_round เป็นวันที่กำหนด และ status เป็น closed
        const closedPeriods = await LotteryPeriod.find({
            lottoId: { $in: lottoIds },
            day_rounds: targetDate,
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
        const timestamp = moment().format('YYYY-MM-DD_HH-mm-ss');
        const filename = `lottery_results_${targetDate}_${timestamp}.json`;

        fs.writeFileSync(filename, JSON.stringify(results, null, 2));
        console.log(`\nบันทึกผลลัพธ์ลงไฟล์: ${filename}`);

        // 5. สรุปผลลัพธ์
        console.log('\n=== สรุปผลการประมวลผล ===');
        console.log(`วันที่ประมวลผล: ${targetDate}`);
        console.log(`จำนวน lottery categories: ${categories.length}`);
        console.log(`จำนวน lottery IDs ที่ใช้: ${lottoIds.length}`);
        console.log(`จำนวน periods ที่ปิดแล้ว: ${closedPeriods.length}`);
        console.log(`จำนวนผลลัพธ์ที่บันทึก: ${results.length}`);

        return {
            results,
            filename,
            summary: {
                date: targetDate,
                categories: categories.length,
                lotteryIds: lottoIds.length,
                closedPeriods: closedPeriods.length,
                resultsCount: results.length
            }
        };

    } catch (error) {
        console.error('เกิดข้อผิดพลาดในการประมวลผล:', error);
        throw error;
    }
};

/**
 * ฟังก์ชันสำหรับทดสอบข้อมูล
 */
const testLotteryData = async () => {
    try {
        console.log('=== เริ่มต้นทดสอบข้อมูล ===');

        // 1. ตรวจสอบ lotto_categories
        console.log('\n1. ตรวจสอบ lotto_categories:');
        const categories = await LotteryCategory.find({});
        console.log(`พบ categories ทั้งหมด: ${categories.length} รายการ`);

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

        // ถ้าไม่พบ lottery IDs จาก categories ให้ดึงทั้งหมดจาก lottos collection
        if (lottoIds.length === 0) {
            const allLottos = await Lottery.find({});
            lottoIds.push(...allLottos.map(lotto => lotto._id));
        }

        console.log(`\n2. สร้าง lottery IDs array:`);
        console.log(`จำนวน lottery IDs: ${lottoIds.length}`);

        // 3. ตรวจสอบ lotto_periods สำหรับวันนี้
        const today = moment().tz('Asia/Bangkok').format('YYYY-MM-DD');
        console.log(`\n3. ตรวจสอบ lotto_periods สำหรับวันที่: ${today}`);

        const todayPeriods = await LotteryPeriod.find({
            day_rounds: today
        }).populate('lottoId');

        console.log(`พบ periods สำหรับวันนี้: ${todayPeriods.length} รายการ`);

        // 4. ตรวจสอบ periods ที่ปิดแล้ว
        console.log(`\n4. ตรวจสอบ periods ที่ปิดแล้ว (status: closed):`);
        const closedPeriods = await LotteryPeriod.find({
            lottoId: { $in: lottoIds },
            day_rounds: today,
            status: 'closed'
        }).populate('lottoId');

        console.log(`พบ periods ที่ปิดแล้ว: ${closedPeriods.length} รายการ`);

        // 5. ตรวจสอบ lottos ทั้งหมด
        console.log(`\n5. ตรวจสอบ lottos ทั้งหมด:`);
        const allLottos = await Lottery.find({});
        console.log(`พบ lottos ทั้งหมด: ${allLottos.length} รายการ`);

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

/**
 * ฟังก์ชันหลักสำหรับรันการประมวลผล
 */
const main = async () => {
    try {
        // เชื่อมต่อฐานข้อมูล
        await connectDB();

        // รับ argument จาก command line
        const mode = process.argv[2] || 'process';
        const date = process.argv[3] || null;

        console.log('=== ระบบประมวลผลผลหวย ===');
        console.log(`โหมดการทำงาน: ${mode}`);
        if (date) {
            console.log(`วันที่ที่กำหนด: ${date}`);
        }

        if (mode === 'test') {
            // โหมดทดสอบ - ตรวจสอบข้อมูลก่อน
            console.log('\nเริ่มต้นทดสอบข้อมูล...');
            await testLotteryData();
        } else if (mode === 'process') {
            // โหมดประมวลผล - ดำเนินการประมวลผลจริง
            console.log('\nเริ่มต้นประมวลผลผลหวย...');
            const result = await processLotteryResults(date);

            if (result.results && result.results.length > 0) {
                console.log('\n=== ผลลัพธ์การประมวลผล ===');
                result.results.forEach((item, index) => {
                    console.log(`\nผลหวยที่ ${index + 1}:`);
                    console.log(`  Lottery: ${JSON.stringify(item.lottoName)}`);
                    console.log(`  Round: ${item.round}`);
                    console.log(`  Status: ${item.status}`);
                    console.log(`  Day Round: ${item.dayRound}`);
                    console.log(`  Result: ${JSON.stringify(item.result)}`);
                });
            } else {
                console.log('\nไม่พบผลหวยที่ปิดแล้วสำหรับวันที่ที่กำหนด');
            }
        } else {
            console.log('โหมดไม่ถูกต้อง กรุณาใช้ "test" หรือ "process"');
            console.log('ตัวอย่างการใช้งาน:');
            console.log('  node final_lottery_processor.js test');
            console.log('  node final_lottery_processor.js process');
            console.log('  node final_lottery_processor.js process 2025-08-07');
            return;
        }

        console.log('\nการทำงานเสร็จสิ้น!');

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

module.exports = {
    connectDB,
    processLotteryResults,
    testLotteryData
}; 