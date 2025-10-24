const mongoose = require('mongoose');
const User = require('../../models/User');
const PayRate = require('../../models/PayRate');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017', {
    'dbName': 'mglotto'
});

const db = mongoose.connection;

// ฟังก์ชันวัดเวลา
const measureTime = (startTime) => {
    const endTime = Date.now();
    const duration = endTime - startTime;
    return `${duration}ms`;
};

// ฟังก์ชันสำหรับดึงข้อมูล pay_rates จาก collection
const getPayRatesFromCollection = async () => {
    try {
        console.log('🔍 กำลังดึงข้อมูลจาก collection pay_rates...');

        // ดึงข้อมูลจาก collection pay_rates
        const payRatesData = await mongoose.connection.db.collection('pay_rates').find({}).toArray();

        if (payRatesData.length === 0) {
            console.log('⚠️  ไม่พบข้อมูลใน collection pay_rates');
            return null;
        }

        console.log(`✅ พบข้อมูล pay_rates ${payRatesData.length} รายการ`);

        // แสดงข้อมูลทั้งหมดที่ได้จาก collection
        console.log('📋 ข้อมูลทั้งหมดจาก collection pay_rates:');
        payRatesData.forEach((rate, index) => {
            console.log(`  ${index + 1}. ${JSON.stringify(rate, null, 2)}`);
        });

        // ส่งคืนข้อมูลทั้งหมดโดยไม่แปลง
        console.log('📊 ส่งคืนข้อมูล pay_rates ทั้งหมด:', payRatesData);
        return payRatesData;

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการดึงข้อมูล pay_rates:', error.message);
        return null;
    }
};

// ฟังก์ชันสำหรับอัปเดต payRates ของสมาชิก
const updateMemberPayRates = async (payRatesData, isPreview = true) => {
    try {
        console.log(`🔍 กำลังค้นหาสมาชิกทั้งหมด...`);

        // ค้นหาสมาชิกทั้งหมด (ไม่รวม admin)
        const members = await User.find({ role: { $ne: 'admin' } });

        if (members.length === 0) {
            console.log('⚠️  ไม่พบสมาชิกในระบบ');
            return;
        }

        console.log(`✅ พบสมาชิก ${members.length} คน`);

        let updatedCount = 0;
        let skippedCount = 0;

        for (const member of members) {
            console.log(`\n👤 กำลังประมวลผล: ${member.username} (${member._id})`);

            // ตรวจสอบว่าสมาชิกมี payRates หรือไม่
            if (!member.payRates || Object.keys(member.payRates).length === 0) {
                console.log(`  📝 สมาชิกนี้ยังไม่มี payRates`);
            } else {
                console.log(`  📊 payRates ปัจจุบัน:`, member.payRates);
            }

            if (isPreview) {
                console.log(`  🔮 [PREVIEW] จะอัปเดต payRates เป็น:`, payRatesData);
                updatedCount++;
            } else {
                // อัปเดต payRates
                member.payRates = payRatesData;
                await member.save();
                console.log(`  ✅ อัปเดต payRates เรียบร้อย`);
                updatedCount++;
            }
        }

        console.log(`\n📈 สรุปผลการทำงาน:`);
        console.log(`  - สมาชิกที่อัปเดต: ${updatedCount} คน`);
        console.log(`  - สมาชิกที่ข้าม: ${skippedCount} คน`);

        if (isPreview) {
            console.log(`\n💡 ใช้ --fix เพื่ออัปเดตข้อมูลจริง`);
        }

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการอัปเดต payRates:', error.message);
    }
};

// ฟังก์ชันหลัก
const main = async () => {
    const startTime = Date.now();

    try {
        console.log('🚀 เริ่มต้นการทำงาน...');

        // ตรวจสอบ arguments
        const args = process.argv.slice(2);
        const isPreview = !args.includes('--fix');
        const showHelp = args.includes('--help') || args.includes('-h');

        if (showHelp) {
            console.log(`
📋 วิธีใช้งาน:
  node scripts/fixes/update_all_member_payrates.js [options]

🔧 ตัวเลือก:
  --preview    แสดงผลการทำงานโดยไม่บันทึกข้อมูล (ค่าเริ่มต้น)
  --fix        อัปเดตข้อมูลจริงในฐานข้อมูล
  --help, -h   แสดงข้อความช่วยเหลือ

📝 ตัวอย่าง:
  node scripts/fixes/update_all_member_payrates.js --preview
  node scripts/fixes/update_all_member_payrates.js --fix
            `);
            return;
        }

        console.log(`🔧 โหมดการทำงาน: ${isPreview ? 'PREVIEW' : 'FIX'}`);

        // รอการเชื่อมต่อฐานข้อมูล
        await new Promise((resolve, reject) => {
            db.once('open', () => {
                console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');
                resolve();
            });

            db.on('error', (err) => {
                console.error('❌ เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล:', err);
                reject(err);
            });
        });

        // ดึงข้อมูล pay_rates
        const payRatesData = await getPayRatesFromCollection();

        if (!payRatesData) {
            console.log('❌ ไม่สามารถดึงข้อมูล pay_rates ได้');
            return;
        }

        // อัปเดต payRates ของสมาชิก
        await updateMemberPayRates(payRatesData, isPreview);

        console.log(`\n⏱️  เวลาที่ใช้: ${measureTime(startTime)}`);
        console.log('✅ การทำงานเสร็จสิ้น');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
    } finally {
        // ปิดการเชื่อมต่อฐานข้อมูล
        await mongoose.connection.close();
        console.log('🔌 ปิดการเชื่อมต่อฐานข้อมูล');
    }
};

// เริ่มต้นการทำงาน
main().catch(console.error); 