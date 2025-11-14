const line = require('@line/bot-sdk');
const config = require('../config');
const axios = require('axios');
const mongoose = require('mongoose');
const { sendLoadingIndicator } = require('../utils/line');
const { createLottoFlexMessage, createLottoDetailFlexMessage, createLottoSubCategoriesFlexMessage } = require('../messages/lotto');
const { getLottoSubCategories } = require('../services/lottoService');
const { getPrimaryBankAccount } = require('../services/paymentService');

// สร้าง LINE client
const client = new line.Client({
    channelAccessToken: config.line.channelAccessToken
});

/**
 * จัดการ follow event (เมื่อผู้ใช้เพิ่มเพื่อน)
 */
async function handleFollowEvent(event) {
    try {
        const lineUserId = event.source.userId;
        // พยายามดึงโปรไฟล์ผู้ใช้จาก LINE
        let displayName = undefined;
        try {
            const profile = await client.getProfile(lineUserId);
            displayName = profile?.displayName;
        } catch (e) {
            // ignore profile error
        }

        // เรียก Backend เพื่อ ensure/create user ตาม LINE user id
        try {
            console.log('🔗 Calling backend API:', `${config.api.baseUrl}/users/ensure`);
            console.log('📤 Request data:', { username: lineUserId, name: displayName || lineUserId });
            console.log('🌐 Full URL:', `${config.api.baseUrl}/users/ensure`);

            const response = await axios.post(`${config.api.baseUrl}/users/ensure`, {
                username: lineUserId,
                name: displayName || lineUserId,
                parentId: config.parent.id
            }, {
                headers: {
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });

            console.log('✅ Backend API response:', response.data);
        } catch (apiError) {
            console.error('❌ Ensure user API error:', apiError?.response?.data || apiError.message);
            console.error('❌ API Error status:', apiError?.response?.status);
            console.error('❌ API Error headers:', apiError?.response?.headers);
            console.error('❌ Full error:', apiError);
        }

        // ส่งข้อความต้อนรับ
        const welcomeText = {
            type: 'text',
            text: `ยินดีต้อนรับสู่ Ultra7 🎉\n\nบัญชีของคุณถูกเตรียมพร้อมแล้ว สามารถเริ่มแทงหวยได้ทันที\n\nพิมพ์ "แทงหวย" เพื่อดูรายการหวยที่เปิดรับ`
        };
        return client.replyMessage(event.replyToken, welcomeText);
    } catch (err) {
        console.error('❌ Error handling follow event:', err);
        return Promise.resolve(null);
    }
}

/**
 * จัดการ postback event (เมื่อกดปุ่มหรือ action)
 */
async function handlePostbackEvent(event) {
    const data = event.postback.data;
    // Typing indicator for postback actions
    try { await sendLoadingIndicator(event.source.userId, 8); } catch (_) { }
    console.log('📱 Postback data:', data);

    // จัดการ postback จาก Rich Menu
    const richMenuActions = {
        'action_bet_lottery': 'ซื้อหวย',
        'call_admin': 'ซื้อหวยกับน้องแอดมิน',
        'action_deposit': 'ฝากเงิน',
        'action_casino': 'สล๊อต',
        'action_bet_casino': 'คาสิโน',
        'action_bet_football': 'กีฬา',
        'action_withdraw': 'ถอนเงิน',
        'action_games': 'ไลน์สำรอง',
        'action_check_balance': 'เช็คยอด'
    };

    if (richMenuActions[data]) {
        const message = richMenuActions[data];
        const mockEvent = {
            ...event,
            type: 'message',
            message: {
                type: 'text',
                text: message
            }
        };
        return handleEvent(mockEvent);
    }

    // บิลหวย
    if (data === 'action_bill') {
        const lineUserId = event.source.userId;
        console.log('📋 เปิดหน้าประวัติการแทงสำหรับ LINE User ID:', lineUserId);

        const url = `https://auto.ultra7.uk/lottery-tickets?lud=${encodeURIComponent(lineUserId)}`;
        console.log(`🌐 Web URL: ${url}`);

        const flexMessage = {
            type: 'flex',
            altText: 'ประวัติการแทง',
            contents: {
                type: 'bubble',
                size: 'kilo',
                body: {
                    type: 'box',
                    layout: 'vertical',
                    spacing: 'md',
                    contents: [
                        {
                            type: 'text',
                            text: '📋 ประวัติการแทง',
                            weight: 'bold',
                            size: 'lg',
                            color: '#1DB446',
                            margin: 'none'
                        },
                        {
                            type: 'text',
                            text: 'ดูประวัติการแทงทั้งหมดของคุณ',
                            size: 'sm',
                            color: '#666666',
                            wrap: true,
                            margin: 'sm'
                        },
                        {
                            type: 'button',
                            style: 'primary',
                            height: 'md',
                            action: {
                                type: 'uri',
                                label: 'เปิดดูประวัติ',
                                uri: url
                            },
                            color: '#1DB446',
                            margin: 'md'
                        }
                    ],
                    paddingAll: 'lg'
                }
            }
        };

        return client.replyMessage(event.replyToken, flexMessage);
    }

    // เลือกหวย
    if (data.startsWith('bet_lottery_')) {
        const lotteryId = data.replace('bet_lottery_', '');
        console.log('🎯 เลือกหวย ID:', lotteryId);

        try {
            const lottoCategoriesCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_categories');
            const lottoCategory = await lottoCategoriesCollection.findOne({ _id: new mongoose.Types.ObjectId(lotteryId) });

            if (lottoCategory) {
                console.log('📋 พบข้อมูลหวย:', lottoCategory.name?.th || 'N/A');

                const subCategories = await getLottoSubCategories(lottoCategory);

                if (subCategories && subCategories.length > 0) {
                    console.log('📋 พบหวยย่อย:', subCategories.length, 'รายการ');
                    const lineUserId = event.source.userId;
                    const replyMessage = createLottoSubCategoriesFlexMessage(subCategories, lottoCategory, lineUserId);
                    return client.replyMessage(event.replyToken, replyMessage);
                } else {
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

    // แทงหวยประเภทต่างๆ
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

    // จัดการปุ่มฝากเงิน (deposit_amount_*)
    if (data.startsWith('deposit_amount_')) {
        const amount = data.replace('deposit_amount_', '');
        const amountNum = parseInt(amount);
        const lineUserId = event.source.userId;

        console.log(`💰 ผู้ใช้เลือกฝากเงิน: ${amountNum} บาท`);

        try {
            // Ensure/Create user ก่อน เพื่อให้ได้ userId
            const ensureRes = await axios.post(`${config.api.baseUrl}/users/ensure`, {
                username: lineUserId,
                name: lineUserId,
                parentId: config.parent.id
            }, { headers: { 'Content-Type': 'application/json' }, timeout: 10000 });

            const userId = ensureRes?.data?.user?.id || ensureRes?.data?.user?._id;

            if (!userId) {
                const errorMessage = {
                    type: 'text',
                    text: '❌ ไม่พบข้อมูลผู้ใช้ กรุณาลองใหม่อีกครั้ง'
                };
                return client.replyMessage(event.replyToken, errorMessage);
            }

            // ดึงข้อมูลบัญชีธนาคาร
            const bankAccount = await getPrimaryBankAccount(userId);

            if (!bankAccount) {
                const errorMessage = {
                    type: 'flex',
                    altText: 'ไม่พบบัญชีธนาคาร',
                    contents: {
                        type: 'bubble',
                        body: {
                            type: 'box',
                            layout: 'vertical',
                            spacing: 'md',
                            contents: [
                                {
                                    type: 'text',
                                    text: '❌ ไม่พบบัญชีธนาคาร',
                                    weight: 'bold',
                                    size: 'lg',
                                    color: '#FF6B35'
                                },
                                {
                                    type: 'text',
                                    text: 'กรุณาติดต่อแอดมินเพื่อเพิ่มบัญชีธนาคาร',
                                    size: 'sm',
                                    color: '#666666',
                                    wrap: true
                                }
                            ],
                            paddingAll: 'lg'
                        }
                    }
                };
                return client.replyMessage(event.replyToken, errorMessage);
            }

            // ใช้ accountNumber เป็น PromptPay ID (ตามที่ผู้ใช้ระบุ: users.bankAccounts[0].accountNumber)
            const promptPayId = bankAccount.accountNumber;

            if (!promptPayId) {
                const errorMessage = {
                    type: 'text',
                    text: '❌ บัญชีธนาคารนี้ไม่มีข้อมูล PromptPay'
                };
                return client.replyMessage(event.replyToken, errorMessage);
            }

            console.log(`📱 สร้าง QR Code PromptPay สำหรับ: ${promptPayId}, จำนวน: ${amountNum} บาท`);

            // สร้าง URL สำหรับ QR Code (ใช้ route ที่สร้างไว้)
            const baseUrl = process.env.BASE_URL || `http://localhost:${config.server.port}`;
            const qrCodeUrl = `${baseUrl}/api/qrcode/promptpay?phoneNumber=${encodeURIComponent(promptPayId)}&amount=${amountNum}`;

            // สร้าง Flex Message แสดงข้อมูลการฝากเงินพร้อม QR Code
            const replyMessage = {
                type: 'flex',
                altText: `ฝากเงิน ${amountNum} บาท`,
                contents: {
                    type: 'bubble',
                    hero: {
                        type: 'image',
                        url: qrCodeUrl,
                        size: 'full',
                        aspectRatio: '1:1',
                        aspectMode: 'fit',
                        action: {
                            type: 'uri',
                            uri: qrCodeUrl
                        }
                    },
                    body: {
                        type: 'box',
                        layout: 'vertical',
                        spacing: 'md',
                        contents: [
                            {
                                type: 'text',
                                text: '📋 รายละเอียดการฝากเงิน',
                                weight: 'bold',
                                size: 'lg',
                                color: '#333333'
                            },
                            {
                                type: 'separator',
                                margin: 'md'
                            },
                            {
                                type: 'box',
                                layout: 'vertical',
                                spacing: 'sm',
                                contents: [
                                    {
                                        type: 'box',
                                        layout: 'horizontal',
                                        contents: [
                                            {
                                                type: 'text',
                                                text: 'จำนวนเงิน',
                                                size: 'md',
                                                color: '#666666',
                                                flex: 3
                                            },
                                            {
                                                type: 'text',
                                                text: `${amountNum.toLocaleString()} บาท`,
                                                size: 'md',
                                                weight: 'bold',
                                                color: '#2F855A',
                                                align: 'end',
                                                flex: 2
                                            }
                                        ]
                                    },
                                    {
                                        type: 'box',
                                        layout: 'horizontal',
                                        contents: [
                                            {
                                                type: 'text',
                                                text: 'สถานะ',
                                                size: 'sm',
                                                color: '#666666',
                                                flex: 3
                                            },
                                            {
                                                type: 'text',
                                                text: 'รอการยืนยัน',
                                                size: 'sm',
                                                color: '#FF6B35',
                                                align: 'end',
                                                flex: 2
                                            }
                                        ],
                                        margin: 'sm'
                                    }
                                ],
                                margin: 'md'
                            },
                            {
                                type: 'separator',
                                margin: 'md'
                            },
                            {
                                type: 'box',
                                layout: 'vertical',
                                spacing: 'xs',
                                margin: 'md',
                                contents: [
                                    {
                                        type: 'text',
                                        text: '📱 วิธีชำระเงิน:',
                                        weight: 'bold',
                                        size: 'sm',
                                        color: '#333333'
                                    },
                                    {
                                        type: 'text',
                                        text: '1. เปิดแอปธนาคารของคุณ',
                                        size: 'xs',
                                        color: '#666666',
                                        margin: 'xs'
                                    },
                                    {
                                        type: 'text',
                                        text: '2. สแกน QR Code ด้านบน',
                                        size: 'xs',
                                        color: '#666666',
                                        margin: 'xs'
                                    },
                                    {
                                        type: 'text',
                                        text: '3. ตรวจสอบจำนวนเงินและกดยืนยัน',
                                        size: 'xs',
                                        color: '#666666',
                                        margin: 'xs'
                                    },
                                    {
                                        type: 'text',
                                        text: '4. ส่งสลิปการโอนให้ระบบ',
                                        size: 'xs',
                                        color: '#666666',
                                        margin: 'xs'
                                    }
                                ]
                            },
                            {
                                type: 'separator',
                                margin: 'md'
                            },
                            {
                                type: 'box',
                                layout: 'horizontal',
                                spacing: 'sm',
                                margin: 'md',
                                contents: [
                                    {
                                        type: 'text',
                                        text: 'PromptPay:',
                                        size: 'xs',
                                        color: '#666666',
                                        flex: 0
                                    },
                                    {
                                        type: 'text',
                                        text: promptPayId,
                                        size: 'xs',
                                        color: '#2F855A',
                                        weight: 'bold',
                                        flex: 1,
                                        wrap: true
                                    }
                                ]
                            }
                        ],
                        paddingAll: 'lg'
                    },
                    footer: {
                        type: 'box',
                        layout: 'vertical',
                        spacing: 'sm',
                        contents: [
                            {
                                type: 'button',
                                style: 'primary',
                                color: '#2F855A',
                                height: 'sm',
                                action: {
                                    type: 'uri',
                                    label: 'เปิดหน้าฝากเงิน',
                                    uri: `https://payment.ultra7.uk/payment?uid=${encodeURIComponent(lineUserId)}&amount=${amountNum}`
                                }
                            },
                            {
                                type: 'button',
                                style: 'secondary',
                                color: '#666666',
                                height: 'sm',
                                action: {
                                    type: 'postback',
                                    label: 'ส่งสลิป',
                                    data: `upload_slip_${amountNum}`,
                                    displayText: `ส่งสลิป ${amountNum} บาท`
                                }
                            }
                        ],
                        paddingAll: 'md'
                    }
                }
            };

            try {
                return client.replyMessage(event.replyToken, replyMessage);
            } catch (error) {
                console.error('❌ Error sending deposit amount reply:', error);
                return Promise.resolve(null);
            }
        } catch (error) {
            console.error('❌ Error processing deposit:', error);
            const errorMessage = {
                type: 'text',
                text: '❌ เกิดข้อผิดพลาดในการสร้าง QR Code\n\nกรุณาลองใหม่อีกครั้ง'
            };
            return client.replyMessage(event.replyToken, errorMessage);
        }
    }
}

/**
 * จัดการข้อความ text
 */
async function handleTextMessage(event) {
    const message = event.message.text.trim();
    let replyMessage;
    // Typing indicator for all text messages
    try { await sendLoadingIndicator(event.source.userId, 8); } catch (_) { }

    console.log('==========================================');
    console.log('🔍 ข้อความ:', message);
    console.log('==========================================');

    // จัดการข้อความตามคำสั่งที่กำหนด
    switch (message) {
        case 'ซื้อหวย':
            try {
                console.log('🔍 ค้นหาข้อมูลหวยจาก lotto_categories');
                const lottoCategoriesCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_categories');
                const lottoData = await lottoCategoriesCollection.find({}).toArray();

                console.log('📊 ผลลัพธ์การค้นหา:', lottoData.length > 0 ? `พบ ${lottoData.length} รายการ` : 'ไม่พบข้อมูล');

                if (lottoData && lottoData.length > 0) {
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

        case 'ซื้อหวยกับน้องแอดมิน':
            replyMessage = {
                type: 'text',
                text: ' รอสักครู่นะค่ะ เดี๋ยวน้องแอดมินจะติดต่อกลับค่ะ  (^-^) '
            };
            break;

        case 'บิลหวย':
            replyMessage = {
                type: 'text',
                text: '🔍 ตรวจสอบบิลหวย\n\nกรุณาส่งรหัสบิลหวยของท่าน\nหรือถ่ายรูปบิลหวยมาเพื่อตรวจสอบผลรางวัล\n\nระบบจะตรวจสอบและแจ้งผลให้ทราบทันที'
            };
            break;

        case 'ไลน์สำรอง':
            replyMessage = {
                type: 'flex',
                altText: 'ไลน์สำรอง',
                contents: {
                    type: 'bubble',
                    size: 'kilo',
                    body: {
                        type: 'box',
                        layout: 'vertical',
                        spacing: 'md',
                        contents: [
                            {
                                type: 'text',
                                text: '📱 ไลน์สำรอง',
                                weight: 'bold',
                                size: 'lg',
                                color: '#1DB446',
                                margin: 'none'
                            },
                            {
                                type: 'text',
                                text: 'เพิ่มเพื่อน LINE สำรองเพื่อรับบริการ',
                                size: 'sm',
                                color: '#666666',
                                wrap: true,
                                margin: 'sm'
                            },
                            {
                                type: 'button',
                                style: 'primary',
                                height: 'md',
                                action: {
                                    type: 'uri',
                                    label: 'เพิ่มเพื่อน LINE สำรอง',
                                    uri: 'https://lin.ee/AgoF5qt'
                                },
                                color: '#1DB446',
                                margin: 'md'
                            }
                        ],
                        paddingAll: 'lg'
                    }
                }
            };
            break;

        case 'ฝากเงิน': {

            const slipVerify = true;

            if (slipVerify) {
                replyMessage = {
                    type: 'flex',
                    altText: 'ฝากเงิน',
                    contents: {
                        type: 'bubble',
                        hero: {
                            type: 'box',
                            layout: 'vertical',
                            paddingAll: 'md',
                            backgroundColor: '#FFF4E6',
                            contents: [
                                { type: 'text', text: '🔍 ฝากเงิน', weight: 'bold', size: 'xl', color: '#FF6B35' }
                            ]
                        },
                        body: {
                            type: 'box',
                            layout: 'vertical',
                            spacing: 'md',
                            contents: [
                                {
                                    type: 'text',
                                    text: 'กรุณาเลือกจำนวนเงินที่ต้องการฝาก',
                                    size: 'md',
                                    color: '#333333',
                                    wrap: true,
                                    weight: 'bold'
                                },
                                {
                                    type: 'separator',
                                    margin: 'md'
                                },
                                {
                                    type: 'box',
                                    layout: 'vertical',
                                    spacing: 'xs',
                                    margin: 'md',
                                    contents: [
                                        {
                                            type: 'box',
                                            layout: 'horizontal',
                                            spacing: 'xs',
                                            contents: [
                                                {
                                                    type: 'button',
                                                    style: 'secondary',
                                                    color: '#F5D176',
                                                    height: 'sm',
                                                    action: {
                                                        type: 'postback',
                                                        label: '300',
                                                        data: 'deposit_amount_300',
                                                        displayText: 'ฝาก 300'
                                                    },
                                                    flex: 1
                                                },
                                                {
                                                    type: 'button',
                                                    style: 'secondary',
                                                    color: '#F5D176',
                                                    height: 'sm',
                                                    action: {
                                                        type: 'postback',
                                                        label: '500',
                                                        data: 'deposit_amount_500',
                                                        displayText: 'ฝาก 500'
                                                    },
                                                    flex: 1
                                                },
                                                {
                                                    type: 'button',
                                                    style: 'secondary',
                                                    color: '#F5D176',
                                                    height: 'sm',
                                                    action: {
                                                        type: 'postback',
                                                        label: '1,000',
                                                        data: 'deposit_amount_1000',
                                                        displayText: 'ฝาก 1000'
                                                    },
                                                    flex: 1
                                                }
                                            ]
                                        },
                                        {
                                            type: 'box',
                                            layout: 'horizontal',
                                            spacing: 'xs',
                                            contents: [
                                                {
                                                    type: 'button',
                                                    style: 'secondary',
                                                    color: '#F5D176',
                                                    height: 'sm',
                                                    action: {
                                                        type: 'postback',
                                                        label: '2,000',
                                                        data: 'deposit_amount_2000',
                                                        displayText: 'ฝาก 2000'
                                                    },
                                                    flex: 1
                                                },
                                                {
                                                    type: 'button',
                                                    style: 'secondary',
                                                    color: '#F5D176',
                                                    height: 'sm',
                                                    action: {
                                                        type: 'postback',
                                                        label: '5,000',
                                                        data: 'deposit_amount_5000',
                                                        displayText: 'ฝาก 5000'
                                                    },
                                                    flex: 1
                                                },
                                                {
                                                    type: 'button',
                                                    style: 'secondary',
                                                    color: '#F5D176',
                                                    height: 'sm',
                                                    action: {
                                                        type: 'postback',
                                                        label: '10,000',
                                                        data: 'deposit_amount_10000',
                                                        displayText: 'ฝาก 10000'
                                                    },
                                                    flex: 1
                                                }
                                            ]
                                        }
                                    ]
                                }
                            ],
                            paddingAll: 'lg'
                        },
                        footer: {
                            type: 'box',
                            layout: 'vertical',
                            spacing: 'sm',
                            contents: [
                                {
                                    type: 'button',
                                    style: 'primary',
                                    color: '#FF6B35',
                                    height: 'sm',
                                    action: {
                                        type: 'postback',
                                        label: 'ระบุจำนวนเงินเอง',
                                        data: 'action_upload_slip',
                                        displayText: 'ระบุจำนวนเงินเอง'
                                    }
                                }
                            ],
                            paddingAll: 'md'
                        }
                    }
                };
                break;
            } else {

                const lineUserId = event?.source?.userId || '';
                const depositUrl = `https://payment.ultra7.uk/payment?uid=${encodeURIComponent(lineUserId)}`;
                replyMessage = {
                    type: 'flex',
                    altText: 'ฝากเงิน',
                    contents: {
                        type: 'bubble',
                        hero: {
                            type: 'box',
                            layout: 'vertical',
                            paddingAll: 'md',
                            backgroundColor: '#F0FFF4',
                            contents: [
                                { type: 'text', text: '💰 ฝากเงิน', weight: 'bold', size: 'xl', color: '#2F855A' }
                            ]
                        },
                        body: {
                            type: 'box',
                            layout: 'vertical',
                            spacing: 'md',
                            contents: [
                                { type: 'text', text: 'กดปุ่มด้านล่างเพื่อไปยังหน้าฝากเงิน', size: 'sm', color: '#666666', wrap: true }
                            ]
                        },
                        footer: {
                            type: 'box',
                            layout: 'vertical',
                            spacing: 'sm',
                            contents: [
                                { type: 'button', style: 'primary', color: '#2F855A', height: 'sm', action: { type: 'uri', label: 'เปิดหน้าฝากเงิน', uri: depositUrl } }
                            ]
                        }
                    }
                };
            }
            break;
        }

        case 'คาสิโน': {
            const lineUserId = event?.source?.userId || '';
            const casinoUrl = `https://casino.ultra7.uk/listgame?uid=${encodeURIComponent(lineUserId)}&type=livecasino`;
            const imageUrl = 'https://lineoa.ultra7.uk/img/casino.jpg';
            replyMessage = {
                type: 'flex',
                altText: '🎰 คาสิโนออนไลน์ - กดเพื่อเปิดเว็บ',
                contents: {
                    type: 'bubble',
                    hero: {
                        type: 'image',
                        url: imageUrl,
                        size: 'full',
                        aspectRatio: '20:13',
                        aspectMode: 'cover',
                        action: {
                            type: 'uri',
                            uri: casinoUrl
                        }
                    },
                    footer: {
                        type: 'box',
                        layout: 'vertical',
                        spacing: 'sm',
                        contents: [
                            {
                                type: 'button',
                                style: 'primary',
                                height: 'sm',
                                action: {
                                    type: 'uri',
                                    label: '🎮 เปิดเกมส์คาสิโน',
                                    uri: casinoUrl
                                },
                                color: '#1DB446'
                            }
                        ],
                        flex: 0
                    }
                }
            };
            break;
        }

        case 'กีฬา': {
            const lineUserId = event?.source?.userId || '';
            const casinoUrl = `https://casino.ultra7.uk/listgame?uid=${encodeURIComponent(lineUserId)}&type=sport`;
            const imageUrl = 'https://lineoa.ultra7.uk/img/sport.jpg';
            replyMessage = {
                type: 'flex',
                altText: '🎰 กีฬาออนไลน์ - กดเพื่อเปิดเว็บ',
                contents: {
                    type: 'bubble',
                    hero: {
                        type: 'image',
                        url: imageUrl,
                        size: 'full',
                        aspectRatio: '20:13',
                        aspectMode: 'cover',
                        action: {
                            type: 'uri',
                            uri: casinoUrl
                        }
                    },
                    footer: {
                        type: 'box',
                        layout: 'vertical',
                        spacing: 'sm',
                        contents: [
                            {
                                type: 'button',
                                style: 'primary',
                                height: 'sm',
                                action: {
                                    type: 'uri',
                                    label: '🎮 เปิดกีฬาออนไลน์',
                                    uri: casinoUrl
                                },
                                color: '#1DB446'
                            }
                        ],
                        flex: 0
                    }
                }
            };
            break;
        }

        case 'สล๊อต': {
            const lineUserId = event?.source?.userId || '';
            const casinoUrl = `https://casino.ultra7.uk/listgame?uid=${encodeURIComponent(lineUserId)}&type=egame`;
            const imageUrl = 'https://lineoa.ultra7.uk/img/slot.jpg';
            replyMessage = {
                type: 'flex',
                altText: '🎰 สล๊อตออนไลน์ - กดเพื่อเปิดเว็บ',
                contents: {
                    type: 'bubble',
                    hero: {
                        type: 'image',
                        url: imageUrl,
                        size: 'full',
                        aspectRatio: '20:13',
                        aspectMode: 'cover',
                        action: {
                            type: 'uri',
                            uri: casinoUrl
                        }
                    },
                    footer: {
                        type: 'box',
                        layout: 'vertical',
                        spacing: 'sm',
                        contents: [
                            {
                                type: 'button',
                                style: 'primary',
                                height: 'sm',
                                action: {
                                    type: 'uri',
                                    label: '🎮 เปิดสล๊อตออนไลน์',
                                    uri: casinoUrl
                                },
                                color: '#1DB446'
                            }
                        ],
                        flex: 0
                    }
                }
            };
            break;
        }

        case 'เช็คยอด':
            try {
                const lineUserId = event.source.userId;
                const ensureRes = await axios.post(`${config.api.baseUrl}/users/ensure`, {
                    username: lineUserId,
                    name: lineUserId,
                    parentId: config.parent.id
                }, { headers: { 'Content-Type': 'application/json' }, timeout: 10000 });

                const userId = ensureRes?.data?.user?.id || ensureRes?.data?.user?._id;

                if (!userId) {
                    replyMessage = { type: 'text', text: '❌ ไม่พบข้อมูลผู้ใช้สำหรับเช็คยอด' };
                    break;
                }

                const creditRes = await axios.get(`${config.api.baseUrl}/users/${userId}/credit`, { timeout: 10000 });
                const creditData = creditRes?.data?.data || creditRes?.data || {};

                const remain = creditData.remainCredit ?? creditData.balance ?? 0;
                const total = creditData.totalCredit ?? null;
                const used = creditData.usedCredit ?? (total != null ? (total - remain) : null);

                const pushPayload = {
                    type: 'flex',
                    altText: 'เช็คยอดเครดิต',
                    contents: {
                        type: 'bubble',
                        hero: {
                            type: 'box',
                            layout: 'vertical',
                            contents: [{ type: 'text', text: '💳 เช็คยอด', weight: 'bold', size: 'xl', color: '#2F855A' }],
                            backgroundColor: '#F0FFF4',
                            paddingAll: 'md'
                        },
                        body: {
                            type: 'box',
                            layout: 'vertical',
                            spacing: 'md',
                            contents: [
                                { type: 'text', text: `ผู้ใช้: ${ensureRes?.data?.user?.username || '-'}`, size: 'sm', color: '#666666' },
                                { type: 'separator' },
                                {
                                    type: 'box', layout: 'vertical', spacing: 'sm', contents: [
                                        {
                                            type: 'box', layout: 'horizontal', contents: [
                                                { type: 'text', text: 'ยอดคงเหลือ', size: 'md', color: '#111111', flex: 5 },
                                                { type: 'text', text: `${remain.toLocaleString()} บาท`, size: 'md', weight: 'bold', color: '#2F855A', align: 'end', flex: 7 }
                                            ]
                                        },
                                        ...(total != null ? [{
                                            type: 'box', layout: 'horizontal', contents: [
                                                { type: 'text', text: 'เครดิตรวม', size: 'sm', color: '#444444', flex: 5 },
                                                { type: 'text', text: `${total.toLocaleString()} บาท`, size: 'sm', color: '#444444', align: 'end', flex: 7 }
                                            ]
                                        }] : []),
                                        ...(used != null ? [{
                                            type: 'box', layout: 'horizontal', contents: [
                                                { type: 'text', text: 'ใช้ไปแล้ว', size: 'sm', color: '#444444', flex: 5 },
                                                { type: 'text', text: `${used.toLocaleString()} บาท`, size: 'sm', color: '#444444', align: 'end', flex: 7 }
                                            ]
                                        }] : [])
                                    ]
                                }
                            ]
                        },
                        footer: {
                            type: 'box', layout: 'vertical', spacing: 'sm', contents: [
                                { type: 'button', style: 'primary', color: '#2F855A', height: 'sm', action: { type: 'postback', label: 'เติมเงิน', data: 'action_deposit', displayText: 'ฝากเงิน' } },
                                { type: 'button', style: 'secondary', color: '#AAAAAA', height: 'sm', action: { type: 'postback', label: 'ถอนเงิน', data: 'action_withdraw', displayText: 'ถอนเงิน' } }
                            ]
                        }
                    }
                };
                await client.pushMessage(lineUserId, pushPayload);
            } catch (error) {
                console.error('❌ Check balance error:', error?.response?.data || error.message);
                await client.pushMessage(event.source.userId, { type: 'text', text: '❌ ไม่สามารถเช็คยอดได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง' });
            }
            return; // จบเคสนี้แล้ว เนื่องจากตอบด้วย push ไปแล้ว

        case 'ถอนเงิน':
            replyMessage = {
                type: 'flex',
                altText: '💸 บริการถอนเงิน',
                contents: {
                    type: 'bubble',
                    hero: {
                        type: 'box',
                        layout: 'vertical',
                        contents: [
                            { type: 'text', text: '💸 ถอนเงิน', weight: 'bold', size: 'xl', color: '#1DB446' }
                        ],
                        backgroundColor: '#F0FFF4',
                        paddingAll: 'md'
                    },
                    body: {
                        type: 'box',
                        layout: 'vertical',
                        spacing: 'md',
                        contents: [
                            { type: 'text', text: 'ขั้นตอนการถอนเงิน', weight: 'bold', size: 'md', color: '#111111' },
                            {
                                type: 'box',
                                layout: 'vertical',
                                spacing: 'sm',
                                contents: [
                                    { type: 'text', text: '1) กรอกจำนวนเงินที่ต้องการถอน', size: 'sm', color: '#333333' },
                                    { type: 'text', text: '2) ระบุบัญชีธนาคารปลายทาง', size: 'sm', color: '#333333' },
                                    { type: 'text', text: '3) ระบบจะโอนภายใน ~5 นาที', size: 'sm', color: '#333333' }
                                ]
                            },
                            { type: 'separator' },
                            { type: 'text', text: 'ขั้นต่ำ 100 บาท', size: 'sm', color: '#666666' }
                        ]
                    },
                    footer: {
                        type: 'box',
                        layout: 'vertical',
                        spacing: 'sm',
                        contents: [
                            {
                                type: 'button',
                                style: 'primary',
                                color: '#1DB446',
                                height: 'sm',
                                action: { type: 'postback', label: 'เริ่มถอนเงิน', data: 'action_withdraw_start', displayText: 'เริ่มถอนเงิน' }
                            },
                            {
                                type: 'button',
                                style: 'secondary',
                                color: '#AAAAAA',
                                height: 'sm',
                                action: { type: 'postback', label: 'ตรวจสอบสถานะถอน', data: 'action_withdraw_status', displayText: 'ตรวจสอบสถานะถอน' }
                            }
                        ]
                    }
                }
            };
            break;
    }

    // ส่งข้อความตอบกลับ
    try {
        return client.replyMessage(event.replyToken, replyMessage);
    } catch (error) {
        console.error('❌ Error sending reply message:', error);
        const errorMessage = {
            type: 'text',
            text: '❌ เกิดข้อผิดพลาดในการส่งข้อความ\n\nกรุณาลองใหม่อีกครั้ง'
        };
        return client.replyMessage(event.replyToken, errorMessage);
    }
}

/**
 * ฟังก์ชันหลักสำหรับจัดการ event
 */
async function handleEvent(event) {
    // กรณีผู้ใช้กดเพิ่มเพื่อน (follow event)
    if (event.type === 'follow') {
        return handleFollowEvent(event);
    }

    // จัดการ postback event (เมื่อกดที่รูปภาพ)
    if (event.type === 'postback') {
        return handlePostbackEvent(event);
    }

    // จัดการข้อความ text
    if (event.type === 'message' && event.message.type === 'text') {
        return handleTextMessage(event);
    }

    return Promise.resolve(null);
}

module.exports = {
    handleEvent
};

