/**
 * สคริปต์เพิ่มหวยประจำวันในฐานข้อมูล
 * Usage: node Backend/scripts/add_daily_lottery.js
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

async function addDailyLotteries() {
    try {
        console.log('🎯 เริ่มเพิ่มหวยประจำวัน...');

        // รายการหวยประจำวันที่จะเพิ่ม
        const dailyLotteries = [
            {
                name: [{ th: "หวยรัฐบาลไทย - รายวัน", en: "Thai Government Daily" }],
                timeopen: "06:00",
                timeclose: "15:20",
                interval: "daily",
                sortOrder: 1,
                status: "active",
                createdAt: new Date().toISOString(),
                updateBy: "add_daily_script"
            },
            {
                name: [{ th: "หวยลาว - รายวัน", en: "Laos Daily" }],
                timeopen: "08:00",
                timeclose: "17:30",
                interval: "daily",
                sortOrder: 2,
                status: "active",
                createdAt: new Date().toISOString(),
                updateBy: "add_daily_script"
            },
            {
                name: [{ th: "หวยเวียดนาม - รายวัน", en: "Vietnam Daily" }],
                timeopen: "10:00",
                timeclose: "18:30",
                interval: "daily",
                sortOrder: 3,
                status: "active",
                createdAt: new Date().toISOString(),
                updateBy: "add_daily_script"
            }
        ];

        let addedCount = 0;

        for (const lottery of dailyLotteries) {
            // ตรวจสอบว่ามีอยู่แล้วหรือไม่
            const existing = await Lotto.findOne({
                'name.th': lottery.name[0].th,
                interval: 'daily'
            });

            if (existing) {
                console.log(`⚠️ พบหวยที่มีอยู่แล้ว: ${lottery.name[0].th}`);
                continue;
            }

            // เพิ่มหวยใหม่
            const newLottery = new Lotto(lottery);
            const saved = await newLottery.save();
            console.log(`✅ เพิ่มหวยสำเร็จ: ${lottery.name[0].th} (ID: ${saved._id})`);
            addedCount++;
        }

        console.log(`\n🎉 เพิ่มหวยประจำวันเสร็จสิ้น จำนวน ${addedCount} รายการ`);

        // ตรวจสอบผลลัพธ์
        const dailyLottos = await Lotto.find({ interval: "daily" });
        console.log(`\n📊 หวยประจำวันทั้งหมดในระบบ: ${dailyLottos.length} รายการ`);

        dailyLottos.forEach((lotto, index) => {
            console.log(`${index + 1}. ${lotto.name[0]?.th || 'Unknown'} - เวลาปิด: ${lotto.timeclose}`);
        });

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
    }
}

async function main() {
    await connectDB();
    await addDailyLotteries();
    await mongoose.disconnect();
    console.log('✅ สคริปต์เสร็จสิ้น');
}

// รันสคริปต์
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { addDailyLotteries };
