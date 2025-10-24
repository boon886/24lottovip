const mongoose = require('mongoose');
const moment = require('moment');

// เชื่อมต่อฐานข้อมูล MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/mylot', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ เชื่อมต่อฐานข้อมูล MongoDB สำเร็จ');
    } catch (error) {
        console.error('❌ ไม่สามารถเชื่อมต่อฐานข้อมูลได้:', error.message);
        process.exit(1);
    }
};

// ใช้ Schema ที่มีอยู่แล้วในโปรเจค
const LotteryCategory = mongoose.model('LotteryCategory', new mongoose.Schema({
    name: {
        th: String,
        en: String
    },
    items: [mongoose.Schema.Types.ObjectId],
    sortOrder: Number
}));

const Lottery = mongoose.model('Lottery', new mongoose.Schema({
    name: {
        th: String,
        en: String
    },
    type: String,
    status: String,
    img_link: String
}));

// ฟังก์ชันหลักสำหรับดึงและแสดงข้อมูล
const debugLottoCategories = async () => {
    try {
        console.log('\n🔍 === เริ่มต้นการดึงข้อมูล lotto_categories ===\n');

        // ดึงข้อมูล lotto_categories ทั้งหมด
        const categories = await LotteryCategory.find().sort({ sortOrder: 1 });

        console.log(`📊 พบ categories ทั้งหมด: ${categories.length} รายการ\n`);

        // วนลูปแสดงข้อมูลแต่ละ category
        for (let i = 0; i < categories.length; i++) {
            const category = categories[i];

            console.log(`\n📋 === Category ${i + 1}: ${category.name.th} ===`);
            console.log(`   ชื่อภาษาอังกฤษ: ${category.name.en}`);
            console.log(`   ลำดับ: ${category.sortOrder}`);
            console.log(`   จำนวน items: ${category.items ? category.items.length : 0}`);

            if (category.items && category.items.length > 0) {
                console.log('\n   📝 รายการหวยในหมวดหมู่นี้:');

                // ดึงข้อมูลหวยสำหรับแต่ละ item
                for (let j = 0; j < category.items.length; j++) {
                    const itemId = category.items[j];

                    try {
                        // ค้นหาข้อมูลหวยจาก ID
                        const lottery = await Lottery.findById(itemId);

                        if (lottery) {
                            console.log(`   ${j + 1}. ID: ${itemId}`);
                            console.log(`      ชื่อไทย: ${lottery.name?.th || 'ไม่ระบุ'}`);
                            console.log(`      ชื่ออังกฤษ: ${lottery.name?.en || 'ไม่ระบุ'}`);
                            console.log(`      ประเภท: ${lottery.type || 'ไม่ระบุ'}`);
                            console.log(`      สถานะ: ${lottery.status || 'ไม่ระบุ'}`);
                            console.log(`      รูปภาพ: ${lottery.img_link || 'ไม่ระบุ'}`);
                        } else {
                            console.log(`   ${j + 1}. ID: ${itemId} - ❌ ไม่พบข้อมูลหวย`);
                        }
                    } catch (error) {
                        console.log(`   ${j + 1}. ID: ${itemId} - ❌ เกิดข้อผิดพลาด: ${error.message}`);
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
            console.log(`${index + 1}. ${cat.name.th} (${cat.name.en}) - ${cat.items ? cat.items.length : 0} items`);
        });

        // แสดงข้อมูลเพิ่มเติม
        console.log('\n🔍 === ข้อมูลเพิ่มเติม ===');

        // ตรวจสอบข้อมูลในฐานข้อมูลโดยตรง
        console.log('\n📊 ตรวจสอบข้อมูลในฐานข้อมูลโดยตรง:');
        categories.forEach((cat, index) => {
            console.log(`Category ${index + 1}: ${cat.name.th}`);
            console.log(`  items count: ${cat.items?.length || 0}`);
            if (cat.items && cat.items.length > 0) {
                console.log(`  items[0]:`, JSON.stringify(cat.items[0], null, 2));
                console.log(`  items[0] type:`, typeof cat.items[0]);
                console.log(`  items[0] constructor:`, cat.items[0]?.constructor?.name);
            }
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
        await debugLottoCategories();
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
    debugLottoCategories,
    disconnectDB
}; 