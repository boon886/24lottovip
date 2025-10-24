const mongoose = require('mongoose');

// เชื่อมต่อฐานข้อมูล MongoDB แบบไม่ต้องยืนยันตัวตน
const connectDB = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/mylot?authSource=admin', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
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

        // ดึงข้อมูล lotto_categories ทั้งหมด
        const categories = await mongoose.connection.db.collection('lotto_categories').find({}).toArray();

        console.log(`📊 พบ categories ทั้งหมด: ${categories.length} รายการ\n`);

        // วนลูปแสดงข้อมูลแต่ละ category
        for (let i = 0; i < categories.length; i++) {
            const category = categories[i];

            console.log(`\n📋 === Category ${i + 1}: ${category.name?.th || 'ไม่ระบุชื่อ'} ===`);
            console.log(`   ชื่อภาษาอังกฤษ: ${category.name?.en || 'ไม่ระบุ'}`);
            console.log(`   ลำดับ: ${category.sortOrder || 'ไม่ระบุ'}`);
            console.log(`   จำนวน items: ${category.items ? category.items.length : 0}`);

            if (category.items && category.items.length > 0) {
                console.log('\n   📝 รายการหวยในหมวดหมู่นี้:');

                // ดึงข้อมูลหวยสำหรับแต่ละ item
                for (let j = 0; j < category.items.length; j++) {
                    const item = category.items[j];

                    console.log(`   ${j + 1}. ID: ${item._id}`);
                    console.log(`      ชื่อไทย: ${item.name?.th || 'ไม่ระบุ'}`);
                    console.log(`      ชื่ออังกฤษ: ${item.name?.en || 'ไม่ระบุ'}`);
                    console.log(`      ลำดับ: ${item.sortOrder || 'ไม่ระบุ'}`);

                    // ค้นหาข้อมูลเพิ่มเติมจาก lottos collection
                    try {
                        const lottery = await mongoose.connection.db.collection('lottos').findOne({ _id: item._id });
                        if (lottery) {
                            console.log(`      ข้อมูลจาก lottos collection:`);
                            console.log(`         ชื่อ: ${lottery.name || 'ไม่ระบุ'}`);
                            console.log(`         เวลาเปิด: ${lottery.timeopen || 'ไม่ระบุ'}`);
                            console.log(`         เวลาปิด: ${lottery.timeclose || 'ไม่ระบุ'}`);
                            console.log(`         ช่วงเวลา: ${lottery.interval || 'ไม่ระบุ'}`);
                            console.log(`         ลำดับ: ${lottery.sortOrder || 'ไม่ระบุ'}`);
                        } else {
                            console.log(`      ❌ ไม่พบข้อมูลใน lottos collection`);
                        }
                    } catch (error) {
                        console.log(`      ❌ เกิดข้อผิดพลาดในการค้นหา: ${error.message}`);
                    }
                }
            } else {
                console.log('   ❌ ไม่มี items ในหมวดหมู่นี้');
            }

            console.log('   ' + '='.repeat(50));
        }

        // สรุปข้อมูลทั้งหมด
        console.log('\n📈 === สรุปข้อมูลทั้งหมด ===');
        console.log(`จำนวน categories ทั้งหมด: ${categories.length}`);

        const totalItems = categories.reduce((sum, cat) => {
            return sum + (cat.items ? cat.items.length : 0);
        }, 0);

        console.log(`จำนวน items ทั้งหมด: ${totalItems}`);

        // แสดงรายชื่อ categories ทั้งหมด
        console.log('\n📋 รายชื่อ categories ทั้งหมด:');
        categories.forEach((cat, index) => {
            console.log(`${index + 1}. ${cat.name?.th || 'ไม่ระบุ'} (${cat.name?.en || 'ไม่ระบุ'}) - ${cat.items ? cat.items.length : 0} items`);
        });

        // แสดงข้อมูลเพิ่มเติม
        console.log('\n🔍 === ข้อมูลเพิ่มเติม ===');

        // ตรวจสอบข้อมูลในฐานข้อมูลโดยตรง
        console.log('\n📊 ตรวจสอบข้อมูลในฐานข้อมูลโดยตรง:');
        categories.forEach((cat, index) => {
            console.log(`Category ${index + 1}: ${cat.name?.th || 'ไม่ระบุ'}`);
            console.log(`  items count: ${cat.items?.length || 0}`);
            if (cat.items && cat.items.length > 0) {
                console.log(`  items[0]:`, JSON.stringify(cat.items[0], null, 2));
                console.log(`  items[0]._id:`, cat.items[0]._id);
                console.log(`  items[0].name:`, cat.items[0].name);
            }
        });

        // ตรวจสอบข้อมูลใน lottos collection
        console.log('\n📊 ตรวจสอบข้อมูลใน lottos collection:');
        const allLotteries = await mongoose.connection.db.collection('lottos').find({}).limit(5).toArray();
        console.log(`พบ lotteries ทั้งหมด: ${allLotteries.length} รายการ (แสดง 5 รายการแรก)`);
        allLotteries.forEach((lottery, index) => {
            console.log(`Lottery ${index + 1}:`, {
                _id: lottery._id,
                name: lottery.name,
                timeopen: lottery.timeopen,
                timeclose: lottery.timeclose,
                interval: lottery.interval,
                sortOrder: lottery.sortOrder
            });
        });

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