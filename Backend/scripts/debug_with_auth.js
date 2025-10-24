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

// ฟังก์ชันหลักสำหรับดึงและแสดงข้อมูล
const debugCategories = async () => {
    try {
        console.log('\n🔍 === เริ่มต้นการดึงข้อมูล lotto_categories ===\n');

        // ลองดึงข้อมูลจาก collection ต่างๆ
        const collections = ['lotto_categories', 'lottery_categories', 'categories', 'lottos', 'lotteries'];

        for (const collectionName of collections) {
            try {
                console.log(`\n📋 === ตรวจสอบ ${collectionName} collection ===`);
                const data = await mongoose.connection.db.collection(collectionName).find({}).limit(3).toArray();
                console.log(`พบข้อมูลใน ${collectionName}: ${data.length} รายการ`);

                if (data.length > 0) {
                    console.log(`ตัวอย่างข้อมูลแรก:`);
                    console.log(JSON.stringify(data[0], null, 2));
                }
            } catch (error) {
                console.log(`❌ ไม่สามารถเข้าถึง ${collectionName}: ${error.message}`);
            }
        }

        // ตรวจสอบ lotto_categories โดยเฉพาะ
        console.log('\n📋 === ตรวจสอบ lotto_categories โดยเฉพาะ ===');
        try {
            const categories = await mongoose.connection.db.collection('lotto_categories').find({}).toArray();
            console.log(`พบ categories ทั้งหมด: ${categories.length} รายการ`);

            if (categories.length > 0) {
                console.log('\n📊 รายละเอียด categories:');
                categories.forEach((category, index) => {
                    console.log(`\nCategory ${index + 1}:`);
                    console.log(`  ชื่อไทย: ${category.name?.th || 'ไม่ระบุ'}`);
                    console.log(`  ชื่ออังกฤษ: ${category.name?.en || 'ไม่ระบุ'}`);
                    console.log(`  ลำดับ: ${category.sortOrder || 'ไม่ระบุ'}`);
                    console.log(`  จำนวน items: ${category.items ? category.items.length : 0}`);

                    if (category.items && category.items.length > 0) {
                        console.log(`  รายการ items:`);
                        category.items.forEach((item, itemIndex) => {
                            console.log(`    ${itemIndex + 1}. ID: ${item._id}`);
                            console.log(`       ชื่อไทย: ${item.name?.th || 'ไม่ระบุ'}`);
                            console.log(`       ชื่ออังกฤษ: ${item.name?.en || 'ไม่ระบุ'}`);
                            console.log(`       ลำดับ: ${item.sortOrder || 'ไม่ระบุ'}`);
                        });
                    }
                });
            }
        } catch (error) {
            console.log(`❌ ไม่สามารถเข้าถึง lotto_categories: ${error.message}`);
        }

        // ตรวจสอบ lottos collection
        console.log('\n📋 === ตรวจสอบ lottos collection ===');
        try {
            const lotteries = await mongoose.connection.db.collection('lottos').find({}).limit(5).toArray();
            console.log(`พบ lotteries ทั้งหมด: ${lotteries.length} รายการ (แสดง 5 รายการแรก)`);

            lotteries.forEach((lottery, index) => {
                console.log(`\nLottery ${index + 1}:`);
                console.log(`  ID: ${lottery._id}`);
                console.log(`  ชื่อ: ${lottery.name || 'ไม่ระบุ'}`);
                console.log(`  เวลาเปิด: ${lottery.timeopen || 'ไม่ระบุ'}`);
                console.log(`  เวลาปิด: ${lottery.timeclose || 'ไม่ระบุ'}`);
                console.log(`  ช่วงเวลา: ${lottery.interval || 'ไม่ระบุ'}`);
                console.log(`  ลำดับ: ${lottery.sortOrder || 'ไม่ระบุ'}`);
            });
        } catch (error) {
            console.log(`❌ ไม่สามารถเข้าถึง lottos: ${error.message}`);
        }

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
        await debugCategories();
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
    debugCategories,
    disconnectDB
}; 