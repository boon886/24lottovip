const mongoose = require('mongoose');
const LotteryBillSummary = require('./models/LotteryBillSummary');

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
    console.log('🔍 ตรวจสอบข้อมูลล่าสุดใน lotto_billsumaries...\n');

    try {
        // ตรวจสอบข้อมูลล่าสุด (เรียงตาม createdAt)
        const latestSummaries = await LotteryBillSummary.find({})
            .sort({ createdAt: -1 })
            .limit(5);

        console.log(`📊 ข้อมูลล่าสุด ${latestSummaries.length} รายการ:\n`);

        let totalFixed = 0;
        let totalDetails = 0;

        for (const summary of latestSummaries) {
            console.log(`📋 Summary ID: ${summary._id}`);
            console.log(`  lottoPeriodId: ${summary.lottoPeriodId}`);
            console.log(`  createdAt: ${summary.createdAt}`);
            console.log(`  จำนวน lottobills: ${summary.lottobills.length}`);

            let summaryFixed = false;

            for (const bill of summary.lottobills) {
                if (bill.detail && bill.detail.length > 0) {
                    console.log(`  📄 Bill ID: ${bill.lottoBillId}`);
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
                        } else {
                            console.log(`    ✅ ถูกต้องแล้ว: ${oldType}`);
                        }
                    }
                }
            }

            // บันทึกการเปลี่ยนแปลง
            if (summaryFixed) {
                await summary.save();
                console.log(`  ✅ บันทึกการแก้ไข summary: ${summary._id}`);
            }
            console.log('');
        }

        console.log('📊 สรุปการตรวจสอบ:');
        console.log(`  จำนวน summaries ที่ตรวจสอบ: ${latestSummaries.length}`);
        console.log(`  จำนวน details ทั้งหมด: ${totalDetails}`);
        console.log(`  จำนวน details ที่แก้ไข: ${totalFixed}`);

        // ตรวจสอบข้อมูลที่แก้ไขแล้ว
        console.log('\n🔍 ตรวจสอบข้อมูลที่แก้ไขแล้ว...');

        const updatedSummaries = await LotteryBillSummary.find({})
            .sort({ createdAt: -1 })
            .limit(5);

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

        // แสดงตัวอย่างข้อมูลล่าสุด
        console.log('\n📋 ตัวอย่างข้อมูลล่าสุด:');
        if (latestSummaries.length > 0) {
            const latestSummary = latestSummaries[0];
            if (latestSummary.lottobills.length > 0) {
                const latestBill = latestSummary.lottobills[0];
                if (latestBill.detail && latestBill.detail.length > 0) {
                    console.log('  ตัวอย่าง detail ล่าสุด:');
                    latestBill.detail.forEach((detail, index) => {
                        console.log(`    ${index + 1}. typeofbet: ${detail.typeofbet}, betnumber: ${detail.betnumber}, price: ${detail.price}`);
                    });
                }
            }
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        mongoose.connection.close();
    }
}); 