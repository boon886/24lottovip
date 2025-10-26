const mongoose = require('mongoose');
const config = require('./config');

// ทดสอบการทำงานของระบบที่แก้ไขแล้ว
async function testFixedSystem() {
    try {
        console.log('🔍 ทดสอบการทำงานของระบบที่แก้ไขแล้ว...');

        // เชื่อมต่อฐานข้อมูลโดยไม่ระบุชื่อฐานข้อมูล
        const baseUrl = config.database.url.replace(/\/[^\/]*$/, '/');
        await mongoose.connect(baseUrl);

        // เปลี่ยนไปใช้ฐานข้อมูล max_lotto
        const maxLottoDb = mongoose.connection.useDb(config.database.name);
        const lottoPeriodsCollection = maxLottoDb.db.collection('lotto_periods');

        console.log('🏛️ ชื่อฐานข้อมูลปัจจุบัน:', maxLottoDb.db.databaseName);

        // วันที่ปัจจุบัน
        const today = new Date().toISOString().split('T')[0];
        console.log('📅 วันที่ปัจจุบัน:', today);

        // ค้นหาข้อมูลหวย
        console.log('\n🔍 ค้นหาข้อมูลหวย:');
        const lottoData = await lottoPeriodsCollection.find({
            day_rounds: today
        }).toArray();

        console.log('📊 ผลลัพธ์การค้นหา:', lottoData.length > 0 ? `พบ ${lottoData.length} รายการ` : 'ไม่พบข้อมูล');

        if (lottoData.length > 0) {
            console.log('\n📋 รายการหวยที่พบ:');
            lottoData.forEach((lottoPeriod, index) => {
                let lotteryName = 'หวย';
                if (lottoPeriod.name && Array.isArray(lottoPeriod.name) && lottoPeriod.name.length > 0) {
                    lotteryName = lottoPeriod.name[0].th || lottoPeriod.name[0].en || 'หวย';
                }
                console.log(`${index + 1}. ${lotteryName} (สถานะ: ${lottoPeriod.status || 'N/A'})`);
            });

            // ทดสอบการสร้าง Flex Message
            console.log('\n🎨 ทดสอบการสร้าง Flex Message:');
            const flexMessage = createLottoFlexMessage(lottoData);
            console.log('✅ สร้าง Flex Message สำเร็จ');
            console.log('📊 จำนวน Bubbles:', flexMessage.contents.contents.length);

            // แสดงข้อมูลตัวอย่าง 3 รายการแรก
            console.log('\n📋 ข้อมูลตัวอย่าง 3 รายการแรก:');
            lottoData.slice(0, 3).forEach((lottoPeriod, index) => {
                let lotteryName = 'หวย';
                if (lottoPeriod.name && Array.isArray(lottoPeriod.name) && lottoPeriod.name.length > 0) {
                    lotteryName = lottoPeriod.name[0].th || lottoPeriod.name[0].en || 'หวย';
                }

                console.log(`\n${index + 1}. ${lotteryName}`);
                console.log(`   Document ID: ${lottoPeriod._id}`);
                console.log(`   lottoId: ${lottoPeriod.lottoId}`);
                console.log(`   status: ${lottoPeriod.status}`);
                console.log(`   openAt: ${lottoPeriod.openAt ? new Date(lottoPeriod.openAt).toLocaleString('th-TH') : 'N/A'}`);
                console.log(`   closeAt: ${lottoPeriod.closeAt ? new Date(lottoPeriod.closeAt).toLocaleString('th-TH') : 'N/A'}`);
            });

        } else {
            console.log('❌ ไม่พบข้อมูลหวย');
        }

        await mongoose.disconnect();
        console.log('\n✅ การทดสอบเสร็จสิ้น');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
    }
}

// ฟังก์ชันสร้าง Flex Message (คัดลอกจาก server.js)
function createLottoFlexMessage(lottoPeriods) {
    const bubbles = lottoPeriods.map((lottoPeriod, index) => {
        // แปลง name array เป็น string
        let lotteryName = 'หวย';
        if (lottoPeriod.name && Array.isArray(lottoPeriod.name) && lottoPeriod.name.length > 0) {
            lotteryName = lottoPeriod.name[0].th || lottoPeriod.name[0].en || 'หวย';
        } else if (lottoPeriod.name && typeof lottoPeriod.name === 'string') {
            lotteryName = lottoPeriod.name;
        }

        return {
            type: 'bubble',
            size: 'micro',
            body: {
                type: 'box',
                layout: 'vertical',
                contents: [
                    {
                        type: 'text',
                        text: lotteryName,
                        weight: 'bold',
                        size: 'sm',
                        color: '#1DB446',
                        wrap: true
                    },
                    {
                        type: 'text',
                        text: `รอบที่: ${lottoPeriod.round || 'N/A'}`,
                        size: 'xs',
                        color: '#666666',
                        margin: 'sm'
                    },
                    {
                        type: 'text',
                        text: `เปิด: ${lottoPeriod.openAt ? new Date(lottoPeriod.openAt).toLocaleString('th-TH') : 'N/A'}`,
                        size: 'xs',
                        color: '#666666'
                    },
                    {
                        type: 'text',
                        text: `ปิด: ${lottoPeriod.closeAt ? new Date(lottoPeriod.closeAt).toLocaleString('th-TH') : 'N/A'}`,
                        size: 'xs',
                        color: '#666666'
                    },
                    {
                        type: 'text',
                        text: `สถานะ: ${lottoPeriod.status === 'open' ? 'เปิดรับแทง' : lottoPeriod.status === 'closed' ? 'ปิดรับแทง' : 'กำลังออกผล'}`,
                        size: 'xs',
                        color: lottoPeriod.status === 'open' ? '#1DB446' : lottoPeriod.status === 'closed' ? '#FF6B6B' : '#FFA500',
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
                            data: `bet_lottery_${lottoPeriod._id}`,
                            displayText: `แทงหวย ${lotteryName}`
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
        altText: 'รายการหวยที่เปิดรับแทง',
        contents: {
            type: 'carousel',
            contents: bubbles
        }
    };
}

testFixedSystem();

