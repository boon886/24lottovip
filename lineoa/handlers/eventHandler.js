const line = require('@line/bot-sdk');
const config = require('../config');
const axios = require('axios');
const mongoose = require('mongoose');
const { sendLoadingIndicator } = require('../utils/line');
const { createLottoFlexMessage, createLottoDetailFlexMessage, createLottoSubCategoriesFlexMessage } = require('../messages/lotto');
const { getLottoSubCategories } = require('../services/lottoService');
const { getPrimaryBankAccount, getAvailableBankAccounts } = require('../services/paymentService');
const { verifySlipByQRCode } = require('../services/slipService');
const { readQRCodeFromBuffer } = require('../utils/qrcodeReader');
const { saveChatMessageAsync } = require('../services/chatService');

// สร้าง LINE client
const client = new line.Client({
    channelAccessToken: config.line.channelAccessToken
});

/**
 * ดึงข้อมูลผู้ใช้ทั้งหมดที่สามารถดึงได้จาก LINE API และ Event
 * @param {Object} event - LINE webhook event object
 * @returns {Object} ข้อมูลผู้ใช้ทั้งหมดที่ดึงได้
 */
async function getUserData(event) {
    const lineUserId = event.source?.userId;
    
    if (!lineUserId) {
        console.warn('⚠️ No userId found in event');
        return null;
    }

    // ข้อมูลจาก Event Object (ได้ทันที)
    const eventData = {
        userId: lineUserId,
        eventType: event.type,
        sourceType: event.source?.type, // 'user', 'group', 'room'
        timestamp: event.timestamp ? new Date(event.timestamp) : null,
        replyToken: event.replyToken || null
    };

    // ข้อมูลจาก Profile API (ต้องเรียก API)
    let profileData = {
        displayName: null,
        pictureUrl: null,
        statusMessage: null
    };

    try {
        const profile = await client.getProfile(lineUserId);
        profileData = {
            displayName: profile?.displayName || null,
            pictureUrl: profile?.pictureUrl || null,
            statusMessage: profile?.statusMessage || null
        };
    } catch (e) {
        console.error('⚠️ Error getting profile:', e.message);
        // ยังคงดำเนินการต่อได้ แม้จะดึง profile ไม่ได้
    }

    // รวมข้อมูลทั้งหมด
    const userData = {
        ...eventData,
        ...profileData
    };

    // Log ข้อมูลที่ดึงได้ (สำหรับ debugging)
    console.log('📋 Complete User Data:', JSON.stringify(userData, null, 2));

    return userData;
}

/**
 * จัดการ follow event (เมื่อผู้ใช้เพิ่มเพื่อน)
 */
