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

// Lottosumary Schema
const LottosumarySchema = new mongoose.Schema({
    lottoPeriodId: mongoose.Schema.Types.ObjectId,
    lottobills: [{
        _id: mongoose.Schema.Types.ObjectId,
        betResult: String,
        betRefund: Number,
        status: String,
    }]
}, { collection: 'Lottosumary' });

const Lottosumary = mongoose.model('Lottosumary', LottosumarySchema);

async function checkLottosumaryCollection() {
    try {
        await connectDB();

        console.log("🔍 ตรวจสอบ Lottosumary collection...");

        // 1. ตรวจสอบจำนวน documents ทั้งหมด
        const totalCount = await Lottosumary.countDocuments();
        console.log(`📊 จำนวน documents ทั้งหมด: ${totalCount}`);

        if (totalCount === 0) {
            console.log("❌ ไม่มี documents ใน Lottosumary collection");
            return;
        }

        // 2. ดู documents 5 รายการแรก
        const firstDocs = await Lottosumary.find({}).limit(5);
        console.log("\n📋 Documents 5 รายการแรก:");

        firstDocs.forEach((doc, index) => {
            console.log(`\n${index + 1}. Document ID: ${doc._id}`);
            console.log(`   lottoPeriodId: ${doc.lottoPeriodId}`);
            console.log(`   จำนวน lottobills: ${doc.lottobills?.length || 0}`);

            if (doc.lottobills && doc.lottobills.length > 0) {
                console.log("   รายละเอียด lottobills:");
                doc.lottobills.slice(0, 3).forEach((bill, billIndex) => {
                    console.log(`     ${billIndex + 1}. _id: ${bill._id}`);
                    console.log(`        status: ${bill.status || 'ไม่ระบุ'}`);
                    console.log(`        betResult: ${bill.betResult || 'ไม่ระบุ'}`);
                    console.log(`        betRefund: ${bill.betRefund || 'ไม่ระบุ'}`);
                });

                if (doc.lottobills.length > 3) {
                    console.log(`     ... และอีก ${doc.lottobills.length - 3} รายการ`);
                }
            }
        });

        // 3. ค้นหา documents ที่มี lottoPeriodId ที่ใกล้เคียง
        const targetId = '689424a0bb041398698e588d';
        console.log(`\n🔍 ค้นหา documents ที่มี lottoPeriodId ใกล้เคียงกับ: ${targetId}`);

        // ใช้ regex เพื่อค้นหา ID ที่ใกล้เคียง
        const similarDocs = await Lottosumary.find({
            lottoPeriodId: { $regex: /689424a0bb041398698e588/ }
        });

        console.log(`พบ documents ที่ใกล้เคียง: ${similarDocs.length} รายการ`);

        similarDocs.forEach((doc, index) => {
            console.log(`\n${index + 1}. lottoPeriodId: ${doc.lottoPeriodId}`);
            console.log(`   Document ID: ${doc._id}`);
            console.log(`   จำนวน lottobills: ${doc.lottobills?.length || 0}`);
        });

        // 4. ตรวจสอบ documents ที่มี lottobills ที่ status ไม่ใช่ 'closed'
        console.log("\n🔍 ค้นหา documents ที่มี lottobills ที่ status ไม่ใช่ 'closed'...");

        const docsWithNonClosedBills = await Lottosumary.find({
            "lottobills.status": { $ne: "closed" }
        });

        console.log(`พบ documents ที่มี bills ที่ไม่ใช่ 'closed': ${docsWithNonClosedBills.length} รายการ`);

        docsWithNonClosedBills.forEach((doc, index) => {
            console.log(`\n${index + 1}. Document ID: ${doc._id}`);
            console.log(`   lottoPeriodId: ${doc.lottoPeriodId}`);

            const nonClosedBills = doc.lottobills.filter(bill => bill.status !== 'closed');
            console.log(`   จำนวน bills ที่ไม่ใช่ 'closed': ${nonClosedBills.length}`);

            nonClosedBills.slice(0, 3).forEach((bill, billIndex) => {
                console.log(`     ${billIndex + 1}. _id: ${bill._id}, status: ${bill.status || 'ไม่ระบุ'}`);
            });
        });

    } catch (error) {
        console.error("❌ เกิดข้อผิดพลาด:", error);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 ปิดการเชื่อมต่อฐานข้อมูล");
    }
}

// รันสคริปต์
checkLottosumaryCollection(); 