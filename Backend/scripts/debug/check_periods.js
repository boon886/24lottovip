const mongoose = require('mongoose');
const LotteryPeriod = require('./models/LotteryPeriod');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', async () => {
    console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');

    try {
        // ตรวจสอบ periods ทั้งหมด
        console.log('🔍 ตรวจสอบ periods ทั้งหมด:');
        const allPeriods = await LotteryPeriod.find({}).sort({ createdAt: -1 });

        if (allPeriods.length === 0) {
            console.log('❌ ไม่พบ periods ในฐานข้อมูล');
        } else {
            console.log(`✅ พบ periods จำนวน ${allPeriods.length} รายการ:`);
            allPeriods.forEach((period, index) => {
                console.log(`${index + 1}. ID: ${period._id}`);
                console.log(`   lottoId: ${period.lottoId}`);
                console.log(`   name: ${period.name}`);
                console.log(`   status: ${period.status}`);
                console.log(`   closeAt: ${period.closeAt}`);
                console.log(`   createdAt: ${period.createdAt}`);
                console.log('---');
            });
        }

        // ตรวจสอบ periods ที่มี status "open"
        console.log('\n🔍 ตรวจสอบ periods ที่มี status "open":');
        const openPeriods = await LotteryPeriod.find({ status: "open" }).sort({ closeAt: 1 });

        if (openPeriods.length === 0) {
            console.log('❌ ไม่พบ periods ที่มี status "open"');
        } else {
            console.log(`✅ พบ periods ที่มี status "open" จำนวน ${openPeriods.length} รายการ:`);
            openPeriods.forEach((period, index) => {
                console.log(`${index + 1}. ID: ${period._id}`);
                console.log(`   lottoId: ${period.lottoId}`);
                console.log(`   name: ${period.name}`);
                console.log(`   closeAt: ${period.closeAt}`);
                console.log('---');
            });
        }

        // ตรวจสอบ periods สำหรับ lotteryId ที่ frontend ส่งมา
        const testLotteryId = '507f1f77bcf86cd799439012';
        console.log(`\n🔍 ตรวจสอบ periods สำหรับ lotteryId: ${testLotteryId}`);
        const periodsForLottery = await LotteryPeriod.find({
            lottoId: testLotteryId,
            status: "open"
        }).sort({ closeAt: 1 });

        if (periodsForLottery.length === 0) {
            console.log(`❌ ไม่พบ periods สำหรับ lotteryId: ${testLotteryId}`);
        } else {
            console.log(`✅ พบ periods สำหรับ lotteryId: ${testLotteryId} จำนวน ${periodsForLottery.length} รายการ:`);
            periodsForLottery.forEach((period, index) => {
                console.log(`${index + 1}. ID: ${period._id}`);
                console.log(`   name: ${period.name}`);
                console.log(`   closeAt: ${period.closeAt}`);
                console.log('---');
            });
        }

        console.log('\n✅ ตรวจสอบเสร็จสิ้น');

    } catch (error) {
        console.error('❌ Error checking periods:', error);
    } finally {
        mongoose.connection.close();
        console.log('🔌 ปิดการเชื่อมต่อฐานข้อมูล');
    }
}); 