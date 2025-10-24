#!/usr/bin/env node

/**
 * Daily Lottery Creator Cronjob
 * เรียกใช้ทุกวันเวลา 04:00 น. เพื่อสร้าง lottery periods ใหม่
 * 
 * Usage:
 * - Manual: node daily-lottery-creator.js
 * - Cron: 0 4 * * * /usr/bin/node /path/to/daily-lottery-creator.js
 */

const mongoose = require('mongoose');
const moment = require('moment');

// Import models
const Lotto = require('../../models/Lottery');
const LotteryPeriod = require('../../models/LotteryPeriod');

// Database configuration
const MONGO_URI = process.env.MONGO_URI || 'mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017/mglotto?authSource=admin';

/**
 * Connect to MongoDB
 */
async function connectDB() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ [CRONJOB] Connected to MongoDB');
    } catch (error) {
        console.error('❌ [CRONJOB] MongoDB connection failed:', error);
        process.exit(1);
    }
}

/**
 * Disconnect from MongoDB
 */
async function disconnectDB() {
    try {
        await mongoose.disconnect();
        console.log('🔐 [CRONJOB] Disconnected from MongoDB');
    } catch (error) {
        console.error('❌ [CRONJOB] Error disconnecting from MongoDB:', error);
    }
}

/**
 * Create lottery periods (same logic as adminController.startLotto)
 */
