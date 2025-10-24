const mongoose = require('mongoose');
const lotteryService = require('../../services/lotteryService');
require('../../config/database');

const db = mongoose.connection;

db.once('open', async () => {
    console.log('🧪 ทดสอบการกรองหวยที่หมดเวลา...\n');

    try {
        // 1. ตรวจสอบหวยทั้งหมดในฐานข้อมูล
        console.log('1️⃣ ตรวจสอบหวยทั้งหมดในฐานข้อมูล:');
        const LotteryPeriod = require('../../models/LotteryPeriod');
        const allLotteries = await LotteryPeriod.find({}).sort({ closeAt: -1 });
        
        console.log(`พบหวยทั้งหมด ${allLotteries.length} รายการ:`);
        allLotteries.forEach((lottery, index) => {
            const closeTime = new Date(lottery.closeAt);
            const now = new Date();
            const isExpired = closeTime < now;
            
            console.log(`${index + 1}. ${lottery.name || 'ไม่มีชื่อ'}`);
            console.log(`   Status: ${lottery.status}`);
            console.log(`   Close At: ${closeTime.toISOString()}`);
            console.log(`   Is Expired: ${isExpired ? '✅ ใช่' : '❌ ไม่'}`);
            console.log('---');
        });

        // 2. เรียกใช้ฟังก์ชัน updateExpiredLotteries
        console.log('\n2️⃣ เรียกใช้ฟังก์ชัน updateExpiredLotteries:');
        await lotteryService.updateExpiredLotteries();
        console.log('✅ อัพเดทสถานะหวยที่หมดเวลาแล้ว');

        // 3. ตรวจสอบหวยหลังจากอัพเดท
        console.log('\n3️⃣ ตรวจสอบหวยหลังจากอัพเดท:');
        const updatedLotteries = await LotteryPeriod.find({}).sort({ closeAt: -1 });
        
        const openLotteries = updatedLotteries.filter(l => l.status === 'open');
        const closedLotteries = updatedLotteries.filter(l => l.status === 'closed');
        
        console.log(`หวยที่เปิดอยู่: ${openLotteries.length} รายการ`);
        console.log(`หวยที่ปิดแล้ว: ${closedLotteries.length} รายการ`);

        // 4. ทดสอบ API getTodayLotteriesByCategory
        console.log('\n4️⃣ ทดสอบ API getTodayLotteriesByCategory:');
        const categorizedData = await lotteryService.getTodayLotteriesByCategory();
        
        console.log(`พบหมวดหมู่: ${categorizedData.length} หมวด`);
        
        let totalActiveLotteries = 0;
        categorizedData.forEach((category, categoryIndex) => {
            if (category.lottodialy && category.lottodialy.length > 0) {
                console.log(`\nหมวดหมู่ ${categoryIndex + 1}: ${category.name}`);
                console.log(`หวยในหมวด: ${category.lottodialy.length} รายการ`);
                
                category.lottodialy.forEach((lottery, lotteryIndex) => {
                    console.log(`  ${lotteryIndex + 1}. ${lottery.lottoName}`);
                    console.log(`     Status: ${lottery.status}`);
                    console.log(`     Close At: ${lottery.close_at}`);
                    console.log(`     DMY: ${lottery.dmy}`);
                    
                    if (lottery.status === 'open') {
                        totalActiveLotteries++;
                    }
                });
            }
        });
        
        console.log(`\n📊 สรุป: หวยที่ยังเปิดอยู่ทั้งหมด ${totalActiveLotteries} รายการ`);

        // 5. ตรวจสอบว่ามีหวยที่หมดเวลาแล้วแต่ยังแสดงอยู่หรือไม่
        console.log('\n5️⃣ ตรวจสอบหวยที่หมดเวลาแล้วแต่ยังแสดงอยู่:');
        const expiredButShown = categorizedData.flatMap(category => 
            (category.lottodialy || []).filter(lottery => {
                const closeTime = new Date(lottery.close_at);
                const now = new Date();
                return closeTime < now && lottery.status === 'open';
            })
        );
        
        if (expiredButShown.length > 0) {
            console.log('❌ พบหวยที่หมดเวลาแล้วแต่ยังแสดงอยู่:');
            expiredButShown.forEach((lottery, index) => {
                console.log(`  ${index + 1}. ${lottery.lottoName}`);
                console.log(`     Close At: ${lottery.close_at}`);
                console.log(`     Status: ${lottery.status}`);
            });
        } else {
            console.log('✅ ไม่พบหวยที่หมดเวลาแล้วแต่ยังแสดงอยู่');
        }

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
    } finally {
        mongoose.connection.close();
        console.log('\n🔚 ปิดการเชื่อมต่อฐานข้อมูล');
    }
}); 