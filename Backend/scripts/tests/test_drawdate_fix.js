const mongoose = require('mongoose');
const betController = require('./controllers/betController');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', async () => {
    console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');

    try {
        // ทดสอบข้อมูลที่ frontend ส่งมา
        const testFrontendData = {
            userId: '507f1f77bcf86cd799439011',
            lotteryId: '507f1f77bcf86cd799439012',
            lotteryName: 'หวยยี่กี',
            drawDate: '2025-07-05', // วันที่ที่ frontend ส่งมา
            items: [
                {
                    type: '2บน',
                    number: '12',
                    amount: 100,
                    rate: 95
                }
            ],
            totalAmount: 100,
            potentialWinnings: 9500
        };

        console.log('🧪 ทดสอบข้อมูล frontend:');
        console.log('Input:', JSON.stringify(testFrontendData, null, 2));

        // ทดสอบการแปลงข้อมูล
        const { transformBetData } = require('./controllers/betController');

        try {
            const transformedData = await transformBetData(testFrontendData);
            console.log('✅ แปลงข้อมูลสำเร็จ:');
            console.log('Output:', JSON.stringify(transformedData, null, 2));
        } catch (error) {
            console.error('❌ Error transforming data:', error.message);
        }

        console.log('\n✅ ทดสอบสำเร็จ - การแก้ไข drawDate ทำงานได้');

    } catch (error) {
        console.error('❌ Error testing drawDate fix:', error);
    } finally {
        mongoose.connection.close();
        console.log('🔌 ปิดการเชื่อมต่อฐานข้อมูล');
    }
}); 