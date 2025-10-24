const mongoose = require('mongoose');
const User = require('./models/User');

// ฟังก์ชันสำหรับสร้าง ASCII tree diagram ที่สวยงาม
function createAsciiTree(users, rootId = null, level = 0, prefix = '') {
  let tree = '';

  // หา root users
  const rootUsers = rootId
    ? users.filter(u => u._id.toString() === rootId)
    : users.filter(u => !u.parent || u.type === 'admin');

  if (rootUsers.length === 0) {
    return 'ไม่พบข้อมูล users\n';
  }

  for (let i = 0; i < rootUsers.length; i++) {
    const user = rootUsers[i];
    const isLast = i === rootUsers.length - 1;
    const currentPrefix = prefix + (isLast ? '└── ' : '├── ');

    // สร้าง icon และข้อมูล user
    const statusIcon = user.status === 'active' ? '🟢' : '🔴';
    const typeIcon = user.type === 'admin' ? '👑' : user.type === 'agent' ? '👤' : '👥';
    const creditIcon = user.totalCredit > 0 ? '💰' : '💸';

    tree += `${prefix}${currentPrefix}${statusIcon} ${typeIcon} ${user.username}\n`;
    tree += `${prefix}${isLast ? '    ' : '│   '}   📝 ${user.name?.th || user.name?.en || 'N/A'}\n`;
    tree += `${prefix}${isLast ? '    ' : '│   '}   ${creditIcon} Credit: ${user.totalCredit || 0}\n`;
    tree += `${prefix}${isLast ? '    ' : '│   '}   📊 Type: ${user.type}\n`;

    // หา children
    const children = users.filter(u => u.parent && u.parent.toString() === user._id.toString());
    if (children.length > 0) {
      tree += `${prefix}${isLast ? '    ' : '│   '}   📋 Downline (${children.length})\n`;
      tree += createAsciiTree(children, null, level + 1, prefix + (isLast ? '    ' : '│   '));
    }
  }

  return tree;
}

