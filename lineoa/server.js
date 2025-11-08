const express = require('express');
const line = require('@line/bot-sdk');
const config = require('./config');
const axios = require('axios');
const { connectDB } = require('./database');
const fs = require('fs');
const FormData = require('form-data');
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
app.use('/img', express.static(path.join(__dirname, 'public', 'img')));

// แปลงสตริงอีโมจิรูปแบบต่าง ๆ ให้เป็นตัวอักษรยูนิโค้ดจริง
function normalizeEmoji(raw) {
    if (!raw || typeof raw !== 'string') return null;

    // กรณีมี HTML entity เช่น &#x1F1EF;&#x1F1F5;
    if (raw.includes('&#x')) {
        const matches = raw.match(/&#x([0-9A-Fa-f]+);/g);
        if (matches) {
            const codePoints = matches.map(m => parseInt(m.replace(/&#x|;/g, ''), 16));
            try { return String.fromCodePoint(...codePoints); } catch (_) { /* noop */ }
        }
    }

    // กรณีรูปแบบ U+XXXX หรือ U+XXXX U+YYYY
    if (/U\+[0-9A-Fa-f]+/.test(raw)) {
        const parts = raw.split(/\s+/).map(p => p.replace(/^U\+/i, ''));
        const codePoints = parts.map(h => parseInt(h, 16)).filter(n => !Number.isNaN(n));
        try { return String.fromCodePoint(...codePoints); } catch (_) { /* noop */ }
    }

    // กรณีเป็นโค้ดเฮกซ์คั่นด้วยขีด เช่น 1F1EF-1F1F5
    if (/^[0-9A-Fa-f]{4,}(?:-[0-9A-Fa-f]{4,})+$/.test(raw)) {
        const codePoints = raw.split('-').map(h => parseInt(h, 16));
        try { return String.fromCodePoint(...codePoints); } catch (_) { /* noop */ }
    }

    // กรณีมี \uXXXX หรือ \u{XXXX}
    try {
        // แทนที่รูปแบบ \u{XXXX} เป็นโค้ดจริง
        const replaced = raw
            .replace(/\\u\{([0-9A-Fa-f]+)\}/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
            .replace(/\\u([0-9A-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
        return replaced;
    } catch (_) { /* noop */ }

    // ถ้าเป็นอีโมจิอยู่แล้ว ให้คืนค่าเดิม
    return raw;
}

// Configuration สำหรับ LINE SDK middleware
const lineConfig = {
    channelAccessToken: config.line.channelAccessToken,
    channelSecret: config.line.channelSecret
};

// Middleware สำหรับ parse JSON (เฉพาะสำหรับ test endpoint และ API routes)
app.use('/test-webhook', express.json());
app.use('/api', express.json());

// Middleware สำหรับ webhook endpoint - ต้องใช้ raw body
app.use('/webhook', express.raw({ type: 'application/json' }));

// ===== Typing Indicator (Display a loading animation) helper =====
async function sendLoadingIndicator(userId, durationSeconds = 10) {
    try {
        await axios.post('https://api.line.me/v2/bot/chat/loading/start', {
            chatId: userId,
            loadingSeconds: Math.max(5, Math.min(durationSeconds, 60)),
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.line.channelAccessToken}`,
            },
            timeout: 5000,
        });
        return true;
    } catch (e) {
        console.warn('⚠️ sendLoadingIndicator failed:', e?.response?.data || e?.message);
        return false;
    }
}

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
            size: 'micro',
            // แสดงเฉพาะรูปภาพ
            ...(imageUrl ? {
                hero: {
                    type: 'image',
                    url: imageUrl,
                    size: 'full',
                    aspectRatio: '1:1',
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

        // ดึงข้อมูลจาก lotto_periods พร้อมระบบคัดกรองตามเวลา
        const lottoPeriodsCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_periods');

        // คำนวณเวลาปัจจุบันและช่วงเวลาที่ต้องการ (ปรับให้ตรงกับฐานข้อมูล UTC+7)
        const now = new Date();
        const thaiOffset = 7 * 60 * 60 * 1000; // UTC+7 offset ในมิลลิวินาที

        // คำนวณเวลาไทยปัจจุบัน
        const thaiNow = new Date(now.getTime() + thaiOffset);
        const threeHoursAgo = new Date(thaiNow.getTime() - (3 * 60 * 60 * 1000)); // 3 ชั่วโมงที่แล้ว
        const threeHoursLater = new Date(thaiNow.getTime() + (3 * 60 * 60 * 1000)); // 3 ชั่วโมงข้างหน้า

        console.log('🕐 เวลาปัจจุบัน (UTC):', now.toISOString());
        console.log('🕐 เวลาปัจจุบัน (ไทย):', thaiNow.toISOString());
        console.log('🕐 3 ชั่วโมงที่แล้ว:', threeHoursAgo.toISOString());
        console.log('🕐 3 ชั่วโมงข้างหน้า:', threeHoursLater.toISOString());

        // ค้นหาหวยที่อยู่ในวันปัจจุบัน (อิงตามเวลาไทย) และเรียงตามเวลาปิด
        const yyyy = thaiNow.getFullYear();
        const mm = String(thaiNow.getMonth() + 1).padStart(2, '0');
        const dd = String(thaiNow.getDate()).padStart(2, '0');
        const todayStr = `${yyyy}-${mm}-${dd}`;

        const periods = await lottoPeriodsCollection.find({
            lottoId: lottoCategory._id,
            day_rounds: todayStr
        }).sort({ closeAt: 1 }).toArray();

        if (periods && periods.length > 0) {
            additionalInfo = `\n\n📅 รอบล่าสุด (ในช่วงเวลา 3 ชม.):\n`;
            periods.forEach((period, index) => {
                const roundInfo = period.round ? `รอบที่ ${period.round}` : `รอบที่ ${index + 1}`;
                let statusInfo = '';
                let timeInfo = '';

                if (period.status === 'open') {
                    // คำนวณเวลาที่เหลือจนกว่าจะปิด (ใช้เวลาไทย)
                    const timeLeft = new Date(period.closeAt) - thaiNow;
                    const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
                    const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));

                    if (hoursLeft > 0) {
                        timeInfo = ` (เหลือ ${hoursLeft} ชม. ${minutesLeft} นาที)`;
                    } else {
                        timeInfo = ` (เหลือ ${minutesLeft} นาที)`;
                    }
                    statusInfo = '🟢 เปิดรับแทง';
                } else if (period.status === 'closed') {
                    // คำนวณเวลาที่ผ่านมาแล้ว (ใช้เวลาไทย)
                    const timePassed = thaiNow - new Date(period.closeAt);
                    const hoursPassed = Math.floor(timePassed / (1000 * 60 * 60));
                    const minutesPassed = Math.floor((timePassed % (1000 * 60 * 60)) / (1000 * 60));

                    if (hoursPassed > 0) {
                        timeInfo = ` (ปิดมาแล้ว ${hoursPassed} ชม. ${minutesPassed} นาที)`;
                    } else {
                        timeInfo = ` (ปิดมาแล้ว ${minutesPassed} นาที)`;
                    }
                    statusInfo = '🔴 ปิดรับแทง';
                } else {
                    statusInfo = '🟡 กำลังออกผล';
                }

                additionalInfo += `• ${roundInfo} - ${statusInfo}${timeInfo}\n`;
            });
        } else {
            additionalInfo = `\n\n📅 ไม่พบหวยในช่วงเวลาที่กำหนด\n(closeAt อยู่ในช่วง 3 ชั่วโมงที่แล้วถึง 3 ชั่วโมงข้างหน้า)`;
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
function createLottoSubCategoriesFlexMessage(subCategories, parentCategory, lineUserId) {
    const parentName = parentCategory.name?.th || parentCategory.name || 'หวย';

    // สร้างรายการหวยทั้งหมด (ไม่แบ่งกลุ่ม)
    const contents = subCategories.map((subCategory) => {
        // ดึงชื่อหวยให้เป็น string
        let subName = '';
        if (subCategory.name) {
            if (typeof subCategory.name === 'string') {
                subName = subCategory.name;
            } else if (subCategory.name.th) {
                subName = subCategory.name.th;
            } else if (subCategory.name.en) {
                subName = subCategory.name.en;
            } else {
                subName = 'หวยย่อย';
            }
        } else {
            subName = 'หวยย่อย';
        }

        // ดึงเวลาปิด
        let timeClose = '';
        if (subCategory.timeclose) {
            timeClose = subCategory.timeclose;
        } else if (subCategory.period?.closeAt) {
            // ถ้าไม่มี timeclose ให้ใช้ closeAt จาก period
            const closeTime = new Date(subCategory.period.closeAt);
            const hours = closeTime.getHours().toString().padStart(2, '0');
            const minutes = closeTime.getMinutes().toString().padStart(2, '0');
            timeClose = `${hours}.${minutes} น.`;
        }

        // ตรวจสอบว่ามี resultText หรือไม่ (สำหรับหวยที่ปิดแล้ว)
        const resultText = subCategory.resultText || null;

        let imageUrl = subCategory.flag || null;

        // ถ้ามี resultText (หวยปิดแล้ว) ไม่ต้องใช้รูปภาพ flag
        if (!resultText) {
            // ตรวจสอบและปรับ URL ให้ถูกต้อง
            if (imageUrl) {
                // ถ้าเป็น localhost URL ให้ใช้ placeholder แทน
                if (imageUrl.includes('localhost')) {
                    imageUrl = 'https://via.placeholder.com/1024x1024/1DB446/FFFFFF?text=' + encodeURIComponent(subName);
                }
                // ถ้าเป็น relative path ให้แปลงเป็น HTTPS URL เต็ม
                else if (imageUrl.startsWith('/images/')) {
                    imageUrl = 'https://lineoa.ultra7.uk' + imageUrl;
                }
                // ถ้าเป็น relative path แบบอื่น ให้แปลงเป็น HTTPS URL เต็ม
                else if (!imageUrl.startsWith('http')) {
                    imageUrl = 'https://lineoa.ultra7.uk/img/' + imageUrl;
                }

                // console.log('🖼️ Image URL:', imageUrl);
            }

            // ถ้าไม่มีรูปภาพเลย ให้ใช้ placeholder สีเขียว
            if (!imageUrl) {
                imageUrl = 'https://via.placeholder.com/1024x1024/1DB446/FFFFFF?text=' + encodeURIComponent(subName);
                console.log('🖼️ Using placeholder image:', imageUrl);
            }
        }

        const urlbet = `https://auto.ultra7.uk/lottery-betting?lud=${encodeURIComponent(lineUserId || '')}&pid=${encodeURIComponent(subCategory.periodId || '')}`;
        console.log('🔗 URL bet:', urlbet);

        return {
            type: 'box',
            layout: 'horizontal',
            contents: [
                {
                    type: 'box',
                    layout: 'horizontal',
                    flex: 1,
                    spacing: 'sm',
                    margin: 'md',
                    contents: [
                        ...(subCategory.emoji ? [{
                            type: 'text',
                            text: subCategory.emoji,
                            size: 'md',
                            gravity: 'center',
                            align: 'center',
                            flex: 0
                        }] : []),
                        {
                            type: 'box',
                            layout: 'vertical',
                            flex: 1,
                            spacing: 'xs',
                            contents: [
                                {
                                    type: 'text',
                                    text: subName,
                                    size: 'sm',
                                    weight: 'bold',
                                    color: '#2f2f7e',
                                    wrap: true
                                }
                            ]
                        }
                    ]
                },

                // ถ้ามี resultText (หวยปิดแล้ว) แสดงผลหวยหรือ "รอผล" แทนปุ่ม
                // ถ้าไม่มี resultText (หวยยังไม่ปิด) แสดงปุ่มเปิด URL
                ...(resultText ? [{
                    type: 'text',
                    text: resultText,
                    size: 'xl',
                    weight: 'bold',
                    color: resultText === 'รอผล' ? '#FF6B6B' : '#1DB446',
                    align: 'center',
                    gravity: 'center',
                    margin: 'md'
                }] : [{
                    type: 'image',
                    url: 'https://lineoa.ultra7.uk/images/btn_orange.png',
                    size: 'xl',
                    aspectRatio: '4:1',
                    gravity: 'center',
                    action: {
                        type: 'uri',
                        uri: urlbet
                    }
                }])
            ]
        };
    });

    // สร้าง bubble เดียวสำหรับแสดงรายการทั้งหมด
    return {
        type: 'flex',
        altText: `${parentName}`,
        contents: {
            type: 'bubble',
            size: 'mega',
            body: {
                type: 'box',
                layout: 'vertical',
                contents: [
                    {
                        type: 'text',
                        text: `📋 ${parentName}`,
                        weight: 'bold',
                        size: 'xl',
                        color: '#1DB446',
                        margin: 'md'
                    },
                    {
                        type: 'separator',
                        margin: 'md'
                    },
                    ...contents
                ],
                paddingAll: 'md'
            }
        }
    };
}

// ฟังก์ชันจัดการข้อความ
async function handleEvent(event) {
    // กรณีผู้ใช้กดเพิ่มเพื่อน (follow event)
    if (event.type === 'follow') {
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
    // จัดการ postback event (เมื่อกดที่รูปภาพ)
    if (event.type === 'postback') {
        const data = event.postback.data;
        // Typing indicator for postback actions
        try { await sendLoadingIndicator(event.source.userId, 8); } catch (_) { }
        console.log('📱 Postback data:', data);

        // จัดการ postback จาก Rich Menu
        if (data === 'action_bet_lottery') {
            // ส่งข้อความเหมือนพิมพ์ "แทงหวย"
            const message = 'ซื้อหวย';
            // จำลอง event message เพื่อส่งไปยัง handler เดิม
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

        if (data === 'call_admin') {
            const message = 'ซื้อหวยกับน้องแอดมิน';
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

        if (data === 'action_deposit') {
            const message = 'ฝากเงิน';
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

        if (data === 'action_casino') {
            const message = 'สล๊อต';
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

        if (data === 'action_bet_casino') {
            const message = 'คาสิโน';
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

        if (data === 'action_bet_football') {
            const message = 'กีฬา';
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

        if (data === 'action_withdraw') {
            const message = 'ถอนเงิน';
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

        // บิลหวย - เปิดหน้า lottery-tickets พร้อม LINE user ID
        if (data === 'action_bill') {
            const lineUserId = event.source.userId;
            console.log('📋 เปิดหน้าประวัติการแทงสำหรับ LINE User ID:', lineUserId);

            // สร้าง LIFF URL หรือ fallback เป็น web URL
            let url;

            // Fallback เป็น Web URL ปกติ
            url = `https://auto.ultra7.uk/lottery-tickets?lud=${encodeURIComponent(lineUserId)}`;
            console.log(`🌐 Web URL: ${url}`);


            // สร้าง Flex Message พร้อม Action ที่เปิดหน้าเว็บ (ขนาดกลาง)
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

        // เกมส์ออนไลน์
        if (data === 'action_games') {
            const message = 'เกมส์ออนไลน์';
            const mockEvent = { ...event, type: 'message', message: { type: 'text', text: message } };
            return handleEvent(mockEvent);
        }

        // เช็คยอด
        if (data === 'action_check_balance') {
            const message = 'เช็คยอด';
            const mockEvent = { ...event, type: 'message', message: { type: 'text', text: message } };
            return handleEvent(mockEvent);
        }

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

                    // ดึงข้อมูล items array จาก lotto_categories และค้นหา lotto_periods
                    let subCategories = [];

                    if (lottoCategory.items && Array.isArray(lottoCategory.items) && lottoCategory.items.length > 0) {
                        console.log('📋 พบ items array:', lottoCategory.items.length, 'รายการ');

                        try {
                            // แปลง items array เป็น ObjectId array
                            const itemIds = lottoCategory.items.map(item => {
                                if (typeof item === 'string') {
                                    return new mongoose.Types.ObjectId(item);
                                } else if (item._id) {
                                    return new mongoose.Types.ObjectId(item._id);
                                }
                                return item;
                            });

                            // ค้นหา lotto_periods โดยใช้ items และเงื่อนไข day_rounds = วันที่ปัจจุบัน
                            const lottoPeriodsCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_periods');

                            // สร้างวันที่ปัจจุบันตามเวลาไทยในรูปแบบ YYYY-MM-DD สำหรับ day_rounds
                            const now = new Date();
                            const thaiOffset = 7 * 60 * 60 * 1000; // UTC+7 offset ในมิลลิวินาที
                            const thaiNow = new Date(now.getTime() + thaiOffset);
                            const yyyy = thaiNow.getFullYear();
                            const mm = String(thaiNow.getMonth() + 1).padStart(2, '0');
                            const dd = String(thaiNow.getDate()).padStart(2, '0');
                            const todayStr = `${yyyy}-${mm}-${dd}`;

                            console.log('📅 ค้นหาหวยสำหรับวันที่ (ไทย):', todayStr);

                            // ดึงทุกรายการของหมวดในวันปัจจุบัน เรียงตามเวลาปิดจากเร็วไปช้า
                            const periods = await lottoPeriodsCollection.find({
                                lottoId: { $in: itemIds },
                                day_rounds: todayStr
                            }).sort({ closeAt: 1 }).toArray();

                            console.log('📋 พบ lotto_periods สำหรับวันนี้ (ทั้งหมด):', periods.length, 'รายการ');

                            // Debug: แสดงข้อมูล periods ที่พบ
                            if (periods.length > 0) {
                                console.log('📋 ข้อมูล periods ที่พบ:');
                                periods.forEach((period, index) => {
                                    console.log(`${index + 1}. lottoId: ${period.lottoId}, closeAt: ${period.closeAt}, status: ${period.status} , name: ${period.name.th}`);
                                });
                            } else {
                                console.log('🔍 Debug: ไม่พบ periods ลองค้นหาโดยไม่ใช้เงื่อนไขเวลา');

                                // ลองค้นหาอีกครั้งด้วย day_rounds (ไทย) แบบเรียงเวลา
                                const allPeriodsToday = await lottoPeriodsCollection.find({
                                    lottoId: { $in: itemIds },
                                    day_rounds: todayStr
                                }).sort({ closeAt: 1 }).toArray();
                                console.log('📋 พบ periods ทั้งหมดสำหรับวันนี้ (ลองใหม่):', allPeriodsToday.length, 'รายการ');

                                if (allPeriodsToday.length > 0) {
                                    allPeriodsToday.forEach((period, index) => {
                                        console.log(`${index + 1}. lottoId: ${period.lottoId}, closeAt: ${period.closeAt}, status: ${period.status}`);
                                    });
                                } else {
                                    // ลองค้นหาโดยไม่ใช้เงื่อนไข day_rounds
                                    console.log('🔍 Debug: ลองค้นหาโดยไม่ใช้เงื่อนไข day_rounds');
                                    const allPeriodsAnyDay = await lottoPeriodsCollection.find({
                                        lottoId: { $in: itemIds }
                                    }).sort({ closeAt: 1 }).toArray();
                                    console.log('📋 พบ periods ทั้งหมด (ทุกวัน, เรียงเวลา):', allPeriodsAnyDay.length, 'รายการ');

                                    if (allPeriodsAnyDay.length > 0) {
                                        allPeriodsAnyDay.forEach((period, index) => {
                                            console.log(`${index + 1}. lottoId: ${period.lottoId}, day_rounds: ${period.day_rounds}, closeAt: ${period.closeAt}, status: ${period.status}`);
                                        });
                                    } else {
                                        console.log('🔍 Debug: ไม่พบ periods เลย ลองดูข้อมูล items');
                                        console.log('📋 items IDs:', itemIds.map(id => id.toString()));

                                        // ลองดูข้อมูลใน lottos collection
                                        console.log('🔍 Debug: ลองดูข้อมูลใน lottos collection');
                                        const lottosCollection = mongoose.connection.useDb(config.database.name).db.collection('lottos');
                                        const sampleLottos = await lottosCollection.find({
                                            _id: { $in: itemIds.slice(0, 3) } // ดูแค่ 3 รายการแรก
                                        }).toArray();
                                        console.log('📋 พบข้อมูล lottos:', sampleLottos.length, 'รายการ');
                                        sampleLottos.forEach((lotto, index) => {
                                            const name = lotto.name?.th || lotto.name || 'N/A';
                                            console.log(`${index + 1}. _id: ${lotto._id}, name: ${name}`);
                                            console.log(`   name object:`, JSON.stringify(lotto.name));
                                        });

                                        // ลองดูข้อมูลใน lotto_periods ทั้งหมด
                                        console.log('🔍 Debug: ลองดูข้อมูลใน lotto_periods ทั้งหมด');
                                        const allPeriodsInDB = await lottoPeriodsCollection.find({}).limit(3).toArray();
                                        console.log('📋 พบ periods ทั้งหมดในฐานข้อมูล:', allPeriodsInDB.length, 'รายการ');
                                        allPeriodsInDB.forEach((period, index) => {
                                            console.log(`${index + 1}. lottoId: ${period.lottoId}, day_rounds: ${period.day_rounds}, closeAt: ${period.closeAt}, status: ${period.status}`);
                                            console.log(`   period object keys:`, Object.keys(period));
                                            console.log(`   period object:`, JSON.stringify(period, null, 2));
                                        });
                                    }
                                }
                            }

                            if (periods && periods.length > 0) {
                                // ค้นหาข้อมูลหวยจาก lottos collection เพื่อได้ข้อมูลชื่อหวย
                                const lottosCollection = mongoose.connection.useDb(config.database.name).db.collection('lottos');
                                const lottoIds = periods.map(period => period.lottoId);

                                const lottos = await lottosCollection.find({
                                    _id: { $in: lottoIds }
                                }).toArray();

                                console.log('📋 พบข้อมูล lottos:', lottos.length, 'รายการ');
                                if (lottos.length > 0) {
                                    lottos.forEach((lotto, index) => {
                                        console.log(`${index + 1}. _id: ${lotto._id}`);
                                        console.log(`   name object:`, JSON.stringify(lotto.name));

                                        // ดึงชื่อหวย (รองรับทั้ง array และ object)
                                        let name = 'N/A';
                                        if (Array.isArray(lotto.name) && lotto.name.length > 0) {
                                            name = lotto.name[0].th || lotto.name[0].en || 'N/A';
                                        } else if (typeof lotto.name === 'object' && lotto.name !== null) {
                                            name = lotto.name.th || lotto.name.en || 'N/A';
                                        } else if (typeof lotto.name === 'string') {
                                            name = lotto.name;
                                        }

                                        console.log(`   name string: ${name}`);
                                    });
                                }

                                // รวมข้อมูล periods กับ lottos (ส่งเฉพาะชื่อหวย)
                                subCategories = periods.map(period => {
                                    const lotto = lottos.find(l => l._id.toString() === period.lottoId.toString());

                                    // ดึงชื่อหวย (รองรับทั้ง array และ object)
                                    let nameObj = null;
                                    if (lotto?.name) {
                                        if (Array.isArray(lotto.name) && lotto.name.length > 0) {
                                            // ถ้าเป็น array ให้ดึง object แรก
                                            nameObj = lotto.name[0];
                                        } else if (typeof lotto.name === 'object' && lotto.name !== null) {
                                            // ถ้าเป็น object ใช้ได้เลย
                                            nameObj = lotto.name;
                                        } else if (typeof lotto.name === 'string') {
                                            // ถ้าเป็น string ให้แปลงเป็น object
                                            nameObj = { th: lotto.name };
                                        }
                                    }

                                    // สร้าง URL ของรูปภาพ flag
                                    let flagUrl = null;
                                    let resultText = null; // สำหรับแสดงผลหวยหรือข้อความ "รอผล"

                                    // ตรวจสอบสถานะหวย
                                    if (period.status === 'closed') {
                                        // ตรวจสอบว่ามีผลหวยหรือไม่
                                        const result = period.result || {};

                                        // ดึงผล 3บน (รองรับหลายรูปแบบ)
                                        const topThree = result.topThreeDigits || result.aw_3up || result["3บน"] || null;

                                        // ดึงผล 2ล่าง (รองรับหลายรูปแบบ)
                                        const lastTwo = result.lastTwoDigits || result.aw_2up || result["2ล่าง"] || null;

                                        // ตรวจสอบว่ามีผลหวยหรือไม่
                                        if (topThree && lastTwo) {
                                            // ถ้ามีผลหวย ให้แสดงในรูปแบบ "198-79"
                                            resultText = `${topThree}-${lastTwo}`;
                                        } else {
                                            // ถ้าไม่มีผลหวย ให้แสดง "รอผล"
                                            resultText = "รอผล";
                                        }
                                    } else {
                                        // ถ้ายังไม่ปิด ให้ใช้รูปภาพ flag ตามปกติ
                                        // if (lotto?.flag) {
                                        //     flagUrl = `https://lineoa.ultra7.uk/img/${lotto.flag}`;
                                        // }
                                    }

                                    // แปลง emoji ให้เป็นยูนิโค้ดจริง (รองรับรูปแบบ U+XXXX, 1F1..-1F1.., \uXXXX, HTML entity)
                                    const emojiChar = normalizeEmoji(lotto?.emoji || '');

                                    return {
                                        _id: lotto?._id || period.lottoId,
                                        name: nameObj || { th: 'หวย' },
                                        timeclose: lotto?.timeclose || null,
                                        flag: flagUrl,
                                        emoji: emojiChar || null,
                                        period: period,
                                        periodId: period._id, // เพิ่มข้อมูล period เข้าไป
                                        resultText: resultText, // เพิ่มข้อมูลผลหวยหรือข้อความ "รอผล"
                                    };
                                });

                                console.log('📋 ข้อมูล subCategories:', subCategories.length, 'รายการ');
                                subCategories.forEach((sub, index) => {
                                    let nameStr = 'N/A';
                                    if (sub.name) {
                                        if (typeof sub.name === 'string') {
                                            nameStr = sub.name;
                                        } else if (sub.name.th) {
                                            nameStr = sub.name.th;
                                        } else if (sub.name.en) {
                                            nameStr = sub.name.en;
                                        }
                                    }
                                    console.log(`${index + 1}. _id: ${sub._id}, name: ${nameStr}, flag: ${sub.flag}`);
                                });

                                console.log('📋 รวมข้อมูลหวยและ periods:', subCategories.length, 'รายการ');
                            }

                        } catch (error) {
                            console.log('⚠️ ไม่สามารถค้นหาจาก lotto_periods:', error.message);
                            subCategories = [];
                        }
                    } else {
                        console.log('⚠️ ไม่พบ items array ใน lotto_categories');
                    }

                    if (subCategories && subCategories.length > 0) {
                        console.log('📋 พบหวยย่อย:', subCategories.length, 'รายการ');

                        // สร้าง Flex Message สำหรับแสดงรายชื่อหวยทั้งหมดในกลุ่ม
                        const lineUserId = event.source.userId;
                        const replyMessage = createLottoSubCategoriesFlexMessage(subCategories, lottoCategory, lineUserId);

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


        //==================================================================
        if (data.startsWith('bet_lotto_period_')) {
            console.log(`🎯 เลือกแทงหวยประเภท: ${data}`);
            const lottoPeriodId = data.replace(/^bet_lotto_period_/, '');

            // ดึง LINE user ID
            const lineUserId = event.source.userId;
            console.log(`👤 LINE User ID: ${lineUserId}`);

            // ประกาศ lottoPeriodsCollection
            const mongoose = require('mongoose');
            const lottoPeriodsCollection = mongoose.connection.useDb(config.database.name).db.collection('lotto_periods');

            const lottoPeriod = await lottoPeriodsCollection.findOne({ _id: new mongoose.Types.ObjectId(lottoPeriodId) });

            if (lottoPeriod) {
                console.log(`🎯 พบข้อมูลหวยประเภท: ${lottoPeriod._id} รอบที่ ${lottoPeriod.day_rounds}`);

                // สร้าง LIFF URL หรือ fallback เป็น web URL
                let url;
                if (config.liff.liffId) {
                    // ใช้ LIFF URL เปิดหน้าเว็บใน LINE App
                    url = `https://liff.line.me/${config.liff.liffId}?lud=${lineUserId}&pid=${lottoPeriodId}`;
                    console.log(`🌐 LIFF URL: ${url}`);
                } else {
                    // Fallback เป็น Web URL ปกติ
                    url = `${config.frontend.url}?lud=${lineUserId}&pid=${lottoPeriodId}`;
                    console.log(`🌐 Web URL: ${url}`);
                }

                // สร้าง Flex Message พร้อม Action ที่ดึงดูดให้ user กด
                const replyMessage = {
                    type: 'flex',
                    altText: 'เปิดหน้าเว็บ',
                    contents: {
                        type: 'bubble',
                        header: {
                            type: 'box',
                            layout: 'vertical',
                            contents: [
                                {
                                    type: 'text',
                                    text: '🎯',
                                    size: '4xl'
                                }
                            ],
                            backgroundColor: '#1DB446',
                            paddingAll: 'md'
                        },
                        body: {
                            type: 'box',
                            layout: 'vertical',
                            contents: [
                                {
                                    type: 'text',
                                    text: 'แทงหวย',
                                    weight: 'bold',
                                    size: 'xl',
                                    color: '#333333'
                                },
                                {
                                    type: 'text',
                                    text: `รอบที่ ${lottoPeriod.day_rounds}`,
                                    size: 'lg',
                                    margin: 'md',
                                    wrap: true,
                                    color: '#666666'
                                },
                                {
                                    type: 'separator',
                                    margin: 'lg'
                                },
                                {
                                    type: 'text',
                                    text: 'กดปุ่มด้านล่างเพื่อเปิดหน้าเว็บ',
                                    size: 'sm',
                                    color: '#AAAAAA',
                                    margin: 'lg',
                                    wrap: true
                                }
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
                                    height: 'md',
                                    action: {
                                        type: 'uri',
                                        label: '📱 เปิดหน้าเว็บทันที',
                                        uri: url
                                    },
                                    color: '#1DB446'
                                }
                            ],
                            flex: 0,
                            paddingTop: 'lg',
                            paddingBottom: 'sm'
                        }
                    }
                };
                console.log(`🎯 ส่งข้อความพร้อม URL กลับ`);
                return client.replyMessage(event.replyToken, replyMessage);
            } else {
                console.log(`❌ ไม่พบข้อมูลหวยประเภท ID: ${lottoPeriodId}`);
                const replyMessage = {
                    type: 'text',
                    text: `❌ ไม่พบข้อมูลหวยประเภท ID: ${lottoPeriodId}`
                };
                return client.replyMessage(event.replyToken, replyMessage);
            }
        }


        //==================================================================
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
    // Typing indicator for all text messages
    try { await sendLoadingIndicator(event.source.userId, 8); } catch (_) { }
    let repliedTyping = false;

    // helper: ส่ง typing/สถานะกำลังดำเนินการ (จำลองด้วยข้อความชั่วคราว)
    async function sendTypingIndicator(text = '⏳ กำลังประมวลผล...') {
        try {
            await client.replyMessage(event.replyToken, { type: 'text', text });
            repliedTyping = true;
        } catch (_) {
            // ignore
        }
    }

    console.log('==========================================');
    console.log('🔍 ข้อความ:', message);
    console.log('==========================================');

    // จัดการข้อความตามคำสั่งที่กำหนด
    switch (message) {
        case 'ซื้อหวย':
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

        case 'ฝากเงิน':
            {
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

        case 'คาสิโน':
            {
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
            }
            break;

        case 'กีฬา':
            {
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
            }
            break;

        case 'สล๊อต':
            {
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
            }
            break;

        case 'เช็คยอด':
            // await sendTypingIndicator('⏳ กำลังตรวจสอบยอดเครดิตของคุณ...');
            try {
                // ดึง LINE User ID
                const lineUserId = event.source.userId;

                // Ensure/Create user ก่อน เพื่อให้ได้ userId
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

                // เรียก API เครดิต
                const creditRes = await axios.get(`${config.api.baseUrl}/users/${userId}/credit`, { timeout: 10000 });
                const creditData = creditRes?.data?.data || creditRes?.data || {};

                const remain = creditData.remainCredit ?? creditData.balance ?? 0;
                const total = creditData.totalCredit ?? null;
                const used = creditData.usedCredit ?? (total != null ? (total - remain) : null);

                // สร้าง Flex Message แสดงยอดคงเหลือ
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

        // default:
        //     replyMessage = {
        //         type: 'text',
        //         text: `สวัสดีครับ! 👋\n\nยินดีต้อนรับสู่ Ultra7 LINE Official Account\n\nบริการของเรา:\n• แทงหวย\n• ตรวจสอบบิลหวย\n• ฝากเงิน\n• คาสิโน\n• แทงบอล\n• ถอนเงิน\n\nกรุณาพิมพ์คำสั่งที่ต้องการใช้บริการ`
        //     };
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

// Test endpoint สำหรับทดสอบโดยไม่ต้องใช้ signature
app.post('/test-webhook', (req, res) => {
    console.log('🧪 Test webhook called with body:', req.body);

    // ตรวจสอบว่า req.body มี events หรือไม่
    if (!req.body || !req.body.events) {
        return res.status(400).json({ error: 'Invalid request body - missing events' });
    }

    Promise
        .all(req.body.events.map(handleEvent))
        .then((result) => res.json(result))
        .catch((err) => {
            console.error('Error handling events:', err);
            res.status(500).json({ error: err.message });
        });
});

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

// ============================================================
// Rich Menu Management APIs
// ============================================================

/**
 * สร้าง Rich Menu และอัปโหลดรูปภาพไปยัง LINE
 * ใช้รูปแบบ bounds ที่กำหนดตามกรอบในรูปภาพ
 * 
 * เรียกใช้ได้ 2 แบบ:
 * - GET /api/richmenu/create (ง่ายสำหรับทดสอบ)
 * - POST /api/richmenu/create (สำหรับการใช้งานจริง)
 */
app.get('/api/richmenu/create', async (req, res) => {
    console.log('✅ GET /api/richmenu/create called');
    // GET request ก็ใช้โค้ดเดียวกัน
    return handleCreateRichMenu(req, res);
});

app.post('/api/richmenu/create', async (req, res) => {
    console.log('✅ POST /api/richmenu/create called');
    return handleCreateRichMenu(req, res);
});

async function handleCreateRichMenu(req, res) {
    try {
        console.log('🎨 เริ่มสร้าง Rich Menu...');

        // ตรวจสอบ channel access token
        if (!config.line.channelAccessToken) {
            return res.status(400).json({
                success: false,
                error: 'Channel Access Token ไม่ได้ถูกตั้งค่า'
            });
        }

        // อ่านไฟล์รูปภาพ rich menu (ภาพใหม่ 4 คอลัมน์ x 3 แถว พร้อมช่องกว้างพิเศษกลางแถว 1 และ 3)
        const imagePath = path.join(__dirname, 'public', 'richmenu', 'rishmenu_v2-3.png');

        if (!fs.existsSync(imagePath)) {
            return res.status(404).json({
                success: false,
                error: `ไม่พบไฟล์รูปภาพ: ${imagePath}`
            });
        }

        // กำหนด bounds แบบ 4 คอลัมน์ 3 แถว โดยมีปุ่มกลางแถว 1 และ 3 กิน 2 คอลัมน์
        const COL_WIDTH = Math.floor(2500 / 4); // ~625
        const ROW_HEIGHT = Math.floor(1686 / 3); // 562
        const colX = [0, COL_WIDTH, COL_WIDTH * 2, COL_WIDTH * 3];
        const rowY = [0, ROW_HEIGHT, ROW_HEIGHT * 2];
        const span2Width = COL_WIDTH * 2;

        const richMenu = {
            size: { width: 2500, height: 1686 },
            selected: false,
            name: 'Ultra7 Rich Menu v2',
            chatBarText: 'เมนูหลัก',
            areas: [
                // แถว 1: 1, 2-3, 4
                { bounds: { x: colX[0], y: rowY[0], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'ซื้อหวย', data: 'action_bet_lottery', displayText: 'แทงหวย' } },
                { bounds: { x: colX[1], y: rowY[0], width: span2Width, height: ROW_HEIGHT }, action: { type: 'postback', label: 'ซื้อหวยกับแอดมิน', data: 'call_admin', displayText: 'ซื้อหวยกับแอดมิน' } },
                { bounds: { x: colX[3], y: rowY[0], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'ฝากเงิน', data: 'action_deposit', displayText: 'ฝากเงิน' } },

                // แถว 2: 1,2,3,4
                { bounds: { x: colX[0], y: rowY[1], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'สล๊อต', data: 'action_casino', displayText: 'สล๊อต' } },
                { bounds: { x: colX[1], y: rowY[1], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'คาสิโน', data: 'action_bet_casino', displayText: 'คาสิโน' } },
                { bounds: { x: colX[2], y: rowY[1], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'บิลหวย', data: 'action_bill', displayText: 'บิลหวย' } },
                { bounds: { x: colX[3], y: rowY[1], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'ถอนเงิน', data: 'action_withdraw', displayText: 'ถอนเงิน' } },

                // แถว 3: 1, 2-3, 4
                { bounds: { x: colX[0], y: rowY[2], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'กีฬา', data: 'action_bet_football', displayText: 'กีฬา' } },
                { bounds: { x: colX[1], y: rowY[2], width: span2Width, height: ROW_HEIGHT }, action: { type: 'postback', label: 'ไลน์สำรอง', data: 'action_games', displayText: 'ไลน์สำรอง' } },
                { bounds: { x: colX[3], y: rowY[2], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'เช็คยอด', data: 'action_check_balance', displayText: 'เช็คยอด' } },
            ]
        };

        // ขั้นตอนที่ 1: สร้าง Rich Menu object ใน LINE
        console.log('📝 สร้าง Rich Menu object...');
        const createRichMenuUrl = 'https://api.line.me/v2/bot/richmenu';
        const createResponse = await axios.post(createRichMenuUrl, richMenu, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`,
                'Content-Type': 'application/json'
            }
        });

        const richMenuId = createResponse.data.richMenuId;
        console.log('✅ สร้าง Rich Menu สำเร็จ, ID:', richMenuId);

        // ขั้นตอนที่ 2: อัปโหลดรูปภาพ Rich Menu
        console.log('📤 อัปโหลดรูปภาพ Rich Menu...');
        const uploadImageUrl = `https://api-data.line.me/v2/bot/richmenu/${richMenuId}/content`;

        // ตรวจสอบขนาดไฟล์ก่อน
        const imageStats = fs.statSync(imagePath);
        const fileSizeInMB = imageStats.size / (1024 * 1024);
        console.log(`📊 ขนาดไฟล์: ${fileSizeInMB.toFixed(2)} MB (${imageStats.size} bytes)`);

        // LINE API จำกัดขนาดไฟล์ไม่เกิน 1 MB
        if (imageStats.size > 1 * 1024 * 1024) {
            return res.status(400).json({
                success: false,
                error: 'ขนาดไฟล์รูปภาพใหญ่เกินไป',
                details: {
                    fileSize: imageStats.size,
                    fileSizeMB: fileSizeInMB.toFixed(2),
                    maxSize: '1 MB',
                    suggestion: 'กรุณาลดขนาดไฟล์รูปภาพให้ไม่เกิน 1 MB หรือแปลงเป็น JPEG'
                }
            });
        }

        // LINE Rich Menu API ต้องการ binary data โดยตรง ไม่ใช่ multipart/form-data
        // อ่านไฟล์เป็น binary buffer
        console.log('📤 อ่านไฟล์รูปภาพ...');
        const imageBuffer = fs.readFileSync(imagePath);

        // กำหนด content type ตามนามสกุลไฟล์
        let contentType = 'image/png';
        if (imagePath.toLowerCase().endsWith('.jpg') || imagePath.toLowerCase().endsWith('.jpeg')) {
            contentType = 'image/jpeg';
        }

        // อัปโหลดรูปภาพโดยส่ง binary data โดยตรง
        console.log('📤 กำลังอัปโหลดไปยัง LINE API (binary data)...');
        console.log(`   Content-Type: ${contentType}`);
        console.log(`   File Size: ${imageStats.size} bytes`);

        const uploadResponse = await axios.post(uploadImageUrl, imageBuffer, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`,
                'Content-Type': contentType,
                'Content-Length': imageStats.size.toString()
            },
            maxContentLength: 10 * 1024 * 1024, // 10 MB
            maxBodyLength: 10 * 1024 * 1024,   // 10 MB
            timeout: 30000 // 30 วินาที
        });

        console.log('✅ อัปโหลดรูปภาพสำเร็จ');

        // ขั้นตอนที่ 3: Set Rich Menu เป็น default (ลิงก์กับ channel)
        console.log('🔗 ลิงก์ Rich Menu กับ Channel...');
        const setDefaultUrl = 'https://api.line.me/v2/bot/user/all/richmenu/' + richMenuId;
        await axios.post(setDefaultUrl, {}, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✅ Set Rich Menu เป็น default สำเร็จ');

        // ส่งผลลัพธ์กลับ
        res.json({
            success: true,
            message: 'สร้างและติดตั้ง Rich Menu สำเร็จ',
            data: {
                richMenuId: richMenuId,
                imagePath: imagePath,
                imageSize: imageStats.size,
                richMenu: richMenu
            }
        });

    } catch (error) {
        console.error('❌ Error creating rich menu:', error);
        console.error('Error details:', error.response?.data || error.message);
        console.error('Error status:', error.response?.status);
        console.error('Error headers:', error.response?.headers);

        // จัดการ error 413 โดยเฉพาะ
        if (error.response?.status === 413 || error.message?.includes('413')) {
            return res.status(413).json({
                success: false,
                error: 'ขนาดไฟล์รูปภาพใหญ่เกินไป',
                details: {
                    status: 413,
                    message: 'Request Entity Too Large',
                    suggestion: [
                        '1. ลดขนาดไฟล์รูปภาพให้ไม่เกิน 1 MB',
                        '2. แปลงเป็น JPEG แทน PNG (ขนาดเล็กกว่า)',
                        '3. ลดความละเอียดรูปภาพ (resize)',
                        '4. ใช้เครื่องมือ compress รูปภาพเช่น TinyPNG'
                    ],
                    maxSize: '1 MB (1,048,576 bytes)',
                    lineApiLimit: 'LINE Rich Menu API จำกัดขนาดไฟล์ไม่เกิน 1 MB'
                }
            });
        }

        // จัดการ error อื่นๆ
        const statusCode = error.response?.status || 500;
        res.status(statusCode).json({
            success: false,
            error: error.response?.data?.message || error.message,
            details: {
                status: error.response?.status,
                data: error.response?.data,
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
            }
        });
    }
}

/**
 * แสดงรายการ Rich Menu ทั้งหมด
 */
app.get('/api/richmenu/list', async (req, res) => {
    try {
        const listUrl = 'https://api.line.me/v2/bot/richmenu/list';
        const response = await axios.get(listUrl, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`
            }
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('❌ Error listing rich menus:', error);
        res.status(500).json({
            success: false,
            error: error.response?.data?.message || error.message
        });
    }
});

/**
 * ดึงข้อมูล Rich Menu ตาม ID
 */
app.get('/api/richmenu/:richMenuId', async (req, res) => {
    try {
        const { richMenuId } = req.params;
        const getUrl = `https://api.line.me/v2/bot/richmenu/${richMenuId}`;

        const response = await axios.get(getUrl, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`
            }
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('❌ Error getting rich menu:', error);
        res.status(500).json({
            success: false,
            error: error.response?.data?.message || error.message
        });
    }
});

/**
 * ลบ Rich Menu
 */
app.delete('/api/richmenu/:richMenuId', async (req, res) => {
    try {
        const { richMenuId } = req.params;
        const deleteUrl = `https://api.line.me/v2/bot/richmenu/${richMenuId}`;

        await axios.delete(deleteUrl, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`
            }
        });

        res.json({
            success: true,
            message: `ลบ Rich Menu ${richMenuId} สำเร็จ`
        });
    } catch (error) {
        console.error('❌ Error deleting rich menu:', error);
        res.status(500).json({
            success: false,
            error: error.response?.data?.message || error.message
        });
    }
});

/**
 * แก้ไข bounds ของ Rich Menu (สำหรับปรับแต่งตำแหน่งปุ่ม)
 * POST /api/richmenu/update-bounds
 * Body: { richMenuId, areas: [{ bounds: {...}, action: {...} }, ...] }
 */
app.post('/api/richmenu/update-bounds', async (req, res) => {
    try {
        const { richMenuId, areas } = req.body;

        if (!richMenuId || !areas) {
            return res.status(400).json({
                success: false,
                error: 'ต้องระบุ richMenuId และ areas'
            });
        }

        // ดึงข้อมูล Rich Menu เดิม
        const getUrl = `https://api.line.me/v2/bot/richmenu/${richMenuId}`;
        const getResponse = await axios.get(getUrl, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`
            }
        });

        const currentRichMenu = getResponse.data;

        // สร้าง Rich Menu ใหม่พร้อม bounds ที่แก้ไข
        const updatedRichMenu = {
            size: currentRichMenu.size,
            selected: currentRichMenu.selected || false,
            name: currentRichMenu.name,
            chatBarText: currentRichMenu.chatBarText,
            areas: areas
        };

        // ต้องลบ Rich Menu เดิมและสร้างใหม่ (LINE API ไม่รองรับการแก้ไข)
        // แต่เพื่อความง่าย เราจะสร้าง Rich Menu ใหม่แทน
        const createUrl = 'https://api.line.me/v2/bot/richmenu';
        const createResponse = await axios.post(createUrl, updatedRichMenu, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`,
                'Content-Type': 'application/json'
            }
        });

        const newRichMenuId = createResponse.data.richMenuId;

        res.json({
            success: true,
            message: 'สร้าง Rich Menu ใหม่พร้อม bounds ที่แก้ไขสำเร็จ',
            data: {
                oldRichMenuId: richMenuId,
                newRichMenuId: newRichMenuId,
                richMenu: updatedRichMenu
            }
        });
    } catch (error) {
        console.error('❌ Error updating rich menu bounds:', error);
        res.status(500).json({
            success: false,
            error: error.response?.data?.message || error.message
        });
    }
});

// 404 Handler - ต้องอยู่ท้ายสุดหลังจาก register routes ทั้งหมด
app.use('*', (req, res) => {
    console.log(`❌ Route not found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({
        success: false,
        message: 'API endpoint not found',
        path: req.originalUrl,
        method: req.method,
        availableEndpoints: [
            'GET /',
            'GET /health',
            'GET /api/richmenu/create',
            'POST /api/richmenu/create',
            'GET /api/richmenu/list',
            'GET /api/richmenu/:richMenuId',
            'DELETE /api/richmenu/:richMenuId',
            'POST /api/richmenu/update-bounds',
            'POST /webhook',
            'POST /test-webhook'
        ]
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
            console.log(`🎨 Rich Menu API: http://localhost:${PORT}/api/richmenu/create`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// เริ่มต้นแอพพลิเคชั่น
startServer();