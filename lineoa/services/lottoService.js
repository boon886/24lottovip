const mongoose = require('mongoose');
const config = require('../config');
const { normalizeEmoji } = require('../utils/emoji');

/**
 * ดึงข้อมูลหวยย่อยจาก lottoCategory
 * @param {Object} lottoCategory - ข้อมูลหมวดหวย
 * @returns {Promise<Array>} - รายการหวยย่อย
 */
async function getLottoSubCategories(lottoCategory) {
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

            if (periods && periods.length > 0) {
                // ค้นหาข้อมูลหวยจาก lottos collection เพื่อได้ข้อมูลชื่อหวย
                const lottosCollection = mongoose.connection.useDb(config.database.name).db.collection('lottos');
                const lottoIds = periods.map(period => period.lottoId);

                const lottos = await lottosCollection.find({
                    _id: { $in: lottoIds }
                }).toArray();

                console.log('📋 พบข้อมูล lottos:', lottos.length, 'รายการ');

                // รวมข้อมูล periods กับ lottos
                subCategories = periods.map(period => {
                    const lotto = lottos.find(l => l._id.toString() === period.lottoId.toString());

                    // ดึงชื่อหวย (รองรับทั้ง array และ object)
                    let nameObj = null;
                    if (lotto?.name) {
                        if (Array.isArray(lotto.name) && lotto.name.length > 0) {
                            nameObj = lotto.name[0];
                        } else if (typeof lotto.name === 'object' && lotto.name !== null) {
                            nameObj = lotto.name;
                        } else if (typeof lotto.name === 'string') {
                            nameObj = { th: lotto.name };
                        }
                    }

                    // สร้าง URL ของรูปภาพ flag
                    let flagUrl = null;
                    let resultText = null;

                    // ตรวจสอบสถานะหวย
                    if (period.status === 'closed') {
                        const result = period.result || {};
                        const topThree = result.topThreeDigits || result.aw_3up || result["3บน"] || null;
                        const lastTwo = result.lastTwoDigits || result.aw_2up || result["2ล่าง"] || null;

                        if (topThree && lastTwo) {
                            resultText = `${topThree}-${lastTwo}`;
                        } else {
                            resultText = "รอผล";
                        }
                    }

                    // แปลง emoji ให้เป็นยูนิโค้ดจริง
                    const emojiChar = normalizeEmoji(lotto?.emoji || '');

                    return {
                        _id: lotto?._id || period.lottoId,
                        name: nameObj || { th: 'หวย' },
                        timeclose: lotto?.timeclose || null,
                        flag: flagUrl,
                        emoji: emojiChar || null,
                        period: period,
                        periodId: period._id,
                        resultText: resultText,
                    };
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

    return subCategories;
}

module.exports = {
    getLottoSubCategories
};

