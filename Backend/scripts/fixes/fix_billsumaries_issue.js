const mongoose = require('mongoose');
const LotteryBill = require('../../models/LotteryBill');
const LotteryBillSummary = require('../../models/LotteryBillSummary');
const LotteryPeriod = require('../../models/LotteryPeriod');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017', {
    'dbName': 'mglotto'
});

const db = mongoose.connection;

db.once('open', async () => {
    console.log('🔧 เริ่มแก้ไขปัญหาการบันทึกข้อมูลใน lotto_billsumaries...\n');

    try {
        // 1. หา bills ที่ไม่มีใน summary
        const allBills = await LotteryBill.find({}).sort({ createdAt: -1 });
        console.log(`📊 จำนวน bills ทั้งหมด: ${allBills.length}`);

        const billsByPeriod = {};
        allBills.forEach(bill => {
            if (!billsByPeriod[bill.lottoPeriodId]) {
                billsByPeriod[bill.lottoPeriodId] = [];
            }
            billsByPeriod[bill.lottoPeriodId].push(bill);
        });

        console.log(`📊 จำนวน periods ที่มี bills: ${Object.keys(billsByPeriod).length}`);

        // 2. ตรวจสอบและแก้ไขแต่ละ period
        for (const [periodId, bills] of Object.entries(billsByPeriod)) {
            console.log(`\n🔍 ตรวจสอบ period: ${periodId}`);

            // หา period info
            const period = await LotteryPeriod.findById(periodId);
            if (!period) {
                console.log(`❌ ไม่พบ period: ${periodId}`);
                continue;
            }

            // ตรวจสอบ summary
            let summary = await LotteryBillSummary.findOne({ lottoPeriodId: periodId });

            if (!summary) {
                console.log(`📝 สร้าง summary ใหม่สำหรับ period: ${periodId}`);
                summary = new LotteryBillSummary({
                    lottoPeriodId: periodId,
                    lottoId: period.lottoId,
                    name: period.name,
                    status: "open",
                    lottobills: []
                });
            }

            // ตรวจสอบ bills ที่หายไป
            const existingBillIds = summary.lottobills.map(bill => bill.lottoBillId.toString());
            const missingBills = bills.filter(bill => !existingBillIds.includes(bill._id.toString()));

            if (missingBills.length > 0) {
                console.log(`🔧 เพิ่ม bills ที่หายไป: ${missingBills.length} รายการ`);

                for (const bill of missingBills) {
                    console.log(`  เพิ่ม bill: ${bill._id} (${bill.betTotal} บาท)`);

                    // สร้าง lottobill object สำหรับ summary
                    const lottobill = {
                        lottoBillId: bill._id,
                        buyer: bill.buyer,
                        betTotal: bill.betTotal,
                        betResult: bill.betResult || 0,
                        betDiscount: bill.betDiscount || 0,
                        betRefund: bill.betRefund || 0,
                        status: bill.status || "open",
                        createdAt: bill.createdAt,
                        note: bill.note || "",
                        detail: [] // ข้อมูล detail จะต้องสร้างแยก
                    };

                    summary.lottobills.push(lottobill);
                }

                // บันทึก summary
                await summary.save();
                console.log(`✅ บันทึก summary สำเร็จ`);
            } else {
                console.log(`✅ ไม่มี bills ที่หายไป`);
            }
        }

        console.log('\n🎉 แก้ไขปัญหาเสร็จสิ้น!');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        mongoose.connection.close();
    }
}); 