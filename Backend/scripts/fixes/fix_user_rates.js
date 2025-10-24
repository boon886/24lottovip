const mongoose = require('mongoose');
const User = require('../../models/User');

// ฟังก์ชันสำหรับคัดลอก shareRates จาก parent
function copyShareRatesFromParent(parentShareRates) {
  if (!parentShareRates || parentShareRates.length === 0) {
    return [];
  }

  return parentShareRates.map(sr => ({
    lottoId: sr.lottoId,
    enabled: sr.enabled,
    receive_rate: sr.receive_rate,
    keep_rate: sr.keep_rate,
    downline_rate: sr.downline_rate
  }));
}

// ฟังก์ชันสำหรับคัดลอก payRates จาก parent
function copyPayRatesFromParent(parentPayRates) {
  if (!parentPayRates || parentPayRates.length === 0) {
    return [];
  }

  return parentPayRates.map(pr => ({
    rateId: pr.rateId,
    name: pr.name,
    default: pr.default,
    enabled: pr.enabled,
    lottos: pr.lottos ? pr.lottos.map(l => ({
      lottoId: l.lottoId,
      enabled: l.enabled,
      rate: l.rate,
      commission: l.commission
    })) : []
  }));
}

// ฟังก์ชันสำหรับตรวจสอบและแก้ไข user
async function fixUserRates(user, users) {
  const issues = [];

  // ตรวจสอบ shareRates
  const hasShareRates = user.shareRates && user.shareRates.length > 0;
  if (!hasShareRates) {
    issues.push('❌ ไม่มี shareRates');
  }

  // ตรวจสอบ payRates
  const hasPayRates = user.payRates && user.payRates.length > 0;
  if (!hasPayRates) {
    issues.push('❌ ไม่มี payRates');
  }

  // ถ้าไม่มีปัญหา ให้ข้าม
  if (issues.length === 0) {
    return { fixed: false, issues: [] };
  }

  // หา parent
  let parent = null;
  if (user.parent) {
    parent = users.find(u => u._id.toString() === user.parent.toString());
  }

  // ถ้าไม่มี parent หรือ parent ไม่มีข้อมูล ให้ข้าม
  if (!parent) {
    return { fixed: false, issues: ['⚠️ ไม่มี parent หรือ parent ไม่มีข้อมูล'] };
  }

  const updateData = {};
  const fixedIssues = [];

  // แก้ไข shareRates
  if (!hasShareRates && parent.shareRates && parent.shareRates.length > 0) {
    updateData.shareRates = copyShareRatesFromParent(parent.shareRates);
    fixedIssues.push('✅ เพิ่ม shareRates จาก parent');
  }

  // แก้ไข payRates
  if (!hasPayRates && parent.payRates && parent.payRates.length > 0) {
    updateData.payRates = copyPayRatesFromParent(parent.payRates);
    fixedIssues.push('✅ เพิ่ม payRates จาก parent');
  }

  // อัปเดตข้อมูลถ้ามีการเปลี่ยนแปลง
  if (Object.keys(updateData).length > 0) {
    try {
      await User.findByIdAndUpdate(user._id, updateData);
      return { fixed: true, issues: fixedIssues };
    } catch (error) {
      return { fixed: false, issues: [`❌ เกิดข้อผิดพลาดในการอัปเดต: ${error.message}`] };
    }
  }

  return { fixed: false, issues: ['⚠️ ไม่สามารถแก้ไขได้ - parent ไม่มีข้อมูลที่จำเป็น'] };
}

