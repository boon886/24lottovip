const mongoose = require('mongoose');
const LotteryBill = require('./models/LotteryBill');
const LotteryBillSummary = require('./models/LotteryBillSummary');
const LotteryPeriod = require('./models/LotteryPeriod');
const User = require('./models/User');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

db.once('open', async () => {
    console.log('🧪 เริ่มทดสอบ betController ที่ปรับปรุงแล้ว...\n');

    try {
        // 1. ตรวจสอบข้อมูลที่มีอยู่
        console.log('📊 ข้อมูลที่มีอยู่:');

        const billsCount = await LotteryBill.countDocuments();
        const summariesCount = await LotteryBillSummary.countDocuments();
        const periodsCount = await LotteryPeriod.countDocuments();
        const usersCount = await User.countDocuments();

        console.log(`  LotteryBill: ${billsCount} รายการ`);
        console.log(`  LotteryBillSummary: ${summariesCount} รายการ`);
        console.log(`  LotteryPeriod: ${periodsCount} รายการ`);
        console.log(`  User: ${usersCount} รายการ`);

        // 2. ตรวจสอบ betId ที่มีปัญหา
        const betId = '68687d7ec81427ce65093e42';
        console.log(`\n🔍 ตรวจสอบ betId: ${betId}`);

        const bill = await LotteryBill.findById(betId);
        if (bill) {
            console.log('✅ พบข้อมูลใน LotteryBill');
            console.log('  lottoPeriodId:', bill.lottoPeriodId);
            console.log('  lottoId:', bill.lottoId);
            console.log('  buyer:', bill.buyer);
            console.log('  betTotal:', bill.betTotal);
            console.log('  status:', bill.status);
            console.log('  createdAt:', bill.createdAt);

            // ตรวจสอบ period
            const period = await LotteryPeriod.findById(bill.lottoPeriodId);
            if (period) {
                console.log('\n✅ พบ LotteryPeriod');
                console.log('  name:', period.name);
                console.log('  lottoId:', period.lottoId);
                console.log('  status:', period.status);

                // ตรวจสอบ summary
                const summary = await LotteryBillSummary.findOne({
                    lottoPeriodId: bill.lottoPeriodId
                });

                if (summary) {
                    console.log('\n✅ พบ LotteryBillSummary');
                    console.log('  lottoPeriodId:', summary.lottoPeriodId);
                    console.log('  lottoId:', summary.lottoId);
                    console.log('  status:', summary.status);
                    console.log('  จำนวน lottobills:', summary.lottobills.length);

                    // ตรวจสอบว่ามี betId นี้หรือไม่
                    const foundBill = summary.lottobills.find(b =>
                        b.lottoBillId && b.lottoBillId.toString() === betId
                    );

                    if (foundBill) {
                        console.log('\n✅ พบ betId ใน LotteryBillSummary');
                        console.log('  lottoBillId:', foundBill.lottoBillId);
                        console.log('  buyer:', foundBill.buyer);
                        console.log('  betTotal:', foundBill.betTotal);
                        console.log('  status:', foundBill.status);
                    } else {
                        console.log('\n❌ ไม่พบ betId ใน LotteryBillSummary');
                        console.log('  betIds ที่มีอยู่:', summary.lottobills.map(b => b.lottoBillId));
                    }
                } else {
                    console.log('\n❌ ไม่พบ LotteryBillSummary');
                }
            } else {
                console.log('\n❌ ไม่พบ LotteryPeriod');
            }
        } else {
            console.log('❌ ไม่พบข้อมูลใน LotteryBill');
        }

        // 3. ตรวจสอบ bills ที่ไม่มีใน summary
        console.log('\n🔍 ตรวจสอบ bills ที่ไม่มีใน summary...');

        const allBills = await LotteryBill.find({}).sort({ createdAt: -1 });
        const allSummaries = await LotteryBillSummary.find({});

        const billsByPeriod = {};
        allBills.forEach(bill => {
            if (!billsByPeriod[bill.lottoPeriodId]) {
                billsByPeriod[bill.lottoPeriodId] = [];
            }
            billsByPeriod[bill.lottoPeriodId].push(bill);
        });

        let totalMissing = 0;
        for (const [periodId, bills] of Object.entries(billsByPeriod)) {
            const summary = allSummaries.find(s => s.lottoPeriodId.toString() === periodId);

            if (!summary) {
                console.log(`❌ ไม่มี summary สำหรับ period: ${periodId} (${bills.length} bills)`);
                totalMissing += bills.length;
                continue;
            }

            const existingBillIds = summary.lottobills.map(b => b.lottoBillId.toString());
            const missingBills = bills.filter(bill => !existingBillIds.includes(bill._id.toString()));

            if (missingBills.length > 0) {
                console.log(`⚠️ Period ${periodId}: หายไป ${missingBills.length} bills จาก ${bills.length} bills`);
                totalMissing += missingBills.length;
            }
        }

        if (totalMissing === 0) {
            console.log('✅ ไม่พบ bills ที่หายไป');
        } else {
            console.log(`\n📊 สรุป: หายไป ${totalMissing} bills จาก ${allBills.length} bills ทั้งหมด`);
        }

        // 4. แสดงข้อมูล periods ที่มีอยู่
        console.log('\n📋 ข้อมูล periods ที่มีอยู่:');
        const periods = await LotteryPeriod.find({}).sort({ createdAt: -1 }).limit(10);
        periods.forEach((period, index) => {
            console.log(`  ${index + 1}. ${period._id} - ${period.name} (${period.status})`);
        });

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        mongoose.connection.close();
    }
}); 