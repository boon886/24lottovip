const mongoose = require('mongoose');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

db.once('open', async () => {
    console.log('🔍 ตรวจสอบสถานะฐานข้อมูล...\n');

    try {
        // ตรวจสอบ collections ทั้งหมด
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📋 Collections ที่มีในฐานข้อมูล:');
        collections.forEach((collection, index) => {
            console.log(`  ${index + 1}. ${collection.name}`);
        });

        // ตรวจสอบข้อมูลในแต่ละ collection
        console.log('\n📊 จำนวนข้อมูลในแต่ละ collection:');

        for (const collection of collections) {
            const count = await mongoose.connection.db.collection(collection.name).countDocuments();
            console.log(`  ${collection.name}: ${count} รายการ`);

            // แสดงข้อมูลตัวอย่าง (ถ้ามี)
            if (count > 0) {
                const sample = await mongoose.connection.db.collection(collection.name).findOne();
                console.log(`    ตัวอย่าง: ${JSON.stringify(sample, null, 2).substring(0, 200)}...`);
            }
        }

        // ตรวจสอบ lotto_bills โดยตรง
        console.log('\n🔍 ตรวจสอบ lotto_bills โดยตรง:');
        const billsCollection = mongoose.connection.db.collection('lotto_bills');
        const billsCount = await billsCollection.countDocuments();
        console.log(`  จำนวน bills: ${billsCount}`);

        if (billsCount > 0) {
            const bills = await billsCollection.find({}).limit(5).toArray();
            console.log('  ข้อมูลตัวอย่าง:');
            bills.forEach((bill, index) => {
                console.log(`    ${index + 1}. _id: ${bill._id}, lottoPeriodId: ${bill.lottoPeriodId}, betTotal: ${bill.betTotal}`);
            });
        }

        // ตรวจสอบ lotto_billsumaries โดยตรง
        console.log('\n🔍 ตรวจสอบ lotto_billsumaries โดยตรง:');
        const summariesCollection = mongoose.connection.db.collection('lotto_billsumaries');
        const summariesCount = await summariesCollection.countDocuments();
        console.log(`  จำนวน summaries: ${summariesCount}`);

        if (summariesCount > 0) {
            const summaries = await summariesCollection.find({}).limit(5).toArray();
            console.log('  ข้อมูลตัวอย่าง:');
            summaries.forEach((summary, index) => {
                console.log(`    ${index + 1}. _id: ${summary._id}, lottoPeriodId: ${summary.lottoPeriodId}, lottobills: ${summary.lottobills ? summary.lottobills.length : 0}`);
            });
        }

        // ตรวจสอบ lotto_periods โดยตรง
        console.log('\n🔍 ตรวจสอบ lotto_periods โดยตรง:');
        const periodsCollection = mongoose.connection.db.collection('lotto_periods');
        const periodsCount = await periodsCollection.countDocuments();
        console.log(`  จำนวน periods: ${periodsCount}`);

        if (periodsCount > 0) {
            const periods = await periodsCollection.find({}).limit(5).toArray();
            console.log('  ข้อมูลตัวอย่าง:');
            periods.forEach((period, index) => {
                console.log(`    ${index + 1}. _id: ${period._id}, name: ${period.name}, status: ${period.status}`);
            });
        }

        // ตรวจสอบ users โดยตรง
        console.log('\n🔍 ตรวจสอบ users โดยตรง:');
        const usersCollection = mongoose.connection.db.collection('users');
        const usersCount = await usersCollection.countDocuments();
        console.log(`  จำนวน users: ${usersCount}`);

        if (usersCount > 0) {
            const users = await usersCollection.find({}).limit(5).toArray();
            console.log('  ข้อมูลตัวอย่าง:');
            users.forEach((user, index) => {
                console.log(`    ${index + 1}. _id: ${user._id}, username: ${user.username}, totalCredit: ${user.totalCredit}`);
            });
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        mongoose.connection.close();
    }
}); 