// ฟังก์ชันสำหรับแสดงสถิติแบบละเอียด
function showDetailedStats(users) {
  const stats = {
    total: users.length,
    byType: {
      admin: users.filter(u => u.type === 'admin'),
      agent: users.filter(u => u.type === 'agent'),
      member: users.filter(u => u.type === 'member')
    },
    byStatus: {
      active: users.filter(u => u.status === 'active'),
      inactive: users.filter(u => u.status === 'inactive')
    },
    byParent: {
      withParent: users.filter(u => u.parent),
      withoutParent: users.filter(u => !u.parent)
    }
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

  // คำนวณเครดิตรวม
  const totalCredit = users.reduce((sum, user) => sum + (user.totalCredit || 0), 0);
  const avgCredit = totalCredit / users.length;

  console.log('\n📊 สถิติเครือข่ายแบบละเอียด:');
  console.log('='.repeat(60));
  console.log(`👥 รวมทั้งหมด: ${stats.total} users`);
  console.log(`💰 เครดิตรวม: ${totalCredit.toLocaleString()}`);
  console.log(`📈 เครดิตเฉลี่ย: ${avgCredit.toFixed(2)}`);
  console.log('');

  // แสดงตามประเภท
  console.log('📋 แยกตามประเภท:');
  console.log(`   👑 Admin: ${stats.byType.admin.length} users`);
  console.log(`   👤 Agent: ${stats.byType.agent.length} users`);
  console.log(`   👥 Member: ${stats.byType.member.length} users`);
  console.log('');

  // แสดงตามสถานะ
  console.log('📊 แยกตามสถานะ:');
  console.log(`   🟢 Active: ${stats.byStatus.active.length} users`);
  console.log(`   🔴 Inactive: ${stats.byStatus.inactive.length} users`);
  console.log('');

  // แสดงตาม parent
  console.log('🔗 แยกตาม Parent:');
  console.log(`   🔗 มี Parent: ${stats.byParent.withParent.length} users`);
  console.log(`   🔗 ไม่มี Parent: ${stats.byParent.withoutParent.length} users`);
  console.log('');

  // แสดงสถิติ rates
  console.log('📊 สถิติ Rates:');
  console.log(`   📈 มี ShareRates: ${usersWithShareRates} users`);
  console.log(`   💰 มี PayRates: ${usersWithPayRates} users`);
  console.log(`   ✅ ShareRates Enabled: ${usersWithEnabledShareRates} users`);
  console.log(`   ✅ PayRates Enabled: ${usersWithEnabledPayRates} users`);
  console.log('='.repeat(60));
}

// ฟังก์ชันสำหรับแสดงเครือข่ายของ admin เฉพาะ
function showAdminNetwork(users) {
  const admins = users.filter(u => u.type === 'admin');

  if (admins.length === 0) {
    console.log('\n❌ ไม่พบ admin ในระบบ');
    return;
  }

  console.log('\n👑 เครือข่าย Admin:');
  console.log('='.repeat(60));

  for (const admin of admins) {
    console.log(`\n👑 Admin: ${admin.username}`);
    console.log(`   📝 ชื่อ: ${admin.name?.th || admin.name?.en || 'N/A'}`);
    console.log(`   💰 Credit: ${admin.totalCredit || 0}`);
    console.log(`   📊 Status: ${admin.status}`);
    console.log(`   🆔 ID: ${admin._id}`);

    // หา direct downline
    const directDownline = users.filter(u => u.parent && u.parent.toString() === admin._id.toString());
    console.log(`   📋 Direct Downline: ${directDownline.length} users`);

    if (directDownline.length > 0) {
      console.log('   ├─ Direct Downline:');
      for (const downline of directDownline) {
        const statusIcon = downline.status === 'active' ? '🟢' : '🔴';
        const typeIcon = downline.type === 'agent' ? '👤' : '👥';

        console.log(`   │  ├─ ${statusIcon} ${typeIcon} ${downline.username}`);
        console.log(`   │  │  📝 ${downline.name?.th || downline.name?.en || 'N/A'}`);
        console.log(`   │  │  💰 Credit: ${downline.totalCredit || 0}`);
        console.log(`   │  │  📊 Type: ${downline.type}`);

        // หา sub-downline
        const subDownline = users.filter(u => u.parent && u.parent.toString() === downline._id.toString());
        if (subDownline.length > 0) {
          console.log(`   │  │  📋 Sub-downline: ${subDownline.length} users`);
          for (const sub of subDownline) {
            const subStatusIcon = sub.status === 'active' ? '🟢' : '🔴';
            const subTypeIcon = sub.type === 'agent' ? '👤' : '👥';

            console.log(`   │  │  ├─ ${subStatusIcon} ${subTypeIcon} ${sub.username}`);
            console.log(`   │  │  │  💰 Credit: ${sub.totalCredit || 0}`);
          }
        }
      }
    }
  }
}

// ฟังก์ชันสำหรับแสดง users ที่มีปัญหา
function showProblematicUsers(users) {
  console.log('\n⚠️  Users ที่มีปัญหา:');
  console.log('='.repeat(60));

  // Users ที่ไม่มี parent และไม่ใช่ admin
  const orphanedUsers = users.filter(u => !u.parent && u.type !== 'admin');
  if (orphanedUsers.length > 0) {
    console.log('\n🔗 Users ที่ไม่มี Parent (Orphaned):');
    for (const orphan of orphanedUsers) {
      const statusIcon = orphan.status === 'active' ? '🟢' : '🔴';
      const typeIcon = orphan.type === 'agent' ? '👤' : '👥';

      console.log(`   ${statusIcon} ${typeIcon} ${orphan.username} (${orphan.type})`);
    }
  }

  // Users ที่ inactive
  const inactiveUsers = users.filter(u => u.status === 'inactive');
  if (inactiveUsers.length > 0) {
    console.log('\n🔴 Users ที่ Inactive:');
    for (const inactive of inactiveUsers) {
      const typeIcon = inactive.type === 'admin' ? '👑' : inactive.type === 'agent' ? '👤' : '👥';
      console.log(`   ${typeIcon} ${inactive.username} (${inactive.type})`);
    }
  }

  // Users ที่ไม่มีเครดิต
  const noCreditUsers = users.filter(u => !u.totalCredit || u.totalCredit === 0);
  if (noCreditUsers.length > 0) {
    console.log('\n💸 Users ที่ไม่มีเครดิต:');
    for (const noCredit of noCreditUsers) {
      const statusIcon = noCredit.status === 'active' ? '🟢' : '🔴';
      const typeIcon = noCredit.type === 'admin' ? '👑' : noCredit.type === 'agent' ? '👤' : '👥';

      console.log(`   ${statusIcon} ${typeIcon} ${noCredit.username} (${noCredit.type})`);
    }
  }
}

// ฟังก์ชันสำหรับตรวจสอบ rates และ settings
function checkRatesAndSettings(users) {
  console.log('\n🔍 ตรวจสอบ Rates และ Settings:');
  console.log('='.repeat(60));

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

// ฟังก์ชันหลัก
async function checkUserNetworkAdvanced(options = {}) {
  const {
    showStats = true,
    showTree = true,
    showAdmin = true,
    showProblems = true,
    showAsciiTree = false
  } = options;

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
    if (showStats) {
      showDetailedStats(users);
    }

    // แสดง tree diagram
    if (showTree) {
      console.log('\n🌳 โครงสร้างเครือข่าย:');
      console.log('='.repeat(60));

      if (showAsciiTree) {
        const asciiTree = createAsciiTree(users);
        console.log(asciiTree);
      } else {
        // ใช้ tree diagram แบบเดิม
        const { createTreeDiagram } = require('./check_user_network');
        const diagram = createTreeDiagram(users);
        console.log(diagram);
      }
    }

    // แสดง admin network
    if (showAdmin) {
      showAdminNetwork(users);
    }

    // แสดง users ที่มีปัญหา
    if (showProblems) {
      showProblematicUsers(users);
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

// ฟังก์ชันสำหรับแสดง help
function showHelp() {
  console.log('\n📖 วิธีใช้งาน:');
  console.log('='.repeat(60));
  console.log('node check_user_network_advanced.js [options]');
  console.log('');
  console.log('ตัวเลือก:');
  console.log('  --stats        แสดงสถิติ (ค่าเริ่มต้น: true)');
  console.log('  --tree         แสดง tree diagram (ค่าเริ่มต้น: true)');
  console.log('  --admin        แสดง admin network (ค่าเริ่มต้น: true)');
  console.log('  --problems     แสดง users ที่มีปัญหา (ค่าเริ่มต้น: true)');
  console.log('  --ascii        ใช้ ASCII tree แทน tree diagram ปกติ');
  console.log('  --help         แสดงความช่วยเหลือ');
  console.log('');
  console.log('ตัวอย่าง:');
  console.log('  node check_user_network_advanced.js --ascii');
  console.log('  node check_user_network_advanced.js --stats --admin');
  console.log('='.repeat(60));
}

// รัน script
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.includes('--help')) {
    showHelp();
    process.exit(0);
  }

  const options = {
    showStats: !args.includes('--no-stats'),
    showTree: !args.includes('--no-tree'),
    showAdmin: !args.includes('--no-admin'),
    showProblems: !args.includes('--no-problems'),
    showAsciiTree: args.includes('--ascii')
  };

  checkUserNetworkAdvanced(options);
}

module.exports = {
  checkUserNetworkAdvanced,
  createAsciiTree,
  showDetailedStats,
  showAdminNetwork,
  showProblematicUsers
}; 