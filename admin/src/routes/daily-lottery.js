const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { LottoPeriod } = require('../models/LottoPeriod');
const UserCreditHistory = require('../models/UserCreditHistory');
const { createDailyLotteryPeriods } = require('../../cronjob/lottery-scheduler');

// ฟังก์ชัน Helper สำหรับอัพเดทข้อมูล
async function updateBillDetail(periodId, billId, detailId, result, refund) {
    try {
        const { LotteryBillSummary } = require('../models/LotteryBillSummary');
        await LotteryBillSummary.updateOne(
            {
                lottoPeriodId: periodId,
                'lottobills._id': billId,
                'lottobills.detail._id': detailId
            },
            {
                $set: {
                    'lottobills.$.detail.$.result': result,
                    'lottobills.$.detail.$.refund': refund
                }
            }
        );
        console.log(`✅ อัพเดท BillDetail: ${detailId} - result: ${result}, refund: ${refund}`);
    } catch (error) {
        console.error(`❌ เกิดข้อผิดพลาดในการอัพเดท BillDetail:`, error);
    }
}

async function updateBillKeep(periodId, billId, detailId, keepId, refund) {
    try {
        const { LotteryBillSummary } = require('../models/LotteryBillSummary');
        await LotteryBillSummary.updateOne(
            {
                lottoPeriodId: periodId,
                'lottobills._id': billId,
                'lottobills.detail._id': detailId,
                'lottobills.detail.keep._id': keepId
            },
            {
                $set: {
                    'lottobills.$.detail.$.keep.$.refund': refund
                }
            }
        );
        console.log(`✅ อัพเดท BillKeep: ${keepId} - refund: ${refund}`);
    } catch (error) {
        console.error(`❌ เกิดข้อผิดพลาดในการอัพเดท BillKeep:`, error);
    }
}

async function updateLottoBill(periodId, billId, result, refund) {
    try {
        const { LotteryBillSummary } = require('../models/LotteryBillSummary');
        await LotteryBillSummary.updateOne(
            {
                lottoPeriodId: periodId,
                'lottobills._id': billId
            },
            {
                $set: {
                    'lottobills.$.result': result,
                    'lottobills.$.refund': refund
                }
            }
        );
        console.log(`✅ อัพเดท LottoBill: ${billId} - result: ${result}, refund: ${refund}`);
    } catch (error) {
        console.error(`❌ เกิดข้อผิดพลาดในการอัพเดท LottoBill:`, error);
    }
}

async function updateLottoBillDirect(billId, result, refund) {
    try {
        const { LotteryBill } = require('../models/LotteryBill');
        await LotteryBill.updateOne(
            { _id: billId },
            {
                $set: {
                    result: result,
                    refund: refund
                }
            }
        );
        console.log(`✅ อัพเดท LottoBill Direct: ${billId} - result: ${result}, refund: ${refund}`);
    } catch (error) {
        console.error(`❌ เกิดข้อผิดพลาดในการอัพเดท LottoBill Direct:`, error);
    }
}

// GET /daily-lottery - แสดงหน้าจัดการหวยประจำวัน
router.get('/', requireAuth, async (req, res) => {
    try {
        const moment = require('moment-timezone');
        const today = moment().tz('Asia/Bangkok').format('YYYY-MM-DD');

        console.log('🔍 ดึงข้อมูลหวยประจำวันที่:', today);

        // ดึงข้อมูลจาก database lotto_periods โดยตรง (แทนการใช้ API)
        console.log('🗄️ ดึงข้อมูลจาก database lotto_periods...');

        let periods = await LottoPeriod.find({
            day_rounds: today
        }).sort({ closeAt: 1 });

        console.log(`📊 พบ periods จาก database: ${periods.length} รายการ`);

        // แปลงข้อมูลให้อยู่ในรูปแบบที่ต้องการ
        periods = periods.map(period => {
            return {
                _id: period._id,
                lottoId: period.lottoId,
                name: period.name ? [period.name] : [{ th: 'ไม่ระบุชื่อ', en: 'Unknown' }],
                day_rounds: period.day_rounds,
                status: period.status,
                openAt: period.openAt,
                closeAt: period.closeAt,
                result: period.result || [],
                img: null,
                detail: period.detail || {}
            };
        });

        // จัดเรียงตามเวลาปิด
        periods.sort((a, b) => new Date(a.closeAt) - new Date(b.closeAt));

        console.log(`📊 พบ periods: ${periods.length} รายการ`);

        res.render('daily-lottery', {
            username: req.session?.user?.username || req.user?.username || 'Admin',
            today: today,
            periods: periods,
            totalPeriods: periods.length
        });
    } catch (error) {
        console.error('❌ Error in daily-lottery route:', error);
        res.status(500).render('error', {
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลหวยประจำวัน',
            error: error
        });
    }
});

