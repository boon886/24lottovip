const cron = require('node-cron');
const mongoose = require('mongoose');
require('dotenv').config();

// Feature flag to enable/disable cron behavior globally
const ENABLE_CRONJOB = process.env.ENABLE_CRONJOB === 'true';

// Import models (ไม่ใช้ในโค้ดนี้ แต่เก็บไว้เพื่อความสมบูรณ์)
// const { LottoPeriod } = require('../src/models/LottoPeriod');
// const LotteryCategory = require('../src/models/LotteryCategory');

// Connect to MongoDB
async function connectDB() {
    try {
        const mongoUrl = process.env.MONGO_URL || '';
        await mongoose.connect(mongoUrl, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('🗄️ MongoDB เชื่อมต่อสำเร็จ');
    } catch (error) {
        console.error('❌ เชื่อมต่อ MongoDB ไม่สำเร็จ:', error);
        process.exit(1);
    }
}

// Function to create daily lottery periods
async function createDailyLotteryPeriods() {
    try {
        const moment = require('moment-timezone');

        // กำหนดเวลาใน timezone ของไทย
        const today = moment().tz('Asia/Bangkok');
        const todayString = today.format('YYYY-MM-DD');

        console.log(`🎯 เริ่มสร้างหวยประจำวันสำหรับวันที่ ${todayString}`);

        // ตรวจสอบว่ามีหวยประจำวันสำหรับวันนี้แล้วหรือไม่
        const existingPeriods = await mongoose.connection.db.collection('lotto_periods').find({
            day_rounds: todayString
        }).toArray();

        if (existingPeriods.length > 5) {
            console.log(`⚠️ มีหวยประจำวันสำหรับวันที่ ${todayString} อยู่แล้ว จำนวน ${existingPeriods.length} รายการ`);
            return;
        }

        // ดึงรายการหวยจาก collection lottos (อ้างอิงของจริง ไม่ฮาร์ดโค้ด)
        const lottos = await mongoose.connection.db.collection('lottos').find({
            $or: [
                { status: 'active' },
                { status: { $exists: false } },
                { enabled: true }
            ]
        }).toArray();

        const createdPeriods = [];

        // วันในสัปดาห์ (อาทิตย์=0 ... เสาร์=6) ตาม JavaScript
        const dayOfWeek = today.day();

        for (const lotto of lottos) {
            try {
                const nameObj = lotto.name && (Array.isArray(lotto.name) ? lotto.name[0] : lotto.name);
                const nameTh = nameObj?.th || 'ไม่ระบุชื่อ';
                const nameEn = nameObj?.en || nameTh;

                // ข้ามยี่กี (ไม่สร้าง 288 รอบ)
                if (/ยี่กี|yiki|yi\s*ki/i.test(nameTh) || /ยี่กี|yiki|yi\s*ki/i.test(nameEn)) {
                    console.log(`⏭️ ข้ามยี่กี: ${nameTh}`);
                    continue;
                }

                const intervalRaw = (lotto.interval || '').toString();
                if (!intervalRaw) {
                    console.log(`⏭️ ไม่มี interval: ${nameTh}`);
                    continue;
                }

                const hasNextDay = intervalRaw.endsWith('+1');
                const baseInterval = hasNextDay ? intervalRaw.slice(0, -2) : intervalRaw;

                // เวลา close (ใช้ timeclose ถ้ามี ไม่งั้น 23:59)
                const timeclose = (lotto.timeclose || lotto.closeTime || '23:59').toString();
                const [closeHourStr, closeMinuteStr] = timeclose.split(':');
                const closeHour = parseInt(closeHourStr || '23');
                const closeMinute = parseInt(closeMinuteStr || '59');
                const utcOffsetHours = 7; // Asia/Bangkok

                // openAt: กำหนด 04:00 เวลาไทย (ปรับตามนโยบายระบบ) → UTC = 21:00 ของวันก่อนหน้า
                const openAt = today.clone().hour(4).minute(0).second(0);

                // closeAt: ตาม timeclose (ถ้า +1 ให้เลื่อนไปวันถัดไป)
                const closeAt = today.clone().add(hasNextDay ? 1 : 0, 'day').hour(closeHour).minute(closeMinute).second(0);

                // day_rounds: ถ้า +1 ให้เป็นวันถัดไป ไม่งั้นเป็นวันปัจจุบัน
                const dayRoundsDate = today.clone().add(hasNextDay ? 1 : 0, 'day');
                const dayRoundsString = dayRoundsDate.format('YYYY-MM-DD');

                // ตรวจสอบเงื่อนไขตาม interval
                let shouldCreate = false;

                if (baseInterval === 'daily') {
                    shouldCreate = true;
                } else if (baseInterval.startsWith('w')) {
                    // ตัวอย่าง: w12345 (จันทร์-ศุกร์), w135 (จันทร์ พุธ ศุกร์), w12347 (จันทร์ อังคาร พุธ พฤหัส อาทิตย์)
                    const digits = baseInterval.substring(1).split('').map(d => parseInt(d));
                    const allowedDays = digits.map(d => (d === 7 ? 0 : d));
                    shouldCreate = allowedDays.includes(dayOfWeek);
                } else if (baseInterval === 'm116') {
                    // วันที่ 1 และ 16 ของเดือน (ตามเวลาไทย)
                    const dayOfMonth = today.date();
                    shouldCreate = dayOfMonth === 1 || dayOfMonth === 16;
                } else {
                    console.log(`⏭️ interval ไม่รองรับ (${baseInterval}): ${nameTh}`);
                }

                if (!shouldCreate) {
                    continue;
                }

                // ป้องกันการซ้ำ: ตรวจว่ามี period ของวันนี้ และชื่อนี้แล้วหรือยัง
                const exists = await mongoose.connection.db.collection('lotto_periods').findOne({
                    day_rounds: dayRoundsString,
                    name: { $elemMatch: { th: nameTh } }
                });

                if (exists) {
                    console.log(`⚠️ มีอยู่แล้ว: ${nameTh} (${dayRoundsString})`);
                    continue;
                }

                const periodData = {
                    lottoId: new mongoose.Types.ObjectId(lotto._id),
                    name: [{ th: nameTh, en: nameEn }],
                    day_rounds: dayRoundsString,
                    status: 'open',
                    openAt: openAt.toDate(),
                    closeAt: closeAt.toDate(),
                    result: [],
                    detail: {
                        type: 'daily',
                        resultTime: closeAt.clone().add(30, 'minutes').toDate() // ประกาศผลหลังปิด 30 นาที (ปรับได้)
                    }
                };

                const period = await mongoose.connection.db.collection('lotto_periods').insertOne(periodData);
                createdPeriods.push(period);
                console.log(`✅ สร้าง: ${nameTh} (${baseInterval}${hasNextDay ? '+1' : ''}) day_rounds=${dayRoundsString} closeAt=${closeAt.toDate().toISOString()}`);
            } catch (e) {
                console.error(`❌ สร้างไม่สำเร็จสำหรับบางรายการ:`, e);
            }
        }

        console.log(`✅ สร้างหวยประจำวันสำเร็จ จำนวน ${createdPeriods.length} รายการ สำหรับวันที่ ${todayString}`);

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการสร้างหวยประจำวัน:', error);
    }
}

// Function to clean up old lottery periods (optional)
async function cleanupOldPeriods() {
    try {
        const moment = require('moment-timezone');
        const sevenDaysAgo = moment().tz('Asia/Bangkok').subtract(14, 'days').format('YYYY-MM-DD');

        const result = await mongoose.connection.db.collection('lotto_periods').deleteMany({
            day_rounds: { $lt: sevenDaysAgo },
            status: { $in: ['completed', 'cancelled'] }
        });

        if (result.deletedCount > 0) {
            console.log(`🗑️ ลบข้อมูลหวยเก่าที่เกิน 14 วัน จำนวน ${result.deletedCount} รายการ`);
        }
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการลบข้อมูลเก่า:', error);
    }
}

// Main function to start the cron jobs
async function startCronJobs() {
    try {
        if (!ENABLE_CRONJOB) {
            console.log('🛑 Lottery Scheduler disabled by ENABLE_CRONJOB env. No jobs will be scheduled or executed.');
            return;
        }
        // เชื่อมต่อฐานข้อมูล
        await connectDB();

        console.log('🚀 เริ่มต้น Lottery Scheduler');

        // Cron job สำหรับสร้างหวยใหม่ทุกวันเวลา 4:00 น.
        cron.schedule('0 4 * * *', async () => {
            console.log('⏰ เวลา 4:00 น. - เริ่มสร้างหวยประจำวันใหม่');
            await createDailyLotteryPeriods();
        }, {
            scheduled: true,
            timezone: "Asia/Bangkok"
        });

        // Cron job สำหรับทำความสะอาดข้อมูลเก่าทุกวันเวลา 3:00 น.
        cron.schedule('0 3 * * *', async () => {
            console.log('🧹 เวลา 3:00 น. - ทำความสะอาดข้อมูลหวยเก่า');
            await cleanupOldPeriods();
        }, {
            scheduled: true,
            timezone: "Asia/Bangkok"
        });

        // สร้างหวยทันทีเมื่อเริ่มระบบ (สำหรับวันแรก) - ปิดเมื่อ disable
        console.log('🎯 ตรวจสอบและสร้างหวยสำหรับวันนี้ (ถ้ายังไม่มี) - skipped when cron disabled');

        console.log('✅ Lottery Scheduler เริ่มทำงานแล้ว');
        console.log('📅 หวยใหม่จะถูกสร้างทุกวันเวลา 4:00 น.');
        console.log('🧹 ข้อมูลเก่าจะถูกลบทุกวันเวลา 3:00 น.');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการเริ่มต้น Cron Jobs:', error);
        process.exit(1);
    }
}

// ถ้าไฟล์นี้ถูกรันโดยตรง
if (require.main === module) {
    if (ENABLE_CRONJOB) {
        startCronJobs();
    } else {
        console.log('🛑 Lottery Scheduler entrypoint skipped (ENABLE_CRONJOB is not true).');
    }
}

module.exports = {
    startCronJobs,
    createDailyLotteryPeriods,
    cleanupOldPeriods
};
