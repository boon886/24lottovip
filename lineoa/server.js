const express = require('express');
const line = require('@line/bot-sdk');
const config = require('./config');
const { connectDB } = require('./database');
// ไม่ใช้ Mongoose Model เพราะข้อมูลอยู่ใน collection ที่แตกต่างกัน

// สร้าง LINE client
const client = new line.Client({
    channelAccessToken: config.line.channelAccessToken
});

// สร้าง Express app
const app = express();
const path = require('path');

// ตั้งค่า static files สำหรับเก็บรูปภาพ
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));

// Configuration สำหรับ LINE SDK middleware
const lineConfig = {
    channelAccessToken: config.line.channelAccessToken,
    channelSecret: config.line.channelSecret
};

// ฟังก์ชันสร้าง Flex Message สำหรับแสดงรายชื่อหวย
function createLottoFlexMessage(lottoCategories) {
    const bubbles = lottoCategories.map((lottoCategory, index) => {
        // แปลง name object เป็น string
        let lotteryName = 'หวย';
        if (lottoCategory.name && lottoCategory.name.th) {
            lotteryName = lottoCategory.name.th;
        } else if (lottoCategory.name && typeof lottoCategory.name === 'string') {
            lotteryName = lottoCategory.name;
        }

        // ตรวจสอบว่ามีรูปภาพใน lottoCategory หรือไม่
        let imageUrl = lottoCategory.image || lottoCategory.icon || null;

        // ตรวจสอบและปรับ URL ให้ถูกต้อง
        if (imageUrl) {
            // ถ้าเป็น localhost URL ให้ใช้ placeholder แทน
            if (imageUrl.includes('localhost')) {
                imageUrl = 'https://via.placeholder.com/1024x1024/1DB446/FFFFFF?text=' + encodeURIComponent(lotteryName);
            }
            // ถ้าเป็น relative path ให้แปลงเป็น HTTPS URL เต็ม
            else if (imageUrl.startsWith('/images/')) {
                imageUrl = 'https://lineoa.ultra7.uk' + imageUrl;
            }
            // ถ้าเป็น relative path แบบอื่น ให้แปลงเป็น HTTPS URL เต็ม
            else if (!imageUrl.startsWith('http')) {
                imageUrl = 'https://lineoa.ultra7.uk/images/' + imageUrl;
            }

            console.log('🖼️ Image URL:', imageUrl);
        }

        // ถ้าไม่มีรูปภาพเลย ให้ใช้ placeholder สีเขียว
        if (!imageUrl) {
            imageUrl = 'https://via.placeholder.com/1024x1024/1DB446/FFFFFF?text=' + encodeURIComponent(lotteryName);
            console.log('🖼️ Using placeholder image:', imageUrl);
        }

        return {
            type: 'bubble',
            size: 'kilo', // เปลี่ยนจาก micro เป็น kilo เพื่อให้รูปใหญ่ขึ้น
            // แสดงเฉพาะรูปภาพ
            ...(imageUrl ? {
                hero: {
                    type: 'image',
                    url: imageUrl,
                    size: 'full',
                    aspectRatio: '20:13',
                    aspectMode: 'cover',
                    action: {
                        type: 'postback',
                        data: `bet_lottery_${lottoCategory._id}`,
                        displayText: `แทงหวย ${lotteryName}`
                    }
                }
            } : {})
        };
    });

    return {
        type: 'flex',
        altText: 'รายการหวยที่เปิดรับแทง',
        contents: {
            type: 'carousel',
            contents: bubbles
        }
    };
}

