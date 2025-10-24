const mongoose = require('mongoose');
const { Types } = require('mongoose');

// เชื่อมต่อฐานข้อมูล
mongoose.connect(
  "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
  { 'dbName': 'mglotto' }
);

// โมเดล
const LotteryPeriod = require('../../models/LotteryPeriod');

async function testDailyLottery() {
  try {
    console.log('=== ทดสอบการค้นหาหวยรายวัน ===');

    const idty = '679c43ef092ce867fdf2aedf';
    const dmy = '2025-08-05';

    console.log(`idty: ${idty}`);
    console.log(`dmy: ${dmy}`);

    // ตรวจสอบ ObjectId
    if (!Types.ObjectId.isValid(idty)) {
      console.log('❌ Invalid ObjectId:', idty);
      return;
    }

    const objectId = new Types.ObjectId(idty);
    console.log('✅ Valid ObjectId:', objectId);

    // ตรวจสอบข้อมูลทั้งหมดใน lotto_periods
    console.log('\n=== ข้อมูลทั้งหมดใน lotto_periods ===');
    const allPeriods = await LotteryPeriod.find({}).limit(5);
    console.log(`พบ ${allPeriods.length} รายการ`);

    allPeriods.forEach((period, index) => {
      console.log(`${index + 1}. ID: ${period._id}`);
      console.log(`   lottoId: ${period.lottoId}`);
      console.log(`   day_rounds: ${period.day_rounds}`);
      console.log(`   closeAt: ${period.closeAt}`);
      console.log(`   status: ${period.status}`);
      console.log('---');
    });

    // ค้นหาตาม lottoId
    console.log('\n=== ค้นหาตาม lottoId ===');
    const periodsByLottoId = await LotteryPeriod.find({
      lottoId: objectId
    });
    console.log(`พบ ${periodsByLottoId.length} รายการสำหรับ lottoId: ${objectId}`);

    periodsByLottoId.forEach((period, index) => {
      console.log(`${index + 1}. day_rounds: ${period.day_rounds}, closeAt: ${period.closeAt}`);
    });

    // ค้นหาตาม lottoId และ day_rounds
    console.log('\n=== ค้นหาตาม lottoId และ day_rounds ===');
    const periodsByDate = await LotteryPeriod.find({
      lottoId: objectId,
      day_rounds: dmy
    });
    console.log(`พบ ${periodsByDate.length} รายการสำหรับวันที่ ${dmy}`);

    if (periodsByDate.length > 0) {
      periodsByDate.forEach((period, index) => {
        console.log(`${index + 1}. ID: ${period._id}`);
        console.log(`   day_rounds: ${period.day_rounds}`);
        console.log(`   closeAt: ${period.closeAt}`);
      });
    } else {
      console.log('❌ ไม่พบข้อมูลสำหรับวันที่นี้');

      // ตรวจสอบว่ามีข้อมูลสำหรับ lottoId นี้ในวันที่อื่นหรือไม่
      const otherDates = await LotteryPeriod.find({
        lottoId: objectId
      }).distinct('day_rounds');

      console.log('\nวันที่ที่มีข้อมูลสำหรับ lottoId นี้:');
      otherDates.forEach(date => {
        console.log(`- ${date}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

testDailyLottery(); 