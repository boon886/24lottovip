/**
 * สคริปต์แก้ไขการสะกดจาก "dialy" เป็น "daily" ในไฟล์ JSON
 * Usage: node Backend/scripts/fix_dialy_in_json.js
 */

const fs = require('fs');
const path = require('path');

async function fixDialyInJSON() {
    try {
        console.log('🎯 เริ่มแก้ไขการสะกดจาก "dialy" เป็น "daily" ในไฟล์ JSON...\n');

        // พาธไปยังไฟล์ JSON
        const jsonPath = path.join(__dirname, '../../mglotto-db/mglotto.lottos.json');
        
        console.log('📁 อ่านไฟล์:', jsonPath);

        // อ่านไฟล์ JSON
        const rawData = fs.readFileSync(jsonPath, 'utf8');
        const lottos = JSON.parse(rawData);

        console.log(`📊 พบข้อมูลหวยทั้งหมด: ${lottos.length} รายการ\n`);

        // หาข้อมูลที่มี "dialy"
        const dialyLottos = lottos.filter(lotto => 
            lotto.interval && lotto.interval.toLowerCase().includes('dialy')
        );

        console.log(`📋 พบหวยที่มี "dialy": ${dialyLottos.length} รายการ\n`);

        if (dialyLottos.length === 0) {
            console.log('ℹ️ ไม่พบข้อมูลที่ต้องแก้ไข');
            return;
        }

        // แสดงรายการที่จะแก้ไข
        console.log('📝 รายการที่จะแก้ไข:');
        dialyLottos.forEach((lotto, index) => {
            console.log(`${index + 1}. ${lotto.name?.th || lotto.name || 'Unknown'}`);
            console.log(`   - Interval เดิม: "${lotto.interval}"`);
            console.log(`   - จะเปลี่ยนเป็น: "${lotto.interval.replace(/dialy/gi, 'daily')}"`);
        });

        console.log('\n🔧 กำลังดำเนินการแก้ไข...');

        // แก้ไขข้อมูล
        let updatedCount = 0;
        lottos.forEach(lotto => {
            if (lotto.interval && lotto.interval.toLowerCase().includes('dialy')) {
                const oldInterval = lotto.interval;
                lotto.interval = lotto.interval.replace(/dialy/gi, 'daily');
                lotto.updatedAt = new Date().toISOString();
                lotto.updateBy = 'fix_dialy_json_script';
                
                console.log(`✅ แก้ไขสำเร็จ: ${lotto.name?.th || lotto.name || 'Unknown'} - "${oldInterval}" → "${lotto.interval}"`);
                updatedCount++;
            }
        });

        // สร้างไฟล์ backup
        const backupPath = jsonPath + '.backup.' + new Date().toISOString().replace(/[:.]/g, '-');
        fs.writeFileSync(backupPath, rawData);
        console.log(`\n💾 สร้างไฟล์ backup: ${path.basename(backupPath)}`);

        // เขียนไฟล์ใหม่
        fs.writeFileSync(jsonPath, JSON.stringify(lottos, null, 2));
        console.log(`💾 บันทึกไฟล์ใหม่: ${path.basename(jsonPath)}`);

        console.log(`\n🎉 แก้ไขเสร็จสิ้น จำนวน ${updatedCount} รายการ`);

        // ตรวจสอบผลลัพธ์
        console.log('\n📊 การตรวจสอบผลลัพธ์:');
        
        const remainingDialy = lottos.filter(lotto => 
            lotto.interval && lotto.interval.toLowerCase().includes('dialy')
        );
        
        const dailyLottos = lottos.filter(lotto => 
            lotto.interval && lotto.interval.toLowerCase().includes('daily')
        );

        console.log(`   - หวยที่ยังมี "dialy": ${remainingDialy.length} รายการ`);
        console.log(`   - หวยที่มี "daily": ${dailyLottos.length} รายการ`);

        if (remainingDialy.length > 0) {
            console.log('\n⚠️ ยังมีข้อมูลที่ไม่ได้แก้ไข:');
            remainingDialy.forEach((lotto, index) => {
                console.log(`${index + 1}. ${lotto.name?.th || lotto.name || 'Unknown'} - interval: "${lotto.interval}"`);
            });
        }

        if (dailyLottos.length > 0) {
            console.log('\n✅ หวยที่มี "daily" ในระบบ:');
            dailyLottos.slice(0, 10).forEach((lotto, index) => { // แสดงแค่ 10 รายการแรก
                console.log(`${index + 1}. ${lotto.name?.th || lotto.name || 'Unknown'} - interval: "${lotto.interval}" - เวลาปิด: ${lotto.timeclose}`);
            });
            if (dailyLottos.length > 10) {
                console.log(`   ... และอีก ${dailyLottos.length - 10} รายการ`);
            }
        }

        console.log('\n⚠️ หมายเหตุ: คุณจำเป็นต้องนำเข้าไฟล์ JSON ที่แก้ไขแล้วกลับเข้าสู่ฐานข้อมูล MongoDB');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
    }
}

async function main() {
    await fixDialyInJSON();
    console.log('\n✅ สคริปต์เสร็จสิ้น');
}

// รันสคริปต์
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { fixDialyInJSON };
