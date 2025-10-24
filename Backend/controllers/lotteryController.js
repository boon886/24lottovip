const mongoose = require('mongoose');
const lotteryService = require('../services/lotteryService');
const schemas = require('../schema');

// ใช้ model จาก models/LotteryPeriod.js
const LotteryPeriod = require('../models/LotteryPeriod');

// Lottodialy model สำหรับ getDailyLottery endpoint
let Lottodialy;
try {
  Lottodialy = mongoose.model("lottodialy");
} catch (error) {
  Lottodialy = mongoose.model("lottodialy", schemas.lottodialySchema);
}

const lotteryController = {
  // GET /api/lottery/periods/open - ดึงข้อมูลรอบหวยที่ยังไม่ปิด
  getOpenPeriods: async (req, res) => {
    try {
      const openPeriods = await LotteryPeriod.find({
        status: "open"
      }).select('_id lottoId name closeAt status');

      res.json(openPeriods);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/periods - ดึงข้อมูลรอบหวยทั้งหมด
  getAllPeriods: async (req, res) => {
    try {
      console.log('🔍 getAllPeriods called');

      // ใช้ moment-timezone เพื่อจัดการ timezone ให้ถูกต้อง
      const moment = require('moment-timezone');

      // ดึงวันที่ปัจจุบันในรูปแบบ YYYY-MM-DD
      const today = moment.tz("Asia/Bangkok").format('YYYY-MM-DD');
      console.log('📅 Today:', today);

      // ค้นหาข้อมูลเฉพาะวันนี้โดยใช้ day_rounds
      const periods = await LotteryPeriod.find({
        day_rounds: today
      }).select('_id lottoId name closeAt status result');

      console.log('📊 Found periods for today:', periods.length);
      if (periods.length > 0) {
        console.log('📋 Sample period:', periods[0]);
      }

      res.json(periods);
    } catch (err) {
      console.error('❌ Error in getAllPeriods:', err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/periods/date/:date - ดึงข้อมูลรอบหวยตามวันที่
  getAllPeriodsByDate: async (req, res) => {
    try {
      const { date } = req.params;
      console.log('🔍 getAllPeriodsByDate called for date:', date);

      // ตรวจสอบรูปแบบวันที่ (YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) {
        return res.status(400).json({
          message: 'รูปแบบวันที่ไม่ถูกต้อง กรุณาใช้รูปแบบ YYYY-MM-DD'
        });
      }

      // ค้นหาข้อมูลตามวันที่โดยใช้ day_rounds
      const periods = await LotteryPeriod.find({
        day_rounds: date
      }).select('_id lottoId name closeAt status result');

      console.log('📊 Found periods for date', date + ':', periods.length);
      if (periods.length > 0) {
        console.log('📋 Sample period:', periods[0]);
      }

      res.json(periods);
    } catch (err) {
      console.error('❌ Error in getAllPeriodsByDate:', err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/periods/:id - ดึงข้อมูลรอบหวยตาม ID
  getPeriodById: async (req, res) => {
    try {
      const { id } = req.params;
      const period = await LotteryPeriod.findById(id);

      if (!period) {
        return res.status(404).json({ message: 'ไม่พบข้อมูลรอบหวย' });
      }

      res.json(period);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  },

  // POST /api/lottery/periods - สร้างรอบหวยใหม่
  createPeriod: async (req, res) => {
    try {
      const { lottoId, name, closeAt } = req.body;

      // ตรวจสอบข้อมูลที่จำเป็น
      if (!lottoId || !name || !closeAt) {
        return res.status(400).json({
          message: 'ข้อมูลไม่ครบถ้วน',
          requiredFields: ['lottoId', 'name', 'closeAt']
        });
      }

      const newPeriod = new LotteryPeriod({
        lottoId,
        name,
        closeAt: new Date(closeAt),
        status: "open",
        result: null
      });

      const savedPeriod = await newPeriod.save();
      res.status(201).json(savedPeriod);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  },

  // PUT /api/lottery/periods/:id - อัพเดทข้อมูลรอบหวย
  updatePeriod: async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const updatedPeriod = await LotteryPeriod.findByIdAndUpdate(
        id,
        updateData,
        { new: true }
      );

      if (!updatedPeriod) {
        return res.status(404).json({ message: 'ไม่พบข้อมูลรอบหวย' });
      }

      res.json(updatedPeriod);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  },

  // ฟังก์ชันสำหรับดึงรูปภาพหวย
  getLotteryImage: (lottoName) => {
    return lotteryService.getLotteryImage(lottoName);
  },

  // GET /api/lottery/:id - ดึงข้อมูลหวยตาม ID
  getLotteryById: async (req, res) => {
    try {
      const { id } = req.params;
      console.log("🔍 ดึงข้อมูลหวย ID:", id);

      // ใช้ lotteryService.getLotteryById แทน LotteryPeriod.findById
      const lottery = await lotteryService.getLotteryById(id);

      if (!lottery) {
        console.log("❌ ไม่พบข้อมูลหวย ID:", id);
        return res.status(404).json({ message: 'ไม่พบข้อมูลหวย' });
      }

      console.log("✅ พบข้อมูลหวย:", lottery.name);
      res.json(lottery);
    } catch (err) {
      console.error("❌ Error in getLotteryById:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/today - ดึงข้อมูลหวยวันนี้ (ทดแทน /lottotoday)
  getTodayLotteries: async (req, res) => {
    try {
      let today = new Date();
      today.setHours(0, 0, 0, 0);

      let endday = new Date();
      endday.setHours(23, 59, 59, 999);

      const lotteries = await LotteryPeriod.find({
        closeAt: {
          $gte: today,
          $lt: endday,
        },
      }).sort({ closeAt: 1 });

      res.json(lotteries);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/periods/daily - ดึงข้อมูลหวยรายวัน (ทดแทน /getlottodialy)
  getDailyLottery: async (req, res) => {
    try {
      const { idty, dmy } = req.query;

      if (!idty || !dmy) {
        return res.status(400).json({ message: 'ไม่พบ idty หรือ dmy' });
      }

      // ใช้ moment-timezone เพื่อจัดการ timezone ให้ถูกต้อง
      const moment = require('moment-timezone');



      console.log("idty-> " + idty + " dmy-> " + dmy);


      const { Types } = require('mongoose');

      // ตรวจสอบว่า idty เป็น ObjectId ที่ถูกต้องหรือไม่
      if (!Types.ObjectId.isValid(idty)) {
        console.log("Invalid ObjectId:", idty);
        return res.json([{ message: "invalid objectid", idty: idty, dmy: dmy }]);
      }

      const objectId = new Types.ObjectId(idty);
      console.log("Converted ObjectId:", objectId);

      // ตรวจสอบข้อมูลใน lottos collection ก่อน
      let Lotto;
      try {
        Lotto = mongoose.model("lottos");
      } catch (error) {
        Lotto = mongoose.model("lottos", mongoose.Schema({
          name: Array,
          timeopen: String,
          timeclose: String,
          interval: String,
          sortOrder: Number,
          createdAt: String,
          updatedAt: String,
          updateBy: String,
        }));
      }

      const lottoExists = await Lotto.findById(objectId);
      console.log("Lotto exists:", !!lottoExists);

      // Query ใน lotto_periods collection โดยใช้ day_rounds แทน closeAt
      const l = await LotteryPeriod.find({
        lottoId: objectId,
        day_rounds: dmy, // ใช้ day_rounds ที่เป็น String ตรงๆ
      });

      console.log("Found periods:", l.length);
      if (l.length > 0) {
        console.log("First period:", l[0]);
        console.log("Query used:", { lottoId: objectId, day_rounds: dmy });
      }

      if (l.length == 0) {
        console.log("No periods found with original query, trying broader search...");

        // ค้นหาข้อมูลทั้งหมดสำหรับ lottoId นี้
        const allPeriods = await LotteryPeriod.find({
          lottoId: objectId,
        }).sort({ closeAt: 1 });

        console.log("All periods for this lottoId:", allPeriods.length);

        if (allPeriods.length > 0) {
          console.log("Available periods:");
          allPeriods.forEach((period, index) => {
            console.log(`Period ${index + 1}: day_rounds=${period.day_rounds}, closeAt=${period.closeAt}`);
          });
        }

        // ลองค้นหาด้วยวิธี filter ตาม day_rounds
        const filteredPeriods = allPeriods.filter(period => {
          return period.day_rounds === dmy;
        });

        console.log("Filtered periods for date:", filteredPeriods.length);

        if (filteredPeriods.length > 0) {
          console.log("Found periods with filter method");
          let ids = filteredPeriods[0]._id;
          res.json(ids);
        } else {
          let msg = [{ message: "not found", idty: idty, dmy: dmy }];
          console.log("msg-> ", msg);
          res.json(msg);
        }
      } else {
        let ids = l[0]._id;
        res.json(ids);
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/legacy - ดึงข้อมูลหวยแบบเดิม (ทดแทน /lottodialy)
  getLegacyLottery: async (req, res) => {
    try {
      // TODO: Implement legacy lottery logic from /lottodialy
      res.json({ message: 'Get legacy lottery - coming soon' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/lookup/:typeId - ค้นหาหวยตามประเภท (ทดแทน /getidldbyidty)
  getLotteryByType: async (req, res) => {
    try {
      const { typeId } = req.params;
      const { dmy } = req.query; // วันที่ format: YYYY-MM-DD

      if (!typeId) {
        return res.status(400).json({ message: 'ไม่พบ typeId' });
      }

      let query = { lottoId: typeId, status: "open" };

      // ถ้ามี dmy จะค้นหาตามวันที่ด้วย
      if (dmy) {
        const today = moment.tz(dmy, "Asia/Bangkok").startOf("day").utc().toDate();
        const endOfDay = moment.tz(dmy, "Asia/Bangkok").endOf("day").utc().toDate();

        query.closeAt = {
          $gte: today,
          $lt: endOfDay
        };
      }

      const lotteries = await LotteryPeriod.find(query);
      res.json(lotteries);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/periods/categorized - ดึงข้อมูลหวยแบบแยกหมวดหมู่
  getLotteryPeriodsByCategory: async (req, res) => {
    try {
      const data = await lotteryService.getTodayLotteriesByCategory();
      res.json(data);
    } catch (err) {
      console.error('Error in getLotteryPeriodsByCategory:', err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/debug - Debug endpoint to check MongoDB data
  debugLotteryData: async (req, res) => {
    try {
      const moment = require('moment-timezone');
      const today = moment.tz("Asia/Bangkok").startOf("day").utc().toDate();
      const endOfDay = moment.tz("Asia/Bangkok").add(1, 'day').startOf("day").utc().toDate();

      // Count total documents
      const totalCount = await LotteryPeriod.countDocuments();

      // Find documents with closeAt in today's range
      const closeAtCount = await LotteryPeriod.countDocuments({
        closeAt: {
          $gte: today,
          $lt: endOfDay,
        }
      });

      // Find documents with openAt in today's range
      const openAtCount = await LotteryPeriod.countDocuments({
        openAt: {
          $gte: today,
          $lt: endOfDay,
        }
      });

      // Get sample documents
      const sampleDocs = await LotteryPeriod.find().limit(3);

      const debugInfo = {
        timezone: 'Asia/Bangkok',
        dateRange: {
          today: today,
          endOfDay: endOfDay,
          todayISO: today.toISOString(),
          endOfDayISO: endOfDay.toISOString()
        },
        counts: {
          total: totalCount,
          withCloseAtToday: closeAtCount,
          withOpenAtToday: openAtCount
        },
        sampleDocuments: sampleDocs.map(doc => ({
          _id: doc._id,
          openAt: doc.openAt,
          closeAt: doc.closeAt,
          status: doc.status,
          name: doc.name
        }))
      };

      res.json(debugInfo);
    } catch (err) {
      console.error('Error in debugLotteryData:', err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/debug/categories - Debug categories mapping
  debugCategoriesMapping: async (req, res) => {
    try {
      const LotteryCategory = require('../models/LotteryCategory');
      const moment = require('moment-timezone');

      const categories = await LotteryCategory.find().sort({ sortOrder: 1 });
      const today = moment.tz("Asia/Bangkok").startOf("day").utc().toDate();
      const endOfDay = moment.tz("Asia/Bangkok").add(1, 'day').startOf("day").utc().toDate();

      const result = [];

      for (const category of categories) {
        const categoryInfo = {
          name: category.name.th,
          itemsCount: category.items.length,
          lottoIds: [],
          periodsFound: 0,
          periodsDetail: []
        };

        // Convert buffers to ObjectIds
        for (const item of category.items) {
          if (item.buffer) {
            try {
              const { ObjectId } = require('mongoose').Types;
              const objectId = new ObjectId(item.buffer);
              categoryInfo.lottoIds.push(objectId.toString());
            } catch (error) {
              console.log('Buffer conversion error:', error.message);
              categoryInfo.bufferErrors = categoryInfo.bufferErrors || [];
              categoryInfo.bufferErrors.push({
                buffer: item.buffer.toString('hex'),
                error: error.message
              });
            }
          } else {
            categoryInfo.noBufferItems = (categoryInfo.noBufferItems || 0) + 1;
          }
        }

        // Find matching periods
        if (categoryInfo.lottoIds.length > 0) {
          const periods = await LotteryPeriod.find({
            lottoId: { $in: categoryInfo.lottoIds.map(id => new require('mongoose').Types.ObjectId(id)) },
            $or: [
              { closeAt: { $gte: today, $lt: endOfDay } },
              { openAt: { $gte: today, $lt: endOfDay } }
            ]
          });

          categoryInfo.periodsFound = periods.length;
          categoryInfo.periodsDetail = periods.map(p => ({
            _id: p._id,
            status: p.status,
            typeName: p.detail?.[0]?.type_name || 'No name',
            openAt: p.openAt,
            closeAt: p.closeAt
          }));
        }

        result.push(categoryInfo);
      }

      res.json(result);
    } catch (err) {
      console.error('Error in debugCategoriesMapping:', err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/lottery/periods/closed - ดึงข้อมูลผลหวยที่ปิดแล้ว (ใช้แนวทางจาก final_lottery_processor.js)
  getClosedPeriods: async (req, res) => {
    try {
      const moment = require('moment-timezone');
      const { date } = req.query;

      // ใช้วันที่ที่ส่งมา หรือใช้วันนี้ถ้าไม่ระบุ
      const targetDate = date || moment().tz('Asia/Bangkok').format('YYYY-MM-DD');
      console.log(`🔍 ดึงข้อมูลผลหวยที่ปิดแล้วสำหรับวันที่: ${targetDate}`);

      // 1. ดึงข้อมูลจาก lotto_categories และสร้าง array ของ lottos._id
      const LotteryCategory = require('../models/LotteryCategory');
      const categories = await LotteryCategory.find({});
      let lottoIds = [];

      console.log(`พบ categories ทั้งหมด: ${categories.length} รายการ`);

      // ตรวจสอบและดึง lottery IDs จาก categories
      categories.forEach((category, index) => {
        console.log(`Category ${index + 1}: ${category.name?.th || category.name?.en || 'ไม่มีชื่อ'}`);
        if (category.items && category.items.length > 0) {
          category.items.forEach((item, itemIndex) => {
            if (item._id) {
              lottoIds.push(item._id);
              console.log(`  Item ${itemIndex + 1}: ${item.name?.th || item.name?.en || 'ไม่มีชื่อ'} (ID: ${item._id})`);
            } else {
              console.log(`  Item ${itemIndex + 1}: ไม่มี ID`);
            }
          });
        }
      });

      // ถ้าไม่พบ lottery IDs จาก categories ให้ดึงทั้งหมดจาก lottos collection
      if (lottoIds.length === 0) {
        console.log('\nไม่พบ lottery IDs จาก categories กำลังดึงทั้งหมดจาก lottos collection...');
        const Lottery = require('../models/Lottery');
        const allLottos = await Lottery.find({});
        lottoIds = allLottos.map(lotto => lotto._id);
        console.log(`ดึง lottery IDs ทั้งหมด: ${lottoIds.length} รายการ`);
      }

      console.log(`\nจำนวน lottery IDs ที่จะใช้ค้นหา: ${lottoIds.length}`);

      // 2. ค้นหา lotto_periods ที่มี lottoId ตรงกับ array และ day_round เป็นวันที่กำหนด และ status เป็น closed
      const closedPeriods = await LotteryPeriod.find({
        lottoId: { $in: lottoIds },
        day_rounds: targetDate,
        status: 'closed'
      }).populate('lottoId');

      console.log(`พบ periods ที่ปิดแล้ว: ${closedPeriods.length} รายการ`);

      // 3. แปลงข้อมูลให้เข้ากับรูปแบบที่ต้องการ
      const results = closedPeriods.map((period, index) => {
        const result = {
          _id: period._id,
          lottoId: period.lottoId._id,
          name: period.lottoId.name,
          round: period.round,
          status: period.status,
          dayRound: period.day_rounds,
          result: period.result || {},
          openAt: period.openAt,
          closeAt: period.closeAt
        };

        console.log(`\nผลหวยที่ ${index + 1}:`);
        console.log(`  Lottery: ${JSON.stringify(result.name)}`);
        console.log(`  Round: ${result.round}`);
        console.log(`  Status: ${result.status}`);
        console.log(`  Day Round: ${result.dayRound}`);
        console.log(`  Result: ${JSON.stringify(result.result)}`);

        return result;
      });

      // 4. สรุปผลลัพธ์
      console.log('\n=== สรุปผลการประมวลผล ===');
      console.log(`วันที่ประมวลผล: ${targetDate}`);
      console.log(`จำนวน lottery categories: ${categories.length}`);
      console.log(`จำนวน lottery IDs ที่ใช้: ${lottoIds.length}`);
      console.log(`จำนวน periods ที่ปิดแล้ว: ${closedPeriods.length}`);
      console.log(`จำนวนผลลัพธ์ที่ส่งกลับ: ${results.length}`);

      res.json(results);
    } catch (error) {
      console.error('เกิดข้อผิดพลาดในการดึงข้อมูลผลหวย:', error);
      res.status(500).json({ message: error.message });
    }
  },

  // GET /api/lottery/periods/closed/date/:date - ดึงข้อมูลผลหวยที่ปิดแล้วตามวันที่
  getClosedPeriodsByDate: async (req, res) => {
    try {
      const { date } = req.params;
      const moment = require('moment-timezone');

      // ตรวจสอบรูปแบบวันที่ (YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) {
        return res.status(400).json({
          message: 'รูปแบบวันที่ไม่ถูกต้อง กรุณาใช้รูปแบบ YYYY-MM-DD'
        });
      }

      console.log(`🔍 ดึงข้อมูลผลหวยที่ปิดแล้วสำหรับวันที่: ${date}`);

      // 1. ดึงข้อมูลจาก lotto_categories และสร้าง array ของ lottos._id
      const LotteryCategory = require('../models/LotteryCategory');
      const categories = await LotteryCategory.find({});
      let lottoIds = [];

      // ตรวจสอบและดึง lottery IDs จาก categories
      categories.forEach((category) => {
        if (category.items && category.items.length > 0) {
          category.items.forEach((item) => {
            if (item._id) {
              lottoIds.push(item._id);
            }
          });
        }
      });

      // ถ้าไม่พบ lottery IDs จาก categories ให้ดึงทั้งหมดจาก lottos collection
      if (lottoIds.length === 0) {
        const Lottery = require('../models/Lottery');
        const allLottos = await Lottery.find({});
        lottoIds = allLottos.map(lotto => lotto._id);
      }

      // 2. ค้นหา lotto_periods ที่มี lottoId ตรงกับ array และ day_round เป็นวันที่กำหนด และ status เป็น closed
      const closedPeriods = await LotteryPeriod.find({
        lottoId: { $in: lottoIds },
        day_rounds: date,
        status: 'closed'
      }).populate('lottoId');

      // 3. แปลงข้อมูลให้เข้ากับรูปแบบที่ต้องการ
      const results = closedPeriods.map((period) => {
        return {
          _id: period._id,
          lottoId: period.lottoId._id,
          name: period.lottoId.name,
          round: period.round,
          status: period.status,
          dayRound: period.day_rounds,
          result: period.result || {},
          openAt: period.openAt,
          closeAt: period.closeAt
        };
      });

      console.log(`พบ periods ที่ปิดแล้วสำหรับวันที่ ${date}: ${closedPeriods.length} รายการ`);

      res.json(results);
    } catch (error) {
      console.error('เกิดข้อผิดพลาดในการดึงข้อมูลผลหวยตามวันที่:', error);
      res.status(500).json({ message: error.message });
    }
  },

  // GET /api/lottery/categories - ดึงข้อมูล lotto_categories
  getLotteryCategories: async (req, res) => {
    try {
      console.log('🔍 ดึงข้อมูล lotto_categories');

      const LotteryCategory = require('../models/LotteryCategory');
      const categories = await LotteryCategory.find({}).sort({ sortOrder: 1 });

      console.log(`📊 พบ categories ทั้งหมด: ${categories.length} รายการ`);

      // แปลงข้อมูลให้เข้ากับรูปแบบที่ต้องการ
      const formattedCategories = categories.map(category => ({
        _id: category._id,
        name: category.name,
        sortOrder: category.sortOrder,
        itemsCount: category.items?.length || 0,
        items: category.items || []
      }));

      res.json(formattedCategories);
    } catch (error) {
      console.error('เกิดข้อผิดพลาดในการดึงข้อมูล categories:', error);
      res.status(500).json({ message: error.message });
    }
  },

  // PUT /api/lottery/periods/:id/result - อัปเดตผลหวย
  updateLotteryResult: async (req, res) => {
    try {
      const { id } = req.params;
      const { topThreeDigits, lastTwoDigits } = req.body;

      console.log(`🔍 อัปเดตผลหวยสำหรับ period ID: ${id}`);
      console.log(`📊 ข้อมูลที่ส่งมา: 3บน=${topThreeDigits}, 2ล่าง=${lastTwoDigits}`);

      // ตรวจสอบข้อมูลที่จำเป็น
      if (!topThreeDigits || !lastTwoDigits) {
        return res.status(400).json({
          message: 'กรุณากรอกข้อมูล 3 ตัวบน และ 2 ตัวล่าง'
        });
      }

      // ตรวจสอบรูปแบบข้อมูล
      if (!/^\d{3}$/.test(topThreeDigits)) {
        return res.status(400).json({
          message: '3 ตัวบนต้องเป็นตัวเลข 3 หลัก'
        });
      }

      if (!/^\d{2}$/.test(lastTwoDigits)) {
        return res.status(400).json({
          message: '2 ตัวล่างต้องเป็นตัวเลข 2 หลัก'
        });
      }

      // ค้นหา period
      const period = await LotteryPeriod.findById(id);
      if (!period) {
        return res.status(404).json({
          message: 'ไม่พบข้อมูลรอบหวย'
        });
      }

      // ตรวจสอบสถานะ
      if (period.status !== 'closed') {
        return res.status(400).json({
          message: 'ไม่สามารถอัปเดตผลหวยได้ เนื่องจากรอบหวยยังไม่ปิด'
        });
      }

      // สร้างฟังก์ชันแปลงผลหวย
      const convertLotteryResult = (topThree, lastTwo) => {
        const topThreeNum = parseInt(topThree);
        const lastTwoNum = parseInt(lastTwo);

        // แยกตัวเลข 3 ตัวบน
        const firstDigit = Math.floor(topThreeNum / 100);
        const secondDigit = Math.floor((topThreeNum % 100) / 10);
        const thirdDigit = topThreeNum % 10;

        // แยกตัวเลข 2 ตัวล่าง
        const firstLastDigit = Math.floor(lastTwoNum / 10);
        const secondLastDigit = lastTwoNum % 10;

        // สร้างผลลัพธ์ในรูปแบบต่างๆ
        const result = {
          // รูปแบบมาตรฐาน
          topThreeDigits: topThree,
          lastTwoDigits: lastTwo,

          // รูปแบบเก่า
          aw_3up: topThree,
          aw_2up: lastTwo,
          aw_2down: lastTwo,

          // รูปแบบใหม่
          "3บน": topThree,
          "2ล่าง": lastTwo,

          // วิ่งบน (ตัวเลข 3 ตัวบนแยกกัน)
          "วิ่งบน": [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()],

          // วิ่งล่าง (ตัวเลข 2 ตัวล่างแยกกัน)
          "วิ่งล่าง": [firstLastDigit.toString(), secondLastDigit.toString()],

          // t3 (3 ตัวบนแยกกัน)
          t3: [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()],

          // run1up (วิ่งบน 1 ตัว)
          run1up: [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()],

          // run1down (วิ่งล่าง 1 ตัว)
          run1down: [firstLastDigit.toString(), secondLastDigit.toString()],

          // 3โต้ด (3 ตัวบนในรูปแบบ array)
          "3โต้ด": [firstDigit.toString(), secondDigit.toString(), thirdDigit.toString()]
        };

        return result;
      };

      // แปลงผลหวย
      const convertedResult = convertLotteryResult(topThreeDigits, lastTwoDigits);

      console.log(`🔄 ผลลัพธ์ที่แปลงแล้ว:`, convertedResult);

      // อัปเดตข้อมูลในฐานข้อมูล
      const updatedPeriod = await LotteryPeriod.findByIdAndUpdate(
        id,
        {
          result: convertedResult,
          updatedAt: new Date()
        },
        { new: true }
      );

      console.log(`✅ อัปเดตผลหวยสำเร็จสำหรับ period ID: ${id}`);

      res.json({
        success: true,
        message: 'อัปเดตผลหวยสำเร็จ',
        data: {
          _id: updatedPeriod._id,
          lottoId: updatedPeriod.lottoId,
          name: updatedPeriod.name,
          round: updatedPeriod.round,
          status: updatedPeriod.status,
          result: updatedPeriod.result,
          openAt: updatedPeriod.openAt,
          closeAt: updatedPeriod.closeAt
        }
      });

    } catch (error) {
      console.error('เกิดข้อผิดพลาดในการอัปเดตผลหวย:', error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },
};

module.exports = lotteryController;
