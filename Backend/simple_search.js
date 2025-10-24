const mongoose = require('mongoose');

// Connection string
const MONGODB_URI = "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017";

async function searchLotteryPeriod() {
    try {
        console.log("🔗 เชื่อมต่อฐานข้อมูล...");
        await mongoose.connect(MONGODB_URI, { 'dbName': 'mglotto' });
        console.log("✅ เชื่อมต่อสำเร็จ");

        // ค้นหา ID ที่ต้องการ
        const targetId = "6893ef22d4c79e9aca420aff";
        console.log(`🔍 ค้นหา ID: ${targetId}`);

        const result = await mongoose.connection.db.collection('lotto_periods').findOne({
            _id: new mongoose.Types.ObjectId(targetId)
        });

        if (result) {
            console.log("✅ พบข้อมูล:");
            console.log(`ID: ${result._id}`);
            console.log(`ชื่อ: ${result.name?.[0]?.th || result.name?.th || "ไม่ระบุ"}`);
            console.log(`สถานะ: ${result.status}`);
            console.log(`lottoId: ${result.lottoId}`);
        } else {
            console.log("❌ ไม่พบข้อมูล");
        }

    } catch (error) {
        console.error("❌ Error:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 ปิดการเชื่อมต่อ");
    }
}

searchLotteryPeriod(); 