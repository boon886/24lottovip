/**
 * สคริปต์แก้ไขการสะกดจาก "dialy" เป็น "daily" ในฐานข้อมูล lottos collection
 * Usage: node Backend/scripts/fix_dialy_to_daily.js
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
        const nows = new Date();
        await mongoose.connect(
            "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
            { 'dbName': 'mglotto' }
        );
        console.log('✅ เชื่อมต่อ MongoDB สำเร็จ -->', nows);
    } catch (error) {
        console.error('❌ การเชื่อมต่อ MongoDB ล้มเหลว:', error);
        process.exit(1);
    }
}

async function fixDialyToDaily() {
    try {
        console.log('🎯 เริ่มแก้ไขการสะกดจาก "dialy" เป็น "daily"...\n');

        // 1. หาข้อมูลที่มี interval = "dialy"
        const dialyLottos = await Lotto.find({
            interval: { $regex: /dialy/i }
        });

        console.log(`📋 พบหวยที่มี "dialy" ในฐานข้อมูล: ${dialyLottos.length} รายการ\n`);

        if (dialyLottos.length === 0) {
            console.log('ℹ️ ไม่พบข้อมูลที่ต้องแก้ไข');
            return;
        }

        // แสดงรายการที่จะแก้ไข
        console.log('📝 รายการที่จะแก้ไข:');
        dialyLottos.forEach((lotto, index) => {
            console.log(`${index + 1}. ${lotto.name[0]?.th || 'Unknown'} (ID: ${lotto._id})`);
            console.log(`   - Interval เดิม: "${lotto.interval}"`);
            console.log(`   - จะเปลี่ยนเป็น: "${lotto.interval.replace(/dialy/gi, 'daily')}"`);
        });

        console.log('\n🔧 กำลังดำเนินการแก้ไข...');

        // 2. อัปเดตข้อมูล
        let updatedCount = 0;

        for (const lotto of dialyLottos) {
            const newInterval = lotto.interval.replace(/dialy/gi, 'daily');

            const updated = await Lotto.findByIdAndUpdate(lotto._id, {
                interval: newInterval,
                updatedAt: new Date().toISOString(),
                updateBy: 'fix_dialy_script'
            }, { new: true });

            if (updated) {
                console.log(`✅ แก้ไขสำเร็จ: ${lotto.name[0]?.th || 'Unknown'} - "${lotto.interval}" → "${updated.interval}"`);
                updatedCount++;
            } else {
                console.log(`❌ แก้ไขไม่สำเร็จ: ${lotto.name[0]?.th || 'Unknown'}`);
            }
        }

        console.log(`\n🎉 แก้ไขเสร็จสิ้น จำนวน ${updatedCount} รายการ`);

        // 3. ตรวจสอบผลลัพธ์
        console.log('\n📊 การตรวจสอบผลลัพธ์:');

        const remainingDialy = await Lotto.find({
            interval: { $regex: /dialy/i }
        });

        const dailyLottos = await Lotto.find({
            interval: { $regex: /daily/i }
        });

        console.log(`   - หวยที่ยังมี "dialy": ${remainingDialy.length} รายการ`);
        console.log(`   - หวยที่มี "daily": ${dailyLottos.length} รายการ`);

        if (remainingDialy.length > 0) {
            console.log('\n⚠️ ยังมีข้อมูลที่ไม่ได้แก้ไข:');
            remainingDialy.forEach((lotto, index) => {
                console.log(`${index + 1}. ${lotto.name[0]?.th || 'Unknown'} - interval: "${lotto.interval}"`);
            });
        }

        if (dailyLottos.length > 0) {
            console.log('\n✅ หวยที่มี "daily" ในระบบ:');
            dailyLottos.forEach((lotto, index) => {
                console.log(`${index + 1}. ${lotto.name[0]?.th || 'Unknown'} - interval: "${lotto.interval}" - เวลาปิด: ${lotto.timeclose}`);
            });
        }

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
    }
}

async function main() {
    await connectDB();
    await fixDialyToDaily();
    await mongoose.disconnect();
    console.log('\n✅ สคริปต์เสร็จสิ้น');
}

// รันสคริปต์
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { fixDialyToDaily };
