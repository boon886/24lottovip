const axios = require('axios');

// ข้อมูลทดสอบ
const testBetData = {
    userId: "507f1f77bcf86cd799439011", // ObjectId ตัวอย่าง
    lotteryId: "test123",
    lotteryName: "หวยรัฐบาล",
    drawDate: "2025-01-04",
    items: [
        {
            type: "2-digit-top",
            number: "12",
            amount: 100,
            category: "2-digit",
            label: "2 ตัวบน",
            potentialWinning: 900,
            rate: 90
        }
    ],
    totalAmount: 100,
    potentialWinnings: 900
};

async function testCreateBet() {
    try {
        console.log('🧪 Testing createBet API...');
        console.log('📤 Sending data:', JSON.stringify(testBetData, null, 2));

        const response = await axios.post('http://localhost:4001/api/bets', testBetData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('✅ Success! Response:', response.data);
    } catch (error) {
        console.log('❌ Error:', error.response?.data || error.message);
        console.log('📊 Status:', error.response?.status);
    }
}

async function testHealth() {
    try {
        console.log('🏥 Testing health endpoint...');
        const response = await axios.get('http://localhost:4001/hello');
        console.log('✅ Backend is running:', response.data);
        return true;
    } catch (error) {
        console.log('❌ Backend not responding:', error.message);
        return false;
    }
}

async function runTests() {
    console.log('🚀 Starting API tests...\n');

    const isHealthy = await testHealth();
    if (!isHealthy) {
        console.log('💀 Backend is not running. Please start the backend first.');
        return;
    }

    console.log('\n' + '='.repeat(50));
    await testCreateBet();
}

runTests(); 