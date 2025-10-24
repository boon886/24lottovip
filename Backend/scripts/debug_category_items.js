const mongoose = require('mongoose');

// เชื่อมต่อฐานข้อมูล MongoDB
const connectDB = async () => {
    try {
        console.log('เชื่อมต่อฐานข้อมูล MongoDB...');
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

// ตรวจสอบข้อมูล items ใน LotteryCategory
const debugCategoryItems = async () => {
    try {
        console.log('\n🔍 === ตรวจสอบข้อมูล items ใน LotteryCategory ===\n');

        // ดึงข้อมูลโดยตรงจาก MongoDB
        const categories = await mongoose.connection.db.collection('lotto_categories').find({}).toArray();

        console.log(`พบ categories ทั้งหมด: ${categories.length} รายการ\n`);

        categories.forEach((category, index) => {
            console.log(`📋 Category ${index + 1}: ${category.name?.th}`);
            console.log(`  จำนวน items: ${category.items?.length || 0}`);

            if (category.items && category.items.length > 0) {
                console.log(`  ตัวอย่าง items[0]:`, JSON.stringify(category.items[0], null, 2));
                console.log(`  ประเภทข้อมูล items[0]:`, typeof category.items[0]);
                console.log(`  items[0] เป็น ObjectId?:`, category.items[0] && typeof category.items[0] === 'object' && category.items[0]._bsontype === 'ObjectID');
                console.log(`  items[0] เป็น String?:`, typeof category.items[0] === 'string');
                console.log(`  items[0] toString():`, category.items[0]?.toString());

                // ตรวจสอบ items ทั้งหมด
                console.log(`  รายการ items ทั้งหมด:`);
                category.items.forEach((item, itemIndex) => {
                    console.log(`    ${itemIndex + 1}. ${item} (${typeof item})`);
                });
            }
            console.log('');
        });

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการตรวจสอบ:', error.message);
        console.error('Stack trace:', error.stack);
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
        await debugCategoryItems();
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
    debugCategoryItems,
    disconnectDB
}; 