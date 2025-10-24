const mongoose = require('mongoose');

// Database connection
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

async function checkAllCollections() {
    try {
        await connectDB();

        console.log("🔍 ตรวจสอบ collections ทั้งหมดในฐานข้อมูล...");

        // 1. ดู collections ทั้งหมด
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log(`📊 พบ collections ทั้งหมด: ${collections.length} รายการ`);

        collections.forEach((collection, index) => {
            console.log(`${index + 1}. ${collection.name}`);
        });

        // 2. ตรวจสอบ collections ที่เกี่ยวข้องกับ lottery
        const lotteryRelatedCollections = collections.filter(col =>
            col.name.toLowerCase().includes('lotto') ||
            col.name.toLowerCase().includes('lottery') ||
            col.name.toLowerCase().includes('bill') ||
            col.name.toLowerCase().includes('summary')
        );

        console.log(`\n🎯 Collections ที่เกี่ยวข้องกับ lottery: ${lotteryRelatedCollections.length} รายการ`);
        lotteryRelatedCollections.forEach((collection, index) => {
            console.log(`${index + 1}. ${collection.name}`);
        });

        // 3. ตรวจสอบจำนวน documents ในแต่ละ collection ที่เกี่ยวข้อง
        for (const collection of lotteryRelatedCollections) {
            try {
                const count = await mongoose.connection.db.collection(collection.name).countDocuments();
                console.log(`\n📋 ${collection.name}: ${count} documents`);

                if (count > 0 && count <= 10) {
                    // แสดงตัวอย่าง documents
                    const sampleDocs = await mongoose.connection.db.collection(collection.name).find({}).limit(3).toArray();
                    console.log("   ตัวอย่าง documents:");
                    sampleDocs.forEach((doc, index) => {
                        console.log(`   ${index + 1}. _id: ${doc._id}`);
                        // แสดง fields ที่สำคัญ
                        const importantFields = ['lottoPeriodId', 'status', 'betResult', 'betRefund', 'lottobills'];
                        importantFields.forEach(field => {
                            if (doc[field] !== undefined) {
                                console.log(`      ${field}: ${JSON.stringify(doc[field]).substring(0, 100)}`);
                            }
                        });
                    });
                }
            } catch (error) {
                console.log(`   ❌ ไม่สามารถเข้าถึง collection ${collection.name}: ${error.message}`);
            }
        }

        // 4. ค้นหา documents ที่มี lottoPeriodId
        console.log("\n🔍 ค้นหา documents ที่มี lottoPeriodId...");
        for (const collection of lotteryRelatedCollections) {
            try {
                const docsWithLottoPeriodId = await mongoose.connection.db.collection(collection.name)
                    .find({ lottoPeriodId: { $exists: true } })
                    .limit(5)
                    .toArray();

                if (docsWithLottoPeriodId.length > 0) {
                    console.log(`\n📋 ${collection.name} - พบ documents ที่มี lottoPeriodId: ${docsWithLottoPeriodId.length} รายการ`);
                    docsWithLottoPeriodId.forEach((doc, index) => {
                        console.log(`   ${index + 1}. _id: ${doc._id}`);
                        console.log(`      lottoPeriodId: ${doc.lottoPeriodId}`);
                        if (doc.lottobills) {
                            console.log(`      จำนวน lottobills: ${doc.lottobills.length}`);
                        }
                    });
                }
            } catch (error) {
                console.log(`   ❌ ไม่สามารถค้นหาใน ${collection.name}: ${error.message}`);
            }
        }

    } catch (error) {
        console.error("❌ เกิดข้อผิดพลาด:", error);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 ปิดการเชื่อมต่อฐานข้อมูล");
    }
}

// รันสคริปต์
checkAllCollections(); 