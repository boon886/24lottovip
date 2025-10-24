const mongoose = require('mongoose');
const LotteryPeriod = require('./models/LotteryPeriod');
const LotteryBill = require('./models/LotteryBill');
const LotteryBillSummary = require('./models/LotteryBillSummary');
const User = require('./models/User');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

db.once('open', async () => {
    console.log('🔄 รีเซ็ตและสร้างข้อมูลตัวอย่างใหม่...\n');

    try {
        // 1. ลบข้อมูลเก่า
        console.log('🗑️ ลบข้อมูลเก่า...');

        await LotteryPeriod.deleteMany({});
        await LotteryBill.deleteMany({});
        await LotteryBillSummary.deleteMany({});

        console.log('✅ ลบข้อมูลเก่าสำเร็จ');

        // 2. สร้าง LotteryPeriod ตัวอย่าง
        console.log('\n📝 สร้าง LotteryPeriod ตัวอย่าง...');

        const samplePeriod = new LotteryPeriod({
            lottoId: '66f11eadcf1da1389e9f54fe', // หวยรัฐบาลไทย
            name: {
                th: 'หวยรัฐบาลไทย งวดที่ 1/2568',
                en: 'Thai Government Lotto Draw 1/2025'
            },
            drawDate: new Date('2025-01-16'),
            closeAt: new Date('2025-01-16T15:20:00'),
            status: 'open',
            result: null
        });

        const savedPeriod = await samplePeriod.save();
        console.log('✅ สร้าง LotteryPeriod สำเร็จ:', savedPeriod._id);

        // 3. สร้าง LotteryBill ตัวอย่าง
        console.log('\n📝 สร้าง LotteryBill ตัวอย่าง...');

        const sampleBill = new LotteryBill({
            lottoId: '66f11eadcf1da1389e9f54fe',
            lottoPeriodId: savedPeriod._id,
            lottoname: samplePeriod.name,
            buyer: '66f0f1b1973f6649f86fdb51', // user test
            betTotal: 100,
            betResult: 0,
            betDiscount: 0,
            betRefund: 0,
            status: 'open',
            createdAt: new Date(),
            note: 'ตัวอย่างการแทงหวย'
        });

        const savedBill = await sampleBill.save();
        console.log('✅ สร้าง LotteryBill สำเร็จ:', savedBill._id);

        // 4. สร้าง LotteryBillSummary ตัวอย่าง
        console.log('\n📝 สร้าง LotteryBillSummary ตัวอย่าง...');

        const sampleSummary = new LotteryBillSummary({
            lottoPeriodId: savedPeriod._id,
            lottoId: '66f11eadcf1da1389e9f54fe',
            status: 'open',
            lottobills: [{
                lottoBillId: savedBill._id,
                buyer: '66f0f1b1973f6649f86fdb51',
                betTotal: 100,
                betResult: 0,
                betDiscount: 0,
                betRefund: 0,
                status: 'open',
                createdAt: new Date(),
                note: 'ตัวอย่างการแทงหวย',
                detail: [{
                    typeofbet: '2บน',
                    betnumber: '12',
                    price: 100,
                    payRate: 95,
                    discount: 0,
                    result: 0,
                    refund: 0,
                    remark: '',
                    keep: [{
                        userId: '66f0f1b1973f6649f86fdb51',
                        bet_keep: 100,
                        bet_discount: 0,
                        bet_refund: 0,
                        bet_receive: 100,
                        payRate: 95,
                        order: 0
                    }]
                }]
            }]
        });

        const savedSummary = await sampleSummary.save();
        console.log('✅ สร้าง LotteryBillSummary สำเร็จ:', savedSummary._id);

        // 5. อัปเดตเครดิตผู้ใช้
        console.log('\n📝 อัปเดตเครดิตผู้ใช้...');

        await User.findByIdAndUpdate('66f0f1b1973f6649f86fdb51', {
            totalCredit: 1000,
            remainCredit: 900,
            usedCredit: 100
        });

        console.log('✅ อัปเดตเครดิตผู้ใช้สำเร็จ');

        // 6. แสดงข้อมูลสรุป
        console.log('\n📊 สรุปข้อมูลที่สร้าง:');
        console.log('  LotteryPeriod ID:', savedPeriod._id);
        console.log('  LotteryBill ID:', savedBill._id);
        console.log('  LotteryBillSummary ID:', savedSummary._id);
        console.log('  User ID: 66f0f1b1973f6649f86fdb51');

        // 7. ตรวจสอบข้อมูล
        console.log('\n🔍 ตรวจสอบข้อมูลที่สร้าง...');

        const periodCount = await LotteryPeriod.countDocuments();
        const billCount = await LotteryBill.countDocuments();
        const summaryCount = await LotteryBillSummary.countDocuments();

        console.log(`  LotteryPeriod: ${periodCount} รายการ`);
        console.log(`  LotteryBill: ${billCount} รายการ`);
        console.log(`  LotteryBillSummary: ${summaryCount} รายการ`);

        // ตรวจสอบความสัมพันธ์
        const billInSummary = await LotteryBillSummary.findOne({
            'lottobills.lottoBillId': savedBill._id
        });

        if (billInSummary) {
            console.log('✅ ตรวจสอบความสัมพันธ์สำเร็จ - LotteryBill อยู่ใน LotteryBillSummary');
        } else {
            console.log('❌ ตรวจสอบความสัมพันธ์ล้มเหลว - LotteryBill ไม่อยู่ใน LotteryBillSummary');
        }

        console.log('\n🎉 รีเซ็ตและสร้างข้อมูลตัวอย่างเสร็จสิ้น!');
        console.log('\n💡 ข้อมูลสำหรับทดสอบ:');
        console.log(`  betId: ${savedBill._id}`);
        console.log(`  periodId: ${savedPeriod._id}`);
        console.log(`  userId: 66f0f1b1973f6649f86fdb51`);

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        mongoose.connection.close();
    }
}); 