async function createLotteryPeriods() {
    try {
        console.log('🎯 [CRONJOB] Starting lottery creation process...');

        // ดึงหวยทั้งหมดจาก collection lottos ที่มี status = "active" หรือไม่มี status
        const l = await Lotto.find({
            $or: [
                { status: "active" },
                { status: { $exists: false } }
            ]
        });

        const today = moment.utc().add(7, 'hours').toDate(); // เวลาไทยปัจจุบัน
        let dayofweek = today.getDay();
        let createdLotteries = [];

        console.log(`📅 [CRONJOB] Today is day ${dayofweek}, processing ${l.length} lottery types...`);

        // ประมวลผลแต่ละ lottery
        for (const e of l) {
            console.log(`🎲 [CRONJOB] Processing lottery: ${e.name[0]["th"]} - Interval: ${e.interval || 'ไม่ระบุ'}`);

            // ถ้าไม่มี interval ใช้ default เป็น "daily"
            const interval = e.interval || 'daily';

            // ตรวจสอบว่ามี +1 หรือไม่ (เลื่อนวันปิดรับไปอีก 1 วัน)
            const hasNextDay = interval.endsWith('+1');
            const baseInterval = hasNextDay ? interval.slice(0, -2) : interval;
            const extraDays = hasNextDay ? 1 : 0;

            console.log(`🔍 [CRONJOB] Processing interval: ${interval}, base: ${baseInterval}, extra days: ${extraDays}`);

            // ตรวจสอบประเภท interval
            if (baseInterval.startsWith('m')) {
                // Monthly intervals (เช่น m116)
                if (baseInterval === "m116") {
                    const targetDate = moment.utc().add(7, 'hours').add(3, 'days').toDate(); // เวลาไทย + 3 วัน
                    const dayOfMonth = targetDate.getDate(); // หาวันที่ของ targetDate

                    if (dayOfMonth === 1 || dayOfMonth === 16) {
                        // คำนวณ openAt และ closeAt ใน UTC ตั้งแต่ต้น
                        let tc = (e.timeclose || "23:59").split(":");
                        let closeHour = parseInt(tc[0]);
                        let closeMinute = parseInt(tc[1]);
                        console.log("🕐 [CRONJOB] m116 timeclose (Thai)-> ", tc);

                        // วันที่เปิด-ปิด ใน UTC (ใช้วันที่ปัจจุบันใน UTC)
                        let currentUtc = moment.utc();
                        console.log("🌍 [CRONJOB] Current UTC time: " + currentUtc.format());

                        // openAt: วันนี้ UTC 21:00 (= ไทย 04:00 วันถัดไป) - บังคับใช้ UTC
                        let openAt = new Date();
                        openAt.setUTCHours(21, 0, 0, 0);
                        console.log("🕐 [CRONJOB] OpenAt created: " + openAt.toISOString());

                        // closeAt: วันที่ openAt + 3 วัน + extraDays + เวลาปิด (แปลงเป็น UTC)
                        let utcCloseHour = closeHour - 7;
                        let utcCloseDay = 0; // Monthly = 3 วันจาก openAt, +1 = เพิ่มอีก 1 วัน

                        if (utcCloseHour < 0) {
                            // ถ้าเวลาปิดใน UTC เป็นติดลบ แปลว่าเป็นวันก่อน
                            utcCloseHour += 24;
                            utcCloseDay = -1; // ย้อนกลับไป 1 วัน
                        }

                        // คำนวณวันปิด: วันเปิด + 3 วัน + extraDays + การปรับ UTC
                        let totalDayOffset = 3 + extraDays + utcCloseDay;

                        let closeAt = currentUtc.clone().set({
                            hour: 21, minute: 0, second: 0, millisecond: 0
                        }).add(totalDayOffset, 'days').set({
                            hour: utcCloseHour, minute: closeMinute, second: 0, millisecond: 0
                        }).toDate();

                        console.log("🕐 [CRONJOB] Open UTC: " + openAt + ", Close UTC: " + closeAt);
                        console.log("🕐 [CRONJOB] Thai equivalent - Open: " + moment.utc(openAt).add(7, 'hours').format() + ", Close: " + moment.utc(closeAt).add(7, 'hours').format());

                        let newLotto = new LotteryPeriod({
                            lottoId: e._id,
                            name: [
                                {
                                    th: e.name[0]["th"],
                                    en: e.name[0]["en"],
                                }
                            ],
                            round: 1,
                            status: "open",
                            openAt: openAt,
                            closeAt: closeAt,
                            day_rounds: moment.utc().add(7, 'hours').format('YYYY-MM-DD'), // วันที่ปัจจุบันเวลาไทย
                        });

                        const doc = await newLotto.save();
                        console.log("✅ [CRONJOB] m116 lottery created:", doc._id);
                        createdLotteries.push({
                            type: "m116",
                            name: e.name[0]["th"],
                            id: doc._id,
                            openAt: openAt,
                            closeAt: closeAt,
                            day_rounds: doc.day_rounds
                        });
                    } else {
                        console.log("⏭️ [CRONJOB] m116: Day condition not met (not 1st or 16th)");
                    }
                }
            } else if (baseInterval.startsWith('w')) {
                // Weekly intervals (เช่น w12345, w135, w12347)
                const weekDays = baseInterval.substring(1); // ตัดตัว 'w' ออก เหลือแค่ตัวเลข
                const allowedDays = weekDays.split('').map(day => {
                    const num = parseInt(day);
                    // แปลง 7 เป็น 0 (อาทิตย์) เพื่อให้ตรงกับระบบ JavaScript
                    return num === 7 ? 0 : num;
                });

                console.log(`🗓️ [CRONJOB] Week interval ${interval}: allowed days [${allowedDays.join(',')}], today is ${dayofweek}`);

                if (allowedDays.includes(dayofweek)) {
                    // คำนวณ openAt และ closeAt ใน UTC ตั้งแต่ต้น
                    let tc = (e.timeclose || "23:59").split(":");
                    let closeHour = parseInt(tc[0]);
                    let closeMinute = parseInt(tc[1]);
                    console.log(`🕐 [CRONJOB] ${interval} timeclose (Thai)-> `, tc);

                    // วันที่เปิด-ปิด ใน UTC (ใช้วันที่ปัจจุบันใน UTC)
                    let currentUtc = moment.utc();
                    console.log("🌍 [CRONJOB] Current UTC time: " + currentUtc.format());

                    // openAt: วันนี้ UTC 21:00 (= ไทย 04:00 วันถัดไป) - บังคับใช้ UTC
                    let openAt = new Date();
                    openAt.setUTCHours(21, 0, 0, 0);
                    console.log("🕐 [CRONJOB] OpenAt created: " + openAt.toISOString());

                    // closeAt: วันที่ openAt + extraDays + เวลาปิด (แปลงเป็น UTC)
                    let utcCloseHour = closeHour - 7;
                    let utcCloseDay = 0; // Daily = วันเดียวกัน, +1 = วันถัดไป

                    if (utcCloseHour < 0) {
                        // ถ้าเวลาปิดใน UTC เป็นติดลบ แปลว่าเป็นวันก่อน
                        utcCloseHour += 24;
                        utcCloseDay = -1; // ย้อนกลับไป 1 วัน
                    }

                    // คำนวณวันปิด: วันเปิด + extraDays + การปรับ UTC
                    let totalDayOffset = extraDays + utcCloseDay;

                    let closeAt = currentUtc.clone().set({
                        hour: 21, minute: 0, second: 0, millisecond: 0
                    }).add(totalDayOffset, 'days').set({
                        hour: utcCloseHour, minute: closeMinute, second: 0, millisecond: 0
                    }).toDate();

                    console.log("🕐 [CRONJOB] Open UTC: " + openAt + ", Close UTC: " + closeAt);
                    console.log("🕐 [CRONJOB] Thai equivalent - Open: " + moment.utc(openAt).add(7, 'hours').format() + ", Close: " + moment.utc(closeAt).add(7, 'hours').format());

                    let newLotto = new LotteryPeriod({
                        lottoId: e._id,
                        name: [
                            {
                                th: e.name[0]["th"],
                                en: e.name[0]["en"],
                            }
                        ],
                        round: 1,
                        status: "open",
                        openAt: openAt,
                        closeAt: closeAt,
                        day_rounds: moment.utc().add(7, 'hours').format('YYYY-MM-DD'), // วันที่ปัจจุบันเวลาไทย
                    });

                    const doc = await newLotto.save();
                    console.log(`✅ [CRONJOB] ${interval} lottery created:`, doc._id);
                    createdLotteries.push({
                        type: interval,
                        name: e.name[0]["th"],
                        id: doc._id,
                        openAt: openAt,
                        closeAt: closeAt,
                        day_rounds: doc.day_rounds
                    });
                } else {
                    const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
                    const allowedDayNames = allowedDays.map(day => dayNames[day]).join(', ');
                    console.log(`⏭️ [CRONJOB] ${interval}: Day condition not met (today: ${dayNames[dayofweek]}, allowed: ${allowedDayNames})`);
                }
            } else if (baseInterval === "daily") {
                // Daily intervals
                console.log("🎲 [CRONJOB] Processing daily lottery: " + e.name[0]["th"]);

                // คำนวณ openAt และ closeAt ใน UTC ตั้งแต่ต้น
                let tc = (e.timeclose || "23:59").split(":");
                let closeHour = parseInt(tc[0]);
                let closeMinute = parseInt(tc[1]);
                console.log(`🕐 [CRONJOB] daily timeclose (Thai)-> `, tc);

                // วันที่เปิด-ปิด ใน UTC (ใช้วันที่ปัจจุบันใน UTC)
                let currentUtc = moment.utc();
                console.log("🌍 [CRONJOB] Current UTC time: " + currentUtc.format());

                // openAt: วันนี้เวลา 04:00 ไทย = วันนี้ UTC 21:00 (เมื่อวาน)
                let openAt = new Date();
                openAt.setUTCHours(21, 0, 0, 0); // 21:00 UTC
                openAt.setUTCDate(openAt.getUTCDate() - 1); // ย้อนกลับ 1 วัน เพื่อให้เป็นวันนี้เวลาไทย
                console.log("🕐 [CRONJOB] OpenAt created: " + openAt.toISOString());

                // closeAt: วันเดียวกันตาม timeclose (ไทย) แปลงเป็น UTC
                let utcCloseHour = closeHour - 7;
                let utcCloseDay = 0;

                if (utcCloseHour < 0) {
                    // ถ้าเวลาปิดใน UTC เป็นติดลบ แปลว่าเป็นวันก่อน
                    utcCloseHour += 24;
                    utcCloseDay = -1; // ย้อนกลับไป 1 วัน
                }

                // คำนวณวันปิด: วันนี้ + extraDays + การปรับ UTC
                let totalDayOffset = extraDays + utcCloseDay;

                // closeAt: วันนี้ + offset + เวลาปิด
                let closeAt = new Date();
                closeAt.setUTCHours(0, 0, 0, 0); // เริ่มจากวันนี้ UTC 00:00
                closeAt.setUTCDate(closeAt.getUTCDate() + totalDayOffset); // เพิ่มวันตาม offset
                closeAt.setUTCHours(utcCloseHour, closeMinute, 0, 0); // ตั้งเวลาปิด

                console.log("🔢 [CRONJOB] Close calculation: Thai=" + closeHour + ":" + closeMinute + ", UTC=" + utcCloseHour + ":" + closeMinute + ", dayOffset=" + totalDayOffset);
                console.log("🕐 [CRONJOB] CloseAt created: " + closeAt.toISOString());

                console.log("🕐 [CRONJOB] Open UTC: " + openAt + ", Close UTC: " + closeAt);
                console.log("🕐 [CRONJOB] Thai equivalent - Open: " + moment.utc(openAt).add(7, 'hours').format() + ", Close: " + moment.utc(closeAt).add(7, 'hours').format());

                let newLotto = new LotteryPeriod({
                    lottoId: e._id,
                    name: [
                        {
                            th: e.name[0]["th"],
                            en: e.name[0]["en"],
                        }
                    ],
                    round: 1,
                    status: "open",
                    openAt: openAt,
                    closeAt: closeAt,
                    day_rounds: moment.utc().add(7, 'hours').format('YYYY-MM-DD'), // วันที่ปัจจุบันเวลาไทย
                });

                const doc = await newLotto.save();
                console.log("✅ [CRONJOB] Daily lottery created:", doc._id);
                createdLotteries.push({
                    type: "daily",
                    name: e.name[0]["th"],
                    id: doc._id,
                    openAt: openAt,
                    closeAt: closeAt,
                    day_rounds: doc.day_rounds
                });
            } else {
                // Unknown interval type
                console.log(`⚠️ [CRONJOB] Unknown interval type: ${interval} (original: ${e.interval || 'undefined'})`);
            }
        }

        // ดึงข้อมูล lottery ที่ status = "open" ทั้งหมด
        let openLotteries = await LotteryPeriod.find({ status: "open" });

        console.log(`✅ [CRONJOB] Lottery creation completed. Created: ${createdLotteries.length}, Total open: ${openLotteries.length}`);

        return {
            success: true,
            message: 'Lottery creation completed',
            created: createdLotteries,
            totalOpen: openLotteries.length,
            openLotteries: openLotteries
        };

    } catch (err) {
        console.error("❌ [CRONJOB] Error in createLotteryPeriods:", err);
        throw err;
    }
}

