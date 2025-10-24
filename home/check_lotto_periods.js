const { MongoClient } = require('mongodb');

async function checkLottoPeriods() {
    // ใช้ connection string ของ MG LOTTO
    const uri = process.env.MONGODB_URI || 'mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017/mglotto';

    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('Connected to MG LOTTO database at 82.112.238.186:57017');

        const db = client.db();
        const collection = db.collection('lotto_periods');

        // ตรวจสอบจำนวนข้อมูลทั้งหมด
        const totalCount = await collection.countDocuments();
        console.log(`\n=== Total lotto_periods documents: ${totalCount} ===`);

        if (totalCount === 0) {
            console.log('No documents found in lotto_periods collection');
            return;
        }

        // ดึงข้อมูล 5 records แรก
        const sampleData = await collection.find({}).limit(5).toArray();
        console.log('\n=== Sample data (first 5 records) ===');
        sampleData.forEach((doc, index) => {
            console.log(`\n--- Record ${index + 1} ---`);
            console.log('ID:', doc._id);
            console.log('Name:', doc.name);
            console.log('Status:', doc.status);
            console.log('OpenAt:', doc.openAt);
            console.log('CloseAt:', doc.closeAt);
            console.log('Detail:', JSON.stringify(doc.detail, null, 2));

            if (doc.detail && doc.detail[0] && doc.detail[0].img_link) {
                console.log('Image Link:', doc.detail[0].img_link);
            } else {
                console.log('No image link found');
            }
        });

        // ตรวจสอบข้อมูลสำหรับวันนี้
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

        console.log(`\n=== Checking for today's periods (${startOfDay.toISOString()} to ${endOfDay.toISOString()}) ===`);

        const todayPeriods = await collection.find({
            $or: [
                {
                    openAt: { $gte: startOfDay, $lt: endOfDay }
                },
                {
                    closeAt: { $gte: startOfDay, $lt: endOfDay }
                },
                {
                    openAt: { $lt: startOfDay },
                    closeAt: { $gt: endOfDay }
                }
            ]
        }).toArray();

        console.log(`Found ${todayPeriods.length} periods for today`);

        if (todayPeriods.length > 0) {
            console.log('\n=== Today\'s periods ===');
            todayPeriods.forEach((period, index) => {
                console.log(`\n--- Period ${index + 1} ---`);
                console.log('Name:', period.name);
                console.log('Status:', period.status);
                console.log('Open:', new Date(period.openAt).toLocaleString('th-TH'));
                console.log('Close:', new Date(period.closeAt).toLocaleString('th-TH'));
                console.log('Has detail:', !!period.detail);
                console.log('Has image:', !!(period.detail && period.detail[0] && period.detail[0].img_link));
            });
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await client.close();
    }
}

checkLottoPeriods(); 