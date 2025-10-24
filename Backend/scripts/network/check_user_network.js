const mongoose = require('mongoose');
const User = require('./models/User');

// ฟังก์ชันสำหรับสร้าง tree diagram
function createTreeDiagram(users, rootId = null, level = 0) {
  const indent = '  '.repeat(level);
  let diagram = '';

  // หา root users (admin หรือ users ที่ไม่มี parent)
  const rootUsers = rootId
    ? users.filter(u => u._id.toString() === rootId)
    : users.filter(u => !u.parent || u.type === 'admin');

  if (rootUsers.length === 0) {
    return 'ไม่พบข้อมูล users\n';
  }

  for (const user of rootUsers) {
    const statusIcon = user.status === 'active' ? '🟢' : '🔴';
    const typeIcon = user.type === 'admin' ? '👑' : user.type === 'agent' ? '👤' : '👥';

    diagram += `${indent}${statusIcon} ${typeIcon} ${user.username} (${user.name?.th || user.name?.en || 'N/A'})\n`;
    diagram += `${indent}   💰 Credit: ${user.totalCredit || 0}\n`;
    diagram += `${indent}   📊 Type: ${user.type}\n`;

    // หา children (downline)
    const children = users.filter(u => u.parent && u.parent.toString() === user._id.toString());

    if (children.length > 0) {
      diagram += `${indent}   📋 Downline (${children.length}):\n`;
      for (const child of children) {
        const childStatusIcon = child.status === 'active' ? '🟢' : '🔴';
        const childTypeIcon = child.type === 'agent' ? '👤' : '👥';

        diagram += `${indent}   ├─ ${childStatusIcon} ${childTypeIcon} ${child.username} (${child.name?.th || child.name?.en || 'N/A'})\n`;
        diagram += `${indent}   │  💰 Credit: ${child.totalCredit || 0}\n`;
        diagram += `${indent}   │  📊 Type: ${child.type}\n`;

        // หา grandchildren
        const grandchildren = users.filter(u => u.parent && u.parent.toString() === child._id.toString());
        if (grandchildren.length > 0) {
          diagram += `${indent}   │  📋 Sub-downline (${grandchildren.length}):\n`;
          for (const grandchild of grandchildren) {
            const grandStatusIcon = grandchild.status === 'active' ? '🟢' : '🔴';
            const grandTypeIcon = grandchild.type === 'agent' ? '👤' : '👥';

            diagram += `${indent}   │  ├─ ${grandStatusIcon} ${grandTypeIcon} ${grandchild.username} (${grandchild.name?.th || grandchild.name?.en || 'N/A'})\n`;
            diagram += `${indent}   │  │  💰 Credit: ${grandchild.totalCredit || 0}\n`;
          }
        }
      }
    }

    diagram += '\n';
  }

  return diagram;
}

// ฟังก์ชันสำหรับแสดงสถิติเครือข่าย
function showNetworkStats(users) {
  const stats = {
    total: users.length,
    admin: users.filter(u => u.type === 'admin').length,
    agent: users.filter(u => u.type === 'agent').length,
    member: users.filter(u => u.type === 'member').length,
    active: users.filter(u => u.status === 'active').length,
    inactive: users.filter(u => u.status === 'inactive').length,
    withParent: users.filter(u => u.parent).length,
    withoutParent: users.filter(u => !u.parent).length
  };

  // สถิติ rates
  const usersWithShareRates = users.filter(u => u.shareRates && u.shareRates.length > 0).length;
  const usersWithPayRates = users.filter(u => u.payRates && u.payRates.length > 0).length;
  const usersWithEnabledShareRates = users.filter(u =>
    u.shareRates && u.shareRates.length > 0 && u.shareRates.some(sr => sr.enabled)
  ).length;
  const usersWithEnabledPayRates = users.filter(u =>
    u.payRates && u.payRates.length > 0 && u.payRates.some(pr => pr.enabled)
  ).length;

  console.log('\n📊 สถิติเครือข่าย:');
  console.log('='.repeat(50));
  console.log(`👥 รวมทั้งหมด: ${stats.total} users`);
  console.log(`👑 Admin: ${stats.admin} users`);
  console.log(`👤 Agent: ${stats.agent} users`);
  console.log(`👥 Member: ${stats.member} users`);
  console.log(`🟢 Active: ${stats.active} users`);
  console.log(`🔴 Inactive: ${stats.inactive} users`);
  console.log(`🔗 มี Parent: ${stats.withParent} users`);
  console.log(`🔗 ไม่มี Parent: ${stats.withoutParent} users`);
  console.log('');
  console.log('📊 สถิติ Rates:');
  console.log(`📈 มี ShareRates: ${usersWithShareRates} users`);
  console.log(`💰 มี PayRates: ${usersWithPayRates} users`);
  console.log(`✅ ShareRates Enabled: ${usersWithEnabledShareRates} users`);
  console.log(`✅ PayRates Enabled: ${usersWithEnabledPayRates} users`);
  console.log('='.repeat(50));
}