/**
 * Main execution function
 */
async function main() {
    console.log('🚀 [CRONJOB] Daily Lottery Creator started at:', new Date().toISOString());
    console.log('🌏 [CRONJOB] Thai time:', moment.utc().add(7, 'hours').format('YYYY-MM-DD HH:mm:ss'));

    try {
        // Connect to database
        await connectDB();

        // Create lottery periods
        const result = await createLotteryPeriods();

        console.log('✅ [CRONJOB] Success:', result.message);
        console.log('📊 [CRONJOB] Created:', result.created.length, 'lotteries');
        console.log('📊 [CRONJOB] Total open:', result.totalOpen, 'lotteries');

        // Log created lotteries for monitoring
        if (result.created.length > 0) {
            console.log('📋 [CRONJOB] Created lotteries:');
            result.created.forEach((lottery, index) => {
                console.log(`  ${index + 1}. ${lottery.name} (${lottery.type}) - ID: ${lottery.id}`);
            });
        }

    } catch (error) {
        console.error('❌ [CRONJOB] Failed:', error.message);
        process.exit(1);
    } finally {
        // Always disconnect from database
        await disconnectDB();
        console.log('🏁 [CRONJOB] Daily Lottery Creator finished at:', new Date().toISOString());
    }
}

// Run the cronjob if this file is executed directly
if (require.main === module) {
    main().catch(error => {
        console.error('💥 [CRONJOB] Unhandled error:', error);
        process.exit(1);
    });
}
