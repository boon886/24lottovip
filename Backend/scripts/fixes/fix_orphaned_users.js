const mongoose = require('mongoose');
const User = require('../../models/User');

// ฟังก์ชันสำหรับสร้าง shareRates เริ่มต้น
function createDefaultShareRates() {
  return [
    {
      lottoId: null, // จะต้องกำหนด lottoId จริง
      enabled: true,
      receive_rate: 100,
      keep_rate: 0,
      downline_rate: 0
    }
  ];
}

// ฟังก์ชันสำหรับสร้าง payRates เริ่มต้น
function createDefaultPayRates() {
  return [
    {
      rateId: null, // จะต้องกำหนด rateId จริง
      name: {
        th: "อัตราจ่ายเริ่มต้น",
        en: "Default Pay Rate"
      },
      default: true,
      enabled: true,
      lottos: [
        {
          lottoId: null, // จะต้องกำหนด lottoId จริง
          enabled: true,
          rate: {
            "4บน": 950,
            "4ล่าง": 950,
            "4โต้ด": 950,
            "3บน": 950,
            "3โต้ด": 950,
            "3ล่าง": 950,
            "2บน": 950,
            "2ล่าง": 950,
            "2โต้ด": 950,
            "วิ่งบน": 950,
            "วิ่งล่าง": 950
          },
          commission: {
            "4บน": 0,
            "4ล่าง": 0,
            "4โต้ด": 0,
            "3บน": 0,
            "3โต้ด": 0,
            "3ล่าง": 0,
            "2บน": 0,
            "2ล่าง": 0,
            "2โต้ด": 0,
            "วิ่งบน": 0,
            "วิ่งล่าง": 0
          }
        }
      ]
    }
  ];
}

