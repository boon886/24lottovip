const mongoose = require('mongoose');
const LotteryBillSummary = require('./models/LotteryBillSummary');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', async () => {
    console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');

    try {
        // ดึงข้อมูลจาก lotto_billsumaries
        const billSummary = await LotteryBillSummary.findById('686878b1249c57243dc2e8f3');

        if (!billSummary) {
            console.log('❌ ไม่พบข้อมูลใน lotto_billsumaries');
            return;
        }

        console.log('📊 ข้อมูลใน lotto_billsumaries:');
        console.log('ID:', billSummary._id);
        console.log('lottoPeriodId:', billSummary.lottoPeriodId);
        console.log('lottoId:', billSummary.lottoId);
        console.log('status:', billSummary.status);
        console.log('จำนวน lottobills:', billSummary.lottobills.length);

        // วิเคราะห์ lottobills แต่ละรายการ
        billSummary.lottobills.forEach((bill, billIndex) => {
            console.log(`\n🔍 Lottobill #${billIndex + 1}:`);
            console.log('  lottoBillId:', bill.lottoBillId);
            console.log('  buyer:', bill.buyer);
            console.log('  betTotal:', bill.betTotal);
            console.log('  status:', bill.status);
            console.log('  จำนวน details:', bill.detail.length);

            // วิเคราะห์ details แต่ละรายการ
            bill.detail.forEach((detail, detailIndex) => {
                console.log(`\n  📋 Detail #${detailIndex + 1}:`);
                console.log('    typeofbet:', detail.typeofbet);
                console.log('    betnumber:', detail.betnumber);
                console.log('    price:', detail.price);
                console.log('    payRate:', detail.payRate);
                console.log('    จำนวน keep entries:', detail.keep.length);

                // วิเคราะห์ keep entries
                console.log('    📊 Keep entries:');
                detail.keep.forEach((keep, keepIndex) => {
                    console.log(`      Keep #${keepIndex + 1}:`);
                    console.log('        userId:', keep.userId);
                    console.log('        bet_keep:', keep.bet_keep);
                    console.log('        bet_discount:', keep.bet_discount);
                    console.log('        bet_refund:', keep.bet_refund);
                    console.log('        bet_receive:', keep.bet_receive);
                    console.log('        payRate:', keep.payRate);
                    console.log('        order:', keep.order);
                });

                // คำนวณสรุป
                const totalKeep = detail.keep.reduce((sum, k) => sum + (k.bet_keep || 0), 0);
                const totalDiscount = detail.keep.reduce((sum, k) => sum + (k.bet_discount || 0), 0);
                const totalReceive = detail.keep.reduce((sum, k) => sum + (k.bet_receive || 0), 0);

                console.log('    📈 สรุป:');
                console.log('      จำนวนเงินแทง (price):', detail.price);
                console.log('      ยอดรวม bet_keep:', totalKeep);
                console.log('      ยอดรวม bet_discount:', totalDiscount);
                console.log('      ยอดรวม bet_receive:', totalReceive);
                console.log('      คำนวณ: price = bet_keep + bet_discount + bet_receive');
                console.log('      ตรวจสอบ:', detail.price === (totalKeep + totalDiscount + totalReceive));
            });
        });

        // วิเคราะห์โครงสร้าง keep และ discount
        console.log('\n🔍 การวิเคราะห์โครงสร้าง keep และ discount:');
        console.log('1. bet_keep: จำนวนเงินที่แต่ละคนเก็บไว้ (ส่วนแบ่ง)');
        console.log('2. bet_discount: ส่วนลดที่แต่ละคนได้รับ (มักเป็นค่าลบ)');
        console.log('3. bet_receive: จำนวนเงินที่แต่ละคนได้รับจาก upline');
        console.log('4. bet_refund: เงินคืน (มักเป็น 0)');
        console.log('5. payRate: อัตราการจ่ายเงิน');
        console.log('6. order: ลำดับใน upline (0 = ผู้แทง, 1 = upline ระดับ 1, ฯลฯ)');

        console.log('\n💡 สาเหตุที่ bet_discount เป็น -10:');
        console.log('- ระบบคำนวณส่วนลดจาก commission rate');
        console.log('- ค่าลบหมายถึงส่วนลดที่ต้องหักออก');
        console.log('- bet_keep มีคนเดียวเพราะเป็นส่วนแบ่งของผู้แทงเท่านั้น');

        console.log('\n📋 ตัวอย่างการคำนวณ:');
        console.log('หากแทง 100 บาท:');
        console.log('- bet_keep: 90 บาท (ผู้แทงเก็บไว้)');
        console.log('- bet_discount: -10 บาท (ส่วนลดที่หักออก)');
        console.log('- bet_receive: 20 บาท (ได้รับจาก upline)');
        console.log('- รวม: 90 + (-10) + 20 = 100 บาท');

    } catch (error) {
        console.error('❌ Error analyzing billsumaries:', error);
    } finally {
        mongoose.connection.close();
        console.log('�� ปิดการเชื่อมต่อฐานข้อมูล');
    }
}); 