// ฟังก์ชันสร้าง Flex Message สำหรับแสดงรายละเอียดหวย
async function createLottoDetailFlexMessage(lottoCategory) {
    const lotteryName = lottoCategory.name?.th || lottoCategory.name || 'หวย';
    const lotteryDescription = lottoCategory.description || 'รายละเอียดหวย';

    // ดึงข้อมูลหวยเพิ่มเติมจากฐานข้อมูล
    let additionalInfo = '';
    try {
        const mongoose = require('mongoose');
        const config = require('./config');

        // ดึงข้อมูลจาก collection อื่นๆ ที่เกี่ยวข้อง (ถ้ามี)
        // เช่น lotto_periods, lotto_results, etc.
        const lottoPeriodsCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_periods');
        const periods = await lottoPeriodsCollection.find({
            category_id: lottoCategory._id
        }).limit(3).toArray();

        if (periods && periods.length > 0) {
            additionalInfo = `\n\n📅 รอบล่าสุด:\n`;
            periods.forEach((period, index) => {
                const roundInfo = period.round ? `รอบที่ ${period.round}` : `รอบที่ ${index + 1}`;
                const statusInfo = period.status === 'open' ? '🟢 เปิดรับแทง' :
                    period.status === 'closed' ? '🔴 ปิดรับแทง' : '🟡 กำลังออกผล';
                additionalInfo += `• ${roundInfo} - ${statusInfo}\n`;
            });
        }

        // ดึงข้อมูลผลรางวัลล่าสุด (ถ้ามี)
        const lottoResultsCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_results');
        const latestResult = await lottoResultsCollection.findOne({
            category_id: lottoCategory._id
        }, { sort: { created_at: -1 } });

        if (latestResult && latestResult.winning_numbers) {
            additionalInfo += `\n🏆 ผลรางวัลล่าสุด: ${latestResult.winning_numbers}`;
        }

    } catch (error) {
        console.log('⚠️ ไม่สามารถดึงข้อมูลเพิ่มเติมได้:', error.message);
        // ไม่ต้องแสดง error ให้ผู้ใช้เห็น
    }

    // ตรวจสอบรูปภาพ
    let imageUrl = lottoCategory.image || lottoCategory.icon || null;
    if (imageUrl && imageUrl.includes('localhost')) {
        imageUrl = 'https://via.placeholder.com/1024x1024/1DB446/FFFFFF?text=' + encodeURIComponent(lotteryName);
    } else if (imageUrl && imageUrl.startsWith('/images/')) {
        imageUrl = 'https://lineoa.ultra7.uk' + imageUrl;
    } else if (imageUrl && !imageUrl.startsWith('http')) {
        imageUrl = 'https://lineoa.ultra7.uk/images/' + imageUrl;
    }

    if (!imageUrl) {
        imageUrl = 'https://via.placeholder.com/1024x1024/1DB446/FFFFFF?text=' + encodeURIComponent(lotteryName);
    }

    return {
        type: 'flex',
        altText: `รายละเอียด ${lotteryName}`,
        contents: {
            type: 'bubble',
            size: 'kilo',
            hero: {
                type: 'image',
                url: imageUrl,
                size: 'full',
                aspectRatio: '20:13',
                aspectMode: 'cover'
            },
            body: {
                type: 'box',
                layout: 'vertical',
                contents: [
                    {
                        type: 'text',
                        text: lotteryName,
                        weight: 'bold',
                        size: 'xl',
                        color: '#1DB446',
                        wrap: true
                    },
                    {
                        type: 'text',
                        text: lotteryDescription,
                        size: 'sm',
                        color: '#666666',
                        wrap: true,
                        margin: 'md'
                    },
                    ...(additionalInfo ? [{
                        type: 'text',
                        text: additionalInfo,
                        size: 'xs',
                        color: '#888888',
                        wrap: true,
                        margin: 'sm'
                    }] : [])
                ],
                paddingAll: 'lg'
            },
            footer: {
                type: 'box',
                layout: 'vertical',
                contents: [
                    {
                        type: 'button',
                        action: {
                            type: 'postback',
                            label: 'แทงเลขเดี่ยว',
                            data: `bet_single_${lottoCategory._id}`,
                            displayText: `แทงเลขเดี่ยว ${lotteryName}`
                        },
                        style: 'primary',
                        color: '#1DB446',
                        height: 'sm',
                        margin: 'sm'
                    },
                    {
                        type: 'button',
                        action: {
                            type: 'postback',
                            label: 'แทงเลขชุด',
                            data: `bet_group_${lottoCategory._id}`,
                            displayText: `แทงเลขชุด ${lotteryName}`
                        },
                        style: 'secondary',
                        color: '#666666',
                        height: 'sm',
                        margin: 'sm'
                    },
                    {
                        type: 'button',
                        action: {
                            type: 'postback',
                            label: 'แทงเลขวิ่ง',
                            data: `bet_running_${lottoCategory._id}`,
                            displayText: `แทงเลขวิ่ง ${lotteryName}`
                        },
                        style: 'secondary',
                        color: '#666666',
                        height: 'sm',
                        margin: 'sm'
                    }
                ],
                paddingAll: 'lg'
            }
        }
    };
}

