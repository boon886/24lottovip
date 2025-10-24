const mongoose = require('mongoose');
const LotteryBillSummary = require('../../models/LotteryBillSummary');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017', {
    'dbName': 'mglotto',
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;

// Mapping สำหรับแปลงประเภทการแทง
const betTypeMapping = {
    "2-digit-top": "2บน",
    "2-digit-bottom": "2ล่าง",
    "3-digit-top": "3บน",
    "3-digit-bottom": "3ล่าง",
    "3-digit-tod": "3โต้ด",
    "run-top": "วิ่งบน",
    "run-bottom": "วิ่งล่าง",
    "2up": "2บน",
    "2down": "2ล่าง",
    "3up": "3บน",
    "3down": "3ล่าง",
    "3tos": "3โต้ด",
    "runup": "วิ่งบน",
    "rundown": "วิ่งล่าง"
};

db.once('open', async () => {
    console.log('🔧 เริ่มแก้ไข typeofbet ใน lotto_billsumaries...\n');

    try {
        // 1. ตรวจสอบข้อมูลที่มีปัญหา
        console.log('🔍 ตรวจสอบข้อมูลที่มีปัญหา...');

        const summaries = await LotteryBillSummary.find({});
        console.log(`📊 จำนวน summaries ทั้งหมด: ${summaries.length}`);

        let totalFixed = 0;
        let totalDetails = 0;

        for (const summary of summaries) {
            console.log(`\n📋 ตรวจสอบ summary: ${summary._id}`);
            console.log(`  lottoPeriodId: ${summary.lottoPeriodId}`);
            console.log(`  จำนวน lottobills: ${summary.lottobills.length}`);

            let summaryFixed = false;

            for (const bill of summary.lottobills) {
                if (bill.detail && bill.detail.length > 0) {
                    console.log(`  📄 ตรวจสอบ bill: ${bill.lottoBillId}`);
                    console.log(`    จำนวน details: ${bill.detail.length}`);

                    for (const detail of bill.detail) {
                        totalDetails++;
                        const oldType = detail.typeofbet;

                        if (betTypeMapping[oldType]) {
                            const newType = betTypeMapping[oldType];
                            console.log(`    🔄 แก้ไข: ${oldType} → ${newType}`);
                            detail.typeofbet = newType;
                            summaryFixed = true;
                            totalFixed++;
                        } else if (!["2บน", "2ล่าง", "3บน", "3ล่าง", "3โต้ด", "วิ่งบน", "วิ่งล่าง"].includes(oldType)) {
                            console.log(`    ⚠️ ไม่พบ mapping สำหรับ: ${oldType}`);
                        }
                    }
                }
            }

            // บันทึกการเปลี่ยนแปลง
            if (summaryFixed) {
                await summary.save();
                console.log(`  ✅ บันทึกการแก้ไข summary: ${summary._id}`);
            }
        }

        console.log('\n📊 สรุปการแก้ไข:');
        console.log(`  จำนวน summaries ที่ตรวจสอบ: ${summaries.length}`);
        console.log(`  จำนวน details ทั้งหมด: ${totalDetails}`);
        console.log(`  จำนวน details ที่แก้ไข: ${totalFixed}`);

        // 2. ตรวจสอบข้อมูลที่แก้ไขแล้ว
        console.log('\n🔍 ตรวจสอบข้อมูลที่แก้ไขแล้ว...');

        const updatedSummaries = await LotteryBillSummary.find({});
        let allCorrect = true;

        for (const summary of updatedSummaries) {
            for (const bill of summary.lottobills) {
                if (bill.detail && bill.detail.length > 0) {
                    for (const detail of bill.detail) {
                        if (!["2บน", "2ล่าง", "3บน", "3ล่าง", "3โต้ด", "วิ่งบน", "วิ่งล่าง"].includes(detail.typeofbet)) {
                            console.log(`❌ ยังมีปัญหา: ${detail.typeofbet} ใน bill ${bill.lottoBillId}`);
                            allCorrect = false;
                        }
                    }
                }
            }
        }

        if (allCorrect) {
            console.log('✅ ทุก typeofbet ถูกต้องแล้ว');
        } else {
            console.log('⚠️ ยังมี typeofbet ที่ไม่ถูกต้อง');
        }

        // 3. แสดงตัวอย่างข้อมูลที่แก้ไข
        console.log('\n📋 ตัวอย่างข้อมูลที่แก้ไข:');
        const sampleSummary = await LotteryBillSummary.findOne({});
        if (sampleSummary && sampleSummary.lottobills.length > 0) {
            const sampleBill = sampleSummary.lottobills[0];
            if (sampleBill.detail && sampleBill.detail.length > 0) {
                console.log('  ตัวอย่าง detail:');
                sampleBill.detail.forEach((detail, index) => {
                    console.log(`    ${index + 1}. typeofbet: ${detail.typeofbet}, betnumber: ${detail.betnumber}, price: ${detail.price}`);
                });
            }
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        mongoose.connection.close();
    }
}); 