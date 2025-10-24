const mongoose = require('mongoose');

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

// ฟังก์ชันทดสอบการเชื่อมต่อและแสดงข้อมูล
const testConnection = async () => {
    try {
        console.log('\n🔍 === ทดสอบการเชื่อมต่อฐานข้อมูล ===\n');

        // แสดงรายชื่อ collections ทั้งหมด
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📊 Collections ที่มีอยู่ในฐานข้อมูล:');
        collections.forEach((collection, index) => {
            console.log(`${index + 1}. ${collection.name}`);
        });

        // ตรวจสอบ lotto_categories collection
        console.log('\n📋 === ตรวจสอบ lotto_categories collection ===');
        try {
            const categories = await mongoose.connection.db.collection('lotto_categories').find({}).toArray();
            console.log(`พบข้อมูลใน lotto_categories: ${categories.length} รายการ`);

            if (categories.length > 0) {
                console.log('\nตัวอย่างข้อมูลแรก:');
                console.log(JSON.stringify(categories[0], null, 2));
            }
        } catch (error) {
            console.log(`❌ ไม่สามารถเข้าถึง lotto_categories: ${error.message}`);
        }

        // ตรวจสอบ lottos collection
        console.log('\n📋 === ตรวจสอบ lottos collection ===');
        try {
            const lotteries = await mongoose.connection.db.collection('lottos').find({}).toArray();
            console.log(`พบข้อมูลใน lottos: ${lotteries.length} รายการ`);

            if (lotteries.length > 0) {
                console.log('\nตัวอย่างข้อมูลแรก:');
                console.log(JSON.stringify(lotteries[0], null, 2));
            }
        } catch (error) {
            console.log(`❌ ไม่สามารถเข้าถึง lottos: ${error.message}`);
        }

        // ตรวจสอบ collections อื่นๆ ที่อาจเกี่ยวข้อง
        console.log('\n📋 === ตรวจสอบ collections อื่นๆ ===');
        const relatedCollections = ['lottery_categories', 'lotteries', 'lottery', 'categories'];

        for (const collectionName of relatedCollections) {
            try {
                const count = await mongoose.connection.db.collection(collectionName).countDocuments();
                console.log(`${collectionName}: ${count} รายการ`);
            } catch (error) {
                console.log(`${collectionName}: ไม่พบ collection`);
            }
        }

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการทดสอบ:', error.message);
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
        await testConnection();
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
    testConnection,
    disconnectDB
}; 