// ฟังก์ชันสร้าง Flex Message สำหรับแสดงรายชื่อหวยทั้งหมดในกลุ่ม
function createLottoSubCategoriesFlexMessage(subCategories, parentCategory) {
    const parentName = parentCategory.name?.th || parentCategory.name || 'หวย';

    const bubbles = subCategories.map((subCategory) => {
        const subName = subCategory.name?.th || subCategory.name || 'หวยย่อย';
        const subDescription = subCategory.description || '';

        // ตรวจสอบรูปภาพ
        let imageUrl = subCategory.image || subCategory.icon || null;
        if (imageUrl && imageUrl.includes('localhost')) {
            imageUrl = 'https://via.placeholder.com/1024x1024/1DB446/FFFFFF?text=' + encodeURIComponent(subName);
        } else if (imageUrl && imageUrl.startsWith('/images/')) {
            imageUrl = 'https://lineoa.ultra7.uk' + imageUrl;
        } else if (imageUrl && !imageUrl.startsWith('http')) {
            imageUrl = 'https://lineoa.ultra7.uk/images/' + imageUrl;
        }

        if (!imageUrl) {
            imageUrl = 'https://via.placeholder.com/1024x1024/1DB446/FFFFFF?text=' + encodeURIComponent(subName);
        }

        return {
            type: 'bubble',
            size: 'kilo',
            hero: {
                type: 'image',
                url: imageUrl,
                size: 'full',
                aspectRatio: '20:13',
                aspectMode: 'cover',
                action: {
                    type: 'postback',
                    data: `bet_lottery_${subCategory._id}`,
                    displayText: `เลือก ${subName}`
                }
            },
            body: {
                type: 'box',
                layout: 'vertical',
                contents: [
                    {
                        type: 'text',
                        text: subName,
                        weight: 'bold',
                        size: 'lg',
                        color: '#1DB446',
                        wrap: true
                    },
                    ...(subDescription ? [{
                        type: 'text',
                        text: subDescription,
                        size: 'sm',
                        color: '#666666',
                        wrap: true,
                        margin: 'sm'
                    }] : [])
                ],
                paddingAll: 'lg'
            },
            footer: {
                type: 'box',
                layout: 'vertical',
                contents: [
                    {
                        type: 'button',
                        action: {
                            type: 'postback',
                            label: 'เลือกหวยนี้',
                            data: `bet_lottery_${subCategory._id}`,
                            displayText: `เลือก ${subName}`
                        },
                        style: 'primary',
                        color: '#1DB446',
                        height: 'sm'
                    }
                ],
                paddingAll: 'sm'
            }
        };
    });

    return {
        type: 'flex',
        altText: `รายการหวยในกลุ่ม ${parentName}`,
        contents: {
            type: 'carousel',
            contents: bubbles
        }
    };
}

