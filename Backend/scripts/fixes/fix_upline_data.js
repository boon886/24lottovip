const mongoose = require('mongoose');
const connectDB = require('../../config/database');
const User = require('../../models/User');
const PayRate = require('../../models/PayRate');
const Lottery = require('../../models/Lottery');

// ฟังก์ชันวัดเวลา
const measureTime = async (name, fn) => {
  const start = Date.now();
  try {
    const result = await fn();
    const duration = Date.now() - start;
    console.log(`⏱️ ${name}: ${duration}ms`);
    return { result, duration };
  } catch (error) {
    const duration = Date.now() - start;
    console.log(`⏱️ ${name} (ERROR): ${duration}ms`);
    throw error;
  }
};

// ฟังก์ชันดึงข้อมูล PayRate เริ่มต้น
async function getDefaultPayRate() {
  console.log('🔍 ค้นหา PayRate เริ่มต้น...');

  // ค้นหา PayRate ที่มี default: true
  const defaultPayRate = await PayRate.findOne({ default: true });

  if (defaultPayRate) {
    console.log(`✅ พบ PayRate เริ่มต้น: ${defaultPayRate.name.th}`);
    return defaultPayRate;
  }

  // ถ้าไม่มี default ให้ใช้ PayRate แรก
  const firstPayRate = await PayRate.findOne({ enabled: true });

  if (firstPayRate) {
    console.log(`✅ ใช้ PayRate แรก: ${firstPayRate.name.th}`);
    return firstPayRate;
  }

  throw new Error('ไม่พบ PayRate ในระบบ');
}

// ฟังก์ชันดึงข้อมูล Lottery ทั้งหมด
async function getAllLotteries() {
  console.log('🔍 ดึงข้อมูล Lottery ทั้งหมด...');

  const lotteries = await Lottery.find({}).lean();
  console.log(`✅ พบ Lottery ${lotteries.length} รายการ`);

  return lotteries;
}

// ฟังก์ชันสร้าง ShareRate เริ่มต้น
function createDefaultShareRate(lotteryId) {
  return {
    lottoId: lotteryId,
    enabled: true,
    receive_rate: 100, // รับ 100%
    keep_rate: 0,      // เก็บ 0%
    downline_rate: 0   // ให้ downline 0%
  };
}

// ฟังก์ชันสร้าง PayRate สำหรับ user
function createUserPayRate(payRate, lotteryId) {
  // ค้นหา lottery ใน payRate
  const lotteryData = payRate.lottos.find(lotto =>
    lotto.lottoId.toString() === lotteryId.toString()
  );

  if (!lotteryData) {
    console.log(`⚠️ ไม่พบข้อมูล lottery ${lotteryId} ใน PayRate`);
    return null;
  }

  return {
    rateId: payRate._id,
    name: payRate.name,
    default: payRate.default,
    enabled: payRate.enabled,
    lottos: [lotteryData]
  };
}

// ฟังก์ชันตรวจสอบและเพิ่มข้อมูลให้กับ user
async function fixUserData(userId) {
  console.log(`🔧 ตรวจสอบและแก้ไขข้อมูลสำหรับ user: ${userId}`);

  const user = await User.findById(userId);
  if (!user) {
    throw new Error(`ไม่พบ user: ${userId}`);
  }

  console.log(`👤 User: ${user.username} (${user.name})`);

  // ดึงข้อมูลที่จำเป็น
  const [defaultPayRate, lotteries] = await Promise.all([
    getDefaultPayRate(),
    getAllLotteries()
  ]);

  let hasChanges = false;
  const updates = {};

  // ตรวจสอบและเพิ่ม ShareRates
  if (!user.shareRates || user.shareRates.length === 0) {
    console.log('📊 เพิ่ม ShareRates...');
    updates.shareRates = lotteries.map(lottery =>
      createDefaultShareRate(lottery._id)
    );
    hasChanges = true;
  } else {
    console.log(`💾 มี ShareRates อยู่แล้ว: ${user.shareRates.length} รายการ`);
  }

  // ตรวจสอบและเพิ่ม PayRates
  if (!user.payRates || user.payRates.length === 0) {
    console.log('💰 เพิ่ม PayRates...');
    updates.payRates = lotteries.map(lottery =>
      createUserPayRate(defaultPayRate, lottery._id)
    ).filter(Boolean); // กรอง null values
    hasChanges = true;
  } else {
    console.log(`💰 มี PayRates อยู่แล้ว: ${user.payRates.length} รายการ`);
  }

  // อัปเดตข้อมูลถ้ามีการเปลี่ยนแปลง
  if (hasChanges) {
    console.log('💾 บันทึกการเปลี่ยนแปลง...');
    await User.findByIdAndUpdate(userId, updates);
    console.log('✅ บันทึกสำเร็จ');
  } else {
    console.log('✅ ไม่มีการเปลี่ยนแปลงที่จำเป็น');
  }

  return hasChanges;
}

