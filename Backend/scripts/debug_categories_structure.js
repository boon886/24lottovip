const mongoose = require('mongoose');
const moment = require('moment-timezone');

// ใช้การเชื่อมต่อฐานข้อมูลจาก database.js
const connectDB = async () => {
    try {
        const nows = new Date();
        await mongoose.connect(
            "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
            { 'dbName': 'mglotto' }
        );
        console.log("MongoDB connected!-->" + nows);
    } catch (err) {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    }
};

// Import models
const LotteryCategory = require('../models/LotteryCategory');

const debugCategoriesStructure = async () => {
    try {
        console.log('🔍 ตรวจสอบโครงสร้างและข้อมูลของ lotto_categories');

        // ดึงข้อมูล categories ทั้งหมด
        const categories = await LotteryCategory.find({}).sort({ sortOrder: 1 });

        console.log(`\n📊 พบ categories ทั้งหมด: ${categories.length} รายการ`);

        // แสดงรายละเอียดแต่ละ category
        const categoryNames = [];

        categories.forEach((category, index) => {
            console.log(`\n--- Category ${index + 1} ---`);
            console.log(`ID: ${category._id}`);
            console.log(`Name (TH): ${category.name?.th || 'ไม่ระบุ'}`);
            console.log(`Name (EN): ${category.name?.en || 'ไม่ระบุ'}`);
            console.log(`Sort Order: ${category.sortOrder || 'ไม่ระบุ'}`);
            console.log(`Items Count: ${category.items?.length || 0}`);

            // เพิ่มชื่อ category ลงใน array
            if (category.name?.th) {
                categoryNames.push(category.name.th);
            } else if (category.name?.en) {
                categoryNames.push(category.name.en);
            }

            // แสดงรายละเอียด items (เฉพาะ 3 แรก)
            if (category.items && category.items.length > 0) {
                console.log('Items (แสดง 3 แรก):');
                category.items.slice(0, 3).forEach((item, itemIndex) => {
                    console.log(`  ${itemIndex + 1}. ${item.name?.th || item.name?.en || 'ไม่ระบุชื่อ'} (ID: ${item._id})`);
                });
                if (category.items.length > 3) {
                    console.log(`  ... และอีก ${category.items.length - 3} รายการ`);
                }
            }
        });

        console.log('\n📋 รายชื่อ Categories ทั้งหมด:');
        categoryNames.forEach((name, index) => {
            console.log(`${index + 1}. ${name}`);
        });

        console.log('\n🎯 Category Order Array สำหรับใช้ใน Frontend:');
        console.log('const categoryOrder = [');
        categoryNames.forEach((name, index) => {
            const comma = index < categoryNames.length - 1 ? ',' : '';
            console.log(`  "${name}"${comma}`);
        });
        console.log('];');

        return categoryNames;

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
        throw error;
    }
};

const main = async () => {
    try {
        await connectDB();
        await debugCategoriesStructure();

        console.log('\n✅ การตรวจสอบเสร็จสิ้น!');

        await mongoose.connection.close();
        console.log('ปิดการเชื่อมต่อฐานข้อมูลแล้ว');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
        process.exit(1);
    }
};

if (require.main === module) {
    main();
}

module.exports = {
    debugCategoriesStructure
}; 