// ฟังก์ชันหลัก
async function checkUserNetwork() {
  try {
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

    // แสดงสถิติ
    showNetworkStats(users);

    // แสดง tree diagram
    console.log('\n🌳 โครงสร้างเครือข่าย:');
    console.log('='.repeat(50));

    const diagram = createTreeDiagram(users);
    console.log(diagram);

    // แสดงเฉพาะ admin network ถ้ามี
    const admins = users.filter(u => u.type === 'admin');
    if (admins.length > 0) {
      console.log('\n👑 เครือข่าย Admin:');
      console.log('='.repeat(50));

      for (const admin of admins) {
        console.log(`\n👑 Admin: ${admin.username} (${admin.name?.th || admin.name?.en || 'N/A'})`);
        console.log(`   💰 Credit: ${admin.totalCredit || 0}`);
        console.log(`   📊 Status: ${admin.status}`);

        // หา direct downline ของ admin
        const directDownline = users.filter(u => u.parent && u.parent.toString() === admin._id.toString());
        console.log(`   📋 Direct Downline: ${directDownline.length} users`);

        if (directDownline.length > 0) {
          for (const downline of directDownline) {
            const statusIcon = downline.status === 'active' ? '🟢' : '🔴';
            const typeIcon = downline.type === 'agent' ? '👤' : '👥';

            console.log(`   ├─ ${statusIcon} ${typeIcon} ${downline.username} (${downline.name?.th || downline.name?.en || 'N/A'})`);
            console.log(`   │  💰 Credit: ${downline.totalCredit || 0}`);
            console.log(`   │  📊 Type: ${downline.type}`);

            // หา sub-downline
            const subDownline = users.filter(u => u.parent && u.parent.toString() === downline._id.toString());
            if (subDownline.length > 0) {
              console.log(`   │  📋 Sub-downline: ${subDownline.length} users`);
              for (const sub of subDownline) {
                const subStatusIcon = sub.status === 'active' ? '🟢' : '🔴';
                const subTypeIcon = sub.type === 'agent' ? '👤' : '👥';

                console.log(`   │  ├─ ${subStatusIcon} ${subTypeIcon} ${sub.username} (${sub.name?.th || sub.name?.en || 'N/A'})`);
                console.log(`   │  │  💰 Credit: ${sub.totalCredit || 0}`);
              }
            }
          }
        }
      }
    }

    // แสดง users ที่ไม่มี parent (orphaned)
    const orphanedUsers = users.filter(u => !u.parent && u.type !== 'admin');
    if (orphanedUsers.length > 0) {
      console.log('\n⚠️  Users ที่ไม่มี Parent (Orphaned):');
      console.log('='.repeat(50));
      for (const orphan of orphanedUsers) {
        const statusIcon = orphan.status === 'active' ? '🟢' : '🔴';
        const typeIcon = orphan.type === 'agent' ? '👤' : '👥';

        console.log(`${statusIcon} ${typeIcon} ${orphan.username} (${orphan.name?.th || orphan.name?.en || 'N/A'}) - ${orphan.type}`);
      }
    }

    // ตรวจสอบ rates และ settings
    checkRatesAndSettings(users);

  } catch (error) {
    console.error('❌ เกิดข้อผิดพลาด:', error.message);
  } finally {
    // ปิดการเชื่อมต่อฐานข้อมูล
    await mongoose.disconnect();
    console.log('\n🔌 ปิดการเชื่อมต่อฐานข้อมูล');
  }
}

// ฟังก์ชันสำหรับตรวจสอบ rates และ settings
function checkRatesAndSettings(users) {
  console.log('\n🔍 ตรวจสอบ Rates และ Settings:');
  console.log('='.repeat(50));

  let totalIssues = 0;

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
    let totalLottos = 0;
    if (hasPayRates) {
      user.payRates.forEach(pr => {
        if (pr.lottos && pr.lottos.length > 0) {
          totalLottos += pr.lottos.length;
          totalEnabledLottos += pr.lottos.filter(l => l.enabled).length;
        }
      });
    }

    // รวบรวมปัญหา
    const issues = [];
    if (!hasShareRates) issues.push('❌ ไม่มี shareRates');
    if (!hasPayRates) issues.push('❌ ไม่มี payRates');
    if (hasShareRates && enabledShareRates === 0) issues.push('⚠️ shareRates ไม่มี enabled');
    if (hasPayRates && enabledPayRates === 0) issues.push('⚠️ payRates ไม่มี enabled');
    if (hasPayRates && totalEnabledLottos === 0) issues.push('⚠️ ไม่มี enabled lottos');

    if (issues.length > 0) {
      totalIssues++;
      console.log(`${statusIcon} ${typeIcon} ${user.username} (${user.type}):`);
      issues.forEach(issue => console.log(`   ${issue}`));

      if (hasShareRates) {
        console.log(`   📊 ShareRates: ${enabledShareRates}/${user.shareRates.length} enabled`);
      }
      if (hasPayRates) {
        console.log(`   💰 PayRates: ${enabledPayRates}/${user.payRates.length} enabled`);
        console.log(`   🎯 Lottos: ${totalEnabledLottos}/${totalLottos} enabled`);
      }
      console.log('');
    }
  }

  if (totalIssues === 0) {
    console.log('✅ ไม่พบปัญหาเกี่ยวกับ rates และ settings');
  } else {
    console.log(`⚠️ พบปัญหาใน ${totalIssues} users`);
  }
}

// รัน script
if (require.main === module) {
  checkUserNetwork();
}

module.exports = { checkUserNetwork, createTreeDiagram, showNetworkStats }; 