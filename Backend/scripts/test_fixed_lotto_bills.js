const mongoose = require('mongoose');

// Database connection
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

// LotteryBillSummary Schema
const LotteryBillSummarySchema = new mongoose.Schema({
    lottoPeriodId: mongoose.Schema.Types.ObjectId,
    lottobills: [{
        _id: mongoose.Schema.Types.ObjectId,
        betResult: Number,
        betRefund: Number,
        status: String,
    }]
}, { collection: 'lotto_billsumaries' });

const LotteryBillSummary = mongoose.model('LotteryBillSummary', LotteryBillSummarySchema);

async function testFixedLottoBills() {
    try {
        await connectDB();

        const targetLottoPeriodId = '689424a0bb041398698e588d';
        console.log(`🔍 ทดสอบการอัพเดท lottoPeriodId: ${targetLottoPeriodId}`);

        // 1. ตรวจสอบ document ก่อน
        const summaryDoc = await LotteryBillSummary.findOne({
            lottoPeriodId: new mongoose.Types.ObjectId(targetLottoPeriodId)
        });

        if (!summaryDoc) {
            console.log("❌ ไม่พบ document ที่มี lottoPeriodId นี้");
            return;
        }

        console.log("✅ พบ document:");
        console.log("   - _id:", summaryDoc._id);
        console.log("   - lottoPeriodId:", summaryDoc.lottoPeriodId);
        console.log("   - จำนวน lottobills:", summaryDoc.lottobills?.length || 0);

        // 2. ตรวจสอบ lottobills ที่ยังไม่ใช่ 'closed'
        const nonClosedBills = summaryDoc.lottobills.filter(bill =>
            bill.status !== 'closed'
        );

        console.log(`\n📋 พบ bills ที่ status ไม่ใช่ 'closed': ${nonClosedBills.length} รายการ`);

        if (nonClosedBills.length === 0) {
            console.log("✅ ทุก bills มี status เป็น 'closed' แล้ว");

            // ทดสอบการอัพเดท bill ที่มีอยู่แล้ว
            const testBill = summaryDoc.lottobills[0];
            if (testBill) {
                console.log(`\n🧪 ทดสอบการอัพเดท bill ที่มีอยู่: ${testBill._id}`);

                const updateResult = await LotteryBillSummary.updateOne(
                    { lottoPeriodId: new mongoose.Types.ObjectId(targetLottoPeriodId) },
                    {
                        $set: {
                            "lottobills.$[r].betResult": 1,
                            "lottobills.$[r].betRefund": 1000,
                            "lottobills.$[r].status": "closed",
                        },
                    },
                    {
                        arrayFilters: [{ "r._id": new mongoose.Types.ObjectId(testBill._id) }],
                    }
                );

                console.log("ผลการอัพเดท:", updateResult);

                if (updateResult.modifiedCount > 0) {
                    console.log("✅ อัพเดทสำเร็จ!");
                } else if (updateResult.matchedCount > 0) {
                    console.log("⚠️ พบข้อมูลแต่ไม่มีการเปลี่ยนแปลง (อาจเป็นเพราะข้อมูลเหมือนเดิม)");
                } else {
                    console.log("❌ ไม่พบข้อมูลที่ต้องการอัพเดท");
                }
            }
        } else {
            console.log("รายการที่ต้องอัพเดท:");
            nonClosedBills.forEach((bill, index) => {
                console.log(`   ${index + 1}. _id: ${bill._id}, status: ${bill.status || 'ไม่ระบุ'}`);
            });

            // ทดสอบการอัพเดท bill แรกที่ยังไม่ใช่ 'closed'
            const testBill = nonClosedBills[0];
            if (testBill) {
                console.log(`\n🧪 ทดสอบการอัพเดท bill: ${testBill._id}`);

                const updateResult = await LotteryBillSummary.updateOne(
                    { lottoPeriodId: new mongoose.Types.ObjectId(targetLottoPeriodId) },
                    {
                        $set: {
                            "lottobills.$[r].betResult": 1,
                            "lottobills.$[r].betRefund": 1000,
                            "lottobills.$[r].status": "closed",
                        },
                    },
                    {
                        arrayFilters: [{ "r._id": new mongoose.Types.ObjectId(testBill._id) }],
                    }
                );

                console.log("ผลการอัพเดท:", updateResult);

                if (updateResult.modifiedCount > 0) {
                    console.log("✅ อัพเดทสำเร็จ!");
                } else if (updateResult.matchedCount > 0) {
                    console.log("⚠️ พบข้อมูลแต่ไม่มีการเปลี่ยนแปลง");
                } else {
                    console.log("❌ ไม่พบข้อมูลที่ต้องการอัพเดท");
                }

                // ตรวจสอบผลลัพธ์หลังอัพเดท
                const updatedDoc = await LotteryBillSummary.findOne({
                    lottoPeriodId: new mongoose.Types.ObjectId(targetLottoPeriodId)
                });

                const updatedBill = updatedDoc.lottobills.find(bill =>
                    bill._id.toString() === testBill._id.toString()
                );

                console.log("ผลลัพธ์หลังอัพเดท:");
                console.log("   status:", updatedBill?.status);
                console.log("   betResult:", updatedBill?.betResult);
                console.log("   betRefund:", updatedBill?.betRefund);
            }
        }

    } catch (error) {
        console.error("❌ เกิดข้อผิดพลาด:", error);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 ปิดการเชื่อมต่อฐานข้อมูล");
    }
}

// รันสคริปต์
testFixedLottoBills(); 