async function handleFollowEvent(event) {
    try {
        const lineUserId = event.source.userId;
        
        // ดึงข้อมูลผู้ใช้ทั้งหมดที่สามารถดึงได้
        const userData = await getUserData(event);
        
        // แยกข้อมูลสำหรับใช้งาน
        const displayName = userData?.displayName;
        const pictureUrl = userData?.pictureUrl;
        const statusMessage = userData?.statusMessage;

        // เรียก Backend เพื่อ ensure/create user ตาม LINE user id
        try {
            const response = await axios.post(`${config.api.baseUrl}/users/ensure`, {
                username: lineUserId,
                name: displayName || lineUserId,
                parentId: config.parent.id,
                // ส่งข้อมูลเพิ่มเติมถ้าต้องการ (เช่น pictureUrl, statusMessage)
                // pictureUrl: pictureUrl,
                // statusMessage: statusMessage
            }, {
                headers: {
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });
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

        const url = `https://auto.ultra7.uk/lottery-tickets?lud=${encodeURIComponent(lineUserId)}`;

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

        try {
            const lottoCategoriesCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_categories');
            const lottoCategory = await lottoCategoriesCollection.findOne({ _id: new mongoose.Types.ObjectId(lotteryId) });

            if (lottoCategory) {
                const subCategories = await getLottoSubCategories(lottoCategory);

                if (subCategories && subCategories.length > 0) {
                    const lineUserId = event.source.userId;
                    const replyMessage = createLottoSubCategoriesFlexMessage(subCategories, lottoCategory, lineUserId);
                    return client.replyMessage(event.replyToken, replyMessage);
                } else {
                    const replyMessage = await createLottoDetailFlexMessage(lottoCategory);
                    return client.replyMessage(event.replyToken, replyMessage);
                }
            } else {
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

            // ใช้ accountNumber เป็นเลขบัญชีธนาคาร
            const accountNumber = bankAccount.accountNumber;
            const bankCode = bankAccount.bankCode || null;

            console.log(`🏦 Bank Account Info: Account=${accountNumber}, BankCode=${bankCode || 'N/A'}`);

            if (!accountNumber) {
                const errorMessage = {
                    type: 'text',
                    text: '❌ บัญชีธนาคารนี้ไม่มีข้อมูลเลขบัญชี'
                };
                return client.replyMessage(event.replyToken, errorMessage);
            }

            // สร้าง URL สำหรับ QR Code (ใช้ route ที่สร้างไว้)
            const baseUrl = process.env.BASE_URL || 'https://lineoa.ultra7.uk';
            let qrCodeUrl = `${baseUrl}/api/qrcode/promptpay?accountNumber=${encodeURIComponent(accountNumber)}&amount=${amountNum}`;

            // ถ้ามี bankCode ให้เพิ่มใน URL และระบุ accountType เป็น 'bank'
            if (bankCode) {
                qrCodeUrl += `&bankCode=${encodeURIComponent(bankCode)}&accountType=bank`;
                console.log(`✅ สร้าง QR Code สำหรับบัญชีธนาคาร: ${accountNumber}, Bank: ${bankCode}`);
            } else {
                // ถ้าไม่มี bankCode ให้ใช้รูปแบบ PromptPay
                qrCodeUrl += `&accountType=promptpay`;
                console.log(`📱 สร้าง QR Code สำหรับ PromptPay: ${accountNumber}`);
            }

            console.log(`🔍 QR Code URL: ${qrCodeUrl}`);
            // สร้าง Flex Message แสดง QR Code พร้อมข้อความ
            const replyMessage = {
                type: 'flex',
                altText: `QR Code ฝากเงิน ${amountNum} บาท`,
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
                        spacing: 'sm',
                        contents: [
                            {
                                type: 'text',
                                text: 'แสกนคิวอาร์โค้ดนี้ เพื่อดำเนินการฝากเงิน',
                                size: 'sm',
                                color: '#666666',
                                align: 'center',
                                wrap: true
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
 * ตรวจสอบว่า QR code นี้เคยส่งมาตรวจสอบแล้วหรือยัง
 * @param {string} qrCode - ข้อมูล QR code
 * @returns {Promise<Object|null>} - ข้อมูลการตรวจสอบที่เคยมีอยู่ หรือ null ถ้ายังไม่เคยตรวจสอบ
 */
async function checkExistingSlipVerification(qrCode) {
    try {
        if (!qrCode) return null;

        const db = mongoose.connection.useDb(config.database.name);
        const slipVerificationsCollection = db.collection('slip_verifications');

        // สร้าง index สำหรับ qrCode (ถ้ายังไม่มี) เพื่อให้การค้นหารวดเร็วขึ้น
        try {
            await slipVerificationsCollection.createIndex({ qrCode: 1 }, { unique: false, background: true });
        } catch (indexError) {
            // Index อาจมีอยู่แล้ว ไม่ต้องกังวล
        }

        // ค้นหาการตรวจสอบที่เคยมีอยู่ โดยใช้ QR code เป็น key
        const existing = await slipVerificationsCollection.findOne({ qrCode: qrCode });

        return existing;
    } catch (error) {
        console.error('❌ Error checking existing slip verification:', error);
        return null;
    }
}

/**
 * บันทึกข้อมูลการตรวจสอบสลิป
 * @param {Object} data - ข้อมูลการตรวจสอบสลิป
 * @returns {Promise<Object|null>} - ข้อมูลที่บันทึก หรือ null ถ้าบันทึกไม่สำเร็จ
 */
async function saveSlipVerification(data) {
    try {
        const db = mongoose.connection.useDb(config.database.name);
        const slipVerificationsCollection = db.collection('slip_verifications');

        const verificationData = {
            qrCode: data.qrCode,
            lineUserId: data.lineUserId,
            userId: data.userId ? new mongoose.Types.ObjectId(data.userId) : null,
            status: data.status || 'success', // success, failed
            apiResponse: data.apiResponse || null,
            isAccountMatched: data.isAccountMatched || false,
            creditAmount: data.creditAmount || null,
            remainCredit: data.remainCredit || null,
            createdAt: new Date(),
            updatedAt: new Date(),
            verifiedAt: data.verifiedAt || new Date()
        };

        // ใช้ insertOne เพื่อบันทึกข้อมูลใหม่
        const result = await slipVerificationsCollection.insertOne(verificationData);

        if (result.insertedId) {
            console.log(`✅ บันทึกข้อมูลการตรวจสอบสลิปสำเร็จ: ${result.insertedId}`);
            return { ...verificationData, _id: result.insertedId };
        }

        return null;
    } catch (error) {
        console.error('❌ Error saving slip verification:', error);
        return null;
    }
}

/**
 * เปรียบเทียบเลขบัญชีโดยลบ X, - และช่องว่างออกก่อนเปรียบเทียบ
 * เปรียบเทียบว่าเลขบัญชีจากสลิป (หลังจากตัด X และ -) อยู่ในเลขบัญชีในฐานข้อมูลหรือไม่
 * @param {string} slipAccount - เลขบัญชีจากสลิป (เช่น "XXX-X-XX819-1")
 * @param {string} dbAccount - เลขบัญชีในฐานข้อมูล (เช่น "4552098191")
 * @returns {boolean} - true ถ้าตรงกัน, false ถ้าไม่ตรงกัน
 */
function compareBankAccount(slipAccount, dbAccount) {
    if (!slipAccount || !dbAccount) return false;

    // ลบ X, -, และช่องว่างออกทั้งหมด และแปลงเป็นตัวพิมพ์เล็ก
    const normalize = (acc) => String(acc).replace(/[Xx-\s]/g, '').toLowerCase();

    const normalizedSlip = normalize(slipAccount);
    const normalizedDb = normalize(dbAccount);

    // ถ้า normalizedSlip เป็น empty string หลังจากตัด X และ - ออก ให้ return false
    if (!normalizedSlip) return false;

    // เปรียบเทียบว่าเลขบัญชีจากสลิป (หลังจากตัด X และ -) อยู่ในเลขบัญชีในฐานข้อมูลหรือไม่
    // เช่น "8191" อยู่ใน "4552098191" หรือ "8191" === "8191"
    return normalizedDb.includes(normalizedSlip) || normalizedSlip.includes(normalizedDb);
}

/**
 * ตรวจสอบว่าเลขบัญชีจากสลิปตรงกับบัญชีในฐานข้อมูลหรือไม่
 * @param {string} slipAccount - เลขบัญชีจากสลิป (เช่น "xxx-x-x3577-x")
 * @param {Array} bankAccounts - รายการบัญชีธนาคารจากฐานข้อมูล
 * @returns {Object|null} - บัญชีที่ตรงกัน หรือ null ถ้าไม่พบ
 */
function findMatchingBankAccount(slipAccount, bankAccounts) {
    if (!slipAccount || !bankAccounts || bankAccounts.length === 0) {
        return null;
    }

    console.log(`🔍 กำลังเปรียบเทียบเลขบัญชีจากสลิป: "${slipAccount}"`);
    console.log(`📋 กับบัญชีในฐานข้อมูล:`, bankAccounts.map(acc => acc.accountNumber));

    for (const account of bankAccounts) {
        const dbAccount = account.accountNumber;
        if (dbAccount) {
            const isMatch = compareBankAccount(slipAccount, dbAccount);
            console.log(`  - เปรียบเทียบ "${slipAccount}" กับ "${dbAccount}": ${isMatch ? '✅ ตรงกัน' : '❌ ไม่ตรง'}`);

            if (isMatch) {
                console.log(`✅ พบบัญชีที่ตรงกัน: ${dbAccount}`);
                return account;
            }
        }
    }

    console.log(`❌ ไม่พบบัญชีที่ตรงกัน`);
    return null;
}

/**
 * เพิ่มเครดิตให้ผู้ใช้ผ่าน API
 * @param {string} userId - User ID
 * @param {number} amount - จำนวนเงิน
 * @param {string} note - หมายเหตุ
 * @returns {Promise<Object>} - ผลลัพธ์จากการเพิ่มเครดิต
 */
async function addCreditToUser(userId, amount, note = 'การฝากเงินผ่านสลิป') {
    try {
        const response = await axios.post(
            `${config.api.baseUrl}/users/${userId}/deposit`,
            {
                amount: amount,
                note: note
            },
            {
                headers: {
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            }
        );
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        console.error('❌ Error adding credit to user:', error?.response?.data || error.message);
        return {
            success: false,
            error: error?.response?.data || error.message
        };
    }
}

/**
 * สร้าง URL สำหรับ logo ธนาคาร
 * @param {string} bankId - รหัสธนาคาร (เช่น "004", "006")
 * @returns {string} - URL ของ logo
 */
function getBankLogoUrl(bankId) {
    if (!bankId) return null;

    const baseUrl = process.env.BASE_URL || 'https://lineoa.ultra7.uk';
    // เพิ่ม .png ถ้ายังไม่มี
    const logoFileName = bankId.endsWith('.png') ? bankId : `${bankId}.png`;
    return `${baseUrl}/logo/${logoFileName}`;
}

/**
 * แปลงวันที่เวลาเป็นรูปแบบไทย
 * @param {string} dateTimeString - วันที่เวลาในรูปแบบ ISO (เช่น "2025-11-15T14:40:01+07:00")
 * @returns {string} - วันที่เวลาในรูปแบบไทย (เช่น "15 พ.ย. 68, 14:40 น.")
 */
function formatThaiDateTime(dateTimeString) {
    if (!dateTimeString) return 'ไม่ระบุ';

    try {
        const date = new Date(dateTimeString);
        const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

        const day = date.getDate();
        const month = months[date.getMonth()];
        const year = (date.getFullYear() + 543) % 100; // แปลงเป็น พ.ศ. และเอาแค่ 2 หลักท้าย
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${day} ${month} ${year}, ${hours}:${minutes} น.`;
    } catch (error) {
        return 'ไม่ระบุ';
    }
}

/**
 * สร้าง Flex Message สำหรับแสดงผลลัพธ์การตรวจสอบสลิป
 * @param {Object} apiData - ข้อมูลที่ได้จาก Slip2Go API
 * @param {string} qrCode - ข้อมูล QR code
 * @param {boolean} isAccountMatched - เลขบัญชีตรงกันหรือไม่
 * @param {number|null} creditAmount - จำนวนเงินที่เพิ่ม (ถ้ามี)
 * @param {number|null} remainCredit - เครดิตคงเหลือจริง (ถ้ามี)
 * @returns {Object} - Flex Message object
 */
function createSlipVerifyFlexMessage(apiData, qrCode, isAccountMatched = false, creditAmount = null, remainCredit = null) {
    const bodyContents = [];

    // ถ้าสำเร็จ แสดงข้อมูลการโอน
    if (isAccountMatched) {
        // ผู้โอน
        const senderName = apiData?.sender?.account?.name || 'ไม่ระบุ';
        const senderBankId = apiData?.sender?.bank?.id || null;
        const senderBankName = apiData?.sender?.bank?.name || 'ไม่ระบุ';
        const senderAccount = apiData?.sender?.account?.bank?.account || 'ไม่ระบุ';
        const senderLogoUrl = getBankLogoUrl(senderBankId);

        // ผู้รับ
        const receiverName = apiData?.receiver?.account?.name || 'ไม่ระบุ';
        const receiverBankId = apiData?.receiver?.bank?.id || null;
        const receiverBankName = apiData?.receiver?.bank?.name || 'ไม่ระบุ';
        const receiverAccount = apiData?.receiver?.account?.bank?.account || 'ไม่ระบุ';
        const receiverLogoUrl = getBankLogoUrl(receiverBankId);

        // จำนวนเงินและวันที่เวลา
        const amount = apiData?.amount || 0;
        const dateTime = formatThaiDateTime(apiData?.dateTime);

        // จำนวนเงินที่ด้านบน
        bodyContents.push({
            type: 'text',
            text: `฿${amount.toLocaleString()}`,
            size: 'xxl',
            color: '#111111',
            weight: 'bold',
            margin: 'md'
        });

        // วันที่เวลา
        bodyContents.push({
            type: 'text',
            text: dateTime,
            size: 'sm',
            color: '#888888',
            margin: 'xs'
        });

        bodyContents.push({
            type: 'separator',
            margin: 'md'
        });

        // ผู้โอน
        const senderLeftContents = [];
        if (senderLogoUrl) {
            senderLeftContents.push({
                type: 'image',
                url: senderLogoUrl,
                size: 'xxs',
                aspectRatio: '1:1',
                aspectMode: 'fit',
                margin: 'none'
            });
        }

        const senderRightContents = [
            {
                type: 'text',
                text: senderName,
                size: 'sm',
                color: '#111111',
                weight: 'bold',
                wrap: true
            },
            {
                type: 'text',
                text: senderAccount,
                size: 'xs',
                color: '#666666',
                align: 'end',
                wrap: true,
                margin: 'xs'
            }
        ];

        bodyContents.push({
            type: 'box',
            layout: 'horizontal',
            spacing: 'sm',
            alignItems: 'flex-start',
            contents: [
                ...senderLeftContents,
                {
                    type: 'box',
                    layout: 'vertical',
                    spacing: 'xs',
                    flex: 1,
                    contents: senderRightContents
                }
            ],
            margin: 'md'
        });

        bodyContents.push({
            type: 'separator',
            margin: 'md'
        });

        // ผู้รับ
        const receiverLeftContents = [];
        if (receiverLogoUrl) {
            receiverLeftContents.push({
                type: 'image',
                url: receiverLogoUrl,
                size: 'xxs',
                aspectRatio: '1:1',
                aspectMode: 'fit',
                margin: 'none'
            });
        }

        const receiverRightContents = [
            {
                type: 'text',
                text: receiverName,
                size: 'sm',
                color: '#111111',
                weight: 'bold',
                wrap: true
            },
            {
                type: 'text',
                text: receiverAccount,
                size: 'xs',
                color: '#666666',
                align: 'end',
                wrap: true,
                margin: 'xs'
            }
        ];

        bodyContents.push({
            type: 'box',
            layout: 'horizontal',
            spacing: 'sm',
            alignItems: 'flex-start',
            contents: [
                ...receiverLeftContents,
                {
                    type: 'box',
                    layout: 'vertical',
                    spacing: 'xs',
                    flex: 1,
                    contents: receiverRightContents
                }
            ],
            margin: 'md'
        });

        // แสดงเครดิตคงเหลือ (ถ้ามี)
        if (creditAmount !== null) {
            bodyContents.push(
                {
                    type: 'separator',
                    margin: 'md'
                },
                {
                    type: 'text',
                    text: `💰 เพิ่มเครดิต: ${creditAmount.toLocaleString()} บาท`,
                    size: 'sm',
                    color: '#2F855A',
                    weight: 'bold',
                    margin: 'sm'
                }
            );

            // แสดงเครดิตคงเหลือจริง (ถ้ามี)
            if (remainCredit !== null) {
                bodyContents.push({
                    type: 'text',
                    text: `💳 เครดิตคงเหลือ: ${remainCredit.toLocaleString()} บาท`,
                    size: 'md',
                    color: '#2F855A',
                    weight: 'bold',
                    margin: 'sm'
                });
            }
        }
    } else {
        // ถ้าไม่สำเร็จ แสดงแค่ข้อความ
        bodyContents.push({
            type: 'text',
            text: '❌ เลขบัญชีไม่ตรงกับบัญชีที่ลงทะเบียน',
            size: 'md',
            color: '#FF6B35',
            weight: 'bold',
            margin: 'md',
            wrap: true
        });
    }

    return {
        type: 'flex',
        altText: isAccountMatched ? '✅ โอนสำเร็จ' : '⚠️ โอนไม่สำเร็จ',
        contents: {
            type: 'bubble',
            hero: {
                type: 'box',
                layout: 'vertical',
                paddingAll: 'md',
                backgroundColor: isAccountMatched ? '#F0FFF4' : '#FFF4E6',
                contents: [
                    {
                        type: 'text',
                        text: isAccountMatched ? 'โอนเงินสำเร็จ' : 'โอนเงินไม่สำเร็จ',
                        weight: 'bold',
                        size: 'xl',
                        color: isAccountMatched ? '#2F855A' : '#FF6B35',
                        align: 'center'
                    }
                ]
            },
            body: {
                type: 'box',
                layout: 'vertical',
                spacing: 'sm',
                contents: bodyContents,
                paddingAll: 'lg'
            }
        }
    };
}

/**
 * สร้าง Flex Message สำหรับแสดงข้อผิดพลาด
 * @param {Object|string} error - ข้อผิดพลาดจาก API
 * @param {number} status - HTTP status code
 * @param {string} qrCode - ข้อมูล QR code
 * @returns {Object} - Flex Message object
 */
function createSlipErrorFlexMessage(error, status, qrCode) {
    const errorMessage = typeof error === 'object' ? JSON.stringify(error) : String(error);

    return {
        type: 'flex',
        altText: 'เกิดข้อผิดพลาดในการตรวจสอบสลิป',
        contents: {
            type: 'bubble',
            hero: {
                type: 'box',
                layout: 'vertical',
                paddingAll: 'md',
                backgroundColor: '#FFF4E6',
                contents: [
                    {
                        type: 'text',
                        text: '❌ เกิดข้อผิดพลาด',
                        weight: 'bold',
                        size: 'xl',
                        color: '#FF6B35'
                    }
                ]
            },
            body: {
                type: 'box',
                layout: 'vertical',
                spacing: 'md',
                contents: [
                    {
                        type: 'text',
                        text: 'ไม่สามารถตรวจสอบสลิปได้',
                        size: 'md',
                        color: '#333333',
                        weight: 'bold'
                    },
                    {
                        type: 'separator',
                        margin: 'md'
                    },
                    {
                        type: 'text',
                        text: `สถานะ: ${status || 'Unknown'}`,
                        size: 'sm',
                        color: '#666666',
                        margin: 'sm'
                    },
                    {
                        type: 'text',
                        text: `ข้อผิดพลาด: ${errorMessage.length > 100 ? errorMessage.substring(0, 100) + '...' : errorMessage}`,
                        size: 'xs',
                        color: '#888888',
                        wrap: true,
                        margin: 'xs'
                    },
                    {
                        type: 'separator',
                        margin: 'md'
                    },
                    {
                        type: 'text',
                        text: '🔍 QR Code ที่อ่านได้:',
                        size: 'xs',
                        color: '#888888',
                        weight: 'bold',
                        margin: 'sm'
                    },
                    {
                        type: 'text',
                        text: qrCode,
                        size: 'xs',
                        color: '#666666',
                        wrap: true,
                        margin: 'xs'
                    }
                ],
                paddingAll: 'lg'
            }
        }
    };
}

/**
 * จัดการรูปภาพ (image message)
 */
async function handleImageMessage(event) {
    try {
        const messageId = event.message.id;
        const lineUserId = event.source.userId;

        // แสดง typing indicator
        try { await sendLoadingIndicator(lineUserId, 8); } catch (_) { }

        // ดาวน์โหลดรูปภาพจาก LINE
        let imageBuffer;
        try {
            const stream = await client.getMessageContent(messageId);
            const chunks = [];

            for await (const chunk of stream) {
                chunks.push(chunk);
            }

            imageBuffer = Buffer.concat(chunks);
            console.log(`📥 ดาวน์โหลดรูปภาพสำเร็จ: ${imageBuffer.length} bytes`);
        } catch (error) {
            console.error('❌ Error downloading image from LINE:', error);
            const errorMessage = {
                type: 'text',
                text: '❌ ไม่สามารถดาวน์โหลดรูปภาพได้\n\nกรุณาลองใหม่อีกครั้ง'
            };
            return client.replyMessage(event.replyToken, errorMessage);
        }

        // อ่าน QR code จากรูปภาพ
        let qrCodeData;
        try {
            qrCodeData = await readQRCodeFromBuffer(imageBuffer);
        } catch (error) {
            console.error('❌ Error reading QR code:', error);
            const errorMessage = {
                type: 'text',
                text: '❌ เกิดข้อผิดพลาดในการอ่าน QR code\n\nกรุณาลองใหม่อีกครั้ง'
            };
            return client.replyMessage(event.replyToken, errorMessage);
        }

        // ถ้าไม่พบ QR code
        if (!qrCodeData) {
            const replyMessage = {
                type: 'text',
                text: '❌ ไม่พบ QR code ในรูปภาพ\n\nกรุณาตรวจสอบว่า:\n• รูปภาพชัดเจน\n• QR code อยู่ในรูปภาพ\n• ไม่มีสิ่งบดบัง QR code'
            };
            return client.replyMessage(event.replyToken, replyMessage);
        }

        // ตรวจสอบว่า QR code นี้เคยส่งมาตรวจสอบแล้วหรือยัง
        const existingVerification = await checkExistingSlipVerification(qrCodeData);

        if (existingVerification) {
            console.log(`⚠️ QR code นี้เคยส่งมาตรวจสอบแล้ว: ${existingVerification._id}`);

            // ถ้าเคยตรวจสอบสำเร็จแล้ว ให้แสดงข้อมูลเดิม
            if (existingVerification.status === 'success' && existingVerification.apiResponse) {
                const apiData = existingVerification.apiResponse?.data || existingVerification.apiResponse;
                const replyMessage = createSlipVerifyFlexMessage(
                    apiData,
                    qrCodeData,
                    existingVerification.isAccountMatched || false,
                    existingVerification.creditAmount || null,
                    existingVerification.remainCredit || null
                );

                // แสดงข้อความแจ้งเตือนเพิ่มเติม
                const warningMessage = {
                    type: 'text',
                    text: '⚠️ สลิปนี้เคยส่งมาตรวจสอบแล้ว\n\nข้อมูลด้านล่างเป็นผลการตรวจสอบครั้งก่อน'
                };

                // ส่งข้อความแจ้งเตือนก่อน แล้วตามด้วย Flex Message
                await client.replyMessage(event.replyToken, [warningMessage, replyMessage]);
                return;
            } else {
                // ถ้าเคยตรวจสอบแต่ไม่สำเร็จ หรือยังไม่เสร็จ ให้แจ้งเตือน
                const warningMessage = {
                    type: 'text',
                    text: '⚠️ สลิปนี้เคยส่งมาตรวจสอบแล้ว\n\nกรุณาติดต่อแอดมินหากต้องการตรวจสอบใหม่'
                };
                return client.replyMessage(event.replyToken, warningMessage);
            }
        }

        // เรียก API เพื่อตรวจสอบสลิป
        console.log('📤 ส่ง QR code ไปยัง Slip2Go API:', qrCodeData);
        const verifyResult = await verifySlipByQRCode(qrCodeData);

        console.log('🔍 verifyResult:', JSON.stringify(verifyResult, null, 2));


        // สร้าง Flex Message จากผลลัพธ์
        let replyMessage;
        if (verifyResult.success) {
            const apiData = verifyResult.data?.data || verifyResult.data;
            // เลขบัญชีอยู่ใน receiver.account.bank.account ไม่ใช่ receiver.bank.account
            const slipAccount = apiData?.receiver?.account?.bank?.account;

            console.log('🔍 apiData:', JSON.stringify(apiData, null, 2));
            console.log('🔍 slipAccount:', slipAccount);

            // ตรวจสอบเลขบัญชี
            let isAccountMatched = false;
            let creditAmount = null;
            let remainCredit = null;

            if (slipAccount) {
                try {
                    // Ensure/Create user ก่อน เพื่อให้ได้ userId
                    const ensureRes = await axios.post(`${config.api.baseUrl}/users/ensure`, {
                        username: lineUserId,
                        name: lineUserId,
                        parentId: config.parent.id
                    }, { headers: { 'Content-Type': 'application/json' }, timeout: 10000 });

                    const userId = ensureRes?.data?.user?.id || ensureRes?.data?.user?._id;

                    if (userId) {
                        // ดึงข้อมูลบัญชีธนาคารจาก parent
                        const bankAccounts = await getAvailableBankAccounts(userId);

                        // ตรวจสอบว่าเลขบัญชีตรงกันหรือไม่
                        const matchedAccount = findMatchingBankAccount(slipAccount, bankAccounts);

                        if (matchedAccount) {
                            isAccountMatched = true;
                            console.log(`✅ พบเลขบัญชีที่ตรงกัน: ${matchedAccount.accountNumber}`);

                            // เพิ่มเครดิตให้ผู้ใช้
                            const amount = apiData.amount || 0;
                            if (amount > 0) {
                                const creditResult = await addCreditToUser(
                                    userId,
                                    amount,
                                    `การฝากเงินผ่านสลิป - ${apiData.transRef || 'N/A'}`
                                );

                                if (creditResult.success) {
                                    creditAmount = amount;
                                    console.log(`✅ เพิ่มเครดิต ${amount} บาทให้ผู้ใช้ ${userId} สำเร็จ`);

                                    // ดึงข้อมูลเครดิตคงเหลือจริงหลังจากเพิ่มเครดิตแล้ว
                                    try {
                                        const creditRes = await axios.get(`${config.api.baseUrl}/users/${userId}/credit`, { timeout: 10000 });
                                        const creditData = creditRes?.data?.data || creditRes?.data || {};
                                        remainCredit = creditData.remainCredit ?? creditData.balance ?? null;
                                        console.log(`💳 เครดิตคงเหลือ: ${remainCredit}`);
                                    } catch (creditError) {
                                        console.error('❌ Error fetching credit balance:', creditError);
                                    }
                                } else {
                                    console.error('❌ ไม่สามารถเพิ่มเครดิตได้:', creditResult.error);
                                }
                            }
                        } else {
                            console.log(`❌ ไม่พบเลขบัญชีที่ตรงกัน: ${slipAccount}`);
                            console.log(`📋 บัญชีในฐานข้อมูล:`, bankAccounts.map(acc => acc.accountNumber));
                        }
                    } else {
                        console.error('❌ ไม่พบ userId สำหรับตรวจสอบเลขบัญชี');
                    }
                } catch (error) {
                    console.error('❌ Error checking bank account:', error);
                }
            }

            // สร้าง Flex Message สำหรับแสดงข้อมูลที่ได้จาก API
            replyMessage = createSlipVerifyFlexMessage(apiData, qrCodeData, isAccountMatched, creditAmount, remainCredit);

            // บันทึกข้อมูลการตรวจสอบสลิป (หลังจากส่งสำเร็จ)
            try {
                const ensureRes = await axios.post(`${config.api.baseUrl}/users/ensure`, {
                    username: lineUserId,
                    name: lineUserId,
                    parentId: config.parent.id
                }, { headers: { 'Content-Type': 'application/json' }, timeout: 10000 });

                const userId = ensureRes?.data?.user?.id || ensureRes?.data?.user?._id;

                await saveSlipVerification({
                    qrCode: qrCodeData,
                    lineUserId: lineUserId,
                    userId: userId,
                    status: 'success',
                    apiResponse: apiData,
                    isAccountMatched: isAccountMatched,
                    creditAmount: creditAmount,
                    remainCredit: remainCredit,
                    verifiedAt: new Date()
                });
            } catch (saveError) {
                console.error('❌ Error saving slip verification:', saveError);
                // ไม่ throw error เพราะการบันทึกไม่สำเร็จไม่ควรทำให้การตอบกลับผู้ใช้ล้มเหลว
            }
        } else {
            // สร้าง Flex Message สำหรับแสดงข้อผิดพลาด
            replyMessage = createSlipErrorFlexMessage(verifyResult.error, verifyResult.status, qrCodeData);

            // บันทึกข้อมูลการตรวจสอบที่ล้มเหลว
            try {
                const ensureRes = await axios.post(`${config.api.baseUrl}/users/ensure`, {
                    username: lineUserId,
                    name: lineUserId,
                    parentId: config.parent.id
                }, { headers: { 'Content-Type': 'application/json' }, timeout: 10000 });

                const userId = ensureRes?.data?.user?.id || ensureRes?.data?.user?._id;

                await saveSlipVerification({
                    qrCode: qrCodeData,
                    lineUserId: lineUserId,
                    userId: userId,
                    status: 'failed',
                    apiResponse: verifyResult.error,
                    isAccountMatched: false,
                    creditAmount: null,
                    remainCredit: null,
                    verifiedAt: new Date()
                });
            } catch (saveError) {
                console.error('❌ Error saving failed slip verification:', saveError);
            }
        }

        return client.replyMessage(event.replyToken, replyMessage);
    } catch (error) {
        console.error('❌ Error handling image message:', error);
        const errorMessage = {
            type: 'text',
            text: '❌ เกิดข้อผิดพลาดในการประมวลผลรูปภาพ\n\nกรุณาลองใหม่อีกครั้ง'
        };
        return client.replyMessage(event.replyToken, errorMessage);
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

    // จัดการข้อความตามคำสั่งที่กำหนด
    switch (message) {
        case 'ซื้อหวย':
            try {
                const lottoCategoriesCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_categories');
                const lottoData = await lottoCategoriesCollection.find({}).toArray();

                if (lottoData && lottoData.length > 0) {
                    replyMessage = createLottoFlexMessage(lottoData);
                } else {
                    replyMessage = {
                        type: 'text',
                        text: `🎯 บริการแทงหวย\n\nไม่พบข้อมูลหวย\n\nกรุณาติดต่อแอดมินเพื่อเพิ่มข้อมูลหวย`
                    };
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
            const typeOfDeposit = 'tranfer';  // tranfer, qr, payment

            switch (typeOfDeposit) {
                case 'tranfer':
                    try {
                        const lineUserId = event?.source?.userId || '';

                        // Ensure/Create user ก่อน เพื่อให้ได้ userId
                        const ensureRes = await axios.post(`${config.api.baseUrl}/users/ensure`, {
                            username: lineUserId,
                            name: lineUserId,
                            parentId: config.parent.id
                        }, { headers: { 'Content-Type': 'application/json' }, timeout: 10000 });

                        const userId = ensureRes?.data?.user?.id || ensureRes?.data?.user?._id;

                        if (!userId) {
                            replyMessage = {
                                type: 'text',
                                text: '❌ ไม่พบข้อมูลผู้ใช้ กรุณาลองใหม่อีกครั้ง'
                            };
                            break;
                        }

                        // ดึงข้อมูลบัญชีธนาคารทั้งหมดจาก parent
                        const bankAccounts = await getAvailableBankAccounts(userId);

                        if (!bankAccounts || bankAccounts.length === 0) {
                            replyMessage = {
                                type: 'text',
                                text: '❌ ไม่พบบัญชีธนาคารสำหรับฝากเงิน\n\nกรุณาติดต่อแอดมินเพื่อเพิ่มบัญชีธนาคาร'
                            };
                            break;
                        }

                        // สร้าง array สำหรับเก็บข้อมูลบัญชีพร้อมชื่อธนาคาร
                        const bankAccountList = await Promise.all(
                            bankAccounts.map(async (account) => {
                                let bankName = 'ไม่ระบุ';

                                // ค้นหาชื่อธนาคารจาก banks collection โดยใช้ bankCode
                                if (account.bankCode) {
                                    try {
                                        const db = mongoose.connection.useDb(config.database.name);
                                        const banksCollection = db.collection('banks');
                                        const bank = await banksCollection.findOne(
                                            { code: account.bankCode },
                                            { projection: { nameTh: 1, nameEn: 1 } }
                                        );

                                        if (bank) {
                                            bankName = bank.nameTh || bank.nameEn || account.bankCode;
                                        } else {
                                            bankName = account.bankCode;
                                        }
                                    } catch (error) {
                                        console.error('❌ Error fetching bank name:', error);
                                        bankName = account.bankCode || 'ไม่ระบุ';
                                    }
                                } else {
                                    bankName = account.bankName || 'ไม่ระบุ';
                                }

                                const accountName = account.accountNameTh || account.accountNameEn || account.accountName || 'ไม่ระบุ';
                                const accountNumber = account.accountNumber || 'ไม่ระบุ';

                                return {
                                    bankName,
                                    accountName,
                                    accountNumber
                                };
                            })
                        );

                        // สร้าง text message ที่ผู้ใช้สามารถคัดลอกได้
                        let messageText = '💰 บัญชีธนาคารสำหรับฝากเงิน\n\n';
                        messageText += 'กรุณาโอนเงินเข้าบัญชีธนาคารใดบัญชีหนึ่งด้านล่าง:\n\n';

                        bankAccountList.forEach((account, index) => {
                            // messageText += `━━━━━━━━━━━\n`;
                            messageText += `${index + 1}. 🏦 ${account.bankName}\n`;
                            messageText += `   ชื่อบัญชี: ${account.accountName}\n`;
                            messageText += `   เลขบัญชี: ${account.accountNumber}\n`;
                            messageText += `\n`;
                        });

                        // messageText += `━━━━━━━━━━━\n`;
                        messageText += '\n💡 สามารถคัดลอกเลขบัญชีได้โดยกดค้างที่เลขบัญชี';

                        replyMessage = {
                            type: 'text',
                            text: messageText
                        };
                    } catch (error) {
                        console.error('❌ Error fetching bank accounts:', error);
                        replyMessage = {
                            type: 'text',
                            text: '❌ เกิดข้อผิดพลาดในการดึงข้อมูลบัญชีธนาคาร\n\nกรุณาลองใหม่อีกครั้ง'
                        };
                    }
                    break;
                case 'qr':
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

                case 'payment':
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
                    break;
                default:
                    replyMessage = {
                        type: 'text',
                        text: '❌ ไม่รองรับประเภทการฝากเงินนี้'
                    };
                    break;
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
 * บันทึกข้อความการสนทนา (helper function)
 */
function logChatMessage(event, replyMessage, context = {}, error = null, processingTime = null) {
    try {
        const lineUserId = event.source?.userId;
        if (!lineUserId) return;

        // บันทึกเฉพาะเมื่อมี replyMessage หรือมี error
        // ถ้าไม่มี replyMessage และไม่มี error ก็ไม่ต้องบันทึก
        if (!replyMessage && !error) {
            console.log('⚠️ Skipping chat log: No replyMessage and no error');
            return;
        }

        console.log('📝 Logging chat message:', {
            hasReplyMessage: !!replyMessage,
            hasError: !!error,
            messageType: event.type === 'message' ? event.message?.type : event.type
        });

        // กำหนด messageType
        let messageType = event.type;
        if (event.type === 'message') {
            messageType = event.message?.type || 'unknown';
        }

        // ดึงข้อความที่ผู้ใช้ส่ง
        let userMessage = null;
        if (event.type === 'message' && event.message?.type === 'text') {
            userMessage = event.message.text;
        } else if (event.type === 'postback') {
            userMessage = event.postback?.data || null;
        }

        // ดึง userId (ถ้ามี)
        let userId = null;
        if (context.userId) {
            userId = context.userId;
        }

        // บันทึกข้อความแบบ async (ไม่บล็อกการทำงาน)
        saveChatMessageAsync({
            lineUserId,
            userId,
            messageType,
            userMessage,
            botReply: replyMessage,
            context: {
                action: context.action || null,
                metadata: context.metadata || {}
            },
            eventId: event.replyToken || (event.timestamp ? event.timestamp.toString() : null) || null,
            replyToken: event.replyToken || null,
            messageTimestamp: new Date(event.timestamp || (event.source && event.source.timestamp) || Date.now()),
            error: error ? {
                message: error.message || String(error),
                stack: error.stack || null,
                timestamp: new Date()
            } : null,
            processingTime
        });
    } catch (logError) {
        // ไม่ throw error เพราะการบันทึก log ไม่ควรทำให้ระบบล้มเหลว
        console.error('❌ Error logging chat message:', logError);
    }
}

/**
 * ฟังก์ชันหลักสำหรับจัดการ event
 */
async function handleEvent(event) {
    const startTime = Date.now();
    let replyMessage = null;
    let context = {};
    let error = null;

    try {
        // กรณีผู้ใช้กดเพิ่มเพื่อน (follow event)
        if (event.type === 'follow') {
            replyMessage = await handleFollowEvent(event);
            context = { action: 'follow' };
            return replyMessage;
        }

        // จัดการ postback event (เมื่อกดที่รูปภาพ)
        if (event.type === 'postback') {
            const postbackData = event.postback?.data || '';
            if (postbackData.startsWith('bet_lottery_') || postbackData.startsWith('bet_single_') ||
                postbackData.startsWith('bet_group_') || postbackData.startsWith('bet_running_')) {
                context = { action: 'bet_lottery', metadata: { postbackData } };
            } else if (postbackData.startsWith('deposit_amount_')) {
                context = { action: 'deposit', metadata: { postbackData } };
            } else if (postbackData === 'action_bill') {
                context = { action: 'check_bill' };
            } else {
                context = { action: 'postback', metadata: { postbackData } };
            }
            replyMessage = await handlePostbackEvent(event);
            return replyMessage;
        }

        // จัดการข้อความ text
        if (event.type === 'message' && event.message.type === 'text') {
            const messageText = event.message.text.trim();

            // กำหนด context ตามคำสั่ง
            if (messageText === 'ซื้อหวย') {
                context = { action: 'bet_lottery' };
            } else if (messageText === 'ฝากเงิน') {
                context = { action: 'deposit' };
            } else if (messageText === 'ถอนเงิน') {
                context = { action: 'withdraw' };
            } else if (messageText === 'เช็คยอด') {
                context = { action: 'check_balance' };
            } else if (messageText === 'บิลหวย') {
                context = { action: 'check_bill' };
            } else {
                context = { action: 'text_message', metadata: { messageText } };
            }

            replyMessage = await handleTextMessage(event);
            return replyMessage;
        }

        // จัดการรูปภาพ (image message)
        if (event.type === 'message' && event.message.type === 'image') {
            context = { action: 'upload_image' };
            replyMessage = await handleImageMessage(event);
            return replyMessage;
        }

        return Promise.resolve(null);
    } catch (err) {
        error = err;
        console.error('❌ Error in handleEvent:', err);
        // ไม่ throw error ออกไป เพื่อให้ระบบยังทำงานต่อได้
        // แต่ return null เพื่อบอกว่าไม่สามารถประมวลผลได้
        return Promise.resolve(null);
    } finally {
        // บันทึกข้อความการสนทนา (ไม่ว่าจะสำเร็จหรือล้มเหลว)
        console.lo
        console.log('🔍 replyMessage:', JSON.stringify(replyMessage, null, 2));
        console.log('🔍 context:', JSON.stringify(context, null, 2));
        console.log('🔍 error:', JSON.stringify(error, null, 2));
        console.log('🔍 startTime:', startTime);
        console.log('🔍 Date.now():', Date.now());
        console.log('🔍 processingTime:', Date.now() - startTime);
        const processingTime = Date.now() - startTime;
        logChatMessage(event, replyMessage, context, error, processingTime);
    }
}

module.exports = {
    handleEvent
};

