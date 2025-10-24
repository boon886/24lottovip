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

// Import models
const LotteryBillSummary = require('../models/LotteryBillSummary');
const Lottobill = require('../models/LotteryBill');

async function debugResultController() {
    try {
        await connectDB();

        const targetLottoPeriodId = '689424a0bb041398698e588d';
        console.log(`🔍 ตรวจสอบ LotteryBillSummary สำหรับ lottoPeriodId: ${targetLottoPeriodId}`);

        // ตรวจสอบ LotteryBillSummary
        const lottosumary = await LotteryBillSummary.findOne({
            lottoPeriodId: new mongoose.Types.ObjectId(targetLottoPeriodId)
        });

        if (lottosumary) {
            console.log(`📋 พบ LotteryBillSummary: ${lottosumary._id}`);
            console.log(`📊 จำนวน lottobills: ${lottosumary.lottobills.length}`);

            // ตรวจสอบแต่ละ lottobill
            lottosumary.lottobills.forEach((lsm, index) => {
                console.log(`\n--- Lottobill ที่ ${index + 1} ---`);
                console.log('_id:', lsm._id);
                console.log('lottoBillId:', lsm.lottoBillId);
                console.log('status:', lsm.status);
                console.log('betResult:', lsm.betResult);
                console.log('betRefund:', lsm.betRefund);
                console.log('betTotal:', lsm.betTotal);

                // ตรวจสอบว่า lottoBillId มีอยู่ใน lotto_bills collection หรือไม่
                if (lsm.lottoBillId) {
                    console.log(`🔍 ตรวจสอบ lottoBillId: ${lsm.lottoBillId} ใน lotto_bills collection`);
                }
            });

            // ทดสอบการเรียกใช้ updateLottoBillDirect
            console.log('\n🧪 ทดสอบการเรียกใช้ updateLottoBillDirect...');
            const testLsm = lottosumary.lottobills[0];
            if (testLsm && testLsm.lottoBillId) {
                console.log(`ทดสอบอัพเดท lottoBillId: ${testLsm.lottoBillId}`);

                const updateResult = await Lottobill.updateOne(
                    { _id: testLsm.lottoBillId },
                    {
                        $set: {
                            betResult: 1,
                            betRefund: 10000,
                            status: 'closed',
                        },
                    }
                );

                console.log('ผลการอัพเดท:', updateResult);

                if (updateResult.modifiedCount > 0) {
                    console.log('✅ อัพเดทสำเร็จ!');
                } else if (updateResult.matchedCount > 0) {
                    console.log('⚠️ พบข้อมูลแต่ไม่มีการเปลี่ยนแปลง');
                } else {
                    console.log('❌ ไม่พบข้อมูลที่ต้องการอัพเดท');
                }
            } else {
                console.log('❌ ไม่พบ lottoBillId ที่ถูกต้อง');
            }

        } else {
            console.log('❌ ไม่พบ LotteryBillSummary สำหรับ lottoPeriodId นี้');
        }

    } catch (error) {
        console.error("❌ เกิดข้อผิดพลาด:", error);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 ปิดการเชื่อมต่อฐานข้อมูล");
    }
}

// รันสคริปต์
debugResultController(); 