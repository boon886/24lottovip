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

async function checkLottoBills() {
    try {
        await connectDB();

        const targetLottoPeriodId = '689424a0bb041398698e588d';
        console.log(`🔍 ตรวจสอบ lotto_bills collection สำหรับ lottoPeriodId: ${targetLottoPeriodId}`);

        // ตรวจสอบจำนวนรายการทั้งหมด
        const totalCount = await Lottobill.countDocuments();
        console.log(`📊 จำนวนรายการทั้งหมดใน lotto_bills: ${totalCount}`);

        // ตรวจสอบรายการที่ตรงกับ lottoPeriodId
        const bills = await Lottobill.find({
            lottoPeriodId: new mongoose.Types.ObjectId(targetLottoPeriodId)
        });

        console.log(`📋 จำนวนรายการที่ตรงกับ lottoPeriodId: ${bills.length}`);

        if (bills.length > 0) {
            console.log('\n📄 รายละเอียดรายการ:');
            bills.forEach((bill, index) => {
                console.log(`\n--- รายการที่ ${index + 1} ---`);
                console.log('ID:', bill._id);
                console.log('Status:', bill.status);
                console.log('Bet Result:', bill.betResult);
                console.log('Bet Refund:', bill.betRefund);
                console.log('Bet Total:', bill.betTotal);
                console.log('Created At:', bill.createdAt);
            });

            // ตรวจสอบว่ามี bills ที่ status ไม่ใช่ 'closed' หรือไม่
            const nonClosedBills = bills.filter(bill => bill.status !== 'closed');
            console.log(`\n⚠️ พบ bills ที่ status ไม่ใช่ 'closed': ${nonClosedBills.length} รายการ`);

            if (nonClosedBills.length > 0) {
                console.log('รายการที่ต้องอัพเดท:');
                nonClosedBills.forEach((bill, index) => {
                    console.log(`   ${index + 1}. _id: ${bill._id}, status: ${bill.status || 'ไม่ระบุ'}`);
                });

                // ทดสอบการอัพเดท
                console.log('\n🧪 ทดสอบการอัพเดท...');
                const testBill = nonClosedBills[0];
                if (testBill) {
                    console.log(`ทดสอบอัพเดท bill: ${testBill._id}`);

                    const updateResult = await Lottobill.updateOne(
                        { _id: testBill._id },
                        {
                            $set: {
                                betResult: 1,
                                betRefund: 100,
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

                    // ตรวจสอบผลลัพธ์หลังอัพเดท
                    const updatedBill = await Lottobill.findById(testBill._id);
                    console.log('ผลลัพธ์หลังอัพเดท:');
                    console.log('   status:', updatedBill?.status);
                    console.log('   betResult:', updatedBill?.betResult);
                    console.log('   betRefund:', updatedBill?.betRefund);
                }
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
checkLottoBills(); 