// ฟังก์ชันหลัก
async function fixUserRatesData() {
  try {
    console.log('🔧 เริ่มปรับปรุงข้อมูล Rates ของ Users...\n');

    // เชื่อมต่อฐานข้อมูล
    await mongoose.connect(
      "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
      { 'dbName': 'mglotto' }
    );
    console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');

    // ดึงข้อมูล users ทั้งหมด
    const users = await User.find({}).lean();
    console.log(`📥 ดึงข้อมูล users สำเร็จ: ${users.length} รายการ`);

    if (users.length === 0) {
      console.log('❌ ไม่พบข้อมูล users ในระบบ');
      return;
    }

    // แยก admin ออก
    const admins = users.filter(u => u.type === 'admin');
    const nonAdmins = users.filter(u => u.type !== 'admin');

    console.log(`👑 Admin: ${admins.length} users (ข้าม)`);
    console.log(`👥 Non-Admin: ${nonAdmins.length} users (ตรวจสอบ)\n`);

    let totalFixed = 0;
    let totalSkipped = 0;
    let totalErrors = 0;

    // ตรวจสอบและแก้ไข users ที่ไม่ใช่ admin
    for (const user of nonAdmins) {
      const statusIcon = user.status === 'active' ? '🟢' : '🔴';
      const typeIcon = user.type === 'agent' ? '👤' : '👥';

      console.log(`🔍 ตรวจสอบ ${statusIcon} ${typeIcon} ${user.username} (${user.type}):`);

      const result = await fixUserRates(user, users);

      if (result.fixed) {
        totalFixed++;
        console.log(`   ✅ แก้ไขสำเร็จ:`);
        result.issues.forEach(issue => console.log(`      ${issue}`));
      } else if (result.issues.length > 0) {
        if (result.issues[0].includes('❌')) {
          totalErrors++;
        } else {
          totalSkipped++;
        }
        console.log(`   ⚠️ ข้าม:`);
        result.issues.forEach(issue => console.log(`      ${issue}`));
      } else {
        totalSkipped++;
        console.log(`   ✅ ไม่มีปัญหา`);
      }
      console.log('');
    }

    // สรุปผล
    console.log('📊 สรุปผลการปรับปรุง:');
    console.log('='.repeat(50));
    console.log(`✅ แก้ไขสำเร็จ: ${totalFixed} users`);
    console.log(`⚠️ ข้าม: ${totalSkipped} users`);
    console.log(`❌ เกิดข้อผิดพลาด: ${totalErrors} users`);
    console.log(`👑 Admin (ข้าม): ${admins.length} users`);
    console.log('='.repeat(50));

    if (totalFixed > 0) {
      console.log('\n🎉 การปรับปรุงเสร็จสิ้น! ข้อมูล rates ถูกคัดลอกจาก parent แล้ว');
    } else {
      console.log('\nℹ️ ไม่มีข้อมูลที่ต้องปรับปรุง');
    }

  } catch (error) {
    console.error('❌ เกิดข้อผิดพลาด:', error.message);
  } finally {
    // ปิดการเชื่อมต่อฐานข้อมูล
    await mongoose.disconnect();
    console.log('\n🔌 ปิดการเชื่อมต่อฐานข้อมูล');
  }
}

