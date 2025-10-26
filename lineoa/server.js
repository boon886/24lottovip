const express = require('express');
const line = require('@line/bot-sdk');
const config = require('./config');
const { connectDB } = require('./database');
const LottoPeriod = require('./models/LottoPeriod');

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

// ฟังก์ชันสร้าง Flex Message สำหรับแสดงรายชื่อหวย
function createLottoFlexMessage(lotteries) {
    const bubbles = lotteries.map((lottery, index) => ({
        type: 'bubble',
        size: 'micro',
        body: {
            type: 'box',
            layout: 'vertical',
            contents: [
                {
                    type: 'text',
                    text: lottery.name,
                    weight: 'bold',
                    size: 'sm',
                    color: '#1DB446',
                    wrap: true
                },
                {
                    type: 'text',
                    text: lottery.type,
                    size: 'xs',
                    color: '#666666',
                    margin: 'sm'
                },
                {
                    type: 'text',
                    text: `เวลา: ${lottery.draw_time}`,
                    size: 'xs',
                    color: '#666666'
                },
                {
                    type: 'text',
                    text: `สถานะ: ${lottery.status === 'open' ? 'เปิดรับแทง' : lottery.status === 'closed' ? 'ปิดรับแทง' : 'กำลังออกผล'}`,
                    size: 'xs',
                    color: lottery.status === 'open' ? '#1DB446' : lottery.status === 'closed' ? '#FF6B6B' : '#FFA500',
                    margin: 'sm'
                }
            ],
            paddingAll: 'sm'
        },
        footer: {
            type: 'box',
            layout: 'vertical',
            contents: [
                {
                    type: 'button',
                    action: {
                        type: 'postback',
                        label: 'แทงหวย',
                        data: `bet_lottery_${index}`,
                        displayText: `แทงหวย ${lottery.name}`
                    },
                    style: 'primary',
                    color: '#1DB446',
                    height: 'sm'
                }
            ],
            paddingAll: 'sm'
        }
    }));

    return {
        type: 'flex',
        altText: 'รายการหวยที่เปิดรับแทง',
        contents: {
            type: 'carousel',
            contents: bubbles
        }
    };
}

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
            try {
                // ค้นหาข้อมูลหวยจากฐานข้อมูล
                const today = new Date().toISOString().split('T')[0];
                const lottoData = await LottoPeriod.find({
                    day_rounds: today
                });

                if (lottoData && lottoData.lotteries && lottoData.lotteries.length > 0) {
                    // สร้าง Flex Message จากข้อมูลในฐานข้อมูล

                    lottoData.lotteries.forEach(lottery => {
                        console.log(lottery);
                    });
                    replyMessage = createLottoFlexMessage(lottoData.lotteries);
                    console.log('✅ แสดงรายการหวยสำเร็จ:', lottoData.lotteries.map(l => l.name).join(', '));
                } else {
                    // ถ้าไม่พบข้อมูลในฐานข้อมูล ให้แสดงข้อความเริ่มต้น
                    replyMessage = {
                        type: 'text',
                        text: '🎯 บริการแทงหวย\n\nไม่พบข้อมูลหวยสำหรับวันที่ 2025-10-26\n\nกรุณาติดต่อแอดมินเพื่อเพิ่มข้อมูลหวย'
                    };
                    console.log('❌ ไม่พบข้อมูลหวยในฐานข้อมูล');
                }
            } catch (error) {
                console.error('❌ Error fetching lottery data:', error);
                replyMessage = {
                    type: 'text',
                    text: '❌ เกิดข้อผิดพลาดในการดึงข้อมูลหวย\n\nกรุณาลองใหม่อีกครั้ง หรือติดต่อแอดมิน'
                };
            }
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
    const config = require('./config');
    const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';

    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'Ultra7 LINE Official Account',
        database: {
            status: dbStatus,
            name: config.database.name || mongoose.connection.name || 'Not connected'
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