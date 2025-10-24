/**
 * สคริปต์แปลงหวยบางรายการให้เป็น daily
 * Usage: node Backend/scripts/convert_to_daily.js
 */

const mongoose = require('mongoose');

// Database configuration
const MONGO_URI = process.env.MONGO_URI || 'mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017/mglotto?authSource=admin';

// เตรียม lottoSchema
const lottoSchema = new mongoose.Schema({
    name: Array,
    timeopen: String,
    timeclose: String,
    interval: String,
    sortOrder: Number,
    createdAt: String,
    updatedAt: String,
    updateBy: String,
    status: String
});

const Lotto = mongoose.model('lottos', lottoSchema);

async function connectDB() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ เชื่อมต่อ MongoDB สำเร็จ');
    } catch (error) {
        console.error('❌ การเชื่อมต่อ MongoDB ล้มเหลว:', error);
        process.exit(1);
    }
}

async function convertToDaily() {
    try {
        console.log('🎯 เริ่มแปลงหวยให้เป็น daily...');

        // หาหวยที่มีชื่อเกี่ยวข้องกับรายวันหรือที่เหมาะสมจะเป็น daily
        const candidates = await Lotto.find({
            $or: [
                { 'name.th': /รัฐบาลไทย/i },
                { 'name.th': /ออมสิน/i },
                { interval: 'm116' }
            ]
        }).limit(3); // จำกัดแค่ 3 รายการแรก

        console.log(`📋 พบหวยที่เป็นผู้สมัคร: ${candidates.length} รายการ`);

        let convertedCount = 0;

        for (const lotto of candidates) {
            console.log(`\n🔍 กำลังประมวลผล: ${lotto.name[0]?.th || 'Unknown'}`);
            console.log(`   - ID: ${lotto._id}`);
            console.log(`   - Interval เดิม: ${lotto.interval}`);
            console.log(`   - เวลาปิด: ${lotto.timeclose}`);

            // อัปเดต interval เป็น daily
            const updated = await Lotto.findByIdAndUpdate(lotto._id, {
                interval: 'daily',
                updatedAt: new Date().toISOString(),
                updateBy: 'convert_to_daily_script'
            }, { new: true });

            if (updated) {
                console.log(`   ✅ แปลงสำเร็จ: interval = "${updated.interval}"`);
                convertedCount++;
            } else {
                console.log(`   ❌ แปลงไม่สำเร็จ`);
            }
        }

        console.log(`\n🎉 แปลงหวยให้เป็น daily เสร็จสิ้น จำนวน ${convertedCount} รายการ`);

        // ตรวจสอบผลลัพธ์
        const dailyLottos = await Lotto.find({ interval: "daily" });
        console.log(`\n📊 หวยประจำวันทั้งหมดในระบบ: ${dailyLottos.length} รายการ`);

        dailyLottos.forEach((lotto, index) => {
            console.log(`${index + 1}. ${lotto.name[0]?.th || 'Unknown'} - เวลาปิด: ${lotto.timeclose} (ID: ${lotto._id})`);
        });

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
    }
}

async function main() {
    await connectDB();
    await convertToDaily();
    await mongoose.disconnect();
    console.log('✅ สคริปต์เสร็จสิ้น');
}

// รันสคริปต์
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { convertToDaily };