// ฟังก์ชันสำหรับแสดง preview (ไม่แก้ไขจริง)
async function previewUserRatesFix() {
  try {
    console.log('👀 Preview การปรับปรุงข้อมูล Rates ของ Users...\n');

    // เชื่อมต่อฐานข้อมูล
    await mongoose.connect(
      "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
      { 'dbName': 'mglotto' }
    );
    console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');

    // ดึงข้อมูล users ทั้งหมด
    const users = await User.find({}).lean();
    console.log(`📥 ดึงข้อมูล users สำเร็จ: ${users.length} รายการ`);

    if (users.length === 0) {
      console.log('❌ ไม่พบข้อมูล users ในระบบ');
      return;
    }

    // แยก admin ออก
    const admins = users.filter(u => u.type === 'admin');
    const nonAdmins = users.filter(u => u.type !== 'admin');

    console.log(`👑 Admin: ${admins.length} users (ข้าม)`);
    console.log(`👥 Non-Admin: ${nonAdmins.length} users (ตรวจสอบ)\n`);

    let totalToFix = 0;
    let totalSkipped = 0;

    // ตรวจสอบ users ที่ไม่ใช่ admin
    for (const user of nonAdmins) {
      const statusIcon = user.status === 'active' ? '🟢' : '🔴';
      const typeIcon = user.type === 'agent' ? '👤' : '👥';

      const hasShareRates = user.shareRates && user.shareRates.length > 0;
      const hasPayRates = user.payRates && user.payRates.length > 0;

      if (!hasShareRates || !hasPayRates) {
        totalToFix++;
        console.log(`🔍 ${statusIcon} ${typeIcon} ${user.username} (${user.type}):`);

        const issues = [];
        if (!hasShareRates) issues.push('❌ ไม่มี shareRates');
        if (!hasPayRates) issues.push('❌ ไม่มี payRates');

        issues.forEach(issue => console.log(`   ${issue}`));

        // ตรวจสอบ parent
        if (user.parent) {
          const parent = users.find(u => u._id.toString() === user.parent.toString());
          if (parent) {
            const parentHasShareRates = parent.shareRates && parent.shareRates.length > 0;
            const parentHasPayRates = parent.payRates && parent.payRates.length > 0;

            console.log(`   👤 Parent: ${parent.username} (${parent.type})`);
            console.log(`      📊 ShareRates: ${parentHasShareRates ? '✅' : '❌'}`);
            console.log(`      💰 PayRates: ${parentHasPayRates ? '✅' : '❌'}`);

            if ((!hasShareRates && parentHasShareRates) || (!hasPayRates && parentHasPayRates)) {
              console.log(`   ✅ จะคัดลอกข้อมูลจาก parent`);
            } else {
              console.log(`   ⚠️ parent ไม่มีข้อมูลที่จำเป็น`);
            }
          } else {
            console.log(`   ⚠️ ไม่พบ parent`);
          }
        } else {
          console.log(`   ⚠️ ไม่มี parent`);
        }
        console.log('');
      } else {
        totalSkipped++;
      }
    }

    // สรุปผล
    console.log('📊 สรุปผลการตรวจสอบ:');
    console.log('='.repeat(50));
    console.log(`🔧 ต้องแก้ไข: ${totalToFix} users`);
    console.log(`✅ ไม่ต้องแก้ไข: ${totalSkipped} users`);
    console.log(`👑 Admin (ข้าม): ${admins.length} users`);
    console.log('='.repeat(50));

    if (totalToFix > 0) {
      console.log('\n💡 ใช้คำสั่ง "node fix_user_rates.js --fix" เพื่อแก้ไขจริง');
    } else {
      console.log('\nℹ️ ไม่มีข้อมูลที่ต้องแก้ไข');
    }

  } catch (error) {
    console.error('❌ เกิดข้อผิดพลาด:', error.message);
  } finally {
    // ปิดการเชื่อมต่อฐานข้อมูล
    await mongoose.disconnect();
    console.log('\n🔌 ปิดการเชื่อมต่อฐานข้อมูล');
  }
}

// ฟังก์ชันสำหรับแสดง help
function showHelp() {
  console.log('\n📖 วิธีใช้งาน:');
  console.log('='.repeat(60));
  console.log('node fix_user_rates.js [options]');
  console.log('');
  console.log('ตัวเลือก:');
  console.log('  --preview     แสดง preview การแก้ไข (ค่าเริ่มต้น)');
  console.log('  --fix         แก้ไขข้อมูลจริง');
  console.log('  --help        แสดงความช่วยเหลือ');
  console.log('');
  console.log('ตัวอย่าง:');
  console.log('  node fix_user_rates.js --preview');
  console.log('  node fix_user_rates.js --fix');
  console.log('');
  console.log('เงื่อนไขการแก้ไข:');
  console.log('  1. Admin จะไม่ถูกแก้ไข');
  console.log('  2. ใช้ข้อมูลจาก parent ของ user นั้น');
  console.log('  3. คัดลอก shareRates และ payRates จาก parent');
  console.log('='.repeat(60));
}

// รัน script
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.includes('--help')) {
    showHelp();
    process.exit(0);
  }

  if (args.includes('--fix')) {
    fixUserRatesData();
  } else {
    // ค่าเริ่มต้นคือ preview
    previewUserRatesFix();
  }
}

module.exports = {
  fixUserRatesData,
  previewUserRatesFix,
  copyShareRatesFromParent,
  copyPayRatesFromParent
}; 