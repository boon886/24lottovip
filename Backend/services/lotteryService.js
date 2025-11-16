const mongoose = require('mongoose');
const LotteryPeriod = require('../models/LotteryPeriod');
const LotteryCategory = require('../models/LotteryCategory');
const Lottery = require('../models/Lottery');
const moment = require('moment-timezone');

const lotteryService = {
  // ฟังก์ชันสำหรับดึงข้อมูลหวยจาก ID
  getLotteryById: async (lotteryId) => {
    try {
      console.log("🔍 ค้นหาข้อมูลหวย ID:", lotteryId);

      // ตรวจสอบว่า ID เป็น ObjectId ที่ถูกต้องหรือไม่
      if (!mongoose.Types.ObjectId.isValid(lotteryId)) {
        console.log("❌ ID ไม่ถูกต้อง:", lotteryId);
        return null;
      }

      // ค้นหาใน lotto_periods collection
      const period = await mongoose.connection.db.collection('lotto_periods').findOne({
        _id: new mongoose.Types.ObjectId(lotteryId)
      });

      if (!period) {
        console.log("❌ ไม่พบข้อมูล period ID:", lotteryId);
        return null;
      }

      console.log("✅ พบข้อมูล period:", period.name?.[0]?.th || period.name?.th || "ไม่ระบุชื่อ");

      // ถ้ามี lottoId ให้ดึงข้อมูล lottery จาก lottos collection
      if (period.lottoId) {
        const lottery = await mongoose.connection.db.collection('lottos').findOne({
          _id: new mongoose.Types.ObjectId(period.lottoId)
        });
        if (lottery) {
          console.log("✅ พบข้อมูล lottery:", lottery.name?.th || lottery.name?.en || "ไม่ระบุชื่อ");
          // รวมข้อมูล period และ lottery
          return {
            ...period,
            lottery: lottery
          };
        }
      }

      return period;
    } catch (error) {
      console.error(`❌ ไม่สามารถดึงข้อมูลหวย ID ${lotteryId}:`, error.message);
      return null;
    }
  },

  // อัพเดทสถานะหวยที่หมดเวลาแล้ว
  updateExpiredLotteries: async () => {
    const LDs = await LotteryPeriod.find({ status: "open" });

    for (const e of LDs) {
      const closeAtTimestamp = moment.utc(e.closeAt).valueOf();
      const nowTimestamp = moment.utc().valueOf();
      if (closeAtTimestamp < nowTimestamp) {
        e.status = "closed";
        await e.save();
      }
    }
  },

  // ดึงข้อมูลหวยวันนี้ตาม category
  getTodayLotteriesByCategory: async () => {
    // 1. อัพเดทผลหวยที่เกินเวลา closeAt
    await lotteryService.updateExpiredLotteries();

    // 2. ค้นหาหวยที่ปิดในวันนี้หรือมากกว่า จาก lotto_periods collection
    const today = moment.utc().startOf("day").toDate();
    const todayString = moment().tz('Asia/Bangkok').format('YYYY-MM-DD');
    console.log("=== STEP 2: ค้นหาหวยที่ปิดในวันนี้หรือมากกว่า ===");
    console.log("วันเวลาที่ใช้ค้นหา (UTC):", today);
    console.log("วันที่ปัจจุบัน (Asia/Bangkok):", todayString);

    // ใช้ collection lotto_periods แทน LotteryPeriod model
    // กรองเฉพาะหวยที่: status = 'open', closeAt >= today, และ day_rounds >= วันปัจจุบัน
    const allLotteries = await mongoose.connection.db.collection('lotto_periods').find({
      status: 'open',
      closeAt: { $gte: today },
      day_rounds: { $gte: todayString }
    }).sort({ closeAt: 1 }).toArray();

    console.log("จำนวนหวยที่พบทั้งหมด:", allLotteries.length);

    // 3. ดึงข้อมูล lotto_categories เพื่อจัดกลุ่ม
    console.log("\n=== STEP 3: ดึงข้อมูล lotto_categories ===");
    const lottoCat = await mongoose.connection.db.collection('lotto_categories').find({}).sort({ sortOrder: 1 }).toArray();
    console.log("จำนวน categories ที่พบ:", lottoCat.length);

    // 4. แยกข้อมูลตาม lotto_categories และแปลงเป็น JSON
    console.log("\n=== STEP 4: แยกข้อมูลตาม lotto_categories ===");
    const data = [];

    for (let i = 0; i < lottoCat.length; i++) {
      const category = lottoCat[i];
      console.log(`\n--- ประมวลผล Category ${i + 1}: ${category.name?.th || 'ไม่ระบุ'} ---`);

      if (!category.items || category.items.length === 0) {
        console.log("❌ ไม่มี items ใน category นี้");
        continue;
      }

      console.log(`✅ พบ items ${category.items.length} รายการ`);

      const categoryData = {
        name: category.name?.th || 'ไม่ระบุ',
        lottodialy: []
      };

      // ดึงข้อมูลหวยสำหรับแต่ละ item ใน category
      for (let j = 0; j < category.items.length; j++) {
        const itemId = category.items[j];
        console.log(`\n  ${j + 1}. ID: ${itemId}`);

        // ค้นหาข้อมูลหวยจาก lotto_periods collection ที่ตรงกับ lottoId
        const matchingLotteries = allLotteries.filter(period => {
          const periodLottoId = period.lottoId?.toString();
          const itemIdString = itemId.toString();
          return periodLottoId === itemIdString;
        });

        console.log(`     พบ periods ที่ตรงกัน: ${matchingLotteries.length} รายการ`);

        // ประมวลผลแต่ละ period
        for (const period of matchingLotteries) {
          // แปลง period.name ที่อาจเป็น Array หรือ Object เป็น string
          let lotteryName = 'ไม่ระบุชื่อ';
          if (Array.isArray(period.name) && period.name.length > 0) {
            // ถ้าเป็น Array ให้เอาตัวแรก
            const firstItem = period.name[0];
            if (typeof firstItem === 'object' && firstItem.th) {
              lotteryName = firstItem.th;
            } else if (typeof firstItem === 'string') {
              lotteryName = firstItem;
            }
          } else if (typeof period.name === 'object' && period.name?.th) {
            // ถ้าเป็น Object ธรรมดา
            lotteryName = period.name.th;
          } else if (typeof period.name === 'string') {
            // ถ้าเป็น string ธรรมดา
            lotteryName = period.name;
          }

          // ดึงข้อมูล flag จาก lottos collection
          let lotteryImage = null;
          if (period.lottoId) {
            try {
              const lottery = await mongoose.connection.db.collection('lottos').findOne({
                _id: new mongoose.Types.ObjectId(period.lottoId)
              });
              if (lottery && lottery.flag) {
                lotteryImage = lottery.flag;
              }
            } catch (error) {
              console.log(`       ⚠️ ไม่สามารถดึงข้อมูล lottos สำหรับ ID ${period.lottoId}:`, error.message);
            }
          }

          // ถ้าไม่พบ flag ในฐานข้อมูล ให้ใช้ getLotteryImage เป็น fallback
          if (!lotteryImage) {
            lotteryImage = lotteryService.getLotteryImage(lotteryName);
          }

          // ใช้ข้อมูลจาก period โดยตรงแทนการใช้ detail field
          const lotdetail = {
            _id: period._id,
            lottoId: period.lottoId,
            dmy: lotteryName,
            lottoName: lotteryName,
            open_at: period.openAt,
            close_at: period.closeAt,
            status: period.status,
            img: lotteryImage,
            detail: {
              name: lotteryName,
              type_name: lotteryName,
              open_at: Math.floor(new Date(period.openAt).getTime() / 1000),
              close_at: Math.floor(new Date(period.closeAt).getTime() / 1000)
            }
          };

          categoryData.lottodialy.push(lotdetail);
          console.log(`       ✅ ประมวลผลสำเร็จ: ${lotdetail.lottoName} (${period.status})`);
        }
      }

      console.log(`รวมประมวลผลสำเร็จ: ${categoryData.lottodialy.length} รายการ`);

      // จัดเรียงตาม status และ closeAt
      categoryData.lottodialy.sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === "open" ? -1 : 1;
        }
        return new Date(a.close_at) - new Date(b.close_at);
      });

      // เพิ่มเฉพาะ category ที่มีข้อมูล
      if (categoryData.lottodialy.length > 0) {
        data.push(categoryData);
        console.log(`✅ เพิ่ม category "${category.name?.th}" เข้าในผลลัพธ์ (${categoryData.lottodialy.length} รายการ)`);
      } else {
        console.log(`❌ ไม่มีข้อมูลใน category "${category.name?.th}"`);
      }
    }

    console.log("\n=== สรุปผลลัพธ์ ===");
    console.log("จำนวน categories ที่มีข้อมูล:", data.length);
    console.log("รายละเอียดผลลัพธ์:", data.map(d => ({
      name: d.name,
      count: d.lottodialy.length
    })));

    // จัดเรียงตามลำดับ category ที่กำหนด
    const categoryOrder = [
      'หวยรายวัน',
      'หวยต่างประเทศ',
      'หวยรัฐบาลไทย',
      'หวยหุ้น',
      'หวยหุ้น VIP',
      'หุ้น VIP',
      'หวยแม่โขง'
    ];

    data.sort((a, b) => {
      const indexA = categoryOrder.indexOf(a.name);
      const indexB = categoryOrder.indexOf(b.name);
      const orderA = indexA === -1 ? 999 : indexA;
      const orderB = indexB === -1 ? 999 : indexB;
      return orderA - orderB;
    });

    return data;
  },

  // ดึงรูปภาพหวย
  getLotteryImage: (lottoName) => {
    const imageMap = {
      "แม่โขงทูเดย์": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/01%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B8%97%E0%B8%B9%E0%B9%80%E0%B8%94%E0%B8%A2%E0%B9%8C.jpg",
      "แม่โขง HD": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/02%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87HD.jpg",
      "แม่โขงเมก้า": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/03%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B9%80%E0%B8%A1%E0%B8%81%E0%B9%89%E0%B8%B2.jpg",
      "แม่โขงสตาร์": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/04%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B8%AA%E0%B8%95%E0%B8%B2.jpg",
      "แม่โขงพลัส": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/05%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B8%9E%E0%B8%A5%E0%B8%B1%E0%B8%AA.jpg",
      "แม่โขงพิเศษ": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/05%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B8%9E%E0%B8%A5%E0%B8%B1%E0%B8%AA.jpg",
      "แม่โขง ปกติ": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/07%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87.jpg",
      "แม่โขง VIP": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/08%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87vip.jpg",
      "แม่โขงพัฒนา": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/09%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B8%9E%E0%B8%B1%E0%B8%92%E0%B8%99%E0%B8%B2.jpg",
      "แม่โขงโกลด์": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/10%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B9%82%E0%B8%81%E0%B8%A5%E0%B8%94%E0%B9%8C.jpg",
      "แม่โขงไนท์": "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/11%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B9%84%E0%B8%99%E0%B8%97%E0%B9%8C.jpg",
      "บาทละ 95": "https://storage.googleapis.com/siam/all%20flag/%E0%B8%9A%E0%B8%B2%E0%B8%97%E0%B8%A5%E0%B8%B0%2095/01%E0%B8%9A%E0%B8%B2%E0%B8%97%E0%B8%A5%E0%B8%B0%2095.jpg",
      "ฮานอย": "https://storage.googleapis.com/siam/all%20flag/%E0%B8%AE%E0%B8%B2%E0%B8%99%E0%B8%AD%E0%B8%A2/01%E0%B8%AE%E0%B8%B2%E0%B8%99%E0%B8%AD%E0%B8%A2.jpg",
      "ฮานอย VIP": "https://storage.googleapis.com/siam/all%20flag/%E0%B8%AE%E0%B8%B2%E0%B8%99%E0%B8%AD%E0%B8%A2/02%E0%B8%AE%E0%B8%B2%E0%B8%99%E0%B8%AD%E0%B8%A2VIP.jpg"
    };
    return imageMap[lottoName] || null;
  }
};

module.exports = lotteryService;