// POST /admin/save-lottery-result - บันทึกผลหวย
router.post('/save-lottery-result', requireAuth, async (req, res) => {
    try {
        const { periodId, threeTop, twoBottom } = req.body;

        console.log(`🔍 บันทึกผลหวยสำหรับ period ID: ${periodId}`);
        console.log(`📊 ข้อมูล: 3บน=${threeTop}, 2ล่าง=${twoBottom}`);

        // ตรวจสอบข้อมูลที่จำเป็น
        if (!periodId || !threeTop || !twoBottom) {
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอกข้อมูลให้ครบถ้วน'
            });
        }

        // ตรวจสอบรูปแบบข้อมูล
        if (!/^\d{3}$/.test(threeTop)) {
            return res.status(400).json({
                success: false,
                message: '3 ตัวบนต้องเป็นตัวเลข 3 หลัก'
            });
        }

        if (!/^\d{2}$/.test(twoBottom)) {
            return res.status(400).json({
                success: false,
                message: '2 ตัวล่างต้องเป็นตัวเลข 2 หลัก'
            });
        }

        // ค้นหา period
        const period = await LottoPeriod.findById(periodId);
        console.log(`📋 Period ที่พบ:`, period);

        if (!period) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลรอบหวย'
            });
        }

        // ตรวจสอบสถานะ
        if (period.status !== 'closed') {
            return res.status(400).json({
                success: false,
                message: 'ไม่สามารถบันทึกผลหวยได้ เนื่องจากรอบหวยยังไม่ปิด'
            });
        }

        // สร้างฟังก์ชันแปลงผลหวย
        const convertLotteryResult = (topThree, lastTwo) => {
            const topThreeNum = parseInt(topThree);
            const lastTwoNum = parseInt(lastTwo);

            // แยกตัวเลข 3 ตัวบน
            const firstDigit = Math.floor(topThreeNum / 100);
            const secondDigit = Math.floor((topThreeNum % 100) / 10);
            const thirdDigit = topThreeNum % 10;

            // แยกตัวเลข 2 ตัวล่าง
            const firstLastDigit = Math.floor(lastTwoNum / 10);
            const secondLastDigit = lastTwoNum % 10;

            // สร้างผลลัพธ์ในรูปแบบต่างๆ
            const result = {
                // รูปแบบมาตรฐาน
                topThreeDigits: topThree,
                lastTwoDigits: lastTwo,

                // รูปแบบเก่า
                aw_3up: topThree,
                aw_2up: lastTwo,
                aw_2down: lastTwo,

                // รูปแบบใหม่
                "3บน": topThree,
                "2ล่าง": lastTwo,

                // วิ่งบน (ตัวเลข 3 ตัวบนแยกกัน)
                "วิ่งบน": [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()],

                // วิ่งล่าง (ตัวเลข 2 ตัวล่างแยกกัน)
                "วิ่งล่าง": [firstLastDigit.toString(), secondLastDigit.toString()],

                // t3 (3 ตัวบนแยกกัน)
                t3: [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()],

                // run1up (วิ่งบน 1 ตัว)
                run1up: [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()],

                // run1down (วิ่งล่าง 1 ตัว)
                run1down: [firstLastDigit.toString(), secondLastDigit.toString()],

                // 3โต้ด (3 ตัวบนในรูปแบบ array)
                "3โต้ด": [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()]
            };

            return result;
        };

        // แปลงผลหวย
        const convertedResult = convertLotteryResult(threeTop, twoBottom);

        console.log(`🔄 ผลลัพธ์ที่แปลงแล้ว:`, convertedResult);
        console.log(`💾 ข้อมูลที่จะอัปเดต:`, {
            result: [convertedResult],
            updatedAt: new Date()
        });

        // อัปเดตข้อมูลในฐานข้อมูล
        const updatedPeriod = await LottoPeriod.findByIdAndUpdate(
            periodId,
            {
                result: [convertedResult], // เก็บเป็น array ตามโครงสร้างฐานข้อมูล
                updatedAt: new Date()
            },
            { new: true }
        );

        console.log(`✅ บันทึกผลหวยสำเร็จสำหรับ period ID: ${periodId}`);
        console.log(`📊 ข้อมูลที่อัปเดตแล้ว:`, updatedPeriod);

        // =================== ตรวจผลหวยและคำนวณเงินรางวัล ===================
        console.log(`🔍 เริ่มตรวจผลหวยและคำนวณเงินรางวัล...`);

        try {
            // ค้นหา LotteryBillSummary สำหรับ period นี้
            const { LotteryBillSummary } = require('../models/LotteryBillSummary');
            const lottosumary = await LotteryBillSummary.findOne({ lottoPeriodId: periodId });

            if (lottosumary != null) {
                console.log(`📊 พบ LotteryBillSummary: ${lottosumary.lottobills.length} bills`);

                // ใช้ for...of แทน map เพื่อจัดการ async operations อย่างถูกต้อง
                for (const lsm of lottosumary.lottobills) {
                    const lottobill_id = lsm._id;
                    let haveResut = false;
                    let lottobillsResult = 0;

                    console.log(`🔍 ตรวจสอบ bill ID: ${lottobill_id}`);

                    for (const ud of lsm.detail) {
                        const billdetail_id = ud._id;

                        switch (ud.typeofbet) {
                            case "3บน":
                                if (ud.betnumber === threeTop) {
                                    ud.result = 1;
                                    console.log(`✅ 3บน ถูก: ${ud.betnumber}`);
                                }
                                break;
                            case "2บน":
                                if (ud.betnumber === twoBottom) {
                                    ud.result = 1;
                                    console.log(`✅ 2บน ถูก: ${ud.betnumber}`);
                                }
                                break;
                            case "3โต้ด":
                                for (let i = 0; i < convertedResult.t3.length; i++) {
                                    if (ud.betnumber === convertedResult.t3[i]) {
                                        ud.result = 1;
                                        console.log(`✅ 3โต้ด ถูก: ${ud.betnumber}`);
                                        break;
                                    }
                                }
                                break;
                            case "2ล่าง":
                                if (ud.betnumber === twoBottom) {
                                    ud.result = 1;
                                    console.log(`✅ 2ล่าง ถูก: ${ud.betnumber}`);
                                }
                                break;
                            case "วิ่งบน":
                                for (let i = 0; i < convertedResult["วิ่งบน"].length; i++) {
                                    if (ud.betnumber === convertedResult["วิ่งบน"][i]) {
                                        ud.result = 1;
                                        console.log(`✅ วิ่งบน ถูก: ${ud.betnumber}`);
                                        break;
                                    }
                                }
                                break;
                            case "วิ่งล่าง":
                                for (let i = 0; i < convertedResult["วิ่งล่าง"].length; i++) {
                                    if (ud.betnumber === convertedResult["วิ่งล่าง"][i]) {
                                        ud.result = 1;
                                        console.log(`✅ วิ่งล่าง ถูก: ${ud.betnumber}`);
                                        break;
                                    }
                                }
                                break;
                        }

                        if (ud.result === 1) {
                            console.log(`💰 ชนะ: ${ud.betnumber} - เงินเดิมพัน: ${ud.price} - อัตราจ่าย: ${ud.payRate}`);
                            haveResut = true;
                            ud.refund = ud.price * ud.payRate;
                            lottobillsResult += ud.refund;

                            // อัพเดท BillDetail
                            await updateBillDetail(periodId, lottobill_id, billdetail_id, 1, ud.refund);

                            // จัดการ Keep
                            let totalRefund = 0;
                            let keepCount = ud.keep.length - 1;

                            for (const kp of ud.keep) {
                                if (kp.bet_keep > 0) {
                                    let bet_refund = kp.bet_keep * kp.payRate;
                                    totalRefund += bet_refund;
                                    bet_refund = bet_refund - bet_refund * 2;

                                    await updateBillKeep(
                                        periodId,
                                        lottobill_id,
                                        billdetail_id,
                                        kp._id,
                                        bet_refund
                                    );
                                } else {
                                    if (kp.order === keepCount) {
                                        totalRefund = Math.abs(totalRefund);
                                        await updateBillKeep(
                                            periodId,
                                            lottobill_id,
                                            billdetail_id,
                                            kp._id,
                                            totalRefund
                                        );
                                    }
                                }
                            }
                        } else {
                            // ปรับปรุงเป็น Closed
                            await updateBillDetail(periodId, lottobill_id, billdetail_id, 0, 0);
                        }
                    }

                    // อัพเดท LottoBill
                    if (haveResut) {
                        console.log(`💰 Bill ${lottobill_id} ชนะ: ${lottobillsResult}`);
                        await updateLottoBill(periodId, lottobill_id, 1, lottobillsResult);
                        await updateLottoBillDirect(lsm.lottoBillId, 1, lottobillsResult);
                    } else {
                        console.log(`❌ Bill ${lottobill_id} ไม่ชนะ`);
                        await updateLottoBill(periodId, lottobill_id, 0, 0);
                        await updateLottoBillDirect(lsm.lottoBillId, 0, 0);
                    }
                }

                console.log(`✅ ตรวจผลหวยและคำนวณเงินรางวัลเสร็จสิ้น`);
            } else {
                console.log(`📝 ไม่พบ LotteryBillSummary สำหรับ period ${periodId}`);
            }
        } catch (error) {
            console.error(`❌ เกิดข้อผิดพลาดในการตรวจผลหวย:`, error);
        }

        res.json({
            success: true,
            message: 'บันทึกผลหวยสำเร็จ',
            data: {
                _id: updatedPeriod._id,
                lottoId: updatedPeriod.lottoId,
                name: updatedPeriod.name,
                round: updatedPeriod.round,
                status: updatedPeriod.status,
                result: updatedPeriod.result,
                openAt: updatedPeriod.openAt,
                closeAt: updatedPeriod.closeAt
            }
        });

    } catch (error) {
        console.error('เกิดข้อผิดพลาดในการบันทึกผลหวย:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// POST /daily-lottery/update-lottery-result - อัพเดทผลหวย
router.post('/update-lottery-result', requireAuth, async (req, res) => {
    try {
        const { periodId, threeTop, twoBottom } = req.body;

        console.log(`🔍 อัพเดทผลหวยสำหรับ period ID: ${periodId}`);
        console.log(`📊 ข้อมูลใหม่: 3บน=${threeTop}, 2ล่าง=${twoBottom}`);

        // ตรวจสอบข้อมูลที่จำเป็น
        if (!periodId || !threeTop || !twoBottom) {
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอกข้อมูลให้ครบถ้วน'
            });
        }

        // ตรวจสอบรูปแบบข้อมูล
        if (!/^\d{3}$/.test(threeTop)) {
            return res.status(400).json({
                success: false,
                message: '3 ตัวบนต้องเป็นตัวเลข 3 หลัก'
            });
        }

        if (!/^\d{2}$/.test(twoBottom)) {
            return res.status(400).json({
                success: false,
                message: '2 ตัวล่างต้องเป็นตัวเลข 2 หลัก'
            });
        }

        // ค้นหา period
        const period = await LottoPeriod.findById(periodId);
        console.log(`📋 Period ที่พบ:`, period);

        if (!period) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลรอบหวย'
            });
        }

        // ตรวจสอบสถานะ
        if (period.status !== 'closed') {
            return res.status(400).json({
                success: false,
                message: 'ไม่สามารถอัพเดทผลหวยได้ เนื่องจากรอบหวยยังไม่ปิด'
            });
        }

        // สร้างฟังก์ชันแปลงผลหวย
        const convertLotteryResult = (topThree, lastTwo) => {
            const topThreeNum = parseInt(topThree);
            const lastTwoNum = parseInt(lastTwo);

            // แยกตัวเลข 3 ตัวบน
            const firstDigit = Math.floor(topThreeNum / 100);
            const secondDigit = Math.floor((topThreeNum % 100) / 10);
            const thirdDigit = topThreeNum % 10;

            // แยกตัวเลข 2 ตัวล่าง
            const firstLastDigit = Math.floor(lastTwoNum / 10);
            const secondLastDigit = lastTwoNum % 10;

            // สร้างผลลัพธ์ในรูปแบบต่างๆ
            const result = {
                // รูปแบบมาตรฐาน
                topThreeDigits: topThree,
                lastTwoDigits: lastTwo,

                // รูปแบบเก่า
                aw_3up: topThree,
                aw_2up: lastTwo,
                aw_2down: lastTwo,

                // รูปแบบใหม่
                "3บน": topThree,
                "2ล่าง": lastTwo,

                // วิ่งบน (ตัวเลข 3 ตัวบนแยกกัน)
                "วิ่งบน": [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()],

                // วิ่งล่าง (ตัวเลข 2 ตัวล่างแยกกัน)
                "วิ่งล่าง": [firstLastDigit.toString(), secondLastDigit.toString()],

                // t3 (3 ตัวบนแยกกัน)
                t3: [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()],

                // run1up (วิ่งบน 1 ตัว)
                run1up: [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()],

                // run1down (วิ่งล่าง 1 ตัว)
                run1down: [firstLastDigit.toString(), secondLastDigit.toString()],

                // 3โต้ด (3 ตัวบนในรูปแบบ array)
                "3โต้ด": [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()]
            };

            return result;
        };

        // แปลงผลหวย
        const convertedResult = convertLotteryResult(threeTop, twoBottom);

        console.log(`🔄 ผลลัพธ์ที่แปลงแล้ว:`, convertedResult);
        console.log(`💾 ข้อมูลที่จะอัปเดต:`, {
            result: [convertedResult],
            updatedAt: new Date()
        });

        // อัปเดตข้อมูลในฐานข้อมูล
        const updatedPeriod = await LottoPeriod.findByIdAndUpdate(
            periodId,
            {
                result: [convertedResult], // เก็บเป็น array ตามโครงสร้างฐานข้อมูล
                updatedAt: new Date()
            },
            { new: true }
        );

        console.log(`✅ อัพเดทผลหวยสำเร็จสำหรับ period ID: ${periodId}`);
        console.log(`📊 ข้อมูลที่อัปเดตแล้ว:`, updatedPeriod);

        // =================== ตรวจผลหวยใหม่ใน lotto_bills และ lotto_billsumaries ===================
        console.log(`🔍 เริ่มตรวจผลหวยใหม่ใน lotto_bills และ lotto_billsumaries...`);

        try {
            // ตรวจสอบ lotto_bills collection
            const { LotteryBill } = require('../models/LotteryBill');
            const lottoBills = await LotteryBill.find({ lottoPeriodId: periodId });

            if (lottoBills.length > 0) {
                console.log(`📊 พบ lotto_bills: ${lottoBills.length} bills`);

                for (const bill of lottoBills) {
                    console.log(`🔍 ตรวจสอบ lotto_bill ID: ${bill._id}`);
                    // อัพเดท lotto_bill ให้เป็น 0 (ไม่ชนะ) ก่อน
                    await LotteryBill.updateOne(
                        { _id: bill._id },
                        {
                            $set: {
                                result: 0,
                                refund: 0,
                                updatedAt: new Date()
                            }
                        }
                    );
                    console.log(`✅ รีเซ็ต lotto_bill: ${bill._id}`);
                }
            } else {
                console.log(`📝 ไม่พบ lotto_bills สำหรับ period ${periodId}`);
            }

            // ตรวจสอบ lotto_billsumaries collection
            const { LotteryBillSummary } = require('../models/LotteryBillSummary');
            const lottosumary = await LotteryBillSummary.findOne({ lottoPeriodId: periodId });

            if (lottosumary != null) {
                console.log(`📊 พบ LotteryBillSummary: ${lottosumary.lottobills.length} bills`);

                // รีเซ็ตผลลัพธ์ทั้งหมดก่อน
                for (const lsm of lottosumary.lottobills) {
                    const lottobill_id = lsm._id;

                    // รีเซ็ต BillDetail
                    for (const ud of lsm.detail) {
                        const billdetail_id = ud._id;
                        await updateBillDetail(periodId, lottobill_id, billdetail_id, 0, 0);

                        // รีเซ็ต BillKeep
                        for (const kp of ud.keep) {
                            await updateBillKeep(periodId, lottobill_id, billdetail_id, kp._id, 0);
                        }
                    }

                    // รีเซ็ต LottoBill
                    await updateLottoBill(periodId, lottobill_id, 0, 0);
                    await updateLottoBillDirect(lsm.lottoBillId, 0, 0);
                }

                console.log(`✅ รีเซ็ตผลลัพธ์ทั้งหมดเสร็จสิ้น`);

                // ตรวจผลหวยใหม่
                for (const lsm of lottosumary.lottobills) {
                    const lottobill_id = lsm._id;
                    let haveResut = false;
                    let lottobillsResult = 0;

                    console.log(`🔍 ตรวจสอบ bill ID: ${lottobill_id}`);

                    for (const ud of lsm.detail) {
                        const billdetail_id = ud._id;

                        switch (ud.typeofbet) {
                            case "3บน":
                                if (ud.betnumber === threeTop) {
                                    ud.result = 1;
                                    console.log(`✅ 3บน ถูก: ${ud.betnumber}`);
                                }
                                break;
                            case "2บน":
                                if (ud.betnumber === twoBottom) {
                                    ud.result = 1;
                                    console.log(`✅ 2บน ถูก: ${ud.betnumber}`);
                                }
                                break;
                            case "3โต้ด":
                                for (let i = 0; i < convertedResult.t3.length; i++) {
                                    if (ud.betnumber === convertedResult.t3[i]) {
                                        ud.result = 1;
                                        console.log(`✅ 3โต้ด ถูก: ${ud.betnumber}`);
                                        break;
                                    }
                                }
                                break;
                            case "2ล่าง":
                                if (ud.betnumber === twoBottom) {
                                    ud.result = 1;
                                    console.log(`✅ 2ล่าง ถูก: ${ud.betnumber}`);
                                }
                                break;
                            case "วิ่งบน":
                                for (let i = 0; i < convertedResult["วิ่งบน"].length; i++) {
                                    if (ud.betnumber === convertedResult["วิ่งบน"][i]) {
                                        ud.result = 1;
                                        console.log(`✅ วิ่งบน ถูก: ${ud.betnumber}`);
                                        break;
                                    }
                                }
                                break;
                            case "วิ่งล่าง":
                                for (let i = 0; i < convertedResult["วิ่งล่าง"].length; i++) {
                                    if (ud.betnumber === convertedResult["วิ่งล่าง"][i]) {
                                        ud.result = 1;
                                        console.log(`✅ วิ่งล่าง ถูก: ${ud.betnumber}`);
                                        break;
                                    }
                                }
                                break;
                        }

                        if (ud.result === 1) {
                            console.log(`💰 ชนะ: ${ud.betnumber} - เงินเดิมพัน: ${ud.price} - อัตราจ่าย: ${ud.payRate}`);
                            haveResut = true;
                            ud.refund = ud.price * ud.payRate;
                            lottobillsResult += ud.refund;

                            // อัพเดท BillDetail
                            await updateBillDetail(periodId, lottobill_id, billdetail_id, 1, ud.refund);

                            // จัดการ Keep
                            let totalRefund = 0;
                            let keepCount = ud.keep.length - 1;

                            for (const kp of ud.keep) {
                                if (kp.bet_keep > 0) {
                                    let bet_refund = kp.bet_keep * kp.payRate;
                                    totalRefund += bet_refund;
                                    bet_refund = bet_refund - bet_refund * 2;

                                    await updateBillKeep(
                                        periodId,
                                        lottobill_id,
                                        billdetail_id,
                                        kp._id,
                                        bet_refund
                                    );
                                } else {
                                    if (kp.order === keepCount) {
                                        totalRefund = Math.abs(totalRefund);
                                        await updateBillKeep(
                                            periodId,
                                            lottobill_id,
                                            billdetail_id,
                                            kp._id,
                                            totalRefund
                                        );
                                    }
                                }
                            }
                        } else {
                            // ปรับปรุงเป็น Closed
                            await updateBillDetail(periodId, lottobill_id, billdetail_id, 0, 0);
                        }
                    }

                    // อัพเดท LottoBill
                    if (haveResut) {
                        console.log(`💰 Bill ${lottobill_id} ชนะ: ${lottobillsResult}`);
                        await updateLottoBill(periodId, lottobill_id, 1, lottobillsResult);
                        await updateLottoBillDirect(lsm.lottoBillId, 1, lottobillsResult);
                    } else {
                        console.log(`❌ Bill ${lottobill_id} ไม่ชนะ`);
                        await updateLottoBill(periodId, lottobill_id, 0, 0);
                        await updateLottoBillDirect(lsm.lottoBillId, 0, 0);
                    }
                }

                console.log(`✅ ตรวจผลหวยใหม่เสร็จสิ้น`);
            } else {
                console.log(`📝 ไม่พบ LotteryBillSummary สำหรับ period ${periodId}`);
            }
        } catch (error) {
            console.error(`❌ เกิดข้อผิดพลาดในการตรวจผลหวยใหม่:`, error);
        }

        res.json({
            success: true,
            message: 'อัพเดทผลหวยสำเร็จ',
            data: {
                _id: updatedPeriod._id,
                lottoId: updatedPeriod.lottoId,
                name: updatedPeriod.name,
                round: updatedPeriod.round,
                status: updatedPeriod.status,
                result: updatedPeriod.result,
                openAt: updatedPeriod.openAt,
                closeAt: updatedPeriod.closeAt
            }
        });

    } catch (error) {
        console.error('เกิดข้อผิดพลาดในการอัพเดทผลหวย:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET /daily-lottery/api/startlotto - สร้างหวยประจำวัน (ใช้ฟังก์ชันจาก cronjob)
router.get('/api/startlotto', requireAuth, async (req, res) => {
    try {
        console.log('🎯 เริ่มสร้างหวยประจำวันผ่าน Admin API...');
        
        const moment = require('moment-timezone');
        const today = moment().tz('Asia/Bangkok').format('YYYY-MM-DD');
        
        // ตรวจสอบว่ามี periods อยู่แล้วหรือไม่
        const existingPeriods = await LottoPeriod.find({
            day_rounds: today
        });
        
        let createdCount = 0;
        
        if (existingPeriods.length === 0) {
            // เรียกใช้ฟังก์ชันสร้างหวยประจำวัน
            await createDailyLotteryPeriods();
            
            // รอสักครู่เพื่อให้การสร้างเสร็จสิ้น
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // นับจำนวน periods ที่สร้างใหม่
            const newPeriods = await LottoPeriod.find({
                day_rounds: today
            });
            createdCount = newPeriods.length;
        } else {
            console.log(`⚠️ มีหวยประจำวันสำหรับวันที่ ${today} อยู่แล้ว จำนวน ${existingPeriods.length} รายการ`);
            createdCount = 0;
        }
        
        // นับจำนวน periods ที่เปิดอยู่สำหรับวันนี้
        const openPeriods = await LottoPeriod.find({
            day_rounds: today,
            status: 'open'
        });
        
        res.json({
            success: true,
            message: existingPeriods.length === 0 
                ? 'สร้างหวยประจำวันสำเร็จ' 
                : 'มีหวยประจำวันอยู่แล้ว',
            created: openPeriods.map(p => ({
                _id: p._id,
                name: p.name,
                day_rounds: p.day_rounds
            })),
            totalOpen: openPeriods.length,
            createdCount: createdCount
        });
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการสร้างหวยประจำวัน:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการสร้างหวยประจำวัน'
        });
    }
});

module.exports = router;

