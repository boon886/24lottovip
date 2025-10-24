const mongoose = require('mongoose');
const User = require('./models/User');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const optimizeUserQueries = async () => {
    try {
        console.log('🚀 เริ่มต้น optimize user queries...');

        // 1. สร้าง indexes สำหรับ user queries
        console.log('\n📊 สร้าง indexes...');

        // Index สำหรับ _id (primary key)
        await User.collection.createIndex({ "_id": 1 });
        console.log('✅ สร้าง index สำหรับ _id');

        // Index สำหรับ parent (ใช้ในการค้นหา upline)
        await User.collection.createIndex({ "parent": 1 });
        console.log('✅ สร้าง index สำหรับ parent');

        // Index สำหรับ username (ถ้ามีการค้นหาด้วย username)
        await User.collection.createIndex({ "username": 1 });
        console.log('✅ สร้าง index สำหรับ username');

        // Compound index สำหรับ parent + status
        await User.collection.createIndex({ "parent": 1, "status": 1 });
        console.log('✅ สร้าง compound index สำหรับ parent + status');

        // 2. ตรวจสอบขนาดของ user documents
        console.log('\n📈 ตรวจสอบขนาด user documents...');

        const users = await User.find({}).limit(5);
        users.forEach((user, index) => {
            const docSize = JSON.stringify(user.toObject()).length;
            console.log(`User ${index + 1}: ${user.username} - ${(docSize / 1024).toFixed(2)} KB`);
        });

        // 3. แนะนำการ optimize
        console.log('\n💡 แนะนำการ optimize:');
        console.log('1. ใช้ projection เพื่อเลือกเฉพาะฟิลด์ที่จำเป็น');
        console.log('2. ใช้ lean() เพื่อลด memory usage');
        console.log('3. แยกข้อมูลที่ไม่จำเป็นออกจาก user document');
        console.log('4. ใช้ caching สำหรับข้อมูลที่ใช้บ่อย');

        // 4. ทดสอบ query ที่ optimize แล้ว
        console.log('\n🧪 ทดสอบ optimized query...');

        const testUserId = users[0]?._id;
        if (testUserId) {
            const startTime = Date.now();

            // Query แบบเดิม (โหลดข้อมูลทั้งหมด)
            const userFull = await User.findById(testUserId);
            const fullTime = Date.now() - startTime;

            // Query แบบ optimize (เลือกเฉพาะฟิลด์ที่จำเป็น)
            const userOptimized = await User.findById(testUserId)
                .select('_id username name type totalCredit status parent shareRates payRates')
                .lean();
            const optimizedTime = Date.now() - startTime - fullTime;

            console.log(`⏱️ Query แบบเดิม: ${fullTime}ms`);
            console.log(`⏱️ Query แบบ optimize: ${optimizedTime}ms`);
            console.log(`📊 ประหยัดเวลา: ${((fullTime - optimizedTime) / fullTime * 100).toFixed(1)}%`);
        }

        console.log('\n✅ การ optimize เสร็จสิ้น');

    } catch (error) {
        console.error('❌ Error in optimization:', error);
    } finally {
        mongoose.connection.close();
    }
};

// รันการ optimize
optimizeUserQueries(); 