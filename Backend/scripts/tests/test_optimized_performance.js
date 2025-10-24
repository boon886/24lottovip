const mongoose = require('mongoose');
const User = require('./models/User');
const LotteryPeriod = require('./models/LotteryPeriod');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const testOptimizedPerformance = async () => {
    try {
        console.log('🚀 เริ่มต้นทดสอบ Performance หลัง Optimize...');

        // ดึงข้อมูลจริงจากฐานข้อมูล
        const user = await User.findOne({});
        const period = await LotteryPeriod.findOne({ status: "open" });

        if (!user || !period) {
            console.log('❌ ไม่พบข้อมูลผู้ใช้หรือ period ที่จำเป็น');
            return;
        }

        console.log(`👤 ผู้ใช้: ${user.username} (${user._id})`);
        console.log(`📅 Period: ${period.name} (${period._id})`);

        // ทดสอบการค้นหา user แบบเดิม vs optimize
        console.log('\n📊 ทดสอบการค้นหา user...');

        const testUserId = user._id;

        // แบบเดิม (โหลดข้อมูลทั้งหมด)
        const start1 = Date.now();
        const userFull = await User.findById(testUserId);
        const time1 = Date.now() - start1;

        // แบบ optimize (projection + lean)
        const start2 = Date.now();
        const userOptimized = await User.findById(testUserId)
            .select('_id username name type totalCredit status parent shareRates payRates')
            .lean();
        const time2 = Date.now() - start2;

        console.log(`⏱️ แบบเดิม: ${time1}ms`);
        console.log(`⏱️ แบบ optimize: ${time2}ms`);
        console.log(`📊 ประหยัดเวลา: ${((time1 - time2) / time1 * 100).toFixed(1)}%`);

        // ทดสอบการค้นหา upline chain
        console.log('\n📊 ทดสอบการค้นหา upline chain...');

        const uplineStart = Date.now();
        const upline = [];
        let currentUser = user;
        let parent = currentUser.parent;

        // เพิ่ม user แรก
        upline.push({
            id: currentUser._id,
            username: currentUser.username,
            name: currentUser.name,
            type: currentUser.type,
            totalCredit: currentUser.totalCredit,
            status: currentUser.status
        });

        // ค้นหา upline chain
        while (parent) {
            const parentUser = await User.findById(parent)
                .select('_id username name type totalCredit status parent')
                .lean();

            if (!parentUser) break;

            upline.push({
                id: parentUser._id,
                username: parentUser.username,
                name: parentUser.name,
                type: parentUser.type,
                totalCredit: parentUser.totalCredit,
                status: parentUser.status
            });

            parent = parentUser.parent;
        }

        const uplineTime = Date.now() - uplineStart;
        console.log(`⏱️ ค้นหา upline chain: ${uplineTime}ms (พบ ${upline.length} คน)`);

        // ทดสอบการ update credit
        console.log('\n📊 ทดสอบการ update credit...');

        const updateStart = Date.now();

        // แบบเดิม (findByIdAndUpdate)
        const update1Start = Date.now();
        await User.findByIdAndUpdate(testUserId, {
            $inc: { remainCredit: -100 }
        });
        const update1Time = Date.now() - update1Start;

        // แบบ optimize (updateOne)
        const update2Start = Date.now();
        await User.updateOne(
            { _id: testUserId },
            { $inc: { remainCredit: 100 } } // คืนเงินกลับ
        );
        const update2Time = Date.now() - update2Start;

        const updateTime = Date.now() - updateStart;

        console.log(`⏱️ findByIdAndUpdate: ${update1Time}ms`);
        console.log(`⏱️ updateOne: ${update2Time}ms`);
        console.log(`📊 ประหยัดเวลา: ${((update1Time - update2Time) / update1Time * 100).toFixed(1)}%`);

        console.log('\n✅ การทดสอบ Performance หลัง Optimize เสร็จสิ้น');

    } catch (error) {
        console.error('❌ Error in optimized performance test:', error);
    } finally {
        mongoose.connection.close();
    }
};

// รันการทดสอบ
testOptimizedPerformance(); 