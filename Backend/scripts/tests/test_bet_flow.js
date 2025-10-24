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
        const testRequest = {
            body: {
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
            }
        };

        const mockResponse = {
            status: (code) => ({
                json: (data) => {
                    console.log(`Response (${code}):`, JSON.stringify(data, null, 2));
                }
            }),
            json: (data) => {
                console.log('Response:', JSON.stringify(data, null, 2));
            }
        };

        console.log('🧪 ทดสอบ bet flow ทั้งหมด:');
        console.log('Input:', JSON.stringify(testRequest.body, null, 2));

        // ทดสอบ createBet
        await betController.createBet(testRequest, mockResponse);

        console.log('\n✅ ทดสอบสำเร็จ - bet flow ทำงานได้');

    } catch (error) {
        console.error('❌ Error testing bet flow:', error);
    } finally {
        mongoose.connection.close();
        console.log('🔌 ปิดการเชื่อมต่อฐานข้อมูล');
    }
}); 