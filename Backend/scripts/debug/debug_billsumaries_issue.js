const mongoose = require('mongoose');
const LotteryBill = require('./models/LotteryBill');
const LotteryBillSummary = require('./models/LotteryBillSummary');
const LotteryPeriod = require('./models/LotteryPeriod');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

db.once('open', async () => {
    console.log('🔍 เริ่มตรวจสอบปัญหาการบันทึกข้อมูลใน lotto_billsumaries...\n');

    try {
        // 1. ตรวจสอบ betId ที่มีปัญหา
        const betId = '68687f50de153f9914853e1c';
        console.log(`🔍 ตรวจสอบ betId: ${betId}`);

        // ตรวจสอบใน lotto_bills
        const lotteryBill = await LotteryBill.findById(betId);
        if (!lotteryBill) {
            console.log('❌ ไม่พบข้อมูลใน lotto_bills');
            return;
        }

        console.log('✅ พบข้อมูลใน lotto_bills:');
        console.log('  lottoPeriodId:', lotteryBill.lottoPeriodId);
        console.log('  lottoId:', lotteryBill.lottoId);
        console.log('  buyer:', lotteryBill.buyer);
        console.log('  betTotal:', lotteryBill.betTotal);
        console.log('  status:', lotteryBill.status);
        console.log('  createdAt:', lotteryBill.createdAt);

        // 2. ตรวจสอบ LotteryPeriod
        const period = await LotteryPeriod.findById(lotteryBill.lottoPeriodId);
        if (!period) {
            console.log('\n❌ ไม่พบ LotteryPeriod ที่เกี่ยวข้อง');
            console.log('  lottoPeriodId:', lotteryBill.lottoPeriodId);
            return;
        }

        console.log('\n✅ พบ LotteryPeriod:');
        console.log('  name:', period.name);
        console.log('  lottoId:', period.lottoId);
        console.log('  status:', period.status);

        // 3. ตรวจสอบใน lotto_billsumaries
        const billSummary = await LotteryBillSummary.findOne({
            lottoPeriodId: lotteryBill.lottoPeriodId
        });

        if (!billSummary) {
            console.log('\n❌ ไม่พบข้อมูลใน lotto_billsumaries');
            console.log('  lottoPeriodId:', lotteryBill.lottoPeriodId);

            // ตรวจสอบว่ามี summary อื่นๆ หรือไม่
            const allSummaries = await LotteryBillSummary.find({});
            console.log('\n📊 สรุปข้อมูล lotto_billsumaries ทั้งหมด:');
            console.log('  จำนวน records:', allSummaries.length);

            if (allSummaries.length > 0) {
                console.log('  Records ที่มีอยู่:');
                allSummaries.forEach((summary, index) => {
                    console.log(`    ${index + 1}. lottoPeriodId: ${summary.lottoPeriodId}, status: ${summary.status}, bills: ${summary.lottobills.length}`);
                });
            }

            return;
        }

        console.log('\n✅ พบข้อมูลใน lotto_billsumaries:');
        console.log('  lottoPeriodId:', billSummary.lottoPeriodId);
        console.log('  lottoId:', billSummary.lottoId);
        console.log('  status:', billSummary.status);
        console.log('  จำนวน lottobills:', billSummary.lottobills.length);

        // ตรวจสอบว่ามี betId นี้ใน lottobills หรือไม่
        const foundBill = billSummary.lottobills.find(bill =>
            bill.lottoBillId && bill.lottoBillId.toString() === betId
        );

        if (!foundBill) {
            console.log('\n❌ ไม่พบ betId ใน lottobills array');
            console.log('  betId ที่ค้นหา:', betId);
            console.log('  betIds ที่มีอยู่:', billSummary.lottobills.map(bill => bill.lottoBillId));

            // แสดงข้อมูล lottobills ที่มีอยู่
            console.log('\n📋 ข้อมูล lottobills ที่มีอยู่:');
            billSummary.lottobills.forEach((bill, index) => {
                console.log(`  ${index + 1}. lottoBillId: ${bill.lottoBillId}, buyer: ${bill.buyer}, betTotal: ${bill.betTotal}`);
            });
        } else {
            console.log('\n✅ พบ betId ใน lottobills array');
            console.log('  lottoBillId:', foundBill.lottoBillId);
            console.log('  buyer:', foundBill.buyer);
            console.log('  betTotal:', foundBill.betTotal);
            console.log('  status:', foundBill.status);
        }

        // 4. ตรวจสอบ bills ที่ไม่มีใน summary
        console.log('\n🔍 ตรวจสอบ bills ที่ไม่มีใน summary...');

        const allBills = await LotteryBill.find({
            lottoPeriodId: lotteryBill.lottoPeriodId
        }).sort({ createdAt: -1 });

        console.log(`\n📊 จำนวน bills ทั้งหมดใน period ${lotteryBill.lottoPeriodId}: ${allBills.length}`);

        const missingBills = [];
        allBills.forEach(bill => {
            const found = billSummary.lottobills.find(summaryBill =>
                summaryBill.lottoBillId && summaryBill.lottoBillId.toString() === bill._id.toString()
            );
            if (!found) {
                missingBills.push(bill);
            }
        });

        if (missingBills.length > 0) {
            console.log(`\n❌ พบ bills ที่ไม่มีใน summary: ${missingBills.length} รายการ`);
            missingBills.forEach((bill, index) => {
                console.log(`  ${index + 1}. betId: ${bill._id}, buyer: ${bill.buyer}, betTotal: ${bill.betTotal}, createdAt: ${bill.createdAt}`);
            });
        } else {
            console.log('\n✅ ไม่พบ bills ที่หายไป');
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        mongoose.connection.close();
    }
}); 