const mongoose = require('mongoose');

// Simple test script to check database connection and lotto periods
async function testConnection() {
    try {
        // ใช้ connection string ของ MG LOTTO
        const uri = process.env.MONGODB_URI || 'mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017/mglotto';
        console.log('Connecting to MG LOTTO database at 82.112.238.186:57017');

        await mongoose.connect(uri);
        console.log('✅ Connected to MongoDB');

        // ใช้ native MongoDB driver เพื่อ bypass model issues
        const db = mongoose.connection.db;
        const collection = db.collection('lotto_periods');

        const count = await collection.countDocuments();
        console.log(`📊 Total documents in lotto_periods: ${count}`);

        if (count > 0) {
            // ดึงข้อมูล 3 records แรก
            const samples = await collection.find({}).limit(3).toArray();
            console.log('\n📋 Sample documents:');

            samples.forEach((doc, index) => {
                console.log(`\n--- Document ${index + 1} ---`);
                console.log('ID:', doc._id.toString());
                console.log('Name:', doc.name);
                console.log('Status:', doc.status);
                console.log('OpenAt:', doc.openAt);
                console.log('CloseAt:', doc.closeAt);
                console.log('LottoId:', doc.lottoId?.toString());
                console.log('Has detail:', !!doc.detail);

                if (doc.detail && doc.detail.length > 0) {
                    console.log('Detail[0] keys:', Object.keys(doc.detail[0]));
                    if (doc.detail[0].img_link) {
                        console.log('Image Link:', doc.detail[0].img_link);
                    }
                }
            });

            // ตรวจสอบ lottos collection ด้วย
            const lottosCollection = db.collection('lottos');
            const lottosCount = await lottosCollection.countDocuments();
            console.log(`\n🎲 Total documents in lottos: ${lottosCount}`);

            if (lottosCount > 0) {
                const lottoSample = await lottosCollection.findOne({});
                console.log('\n📝 Sample lotto document:');
                console.log('ID:', lottoSample._id.toString());
                console.log('Code:', lottoSample.code);
                console.log('Name:', lottoSample.name);
                console.log('Enabled:', lottoSample.enabled);
            }

        } else {
            console.log('❌ No documents found in lotto_periods collection');

            // ลอง list ทุก collections
            const collections = await db.listCollections().toArray();
            console.log('\n📂 Available collections:');
            collections.forEach(col => {
                console.log('- ' + col.name);
            });
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('Stack:', error.stack);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Disconnected from MongoDB');
    }
}

testConnection(); 