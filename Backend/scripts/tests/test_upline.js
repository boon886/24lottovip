const mongoose = require('mongoose');
const connectDB = require('./config/database');
const User = require('./models/User');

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

// ฟังก์ชัน getUpline (คัดลอกมาจาก betController.js)
async function getUpline(idu, idl) {
  const start = Date.now();
  console.log("================================================");
  console.log(`�� เริ่มต้น getUpline สำหรับ user: ${idu}, lottery: ${idl}`);

  try {
    const upline = [];

    // Optimize: ใช้ projection และ lean() เพื่อลด memory usage
    const { result: LD, duration: findUserDuration } = await measureTime('ค้นหาข้อมูลผู้ใช้', async () => {
      return await User.findById(idu)
        .select('_id username name type totalCredit status parent shareRates payRates')
        .lean();
    });

    var a = 0;
    if (LD !== null) {
      var parent = LD.parent;
      var SRT = LD.shareRates || [];
      var SR = [];
      var PRT = LD.payRates || [];
      var PR = [];
      var CM = [];

      await measureTime('ประมวลผล shareRates', async () => {
        for (let i = 0; i < SRT.length; i++) {
          if (SRT[i].lottoId == idl) {
            SR = SRT[i];
            break;
          }
        }

        if (SR.length != 0) {
          SR["keep_rate"] = 0;
          SR["receive_rate"] = 0;
        }
      });

      await measureTime('ประมวลผล payRates', async () => {
        let y = false;
        for (let i = 0; i < PRT.length; i++) {
          if (PRT[i].name.th == "บาทละ 95") {
            var lt = PRT[i].lottos;
            for (let j = 0; j < lt.length; j++) {
              if (lt[j].lottoId == idl) {
                PR = lt[j].rate;
                CM = lt[j].commission;
                break;
                y = true;
              }
            }
          }
          if (y) break;
        }
      });

      // Debug: ตรวจสอบข้อมูล payRates
      console.log(`🔍 Debug payRates สำหรับ user ${LD.username}:`, {
        payRates: PR,
        payRatesType: typeof PR,
        isArray: Array.isArray(PR),
        length: Array.isArray(PR) ? PR.length : 'N/A'
      });
      
      upline.push({
        order: a,
        id: LD._id,
        username: LD.username,
        name: LD.name,
        type: LD.type,
        totalCredit: LD.totalCredit,
        status: LD.status,
        shareRates: SR,
        payRates: PR,
        commission: CM,
        keep: 0
      });
      a++;

      await measureTime('ค้นหา upline chain', async () => {
        var t = true;
        do {
          if (!parent) {
            t = false;
            break;
          }

          // Optimize: ใช้ projection และ lean() สำหรับ parent queries
          const { result: up, duration: findParentDuration } = await measureTime(`ค้นหาพ่อแม่ลำดับที่ ${a}`, async () => {
            return await User.findById(parent)
              .select('_id username name type totalCredit status parent shareRates payRates')
              .lean();
          });

          if (!up) {
            t = false;
            break;
          }

          var ids = up._id;
          var type = up.type;
          var SRT = up.shareRates || [];
          var SR = [];
          var PRTs = LD.payRates || [];
          var PR = [];
          var CM = 0;

          for (let i = 0; i < SRT.length; i++) {
            if (SRT[i].lottoId == idl) {
              SR = SRT[i];
              break;
            }
          }

          for (let i = 0; i < PRTs.length; i++) {

            // Debug: ตรวจสอบโครงสร้างข้อมูล PRTs
            console.log(`🔍 Debug PRTs[${i}]:`, {
              hasPayRate: !!PRTs[i].payRate,
              payRate: PRTs[i].payRate,
              payRateType: typeof PRTs[i].payRate
            });

            // ตรวจสอบว่า payRate มี rateid ที่ตรงกับที่ต้องการ
            if (PRTs[i].rateId && PRTs[i].rateId.toString() === "679732163f9766b88b3aaacd") {
              // console.log(`✅ พบ payRate ที่ตรงกับ rateid: ${PRTs[i].payRate.rateId}`);
              var lt = PRTs[i].lottos;
              for (let j = 0; j < lt.length; j++) {
                if (lt[j].lottoId == idl) {
                  PR = lt[j].rate;
                  CM = lt[j].commission;
                  console.log(`✅ พบ lottery ที่ตรงกัน: ${lt[j].lottoId}, rate: ${PR}, commission: ${CM}`);
                  break;
                }
              }
            }
          }

          upline.push({
            order: a,
            id: up._id,
            username: up.username,
            name: up.name,
            type: up.type,
            totalCredit: up.totalCredit,
            status: up.status,
            shareRates: SR,
            payRates: PR,
            commission: CM,
            keep: 0
          });
          a++;

          parent = up.parent;
          if (parent == null || parent == undefined) {
            t = false;
          }
        } while (t);
      });
    }

    const totalDuration = Date.now() - start;
    console.log(`✅ getUpline เสร็จสิ้น: ${totalDuration}ms (พบ upline ${upline.length} คน)`);
    console.log("================================================");

    return upline;
  } catch (error) {
    const totalDuration = Date.now() - start;
    console.error(`❌ getUpline error (${totalDuration}ms):`, error);
    throw error;
  }
}

// ฟังก์ชันหลักสำหรับทดสอบ
async function testUpline() {
  const userId = '684839a91d5da43b957bf18d';
  
  try {
    console.log('🚀 เริ่มต้นทดสอบ upline...');
    console.log(`👤 User ID: ${userId}`);
    
    // เชื่อมต่อฐานข้อมูล
    await connectDB();
    console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');
    
    // ตรวจสอบว่า user มีอยู่จริงหรือไม่
    const user = await User.findById(userId);
    if (!user) {
      console.log('❌ ไม่พบผู้ใช้งานในระบบ');
      return;
    }
    
    console.log('✅ พบผู้ใช้งาน:', {
      username: user.username,
      name: user.name,
      type: user.type,
      parent: user.parent
    });
    
    // ใช้ lottery ID ตัวอย่าง (คุณสามารถเปลี่ยนเป็น lottery ID จริงได้)
    const lotteryId = '507f1f77bcf86cd799439012'; // ตัวอย่าง lottery ID
    
    console.log(`🎯 Lottery ID: ${lotteryId}`);
    
    // เรียกใช้ฟังก์ชัน getUpline
    const upline = await getUpline(userId, lotteryId);
    
    // แสดงผลลัพธ์
    console.log('\n📊 ผลลัพธ์ Upline:');
    console.log('==============================================');
    
    if (upline.length === 0) {
      console.log('❌ ไม่พบ upline');
    } else {
      upline.forEach((up, index) => {
        console.log(`\n${index + 1}. ${up.username} (${up.name})`);
        console.log(`   - Order: ${up.order}`);
        console.log(`   - Type: ${up.type}`);
        console.log(`   - Status: ${up.status}`);
        console.log(`   - Total Credit: ${up.totalCredit}`);
        console.log(`   - Pay Rates: ${JSON.stringify(up.payRates)}`);
        console.log(`   - Commission: ${up.commission}`);
        console.log(`   - Share Rates: ${JSON.stringify(up.shareRates)}`);
      });
    }
    
    console.log('\n✅ ทดสอบเสร็จสิ้น');
    
  } catch (error) {
    console.error('❌ เกิดข้อผิดพลาด:', error);
  } finally {
    // ปิดการเชื่อมต่อฐานข้อมูล
    await mongoose.connection.close();
    console.log('�� ปิดการเชื่อมต่อฐานข้อมูล');
  }
}

// เรียกใช้ฟังก์ชันทดสอบ
testUpline(); 