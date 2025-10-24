const mongoose = require('mongoose');
const User = require('./models/User');
const LotteryPeriod = require('./models/LotteryPeriod');
const LotteryBill = require('./models/LotteryBill');
const LotteryBillSummary = require('./models/LotteryBillSummary');
const UserCredit = require('./models/UserCredit');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const testPerformance = async () => {
    try {
        console.log('🚀 เริ่มต้นทดสอบ Performance...');

        // ข้อมูลทดสอบ
        const testData = {
            lotteryId: "507f1f77bcf86cd799439011", // ใช้ ID ที่มีอยู่จริง
            lotteryName: "หวยรัฐบาล",
            drawDate: "2025-01-15",
            items: [
                {
                    type: "2บน",
                    number: "12",
                    amount: 100,
                    rate: 95
                },
                {
                    type: "3บน",
                    number: "123",
                    amount: 50,
                    rate: 95
                }
            ],
            totalAmount: 150,
            potentialWinnings: 2850,
            userId: "507f1f77bcf86cd799439012" // ใช้ ID ที่มีอยู่จริง
        };

        // ทดสอบการค้นหาข้อมูลพื้นฐาน
        console.log('\n📊 ทดสอบการค้นหาข้อมูลพื้นฐาน...');

        const startTime = Date.now();

        // ทดสอบการค้นหา User
        const userStart = Date.now();
        const user = await User.findById(testData.userId);
        const userTime = Date.now() - userStart;
        console.log(`⏱️ ค้นหา User: ${userTime}ms`);

        // ทดสอบการค้นหา Period
        const periodStart = Date.now();
        const period = await LotteryPeriod.findOne({ status: "open" });
        const periodTime = Date.now() - periodStart;
        console.log(`⏱️ ค้นหา Period: ${periodTime}ms`);

        // ทดสอบการนับจำนวน documents
        const countStart = Date.now();
        const userCount = await User.countDocuments();
        const periodCount = await LotteryPeriod.countDocuments();
        const billCount = await LotteryBill.countDocuments();
        const summaryCount = await LotteryBillSummary.countDocuments();
        const creditCount = await UserCredit.countDocuments();
        const countTime = Date.now() - countStart;
        console.log(`⏱️ นับจำนวน documents: ${countTime}ms`);

        const totalTime = Date.now() - startTime;

        console.log('\n📈 สรุปผลการทดสอบ:');
        console.log(`- จำนวน Users: ${userCount}`);
        console.log(`- จำนวน Periods: ${periodCount}`);
        console.log(`- จำนวน Bills: ${billCount}`);
        console.log(`- จำนวน Summaries: ${summaryCount}`);
        console.log(`- จำนวน Credit History: ${creditCount}`);
        console.log(`- เวลารวม: ${totalTime}ms`);

        // ทดสอบการค้นหาแบบ complex query
        console.log('\n🔍 ทดสอบการค้นหาแบบ complex query...');

        const complexStart = Date.now();

        // ทดสอบการค้นหา User พร้อม populate
        const userWithParent = await User.findById(testData.userId)
            .populate('parent', 'username name type')
            .lean();

        // ทดสอบการค้นหา Bills ของ user
        const userBills = await LotteryBill.find({ buyer: testData.userId })
            .sort({ createdAt: -1 })
            .limit(10)
            .lean();

        // ทดสอบการค้นหา Credit History
        const creditHistory = await UserCredit.find({ actor: testData.userId })
            .sort({ timestamp: -1 })
            .limit(10)
            .lean();

        const complexTime = Date.now() - complexStart;
        console.log(`⏱️ Complex queries: ${complexTime}ms`);

        // ทดสอบการเขียนข้อมูล
        console.log('\n✍️ ทดสอบการเขียนข้อมูล...');

        const writeStart = Date.now();

        // สร้าง test bill
        const testBill = new LotteryBill({
            lottoId: testData.lotteryId,
            lottoPeriodId: period?._id || testData.lotteryId,
            lottoname: "Test Lottery",
            buyer: testData.userId,
            betTotal: 100,
            betResult: 0,
            betDiscount: 0,
            betRefund: 0,
            status: "test",
            createdAt: new Date(),
            note: "Performance test",
        });

        await testBill.save();

        // ลบ test bill
        await LotteryBill.findByIdAndDelete(testBill._id);

        const writeTime = Date.now() - writeStart;
        console.log(`⏱️ เขียนและลบข้อมูล: ${writeTime}ms`);

        console.log('\n✅ การทดสอบ Performance เสร็จสิ้น');

    } catch (error) {
        console.error('❌ Error in performance test:', error);
    } finally {
        mongoose.connection.close();
    }
};

// รันการทดสอบ
testPerformance(); 