// ฟังก์ชันสำหรับแก้ไข orphaned user
async function fixOrphanedUser(user, adminUser) {
  const updateData = {};
  const fixedIssues = [];

  // ตรวจสอบ shareRates
  const hasShareRates = user.shareRates && user.shareRates.length > 0;
  if (!hasShareRates) {
    // ใช้ shareRates จาก admin
    if (adminUser && adminUser.shareRates && adminUser.shareRates.length > 0) {
      updateData.shareRates = adminUser.shareRates.map(sr => ({
        lottoId: sr.lottoId,
        enabled: sr.enabled,
        receive_rate: sr.receive_rate,
        keep_rate: sr.keep_rate,
        downline_rate: sr.downline_rate
      }));
      fixedIssues.push('✅ เพิ่ม shareRates จาก admin');
    } else {
      // ใช้ shareRates เริ่มต้น
      updateData.shareRates = createDefaultShareRates();
      fixedIssues.push('✅ เพิ่ม shareRates เริ่มต้น');
    }
  }

  // ตรวจสอบ payRates
  const hasPayRates = user.payRates && user.payRates.length > 0;
  if (!hasPayRates) {
    // ใช้ payRates จาก admin
    if (adminUser && adminUser.payRates && adminUser.payRates.length > 0) {
      updateData.payRates = adminUser.payRates.map(pr => ({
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
      fixedIssues.push('✅ เพิ่ม payRates จาก admin');
    } else {
      // ใช้ payRates เริ่มต้น
      updateData.payRates = createDefaultPayRates();
      fixedIssues.push('✅ เพิ่ม payRates เริ่มต้น');
    }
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

  return { fixed: false, issues: ['✅ ไม่มีปัญหา'] };
}

// ฟังก์ชันหลัก
async function fixOrphanedUsersData() {
  try {
    console.log('🔧 เริ่มปรับปรุงข้อมูล Orphaned Users...\n');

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

    // หา admin user
    const adminUser = users.find(u => u.type === 'admin');
    if (!adminUser) {
      console.log('❌ ไม่พบ admin user ในระบบ');
      return;
    }

    // หา orphaned users (ไม่มี parent และไม่ใช่ admin)
    const orphanedUsers = users.filter(u => !u.parent && u.type !== 'admin');

    console.log(`👑 Admin: ${adminUser.username} (ใช้เป็นข้อมูลอ้างอิง)`);
    console.log(`👥 Orphaned Users: ${orphanedUsers.length} users\n`);

    if (orphanedUsers.length === 0) {
      console.log('✅ ไม่มี orphaned users ที่ต้องแก้ไข');
      return;
    }

    let totalFixed = 0;
    let totalSkipped = 0;
    let totalErrors = 0;

    // ตรวจสอบและแก้ไข orphaned users
    for (const user of orphanedUsers) {
      const statusIcon = user.status === 'active' ? '🟢' : '🔴';
      const typeIcon = user.type === 'agent' ? '👤' : '👥';

      console.log(`🔍 ตรวจสอบ ${statusIcon} ${typeIcon} ${user.username} (${user.type}):`);

      const result = await fixOrphanedUser(user, adminUser);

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
    console.log(`👑 Admin (อ้างอิง): ${adminUser.username}`);
    console.log('='.repeat(50));

    if (totalFixed > 0) {
      console.log('\n🎉 การปรับปรุงเสร็จสิ้น! ข้อมูล rates ถูกเพิ่มให้ orphaned users แล้ว');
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

// ฟังก์ชันสำหรับแสดง preview
async function previewOrphanedUsersFix() {
  try {
    console.log('👀 Preview การปรับปรุงข้อมูล Orphaned Users...\n');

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

    // หา admin user
    const adminUser = users.find(u => u.type === 'admin');
    if (!adminUser) {
      console.log('❌ ไม่พบ admin user ในระบบ');
      return;
    }

    // หา orphaned users
    const orphanedUsers = users.filter(u => !u.parent && u.type !== 'admin');

    console.log(`👑 Admin: ${adminUser.username} (ใช้เป็นข้อมูลอ้างอิง)`);
    console.log(`👥 Orphaned Users: ${orphanedUsers.length} users\n`);

    if (orphanedUsers.length === 0) {
      console.log('✅ ไม่มี orphaned users ที่ต้องแก้ไข');
      return;
    }

    let totalToFix = 0;
    let totalSkipped = 0;

    // ตรวจสอบ orphaned users
    for (const user of orphanedUsers) {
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

        // ตรวจสอบ admin
        const adminHasShareRates = adminUser.shareRates && adminUser.shareRates.length > 0;
        const adminHasPayRates = adminUser.payRates && adminUser.payRates.length > 0;

        console.log(`   👑 Admin: ${adminUser.username} (${adminUser.type})`);
        console.log(`      📊 ShareRates: ${adminHasShareRates ? '✅' : '❌'}`);
        console.log(`      💰 PayRates: ${adminHasPayRates ? '✅' : '❌'}`);

        if ((!hasShareRates && adminHasShareRates) || (!hasPayRates && adminHasPayRates)) {
          console.log(`   ✅ จะคัดลอกข้อมูลจาก admin`);
        } else {
          console.log(`   ✅ จะใช้ข้อมูลเริ่มต้น`);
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
    console.log(`👑 Admin (อ้างอิง): ${adminUser.username}`);
    console.log('='.repeat(50));

    if (totalToFix > 0) {
      console.log('\n💡 ใช้คำสั่ง "node fix_orphaned_users.js --fix" เพื่อแก้ไขจริง');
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
  console.log('node fix_orphaned_users.js [options]');
  console.log('');
  console.log('ตัวเลือก:');
  console.log('  --preview     แสดง preview การแก้ไข (ค่าเริ่มต้น)');
  console.log('  --fix         แก้ไขข้อมูลจริง');
  console.log('  --help        แสดงความช่วยเหลือ');
  console.log('');
  console.log('ตัวอย่าง:');
  console.log('  node fix_orphaned_users.js --preview');
  console.log('  node fix_orphaned_users.js --fix');
  console.log('');
  console.log('เงื่อนไขการแก้ไข:');
  console.log('  1. แก้ไขเฉพาะ users ที่ไม่มี parent (orphaned)');
  console.log('  2. ใช้ข้อมูลจาก admin user เป็นอ้างอิง');
  console.log('  3. ถ้า admin ไม่มีข้อมูล จะใช้ข้อมูลเริ่มต้น');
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
    fixOrphanedUsersData();
  } else {
    // ค่าเริ่มต้นคือ preview
    previewOrphanedUsersFix();
  }
}

module.exports = {
  fixOrphanedUsersData,
  previewOrphanedUsersFix,
  createDefaultShareRates,
  createDefaultPayRates
}; 