const Lottery = require('../models/Lottery');
const LotteryPeriod = require('../models/LotteryPeriod');
const User = require('../models/User');
const UserCreditHistory = require('../models/UserCredit');
const PaymentTransaction = require('../models/PaymentTransaction');
const paymentService = require('../services/paymentService');
const moment = require('moment-timezone');
const axios = require('axios');

// Import legacy models สำหรับ backward compatibility
const mongoose = require('mongoose');

// เตรียม lottoSchema สำหรับ legacy compatibility
const lottoSchema = new mongoose.Schema({
  name: Array,
  timeopen: String,
  timeclose: String,
  interval: String,
  sortOrder: Number,
  createdAt: String,
  updatedAt: String,
  updateBy: String,
});

// ตรวจสอบว่า model มีอยู่แล้วหรือไม่ ก่อนสร้างใหม่
const Lotto = mongoose.models.lottos || mongoose.model('lottos', lottoSchema);

const adminController = {
  // POST /api/admin/withdraw-requests/:id/approve - อนุมัติการถอนและเรียกผู้ให้บริการ Payout
  approveWithdrawRequest: async (req, res) => {
    try {
      const { id } = req.params;

      // ดึงรายการประวัติที่เกี่ยวข้อง
      const record = await UserCreditHistory.findById(id);
      if (!record) {
        return res.status(404).json({ success: false, message: 'ไม่พบรายการแจ้งถอน' });
      }

      // ตรวจสอบสถานะ withdrawal ถ้ามี และป้องกันการยิงซ้ำ
      const wd = record.withdrawal || {};
      if (wd.status && ['processing', 'success'].includes(wd.status)) {
        return res.status(409).json({ success: false, message: 'รายการนี้ถูกดำเนินการแล้ว' });
      }

      // เตรียมข้อมูล Payout
      const amount = Math.abs(record.change_credit || wd.amount || 0);
      if (!amount || amount <= 0) {
        return res.status(400).json({ success: false, message: 'จำนวนเงินไม่ถูกต้อง' });
      }

      const bankNumber = wd.accountNumber || '';
      const bankName = wd.bankName || '';
      const bankCode = wd.bankCode || wd.bankName || '';

      if (!bankNumber || !bankName) {
        return res.status(400).json({ success: false, message: 'ข้อมูลบัญชีปลายทางไม่ครบถ้วน' });
      }

      const reference = wd.reference || `WD${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const callbackUrl = `${req.protocol}://${req.get('host')}/api/payment/callback`;

      // อัปเดตสถานะเป็น processing ป้องกันซ้ำ
      record.withdrawal = {
        ...wd,
        amount,
        bankName,
        accountNumber: bankNumber,
        bankCode,
        reference,
        status: 'processing'
      };
      await record.save();

      // เรียกผู้ให้บริการ payout
      const payoutRes = await paymentService.createPayout({
        amount,
        bankNumber,
        bankName,
        bankCode,
        callbackUrl,
        reference
      });

      // บันทึกธุรกรรมภายในระบบ
      await PaymentTransaction.create({
        userId: record.target,
        type: 'withdraw',
        provider: 'bibbyx',
        amount,
        netAmount: amount,
        reference,
        transactionId: payoutRes?.data?.transactionId,
        status: payoutRes?.data?.status || 'pending',
        bankName,
        bankNumber,
        bankCode,
        rawCreateRequest: { amount, bankNumber, bankName, bankCode, callbackUrl, reference },
        rawCreateResponse: payoutRes,
        statusHistory: [{ status: payoutRes?.data?.status || 'pending', note: 'payout-created' }]
      });

      // ถ้าผู้ให้บริการตอบ success ทันที ให้ปรับสถานะ
      if (payoutRes?.data?.status === 'success') {
        record.withdrawal.status = 'success';
        await record.save();
      }

      return res.json({ success: true, message: 'ส่งคำสั่งโอนออกสำเร็จ', data: { reference, status: record.withdrawal.status } });
    } catch (err) {
      console.error('approveWithdrawRequest error:', err?.response?.data || err.message);
      try {
        // best-effort rollback สถานะกลับเป็น pending หากล้มเหลว
        const { id } = req.params;
        const rec = await UserCreditHistory.findById(id);
        if (rec) {
          rec.withdrawal = { ...(rec.withdrawal || {}), status: 'pending' };
          await rec.save();
        }
      } catch { }
      return res.status(502).json({ success: false, message: 'ไม่สามารถส่งคำสั่งโอนออกได้', detail: err?.response?.data || err.message });
    }
  },
  // GET /api/admin/startlotto - เริ่มสร้างรอบหวยใหม่ (ทดแทน /startlotto)
  startLotto: async (req, res) => {
    try {
      console.log('🎯 Starting lottery creation process...');

      // ดึงหวยทั้งหมดจาก collection lottos ที่มี status = "active" หรือไม่มี status
      const l = await Lotto.find({
        $or: [
          { status: "active" },
          { status: { $exists: false } }
        ]
      });

      const today = moment.utc().add(7, 'hours').toDate(); // เวลาไทยปัจจุบัน
      let dayofweek = today.getDay();
      let createdLotteries = [];

      console.log(`📅 Today is day ${dayofweek}, processing ${l.length} lottery types...`);

      // ประมวลผลแต่ละ lottery
      for (const e of l) {
        console.log(`🎲 Processing lottery: ${e.name[0]["th"]} - Interval: ${e.interval || 'ไม่ระบุ'}`);

        // ถ้าไม่มี interval ใช้ default เป็น "daily"
        const interval = e.interval || 'daily';

        // ตรวจสอบว่ามี +1 หรือไม่ (เลื่อนวันปิดรับไปอีก 1 วัน)
        const hasNextDay = interval.endsWith('+1');
        const baseInterval = hasNextDay ? interval.slice(0, -2) : interval;
        const extraDays = hasNextDay ? 1 : 0;

        console.log(`🔍 Processing interval: ${interval}, base: ${baseInterval}, extra days: ${extraDays}`);

        // ตรวจสอบประเภท interval
        if (baseInterval.startsWith('m')) {
          // Monthly intervals (เช่น m116)
          if (baseInterval === "m116") {
            const targetDate = moment.utc().add(7, 'hours').add(3, 'days').toDate(); // เวลาไทย + 3 วัน
            const dayOfMonth = targetDate.getDate(); // หาวันที่ของ targetDate

            if (dayOfMonth === 1 || dayOfMonth === 16) {
              // คำนวณ openAt และ closeAt ใน UTC ตั้งแต่ต้น
              let tc = (e.timeclose || "23:59").split(":");
              let closeHour = parseInt(tc[0]);
              let closeMinute = parseInt(tc[1]);
              console.log("🕐 m116 timeclose (Thai)-> ", tc);

              // วันที่เปิด-ปิด ใน UTC (ใช้วันที่ปัจจุบันใน UTC)
              let currentUtc = moment.utc();
              console.log("🌍 Current UTC time: " + currentUtc.format());

              // openAt: วันนี้ UTC 21:00 (= ไทย 04:00 วันถัดไป) - บังคับใช้ UTC
              let openAt = new Date();
              openAt.setUTCHours(21, 0, 0, 0);
              console.log("🕐 OpenAt created: " + openAt.toISOString());

              // closeAt: วันที่ openAt + 3 วัน + extraDays + เวลาปิด (แปลงเป็น UTC)
              let utcCloseHour = closeHour - 7;
              let utcCloseDay = 0; // Monthly = 3 วันจาก openAt, +1 = เพิ่มอีก 1 วัน

              if (utcCloseHour < 0) {
                // ถ้าเวลาปิดใน UTC เป็นติดลบ แปลว่าเป็นวันก่อน
                utcCloseHour += 24;
                utcCloseDay = -1; // ย้อนกลับไป 1 วัน
              }

              // คำนวณวันปิด: วันเปิด + 3 วัน + extraDays + การปรับ UTC
              let totalDayOffset = 3 + extraDays + utcCloseDay;

              let closeAt = currentUtc.clone().set({
                hour: 21, minute: 0, second: 0, millisecond: 0
              }).add(totalDayOffset, 'days').set({
                hour: utcCloseHour, minute: closeMinute, second: 0, millisecond: 0
              }).toDate();

              console.log("🕐 Open UTC: " + openAt + ", Close UTC: " + closeAt);
              console.log("🕐 Thai equivalent - Open: " + moment.utc(openAt).add(7, 'hours').format() + ", Close: " + moment.utc(closeAt).add(7, 'hours').format());

              let newLotto = new LotteryPeriod({
                lottoId: e._id,
                name: [
                  {
                    th: e.name[0]["th"],
                    en: e.name[0]["en"],
                  }
                ],
                round: 1,
                status: "open",
                openAt: openAt,
                closeAt: closeAt,
                day_rounds: moment.utc().add(7, 'hours').format('YYYY-MM-DD'), // วันที่ปัจจุบันเวลาไทย
              });

              const doc = await newLotto.save();
              console.log("✅ m116 lottery created:", doc._id);
              createdLotteries.push({
                type: "m116",
                name: e.name[0]["th"],
                id: doc._id,
                openAt: openAt,
                closeAt: closeAt,
                day_rounds: doc.day_rounds
              });
            } else {
              console.log("⏭️ m116: Day condition not met (not 1st or 16th)");
            }
          }
        } else if (baseInterval.startsWith('w')) {
          // Weekly intervals (เช่น w12345, w135, w12347)
          const weekDays = baseInterval.substring(1); // ตัดตัว 'w' ออก เหลือแค่ตัวเลข
          const allowedDays = weekDays.split('').map(day => {
            const num = parseInt(day);
            // แปลง 7 เป็น 0 (อาทิตย์) เพื่อให้ตรงกับระบบ JavaScript
            return num === 7 ? 0 : num;
          });

          console.log(`🗓️ Week interval ${interval}: allowed days [${allowedDays.join(',')}], today is ${dayofweek}`);

          if (allowedDays.includes(dayofweek)) {
            // คำนวณ openAt และ closeAt ใน UTC ตั้งแต่ต้น
            let tc = (e.timeclose || "23:59").split(":");
            let closeHour = parseInt(tc[0]);
            let closeMinute = parseInt(tc[1]);
            console.log(`🕐 ${interval} timeclose (Thai)-> `, tc);

            // วันที่เปิด-ปิด ใน UTC (ใช้วันที่ปัจจุบันใน UTC)
            let currentUtc = moment.utc();
            console.log("🌍 Current UTC time: " + currentUtc.format());

            // openAt: วันนี้ UTC 21:00 (= ไทย 04:00 วันถัดไป) - บังคับใช้ UTC
            let openAt = new Date();
            openAt.setUTCHours(21, 0, 0, 0);
            console.log("🕐 OpenAt created: " + openAt.toISOString());

            // closeAt: วันที่ openAt + extraDays + เวลาปิด (แปลงเป็น UTC)
            let utcCloseHour = closeHour - 7;
            let utcCloseDay = 0; // Daily = วันเดียวกัน, +1 = วันถัดไป

            if (utcCloseHour < 0) {
              // ถ้าเวลาปิดใน UTC เป็นติดลบ แปลว่าเป็นวันก่อน
              utcCloseHour += 24;
              utcCloseDay = -1; // ย้อนกลับไป 1 วัน
            }

            // คำนวณวันปิด: วันเปิด + extraDays + การปรับ UTC
            let totalDayOffset = extraDays + utcCloseDay;

            let closeAt = currentUtc.clone().set({
              hour: 21, minute: 0, second: 0, millisecond: 0
            }).add(totalDayOffset, 'days').set({
              hour: utcCloseHour, minute: closeMinute, second: 0, millisecond: 0
            }).toDate();

            console.log("🕐 Open UTC: " + openAt + ", Close UTC: " + closeAt);
            console.log("🕐 Thai equivalent - Open: " + moment.utc(openAt).add(7, 'hours').format() + ", Close: " + moment.utc(closeAt).add(7, 'hours').format());

            let newLotto = new LotteryPeriod({
              lottoId: e._id,
              name: [
                {
                  th: e.name[0]["th"],
                  en: e.name[0]["en"],
                }
              ],
              round: 1,
              status: "open",
              openAt: openAt,
              closeAt: closeAt,
              day_rounds: moment.utc().add(7, 'hours').format('YYYY-MM-DD'), // วันที่ปัจจุบันเวลาไทย
            });

            const doc = await newLotto.save();
            console.log(`✅ ${interval} lottery created:`, doc._id);
            createdLotteries.push({
              type: interval,
              name: e.name[0]["th"],
              id: doc._id,
              openAt: openAt,
              closeAt: closeAt,
              day_rounds: doc.day_rounds
            });
          } else {
            const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
            const allowedDayNames = allowedDays.map(day => dayNames[day]).join(', ');
            console.log(`⏭️ ${interval}: Day condition not met (today: ${dayNames[dayofweek]}, allowed: ${allowedDayNames})`);
          }
        } else if (baseInterval === "daily") {
          // Daily intervals
          console.log("🎲 Processing daily lottery: " + e.name[0]["th"]);

          // คำนวณ openAt และ closeAt ใน UTC ตั้งแต่ต้น
          let tc = (e.timeclose || "23:59").split(":");
          let closeHour = parseInt(tc[0]);
          let closeMinute = parseInt(tc[1]);
          console.log(`🕐 daily timeclose (Thai)-> `, tc);

          // วันที่เปิด-ปิด ใน UTC (ใช้วันที่ปัจจุบันใน UTC)
          let currentUtc = moment.utc();
          console.log("🌍 Current UTC time: " + currentUtc.format());

          // openAt: วันนี้เวลา 04:00 ไทย = วันนี้ UTC 21:00 (เมื่อวาน)
          let openAt = new Date();
          openAt.setUTCHours(21, 0, 0, 0); // 21:00 UTC
          openAt.setUTCDate(openAt.getUTCDate() - 1); // ย้อนกลับ 1 วัน เพื่อให้เป็นวันนี้เวลาไทย
          console.log("🕐 OpenAt created: " + openAt.toISOString());

          // closeAt: วันเดียวกันตาม timeclose (ไทย) แปลงเป็น UTC
          let utcCloseHour = closeHour - 7;
          let utcCloseDay = 0;

          if (utcCloseHour < 0) {
            // ถ้าเวลาปิดใน UTC เป็นติดลบ แปลว่าเป็นวันก่อน
            utcCloseHour += 24;
            utcCloseDay = -1; // ย้อนกลับไป 1 วัน
          }

          // คำนวณวันปิด: วันนี้ + extraDays + การปรับ UTC
          let totalDayOffset = extraDays + utcCloseDay;

          // closeAt: วันนี้ + offset + เวลาปิด
          let closeAt = new Date();
          closeAt.setUTCHours(0, 0, 0, 0); // เริ่มจากวันนี้ UTC 00:00
          closeAt.setUTCDate(closeAt.getUTCDate() + totalDayOffset); // เพิ่มวันตาม offset
          closeAt.setUTCHours(utcCloseHour, closeMinute, 0, 0); // ตั้งเวลาปิด

          console.log("🔢 Close calculation: Thai=" + closeHour + ":" + closeMinute + ", UTC=" + utcCloseHour + ":" + closeMinute + ", dayOffset=" + totalDayOffset);
          console.log("🕐 CloseAt created: " + closeAt.toISOString());

          console.log("🕐 Open UTC: " + openAt + ", Close UTC: " + closeAt);
          console.log("🕐 Thai equivalent - Open: " + moment.utc(openAt).add(7, 'hours').format() + ", Close: " + moment.utc(closeAt).add(7, 'hours').format());

          let newLotto = new LotteryPeriod({
            lottoId: e._id,
            name: [
              {
                th: e.name[0]["th"],
                en: e.name[0]["en"],
              }
            ],
            round: 1,
            status: "open",
            openAt: openAt,
            closeAt: closeAt,
            day_rounds: moment.utc().add(7, 'hours').format('YYYY-MM-DD'), // วันที่ปัจจุบันเวลาไทย
          });

          const doc = await newLotto.save();
          console.log("✅ Daily lottery created:", doc._id);
          createdLotteries.push({
            type: "daily",
            name: e.name[0]["th"],
            id: doc._id,
            openAt: openAt,
            closeAt: closeAt,
            day_rounds: doc.day_rounds
          });
        } else {
          // Unknown interval type
          console.log(`⚠️ Unknown interval type: ${interval} (original: ${e.interval || 'undefined'})`);
        }
      }

      // ดึงข้อมูล lottery ที่ status = "open" ทั้งหมด
      let openLotteries = await LotteryPeriod.find({ status: "open" });

      console.log(`✅ Lottery creation completed. Created: ${createdLotteries.length}, Total open: ${openLotteries.length}`);

      res.json({
        success: true,
        message: 'Lottery creation completed',
        created: createdLotteries,
        totalOpen: openLotteries.length,
        openLotteries: openLotteries
      });

    } catch (err) {
      console.error("❌ Error in startLotto:", err);
      res.status(500).json({
        success: false,
        message: err.message
      });
    }
  },

  // GET /api/admin/siamapi - ดึงข้อมูลจาก Siam API (ทดแทน /getsiamapi)
  getSiamApi: async (req, res) => {
    try {
      const url = "https://api.lotto24hr.com/api/game/rounds";

      const response = await axios.get(url);
      let data = response.data["data"];
      let ndata = [];

      data.forEach((dt) => {
        let name = dt["name"];
        let types = dt["types"];

        types.forEach(async (t) => {
          let nName = t["rounds"][0]["type_name"].replace("หวย", "");

          let openAt = new Date(t["rounds"][0]["open_at"] * 1000).toISOString();
          let closeAt = new Date(t["rounds"][0]["close_at"] * 1000).toISOString();

          ndata.push({
            name: name,
            rounds_id: t["rounds"][0]["id"],
            type_name: nName,
            lottoid: "",
            name: [],
            detail: t["rounds"],
            open_at: openAt,
            close_at: closeAt,
          });
        });
      });

      // Process และเพิ่มข้อมูลลงฐานข้อมูล
      const promises = ndata.map(async (item) => {
        const l = await Lottery.find({ "name.th": item.type_name });
        if (l && l.length > 0) {
          item["lottoid"] = l[0]["_id"].toString();
          console.log("th->" + l[0]["name"]);
          item["name"] = l[0]["name"];

          // เพิ่มใน database
          let newLotto = new LotteryPeriod({
            lottoId: l[0]._id.toString(),
            name: l[0].name,
            round: 1,
            status: "open",
            openAt: item.open_at,
            closeAt: item.close_at,
            detail: item.detail,
            day_rounds: moment.tz(item.close_at, 'Asia/Bangkok').format('YYYY-MM-DD'), // วันที่เดียวกับ closeAt แต่เป็น timezone Bangkok และเก็บเฉพาะวันที่
          });

          try {
            const doc = await newLotto.save();
            console.log("Saved lottery period:", doc._id);
          } catch (saveErr) {
            console.error("Error saving lottery period:", saveErr);
          }
        }
      });

      await Promise.all(promises);
      res.json(ndata);

    } catch (err) {
      console.error("Error fetching data:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/siamlimit - ดึงข้อมูล limit จาก Siam (ทดแทน /getsiamlimit)
  getSiamLimit: async (req, res) => {
    try {
      let urllimit = "https://api.lotto24hr.com/api/lotto/fullnumber?round_id=";

      const l = await LotteryPeriod.find({ status: "open" });

      for (const e of l) {
        if (e.detail && e.detail[0] && e.detail[0].id) {
          console.log("Processing round ID:", e.detail[0].id);

          try {
            const response = await axios.get(urllimit + e.detail[0].id);
            let data = response.data["data"];

            const ld = await LotteryPeriod.updateOne(
              { _id: e._id },
              { $set: { limit: data } }
            );

            console.log("Updated limit for:", e._id);
          } catch (limitErr) {
            console.error("Error fetching limit for round:", e.detail[0].id, limitErr);
          }
        }
      }

      res.json({
        success: true,
        message: "Limit data fetched successfully",
        processed: l.length
      });
    } catch (err) {
      console.error("Error fetching limit data:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/members - ดึงรายชื่อสมาชิก (ทดแทน /getmember)
  getMembers: async (req, res) => {
    try {
      const members = await User.aggregate([
        { $match: { type: "member" } }, // กรองเฉพาะ type 'member'
        { $sample: { size: 1 } }, // สุ่มเลือก 1 document
      ]);

      res.json(members);
    } catch (err) {
      console.error("Error getting members:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/upline - ดึงข้อมูล upline (ทดแทน /getupline)
  getUpline: async (req, res) => {
    try {
      const { idu, idl } = req.query;

      if (!idu || !idl) {
        return res.status(400).json({ message: 'ต้องระบุ idu และ idl' });
      }

      const upline = await adminController.getUplineInternal(idu, idl);
      res.json(upline);
    } catch (err) {
      console.error("Error getting upline:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/lottery/periods/list - รายการรอบหวย (ทดแทน /getlistlottodialy)
  getLotteryPeriodsList: async (req, res) => {
    try {
      const { status, date, lottoId } = req.query;

      let query = {};

      // กรองตาม status ถ้ามี
      if (status) {
        query.status = status;
      }

      // กรองตาม lottoId ถ้ามี
      if (lottoId) {
        query.lottoId = lottoId;
      }

      // กรองตามวันที่ถ้ามี
      if (date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        query.closeAt = {
          $gte: startOfDay,
          $lt: endOfDay
        };
      }

      const lotteryPeriods = await LotteryPeriod.find(query)
        .populate('lottoId', 'name')
        .sort({ closeAt: -1 });

      res.json(lotteryPeriods);
    } catch (err) {
      console.error("Error getting lottery periods list:", err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/test - ทดสอบ (ทดแทน /test)
  test: async (req, res) => {
    try {
      const testData = {
        server: 'MVC Backend',
        timestamp: new Date(),
        timezone: moment.tz.guess(),
        mongoConnection: 'Connected',
        environment: process.env.NODE_ENV || 'development',
        version: '2.0.0-mvc'
      };

      res.json(testData);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/admin/timezone - ดึงข้อมูล timezone (ทดแทน /timezone)
  getTimezone: async (req, res) => {
    try {
      const timezone = moment.tz.guess();
      const bangkokTime = moment().tz('Asia/Bangkok').format();
      res.json({
        timezone,
        bangkokTime,
        utc: moment.utc().format()
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Helper function สำหรับ getUpline
  getUplineInternal: async (idu, idl) => {
    try {
      const upline = [];
      const LD = await User.findById(idu);
      let a = 0;

      if (LD !== null) {
        let parent = LD.parent;
        const SRT = LD.shareRates;
        let SR = [];
        const PRT = LD.payRates;
        let PR = [];
        let CM = [];

        // หา shareRates สำหรับ lottoId นี้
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

        // หา payRates สำหรับ "บาทละ 95"
        let y = false;
        for (let i = 0; i < PRT.length; i++) {
          if (PRT[i].name.th == "บาทละ 95") {
            const lt = PRT[i].lottos;
            for (let j = 0; j < lt.length; j++) {
              if (lt[j].lottoId == idl) {
                PR = lt[j].rate;
                CM = lt[j].commission;
                y = true;
                break;
              }
            }
          }
          if (y) break;
        }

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
        });
        a++;

        // วนซ้ำหา upline ต่อไป
        let t = true;
        do {
          if (!parent) {
            t = false;
            break;
          }

          const up = await User.findById(parent);
          if (!up) {
            t = false;
            break;
          }

          const ids = up._id;
          const type = up.type;
          const upSRT = up.shareRates;
          let upSR = [];
          const upPRTs = up.payRates;
          let upPR = [];
          let upCM = 0;

          // หา shareRates สำหรับ upline
          for (let i = 0; i < upSRT.length; i++) {
            if (upSRT[i].lottoId == idl) {
              upSR = upSRT[i];
              break;
            }
          }

          // หา payRates สำหรับ upline
          for (let i = 0; i < upPRTs.length; i++) {
            if (upPRTs[i].name.th == "บาทละ 95") {
              const lt = upPRTs[i].lottos;
              for (let j = 0; j < lt.length; j++) {
                if (lt[j].lottoId == idl) {
                  upPR = lt[j].rate;
                  upCM = lt[j].commission;
                  break;
                }
              }
            }
          }

          upline.push({
            order: a,
            id: ids,
            username: up.username,
            name: up.name,
            type: type,
            status: up.status,
            shareRates: upSR,
            payRates: upPR,
            commission: upCM,
          });
          a++;

          parent = up.parent;
          if (!parent) {
            t = false;
          }
        } while (t);

        upline.reverse();

        // คำนวณ keep rates
        let totalKeep = 0;
        for (let i = 0; i < upline.length; i++) {
          if (!upline[i].shareRates.keep_rate) {
            upline[i].keep = 0;

            const nsr = [];
            nsr.push({
              lottoId: idl,
              enabled: false,
              receive_rate: 0,
              keep_rate: 0,
              downline_rate: 0,
            });

            upline[i].shareRates = nsr;
          } else {
            upline[i].keep = upline[i].shareRates.keep_rate;
            totalKeep += upline[i].keep;
          }
        }

        if (totalKeep != 100) {
          const remainKeep = 100 - totalKeep;
          upline[0].keep += remainKeep;
        }

        return upline;
      } else {
        return null;
      }
    } catch (err) {
      console.error("Error in getUplineInternal:", err);
      throw err;
    }
  }
};

module.exports = adminController;
