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

// Lottobill Schema สำหรับ lotto_bills collection
const LottobillSchema = new mongoose.Schema({
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    },
    lottoPeriodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'lotto_periods'
    },
    lottoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'lottos'
    },
    betTotal: Number,
    betResult: Number,
    betDiscount: Number,
    betRefund: Number,
    status: String,
    createdAt: Date,
    note: String
}, {
    timestamps: true,
    collection: 'lotto_bills'
});

const Lottobill = mongoose.model('Lottobill', LottobillSchema);

async function testLottoBillsUpdate() {
    try {
        await connectDB();

        const targetLottoPeriodId = '689424a0bb041398698e588d';
        console.log(`🔍 ทดสอบการอัพเดท lotto_bills collection สำหรับ lottoPeriodId: ${targetLottoPeriodId}`);

        // ตรวจสอบรายการที่ตรงกับ lottoPeriodId
        const bills = await Lottobill.find({
            lottoPeriodId: new mongoose.Types.ObjectId(targetLottoPeriodId)
        });

        console.log(`📋 จำนวนรายการที่ตรงกับ lottoPeriodId: ${bills.length}`);

        if (bills.length > 0) {
            // เลือก bill แรกเพื่อทดสอบ
            const testBill = bills[0];
            console.log(`\n🧪 ทดสอบอัพเดท bill: ${testBill._id}`);
            console.log('สถานะปัจจุบัน:');
            console.log('   status:', testBill.status);
            console.log('   betResult:', testBill.betResult);
            console.log('   betRefund:', testBill.betRefund);

            // ทดสอบการอัพเดท
            const updateResult = await Lottobill.updateOne(
                { _id: testBill._id },
                {
                    $set: {
                        betResult: 1,
                        betRefund: 5000,
                        status: 'closed',
                    },
                }
            );

            console.log('\nผลการอัพเดท:', updateResult);

            if (updateResult.modifiedCount > 0) {
                console.log('✅ อัพเดทสำเร็จ!');

                // ตรวจสอบผลลัพธ์หลังอัพเดท
                const updatedBill = await Lottobill.findById(testBill._id);
                console.log('\nผลลัพธ์หลังอัพเดท:');
                console.log('   status:', updatedBill?.status);
                console.log('   betResult:', updatedBill?.betResult);
                console.log('   betRefund:', updatedBill?.betRefund);
            } else if (updateResult.matchedCount > 0) {
                console.log('⚠️ พบข้อมูลแต่ไม่มีการเปลี่ยนแปลง');
            } else {
                console.log('❌ ไม่พบข้อมูลที่ต้องการอัพเดท');
            }
        } else {
            console.log('❌ ไม่พบรายการใน lotto_bills ที่ตรงกับ lottoPeriodId นี้');
        }

    } catch (error) {
        console.error("❌ เกิดข้อผิดพลาด:", error);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 ปิดการเชื่อมต่อฐานข้อมูล");
    }
}

// รันสคริปต์
testLottoBillsUpdate(); 