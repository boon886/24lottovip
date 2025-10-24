const express = require('express');
const app = express();

// CORS middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');

    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

app.use(express.json());

// Test route
app.get('/api/bets/balance', (req, res) => {
    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({
            success: false,
            message: 'ไม่พบข้อมูลผู้ใช้งาน'
        });
    }

    // Mock data สำหรับทดสอบ
    res.json({
        success: true,
        data: {
            balance: 1000,
            remainCredit: 1000,
            usedCredit: 0,
            totalCredit: 1000,
            userId: userId,
            username: 'testuser',
            name: 'ผู้ใช้ทดสอบ'
        }
    });
});

app.get('/hello', (req, res) => {
    res.send('Hello World!');
});

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => {
    console.log(`✅ Backend test server is running on port ${PORT}`);
});

module.exports = app; 