// ฟังก์ชันแก้ไขข้อมูล upline ทั้งหมด
async function fixUplineData(startUserId) {
  console.log('🚀 เริ่มต้นแก้ไขข้อมูล Upline...');
  console.log(`👤 User เริ่มต้น: ${startUserId}`);

  try {
    const processedUsers = new Set();
    const usersToProcess = [startUserId];
    let totalChanges = 0;

    while (usersToProcess.length > 0) {
      const currentUserId = usersToProcess.shift();

      if (processedUsers.has(currentUserId.toString())) {
        continue;
      }

      processedUsers.add(currentUserId.toString());

      console.log(`\n--- กำลังประมวลผล user: ${currentUserId} ---`);

      // แก้ไขข้อมูล user ปัจจุบัน
      const hasChanges = await fixUserData(currentUserId);
      if (hasChanges) totalChanges++;

      // ค้นหา parent เพื่อเพิ่มเข้าไปในคิว
      const user = await User.findById(currentUserId);
      if (user && user.parent) {
        usersToProcess.push(user.parent);
        console.log(`👆 เพิ่ม parent ${user.parent} เข้าคิว`);
      }
    }

    console.log(`\n🎉 เสร็จสิ้น! ประมวลผล ${processedUsers.size} users, แก้ไข ${totalChanges} users`);

  } catch (error) {
    console.error('❌ เกิดข้อผิดพลาด:', error);
    throw error;
  }
}

// ฟังก์ชันแสดงข้อมูล upline หลังจากแก้ไข
async function showUplineData(userId, lotteryId) {
  console.log(`\n�� แสดงข้อมูล Upline หลังจากแก้ไข...`);
  console.log(`👤 User: ${userId}`);
  console.log(`�� Lottery: ${lotteryId}`);

  const upline = [];
  let currentUserId = userId;

  // ดึงข้อมูล user เริ่มต้น
  let user = await User.findById(currentUserId);
  if (!user) {
    console.log('❌ ไม่พบ user');
    return;
  }

  upline.push({
    order: 0,
    id: user._id,
    username: user.username,
    name: user.name,
    type: user.type,
    status: user.status,
    shareRates: user.shareRates || [],
    payRates: user.payRates || []
  });

  // ค้นหา upline chain
  let order = 1;
  while (user.parent) {
    user = await User.findById(user.parent);
    if (!user) break;

    upline.push({
      order: order,
      id: user._id,
      username: user.username,
      name: user.name,
      type: user.type,
      status: user.status,
      shareRates: user.shareRates || [],
      payRates: user.payRates || []
    });

    order++;
  }

  // แสดงผลลัพธ์
  console.log('\n📋 ผลลัพธ์ Upline:');
  console.log('==============================================');

  upline.forEach((up, index) => {
    console.log(`\n${index + 1}. ${up.username} (${up.name})`);
    console.log(`   - Order: ${up.order}`);
    console.log(`   - Type: ${up.type}`);
    console.log(`   - Status: ${up.status}`);
    console.log(`   - ShareRates: ${up.shareRates.length} รายการ`);
    console.log(`   - PayRates: ${up.payRates.length} รายการ`);

    // แสดง ShareRate สำหรับ lottery ที่ระบุ
    const shareRate = up.shareRates.find(sr => sr.lottoId.toString() === lotteryId);
    if (shareRate) {
      console.log(`   - ShareRate (${lotteryId}):`);
      console.log(`     * Receive: ${shareRate.receive_rate}%`);
      console.log(`     * Keep: ${shareRate.keep_rate}%`);
      console.log(`     * Downline: ${shareRate.downline_rate}%`);
    }

    // แสดง PayRate สำหรับ lottery ที่ระบุ
    const payRate = up.payRates.find(pr =>
      pr.lottos && pr.lottos.some(lotto => lotto.lottoId.toString() === lotteryId)
    );
    if (payRate) {
      const lotteryData = payRate.lottos.find(lotto =>
        lotto.lottoId.toString() === lotteryId
      );
      console.log(`   - PayRate (${lotteryId}):`);
      console.log(`     * Rate: ${JSON.stringify(lotteryData.rate)}`);
      console.log(`     * Commission: ${JSON.stringify(lotteryData.commission)}`);
    }
  });
}

// ฟังก์ชันหลัก
async function main() {
  const userId = '684839a91d5da43b957bf18d';
  const lotteryId = '507f1f77bcf86cd799439012'; // ตัวอย่าง lottery ID

  try {
    console.log('�� เริ่มต้นโปรแกรมแก้ไขข้อมูล Upline...');

    // เชื่อมต่อฐานข้อมูล
    await connectDB();
    console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');

    // แก้ไขข้อมูล upline
    await fixUplineData(userId);

    // แสดงข้อมูลหลังจากแก้ไข
    await showUplineData(userId, lotteryId);

    console.log('\n✅ โปรแกรมเสร็จสิ้น');

  } catch (error) {
    console.error('❌ เกิดข้อผิดพลาด:', error);
  } finally {
    // ปิดการเชื่อมต่อฐานข้อมูล
    await mongoose.connection.close();
    console.log('�� ปิดการเชื่อมต่อฐานข้อมูล');
  }
}

// เรียกใช้ฟังก์ชันหลัก
main(); 