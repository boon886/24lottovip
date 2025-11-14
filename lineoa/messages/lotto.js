const mongoose = require('mongoose');
const config = require('../config');
const { normalizeEmoji } = require('../utils/emoji');

/**
 * สร้าง Flex Message สำหรับแสดงรายชื่อหวย
 * @param {Array} lottoCategories - รายการหมวดหวย
 * @returns {Object} - Flex Message object
 */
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

/**
 * สร้าง Flex Message สำหรับแสดงรายละเอียดหวย
 * @param {Object} lottoCategory - ข้อมูลหมวดหวย
 * @returns {Promise<Object>} - Flex Message object
 */
async function createLottoDetailFlexMessage(lottoCategory) {
    const lotteryName = lottoCategory.name?.th || lottoCategory.name || 'หวย';
    const lotteryDescription = lottoCategory.description || 'รายละเอียดหวย';

    // ดึงข้อมูลหวยเพิ่มเติมจากฐานข้อมูล
    let additionalInfo = '';
    try {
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

/**
 * สร้าง Flex Message สำหรับแสดงรายชื่อหวยทั้งหมดในกลุ่ม
 * @param {Array} subCategories - รายการหวยย่อย
 * @param {Object} parentCategory - ข้อมูลหมวดหวยหลัก
 * @param {string} lineUserId - LINE User ID
 * @returns {Object} - Flex Message object
 */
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

module.exports = {
    createLottoFlexMessage,
    createLottoDetailFlexMessage,
    createLottoSubCategoriesFlexMessage
};

