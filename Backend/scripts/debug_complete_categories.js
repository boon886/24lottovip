const mongoose = require('mongoose');

// เชื่อมต่อฐานข้อมูล MongoDB ด้วย connection string ที่ถูกต้อง
const connectDB = async () => {
    try {
        console.log('เชื่อมต่อฐานข้อมูล MongoDB ด้วย connection string ที่ถูกต้อง...');
        await mongoose.connect(
            "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
            { 'dbName': 'mglotto' }
        );
        console.log('✅ เชื่อมต่อฐานข้อมูล MongoDB สำเร็จ');
    } catch (error) {
        console.error('❌ ไม่สามารถเชื่อมต่อฐานข้อมูลได้:', error.message);
        process.exit(1);
    }
};

// ฟังก์ชันสำหรับดึงข้อมูลหวยจาก ID
const getLotteryById = async (lotteryId) => {
    try {
        const lottery = await mongoose.connection.db.collection('lottos').findOne({ _id: lotteryId });
        return lottery;
    } catch (error) {
        console.error(`❌ ไม่สามารถดึงข้อมูลหวย ID ${lotteryId}:`, error.message);
        return null;
    }
};

// ฟังก์ชันหลักสำหรับดึงและแสดงข้อมูล
const debugCompleteCategories = async () => {
    try {
        console.log('\n🔍 === เริ่มต้นการดึงข้อมูล lotto_categories พร้อมรายละเอียดหวย ===\n');

        // ดึงข้อมูล lotto_categories
        const categories = await mongoose.connection.db.collection('lotto_categories').find({}).toArray();
        console.log(`พบ categories ทั้งหมด: ${categories.length} รายการ\n`);

        // แสดงรายละเอียดแต่ละ category
        for (let i = 0; i < categories.length; i++) {
            const category = categories[i];
            console.log(`📋 === Category ${i + 1}: ${category.name?.th || 'ไม่ระบุ'} ===`);
            console.log(`  ชื่อไทย: ${category.name?.th || 'ไม่ระบุ'}`);
            console.log(`  ชื่ออังกฤษ: ${category.name?.en || 'ไม่ระบุ'}`);
            console.log(`  ลำดับ: ${category.sortOrder || 'ไม่ระบุ'}`);
            console.log(`  จำนวน items: ${category.items ? category.items.length : 0}`);

            if (category.items && category.items.length > 0) {
                console.log(`\n  📊 รายการหวยในหมวดหมู่นี้:`);

                // ดึงข้อมูลหวยสำหรับแต่ละ item
                for (let j = 0; j < category.items.length; j++) {
                    const itemId = category.items[j];
                    console.log(`\n    ${j + 1}. ID: ${itemId}`);

                    // ดึงข้อมูลหวยจาก lottos collection
                    const lottery = await getLotteryById(itemId);

                    if (lottery) {
                        console.log(`       ชื่อไทย: ${lottery.name?.th || 'ไม่ระบุ'}`);
                        console.log(`       ชื่ออังกฤษ: ${lottery.name?.en || 'ไม่ระบุ'}`);
                        console.log(`       เวลาเปิด: ${lottery.openTime || 'ไม่ระบุ'}`);
                        console.log(`       เวลาปิด: ${lottery.timeclose || 'ไม่ระบุ'}`);
                        console.log(`       ช่วงเวลา: ${lottery.interval || 'ไม่ระบุ'}`);
                        console.log(`       ลำดับ: ${lottery.sortOrder || 'ไม่ระบุ'}`);
                        console.log(`       รหัส: ${lottery.code || 'ไม่ระบุ'}`);
                        console.log(`       สถานะ: ${lottery.enabled ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}`);
                    } else {
                        console.log(`       ❌ ไม่พบข้อมูลหวยสำหรับ ID นี้`);
                    }
                }
            } else {
                console.log(`  ⚠️  ไม่มีรายการหวยในหมวดหมู่นี้`);
            }

            console.log('\n' + '='.repeat(80) + '\n');
        }

        // สรุปสถิติ
        console.log('\n📈 === สรุปสถิติ ===');
        let totalLotteries = 0;
        let foundLotteries = 0;
        let notFoundLotteries = 0;

        for (const category of categories) {
            if (category.items) {
                totalLotteries += category.items.length;

                for (const itemId of category.items) {
                    const lottery = await getLotteryById(itemId);
                    if (lottery) {
                        foundLotteries++;
                    } else {
                        notFoundLotteries++;
                    }
                }
            }
        }

        console.log(`  จำนวน categories ทั้งหมด: ${categories.length}`);
        console.log(`  จำนวนหวยทั้งหมด: ${totalLotteries}`);
        console.log(`  พบข้อมูลหวย: ${foundLotteries}`);
        console.log(`  ไม่พบข้อมูลหวย: ${notFoundLotteries}`);

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการดึงข้อมูล:', error.message);
    }
};

// ฟังก์ชันสำหรับปิดการเชื่อมต่อ
const disconnectDB = async () => {
    try {
        await mongoose.disconnect();
        console.log('\n✅ ปิดการเชื่อมต่อฐานข้อมูลสำเร็จ');
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการปิดการเชื่อมต่อ:', error.message);
    }
};

// ฟังก์ชันหลัก
const main = async () => {
    try {
        await connectDB();
        await debugCompleteCategories();
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
    } finally {
        await disconnectDB();
    }
};

// เรียกใช้ฟังก์ชันหลัก
if (require.main === module) {
    main();
}

module.exports = {
    connectDB,
    debugCompleteCategories,
    disconnectDB
}; 