// ฟังก์ชันจัดการข้อความ
async function handleEvent(event) {
    // จัดการ postback event (เมื่อกดที่รูปภาพ)
    if (event.type === 'postback') {
        const data = event.postback.data;
        console.log('📱 Postback data:', data);

        if (data.startsWith('bet_lottery_')) {
            const lotteryId = data.replace('bet_lottery_', '');
            console.log('🎯 เลือกหวย ID:', lotteryId);

            try {
                // ค้นหาข้อมูลหวยจาก lotto_categories ตาม ID
                const mongoose = require('mongoose');
                const lottoCategoriesCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_categories');

                const lottoCategory = await lottoCategoriesCollection.findOne({ _id: new mongoose.Types.ObjectId(lotteryId) });

                if (lottoCategory) {
                    console.log('📋 พบข้อมูลหวย:', lottoCategory.name?.th || 'N/A');

                    // ดึงข้อมูล items array จาก lotto_categories
                    let subCategories = [];

                    if (lottoCategory.items && Array.isArray(lottoCategory.items) && lottoCategory.items.length > 0) {
                        console.log('📋 พบ items array:', lottoCategory.items.length, 'รายการ');

                        try {
                            // ค้นหาข้อมูลหวยแต่ละรายการจาก collection lottos
                            const lottosCollection = mongoose.connection.useDb(config.database.name).db.collection('lottos');

                            // แปลง items array เป็น ObjectId array
                            const itemIds = lottoCategory.items.map(item => {
                                if (typeof item === 'string') {
                                    return new mongoose.Types.ObjectId(item);
                                } else if (item._id) {
                                    return new mongoose.Types.ObjectId(item._id);
                                }
                                return item;
                            });

                            // ค้นหาข้อมูลหวยจาก lottos collection
                            subCategories = await lottosCollection.find({
                                _id: { $in: itemIds }
                            }).toArray();

                            console.log('📋 พบข้อมูลหวยจาก lottos:', subCategories.length, 'รายการ');

                        } catch (error) {
                            console.log('⚠️ ไม่สามารถค้นหาจาก lottos collection:', error.message);
                            subCategories = [];
                        }
                    } else {
                        console.log('⚠️ ไม่พบ items array ใน lotto_categories');
                    }

                    if (subCategories && subCategories.length > 0) {
                        console.log('📋 พบหวยย่อย:', subCategories.length, 'รายการ');

                        // สร้าง Flex Message สำหรับแสดงรายชื่อหวยทั้งหมดในกลุ่ม
                        const replyMessage = createLottoSubCategoriesFlexMessage(subCategories, lottoCategory);

                        return client.replyMessage(event.replyToken, replyMessage);
                    } else {
                        // ถ้าไม่มีหวยย่อย ให้แสดงรายละเอียดหวยหลัก
                        const replyMessage = await createLottoDetailFlexMessage(lottoCategory);
                        return client.replyMessage(event.replyToken, replyMessage);
                    }
                } else {
                    console.log('❌ ไม่พบข้อมูลหวย ID:', lotteryId);
                    const replyMessage = {
                        type: 'text',
                        text: `❌ ไม่พบข้อมูลหวย ID: ${lotteryId}\n\nกรุณาลองใหม่อีกครั้ง`
                    };
                    return client.replyMessage(event.replyToken, replyMessage);
                }
            } catch (error) {
                console.error('❌ Error fetching lottery detail:', error);
                const replyMessage = {
                    type: 'text',
                    text: '❌ เกิดข้อผิดพลาดในการดึงข้อมูลหวย\n\nกรุณาลองใหม่อีกครั้ง'
                };
                return client.replyMessage(event.replyToken, replyMessage);
            }
        }

        // จัดการ postback สำหรับปุ่มแทงประเภทต่างๆ
        if (data.startsWith('bet_single_') || data.startsWith('bet_group_') || data.startsWith('bet_running_')) {
            const lotteryId = data.replace(/^bet_(single|group|running)_/, '');
            const betType = data.includes('bet_single_') ? 'เลขเดี่ยว' :
                data.includes('bet_group_') ? 'เลขชุด' : 'เลขวิ่ง';

            console.log(`🎯 เลือกแทง${betType} หวย ID:`, lotteryId);

            const replyMessage = {
                type: 'text',
                text: `🎯 แทง${betType}\n\nกรุณาใส่เลขที่ต้องการแทง\n\nตัวอย่าง:\n${betType === 'เลขเดี่ยว' ? '• 123, 4567, 12345' :
                    betType === 'เลขชุด' ? '• 123-456, 789-012' : '• 1, 23, 45'}`
            };

            try {
                return client.replyMessage(event.replyToken, replyMessage);
            } catch (error) {
                console.error('❌ Error sending bet type reply:', error);
                return Promise.resolve(null);
            }
        }
    }

    // จัดการข้อความ text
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
                console.log('🔍 ค้นหาข้อมูลหวยจาก lotto_categories');

                // ใช้ mongoose connection โดยตรงเพื่อเข้าถึง collection lotto_categories
                const mongoose = require('mongoose');
                const lottoCategoriesCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_categories');

                const lottoData = await lottoCategoriesCollection.find({}).toArray();

                console.log('📊 ผลลัพธ์การค้นหา:', lottoData.length > 0 ? `พบ ${lottoData.length} รายการ` : 'ไม่พบข้อมูล');

                if (lottoData && lottoData.length > 0) {
                    // สร้าง Flex Message จากข้อมูลในฐานข้อมูล
                    console.log('📋 รายการหวยที่พบ:');
                    lottoData.forEach((lottoCategory, index) => {
                        let lotteryName = 'หวย';
                        if (lottoCategory.name && lottoCategory.name.th) {
                            lotteryName = lottoCategory.name.th;
                        } else if (lottoCategory.name && typeof lottoCategory.name === 'string') {
                            lotteryName = lottoCategory.name;
                        }
                        console.log(`${index + 1}. ${lotteryName}`);
                    });

                    replyMessage = createLottoFlexMessage(lottoData);
                    console.log('✅ แสดงรายการหวยสำเร็จ:', lottoData.length, 'รายการ');
                } else {
                    // ถ้าไม่พบข้อมูลในฐานข้อมูล ให้แสดงข้อความเริ่มต้น
                    replyMessage = {
                        type: 'text',
                        text: `🎯 บริการแทงหวย\n\nไม่พบข้อมูลหวย\n\nกรุณาติดต่อแอดมินเพื่อเพิ่มข้อมูลหวย`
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
    try {
        return client.replyMessage(event.replyToken, replyMessage);
    } catch (error) {
        console.error('❌ Error sending reply message:', error);
        // ส่งข้อความข้อผิดพลาดแบบง่าย
        const errorMessage = {
            type: 'text',
            text: '❌ เกิดข้อผิดพลาดในการส่งข้อความ\n\nกรุณาลองใหม่อีกครั้ง'
        };
        return client.replyMessage(event.replyToken, errorMessage);
    }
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