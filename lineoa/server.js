const express = require('express');
const line = require('@line/bot-sdk');
const config = require('./config');
const { connectDB } = require('./database');

// สร้าง LINE client
const client = new line.Client({
    channelAccessToken: config.line.channelAccessToken
});

// สร้าง Express app
const app = express();

// Configuration สำหรับ LINE SDK middleware
const lineConfig = {
    channelAccessToken: config.line.channelAccessToken,
    channelSecret: config.line.channelSecret
};

// ฟังก์ชันจัดการข้อความ
async function handleEvent(event) {
    if (event.type !== 'message' || event.message.type !== 'text') {
        return Promise.resolve(null);
    }

    const message = event.message.text.trim();
    let replyMessage;

    // จัดการข้อความตามคำสั่งที่กำหนด
    switch (message) {
        case 'แทงหวย':
            replyMessage = {
                type: 'text',
                text: '🎯 บริการแทงหวย\n\nท่านสามารถแทงหวยได้ทุกประเภท:\n• หวยรัฐบาล\n• หวยหุ้น\n• หวยยี่กี\n\nกรุณาเลือกประเภทหวยที่ต้องการแทง'
            };
            break;

        case 'ตรวจสอบบิลหวย':
            replyMessage = {
                type: 'text',
                text: '🔍 ตรวจสอบบิลหวย\n\nกรุณาส่งรหัสบิลหวยของท่าน\nหรือถ่ายรูปบิลหวยมาเพื่อตรวจสอบผลรางวัล\n\nระบบจะตรวจสอบและแจ้งผลให้ทราบทันที'
            };
            break;

        case 'ฝากเงิน':
            replyMessage = {
                type: 'text',
                text: '💰 บริการฝากเงิน\n\nช่องทางการฝากเงิน:\n• โอนผ่านธนาคาร\n• True Money Wallet\n• PromptPay\n\nขั้นต่ำ 100 บาท\nระบบจะเข้าเครดิตทันทีหลังโอน'
            };
            break;

        case 'คาสิโน':
            replyMessage = {
                type: 'text',
                text: '🎰 คาสิโนออนไลน์\n\nเกมส์ที่ให้บริการ:\n• บาคาร่า\n• รูเล็ต\n• ไฮโล\n• เสือมังกร\n• สล็อต\n\nพร้อมเดิมพันขั้นต่ำเพียง 10 บาท'
            };
            break;

        case 'แทงบอล':
            replyMessage = {
                type: 'text',
                text: '⚽ บริการแทงบอล\n\nประเภทการเดิมพัน:\n• บอลเดี่ยว\n• บอลชุด\n• บอลเต็งแรก\n• สูงต่ำ\n• ทำประตู\n\nเปิดรับแทงทุกลีกดังทั่วโลก'
            };
            break;

        case 'ถอนเงิน':
            replyMessage = {
                type: 'text',
                text: '💸 บริการถอนเงิน\n\nขั้นตอนการถอนเงิน:\n1. กรอกจำนวนเงินที่ต้องการถอน\n2. ระบุข้อมูลบัญชีธนาคาร\n3. ระบบจะโอนภายใน 5 นาที\n\nขั้นต่ำ 100 บาท'
            };
            break;

        default:
            replyMessage = {
                type: 'text',
                text: `สวัสดีครับ! 👋\n\nยินดีต้อนรับสู่ Ultra7 LINE Official Account\n\nบริการของเรา:\n• แทงหวย\n• ตรวจสอบบิลหวย\n• ฝากเงิน\n• คาสิโน\n• แทงบอล\n• ถอนเงิน\n\nกรุณาพิมพ์คำสั่งที่ต้องการใช้บริการ`
            };
    }

    // ส่งข้อความตอบกลับ
    return client.replyMessage(event.replyToken, replyMessage);
}

// Middleware สำหรับ webhook
app.post('/webhook', line.middleware(lineConfig), (req, res) => {
    Promise
        .all(req.body.events.map(handleEvent))
        .then((result) => res.json(result))
        .catch((err) => {
            console.error('Error handling events:', err);
            res.status(500).end();
        });
});

// Route สำหรับตรวจสอบสถานะ server
app.get('/', (req, res) => {
    res.send('Ultra7 LINE OA Server is running! 🚀');
});

// Route สำหรับ health check
app.get('/health', (req, res) => {
    const mongoose = require('mongoose');
    const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';

    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'Ultra7 LINE Official Account',
        database: {
            status: dbStatus,
            name: mongoose.connection.name || 'Not connected'
        }
    });
});

// เริ่มต้น server และเชื่อมต่อฐานข้อมูล
async function startServer() {
    try {
        // เชื่อมต่อฐานข้อมูล
        await connectDB();

        // เริ่มต้น server
        const PORT = config.server.port;
        app.listen(PORT, () => {
            console.log(`🚀 Ultra7 LINE OA Server is running on port ${PORT}`);
            console.log(`📱 Webhook URL: http://localhost:${PORT}/webhook`);
            console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// เริ่มต้นแอพพลิเคชั่น
startServer();