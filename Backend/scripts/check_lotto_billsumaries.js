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

// LottoBillsumaries Schema
const LottoBillsumariesSchema = new mongoose.Schema({
    lottoPeriodId: mongoose.Schema.Types.ObjectId,
    lottobills: [{
        _id: mongoose.Schema.Types.ObjectId,
        betResult: String,
        betRefund: Number,
        status: String,
    }]
}, { collection: 'lotto_billsumaries' });

const LottoBillsumaries = mongoose.model('LottoBillsumaries', LottoBillsumariesSchema);

async function checkLottoBillsumaries() {
    try {
        await connectDB();

        const targetLottoPeriodId = '689424a0bb041398698e588d';
        console.log(`🔍 ตรวจสอบ lottoPeriodId: ${targetLottoPeriodId}`);

        // 1. ตรวจสอบว่ามี document นี้หรือไม่
        const summaryDoc = await LottoBillsumaries.findOne({
            lottoPeriodId: new mongoose.Types.ObjectId(targetLottoPeriodId)
        });

        if (!summaryDoc) {
            console.log("❌ ไม่พบ document ที่มี lottoPeriodId นี้");

            // ตรวจสอบ documents ทั้งหมดที่มี
            const allDocs = await LottoBillsumaries.find({});
            console.log(`\n📋 Documents ทั้งหมดใน lotto_billsumaries: ${allDocs.length} รายการ`);

            allDocs.forEach((doc, index) => {
                console.log(`${index + 1}. _id: ${doc._id}`);
                console.log(`   lottoPeriodId: ${doc.lottoPeriodId}`);
                console.log(`   จำนวน lottobills: ${doc.lottobills?.length || 0}`);
            });

            return;
        }

        console.log("✅ พบ document:");
        console.log("   - _id:", summaryDoc._id);
        console.log("   - lottoPeriodId:", summaryDoc.lottoPeriodId);
        console.log("   - จำนวน lottobills:", summaryDoc.lottobills?.length || 0);

        // 2. ตรวจสอบ lottobills array
        if (summaryDoc.lottobills && summaryDoc.lottobills.length > 0) {
            console.log("\n📋 รายละเอียด lottobills:");
            summaryDoc.lottobills.forEach((bill, index) => {
                console.log(`   ${index + 1}. _id: ${bill._id}`);
                console.log(`      status: ${bill.status || 'ไม่ระบุ'}`);
                console.log(`      betResult: ${bill.betResult || 'ไม่ระบุ'}`);
                console.log(`      betRefund: ${bill.betRefund || 'ไม่ระบุ'}`);
                console.log("");
            });

            // 3. ตรวจสอบว่ามี bills ที่ status ไม่ใช่ 'closed' หรือไม่
            const nonClosedBills = summaryDoc.lottobills.filter(bill =>
                bill.status !== 'closed'
            );

            console.log(`⚠️ พบ bills ที่ status ไม่ใช่ 'closed': ${nonClosedBills.length} รายการ`);

            if (nonClosedBills.length > 0) {
                console.log("รายการที่ต้องอัพเดท:");
                nonClosedBills.forEach((bill, index) => {
                    console.log(`   ${index + 1}. _id: ${bill._id}, status: ${bill.status || 'ไม่ระบุ'}`);
                });

                // 4. ทดสอบการอัพเดท
                console.log("\n🧪 ทดสอบการอัพเดท...");

                // เลือก bill แรกที่ยังไม่ใช่ 'closed'
                const testBill = nonClosedBills[0];
                if (testBill) {
                    console.log(`ทดสอบอัพเดท bill: ${testBill._id}`);

                    const updateResult = await LottoBillsumaries.updateOne(
                        { lottoPeriodId: new mongoose.Types.ObjectId(targetLottoPeriodId) },
                        {
                            $set: {
                                "lottobills.$[r].betResult": "test_result",
                                "lottobills.$[r].betRefund": 100,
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
                    const updatedDoc = await LottoBillsumaries.findOne({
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

        } else {
            console.log("❌ ไม่มี lottobills ใน document นี้");
        }

    } catch (error) {
        console.error("❌ เกิดข้อผิดพลาด:", error);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 ปิดการเชื่อมต่อฐานข้อมูล");
    }
}

// รันสคริปต์
checkLottoBillsumaries(); 