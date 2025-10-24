const mongoose = require('mongoose');
const User = require('./models/User');

// ฟังก์ชันสำหรับแสดงเครือข่ายแบบง่าย
async function checkNetworkSimple() {
  try {
    console.log('🔍 กำลังตรวจสอบเครือข่าย Users...\n');

    // เชื่อมต่อฐานข้อมูล
    await mongoose.connect(
      "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
      { 'dbName': 'mglotto' }
    );

    // ดึงข้อมูล users
    const users = await User.find({}).lean();

    if (users.length === 0) {
      console.log('❌ ไม่พบข้อมูล users ในระบบ');
      return;
    }

    console.log(`✅ พบ ${users.length} users ในระบบ\n`);

    // แสดงสถิติพื้นฐาน
    const admins = users.filter(u => u.type === 'admin');
    const agents = users.filter(u => u.type === 'agent');
    const members = users.filter(u => u.type === 'member');
    const activeUsers = users.filter(u => u.status === 'active');

    console.log('📊 สถิติพื้นฐาน:');
    console.log(`   👑 Admin: ${admins.length}`);
    console.log(`   👤 Agent: ${agents.length}`);
    console.log(`   👥 Member: ${members.length}`);
    console.log(`   🟢 Active: ${activeUsers.length}`);
    console.log(`   🔴 Inactive: ${users.length - activeUsers.length}\n`);

    // แสดง admin network
    if (admins.length > 0) {
      console.log('👑 เครือข่าย Admin:');
      console.log('='.repeat(50));

      for (const admin of admins) {
        console.log(`\n👑 ${admin.username} (${admin.name?.th || admin.name?.en || 'N/A'})`);
        console.log(`   💰 Credit: ${admin.totalCredit || 0}`);
        console.log(`   📊 Status: ${admin.status}`);

        // หา direct downline
        const directDownline = users.filter(u => u.parent && u.parent.toString() === admin._id.toString());
        console.log(`   📋 Direct Downline: ${directDownline.length} users`);

        if (directDownline.length > 0) {
          for (const downline of directDownline) {
            const statusIcon = downline.status === 'active' ? '🟢' : '🔴';
            const typeIcon = downline.type === 'agent' ? '👤' : '👥';

            console.log(`   ├─ ${statusIcon} ${typeIcon} ${downline.username}`);
            console.log(`   │  💰 Credit: ${downline.totalCredit || 0}`);

            // หา sub-downline
            const subDownline = users.filter(u => u.parent && u.parent.toString() === downline._id.toString());
            if (subDownline.length > 0) {
              console.log(`   │  📋 Sub-downline: ${subDownline.length} users`);
              for (const sub of subDownline) {
                const subStatusIcon = sub.status === 'active' ? '🟢' : '🔴';
                console.log(`   │  ├─ ${subStatusIcon} ${sub.username} (${sub.totalCredit || 0})`);
              }
            }
          }
        }
      }
    } else {
      console.log('❌ ไม่พบ admin ในระบบ');
    }

    // แสดง users ที่ไม่มี parent
    const orphanedUsers = users.filter(u => !u.parent && u.type !== 'admin');
    if (orphanedUsers.length > 0) {
      console.log('\n⚠️  Users ที่ไม่มี Parent:');
      console.log('='.repeat(50));
      for (const orphan of orphanedUsers) {
        const statusIcon = orphan.status === 'active' ? '🟢' : '🔴';
        const typeIcon = orphan.type === 'agent' ? '👤' : '👥';
        console.log(`${statusIcon} ${typeIcon} ${orphan.username} (${orphan.type})`);
      }
    }

    // ตรวจสอบ payRates, shareRates และ enableLottos
    console.log('\n🔍 ตรวจสอบ Rates และ Settings:');
    console.log('='.repeat(50));

    for (const user of users) {
      const statusIcon = user.status === 'active' ? '🟢' : '🔴';
      const typeIcon = user.type === 'admin' ? '👑' : user.type === 'agent' ? '👤' : '👥';

      // ตรวจสอบ shareRates
      const hasShareRates = user.shareRates && user.shareRates.length > 0;
      const enabledShareRates = hasShareRates ? user.shareRates.filter(sr => sr.enabled).length : 0;

      // ตรวจสอบ payRates
      const hasPayRates = user.payRates && user.payRates.length > 0;
      const enabledPayRates = hasPayRates ? user.payRates.filter(pr => pr.enabled).length : 0;

      // ตรวจสอบ enabled lottos ใน payRates
      let totalEnabledLottos = 0;
      if (hasPayRates) {
        user.payRates.forEach(pr => {
          if (pr.lottos && pr.lottos.length > 0) {
            totalEnabledLottos += pr.lottos.filter(l => l.enabled).length;
          }
        });
      }

      // แสดงเฉพาะ users ที่มีปัญหา
      const issues = [];
      if (!hasShareRates) issues.push('❌ ไม่มี shareRates');
      if (!hasPayRates) issues.push('❌ ไม่มี payRates');
      if (hasShareRates && enabledShareRates === 0) issues.push('⚠️ shareRates ไม่มี enabled');
      if (hasPayRates && enabledPayRates === 0) issues.push('⚠️ payRates ไม่มี enabled');
      if (hasPayRates && totalEnabledLottos === 0) issues.push('⚠️ ไม่มี enabled lottos');

      if (issues.length > 0) {
        console.log(`${statusIcon} ${typeIcon} ${user.username}:`);
        issues.forEach(issue => console.log(`   ${issue}`));

        if (hasShareRates) {
          console.log(`   📊 ShareRates: ${enabledShareRates}/${user.shareRates.length} enabled`);
        }
        if (hasPayRates) {
          console.log(`   💰 PayRates: ${enabledPayRates}/${user.payRates.length} enabled`);
          console.log(`   🎯 Enabled Lottos: ${totalEnabledLottos}`);
        }
        console.log('');
      }
    }

  } catch (error) {
    console.error('❌ เกิดข้อผิดพลาด:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 ปิดการเชื่อมต่อฐานข้อมูล');
  }
}

// รัน script
if (require.main === module) {
  checkNetworkSimple();
}

module.exports = { checkNetworkSimple }; 