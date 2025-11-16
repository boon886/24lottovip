const LotteryPeriod = require('../models/LotteryPeriod');
const LotteryBillSummary = require('../models/LotteryBillSummary'); // เก็บไว้สำหรับ backward compatibility
const LotteryBillSummaryNew = require('../models/LotteryBillSummaryNew'); // Model ใหม่สำหรับสรุป
const LotteryBill = require('../models/LotteryBill');
const LotteryBillDetail = require('../models/LotteryBillDetail'); // Model ใหม่สำหรับ detail
const mongoose = require('mongoose');
const moment = require('moment-timezone');
const User = require('../models/User');
const UserCredit = require('../models/UserCredit');

const resultController = {
  // GET /api/results/:periodId - ดึงผลหวยตาม periodId (ทดแทน /getlottoresult)
  getResultByPeriod: async (req, res) => {
    try {
      const { periodId } = req.params;

      if (periodId) {
        // ถ้ามี periodId ดึงผลตาม ID นั้น
        const lottery = await LotteryPeriod.findById(periodId);
        if (!lottery) {
          return res.status(404).json({ message: 'ไม่พบข้อมูลรอบหวย' });
        }
        res.json({
          id: lottery._id,
          lottoId: lottery.lottoId,
          closeAt: lottery.closeAt,
          name: lottery.name,
          result: lottery.result
        });
      } else {
        // ถ้าไม่มี periodId ดึงผลหวยวันนี้ทั้งหมด
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const lotteries = await LotteryPeriod.find({
          closeAt: {
            $gte: startOfDay,
            $lt: endOfDay,
          },
        });

        const lottoresult = [];
        lotteries.forEach((ld) => {
          if (ld.result != null) {
            lottoresult.push({
              id: ld._id,
              lottoId: ld.lottoId,
              closeAt: ld.closeAt,
              name: ld.name,
              result: ld.result,
            });
          }
        });

        res.json(lottoresult);
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  },

  // POST /api/results/input - บันทึกผลหวย (ทดแทน /inputaward)
  inputResult: async (req, res) => {
    try {

      // รับข้อมูลจากทั้ง req.body และ req.query (รองรับทั้ง POST และ GET)
      const { idld, dmy, aw_3up, aw_2up, aw_2down, tk } = { ...req.query, ...req.body };

      // ตรวจสอบ token (ถ้ามี)
      if (tk) {
        // TODO: เพิ่มการตรวจสอบ token ในอนาคต
        console.log('Token received:', tk);
      }

      // ตรวจสอบข้อมูลที่จำเป็น
      const missingFields = [];

      if (!idld) missingFields.push('idld (ID รอบหวย)');
      if (!aw_3up) missingFields.push('aw_3up (เลข 3 บน)');
      if (!aw_2down) missingFields.push('aw_2down (เลข 2 ล่าง)');

      if (missingFields.length > 0) {
        return res.status(400).json({
          message: 'ข้อมูลไม่ครบถ้วน',
          missingFields: missingFields,
          requiredFields: ['idld', 'aw_3up', 'aw_2down'],
          receivedData: {
            idld: idld || 'ไม่ระบุ',
            aw_3up: aw_3up || 'ไม่ระบุ',
            aw_2down: aw_2down || 'ไม่ระบุ',
            dmy: dmy || 'ไม่ระบุ',
            aw_2up: aw_2up || 'ไม่ระบุ'
          }
        });
      }

      // แปลงตัวเลขเป็น array สำหรับวิ่ง
      const ru = aw_3up.split("");
      const run1up = ru.join(",");
      const rd = aw_2down.split("");
      const run1down = rd.join(",");

      // สร้าง 3โต้ด
      const t3 = resultController.getTos(aw_3up);
      const aw_3tos = t3.join(",");

      // รีเซ็ตข้อมูลก่อน (เรียก resetResult)
      await resultController.resetResultInternal(idld);

      // รอ 5 วินาที (เหมือนในโค้ดเดิม)
      await new Promise(resolve => setTimeout(resolve, 5000));

      // อัพเดทผลหวย
      const query = { _id: idld };
      const update = {
        $set: {
          status: "closed",
          result: {
            "3บน": aw_3up,
            "3โต้ด": aw_3tos,
            "2ล่าง": aw_2down,
            วิ่งบน: run1up,
            วิ่งล่าง: run1down,
          },
        },
      };

      const result = await LotteryPeriod.updateOne(query, update);

      if (result.modifiedCount > 0) {
        // res.json({
        //   success: true,
        //   message: 'บันทึกผลหวยสำเร็จ',
        //   result: update.$set.result
        // });
      } else {
        res.status(404).json({ message: 'ไม่พบรอบหวยที่ต้องการอัพเดท' });
      }


      //===================สรุปยอด (ใช้ LotteryBillDetail แทน LotteryBillSummary) ===================================
      // ดึง Bills ทั้งหมดของ period นี้
      const bills = await LotteryBill.find({ lottoPeriodId: idld });

      if (bills && bills.length > 0) {
        // ประมวลผลแต่ละ Bill
        for (const bill of bills) {
          // ดึง LotteryBillDetail ของ Bill นี้
          const billDetail = await LotteryBillDetail.findOne({ lottoBillId: bill._id });

          if (!billDetail || !billDetail.detail || billDetail.detail.length === 0) {
            console.log(`⚠️ ไม่พบ detail สำหรับ Bill: ${bill._id}`);
            continue;
          }

          let haveResult = false;
          let lottobillsResult = 0;

          // ประมวลผลแต่ละ detail
          for (let detailIndex = 0; detailIndex < billDetail.detail.length; detailIndex++) {
            const detail = billDetail.detail[detailIndex];
            let isWin = false;

            // ตรวจสอบผลหวย
            switch (detail.typeofbet) {
              case "3บน":
                if (detail.betnumber === aw_3up) {
                  isWin = true;
                }
                break;
              case "2บน":
                if (detail.betnumber === aw_2up) {
                  isWin = true;
                }
                break;
              case "3โต้ด":
                for (let i = 0; i < t3.length; i++) {
                  if (detail.betnumber === t3[i]) {
                    isWin = true;
                    break;
                  }
                }
                break;
              case "2ล่าง":
                if (detail.betnumber === aw_2down) {
                  isWin = true;
                }
                break;
              case "วิ่งบน":
                const run1upArray = run1up.split(",");
                for (let i = 0; i < run1upArray.length; i++) {
                  if (detail.betnumber === run1upArray[i]) {
                    isWin = true;
                    break;
                  }
                }
                break;
              case "วิ่งล่าง":
                const run1downArray = run1down.split(",");
                for (let i = 0; i < run1downArray.length; i++) {
                  if (detail.betnumber === run1downArray[i]) {
                    isWin = true;
                    break;
                  }
                }
                break;
            }

            if (isWin) {
              console.log(`✅ ชนะ: ${detail.typeofbet} - ${detail.betnumber}`);

              haveResult = true;
              const refund = detail.price * detail.payRate;
              lottobillsResult += refund;

              // อัพเดท detail result และ refund
              await updateBillDetailNew(billDetail._id, detailIndex, 1, refund);

              // คำนวณและอัพเดท keeps
              let totalRefund = 0;
              let keepCount = detail.keeps ? detail.keeps.length - 1 : 0;

              if (detail.keeps && detail.keeps.length > 0) {
                for (let keepIndex = 0; keepIndex < detail.keeps.length; keepIndex++) {
                  const kp = detail.keeps[keepIndex];

                  if (kp.bet_keep > 0) {
                    // คำนวณ bet_refund สำหรับ keep ที่มี bet_keep > 0
                    // ใช้ payRate จาก detail (ไม่ใช่จาก keep เพราะ keep ไม่มี payRate)
                    let bet_refund = kp.bet_keep * detail.payRate;
                    totalRefund += bet_refund;
                    bet_refund = bet_refund - bet_refund * 2; // ทำให้เป็นลบ

                    await updateBillKeepNew(billDetail._id, detailIndex, keepIndex, bet_refund);
                  } else {
                    // สำหรับ keep ที่ order สูงสุด (order === keepCount) ให้รับ totalRefund เป็นบวก
                    if (kp.order === keepCount) {
                      totalRefund = Math.abs(totalRefund);
                      await updateBillKeepNew(billDetail._id, detailIndex, keepIndex, totalRefund);
                    }
                  }
                }
              }
            } else {
              // ไม่ชนะ - อัพเดท result = 0, refund = 0
              await updateBillDetailNew(billDetail._id, detailIndex, 0, 0);
            }
          }

          // อัพเดท LotteryBill
          if (haveResult) {
            console.log(`💰 Bill ${bill._id} - ผลรวม: ${lottobillsResult} บาท`);
            await updateLottoBillDirect(bill._id, 1, lottobillsResult);

            // เพิ่มเงินให้ผู้ใช้และบันทึกประวัติเมื่อถูกรางวัล
            if (lottobillsResult > 0) {
              // ตรวจสอบว่ามี customerUsername หรือไม่
              if (bill.customerUsername) {
                // กรณี 2: มี customerUsername - เพิ่มเงินให้กับ customer
                console.log(`🔍 พบ customerUsername: ${bill.customerUsername} - จะเพิ่มเงินให้กับ customer`);

                // หา customer user จาก username
                const customerUser = await User.findOne({ username: bill.customerUsername });
                if (customerUser) {
                  await updateUserCreditOnWin(
                    customerUser._id,
                    bill._id,
                    lottobillsResult,
                    idld
                  );
                  console.log(`✅ เพิ่มเงินให้กับ customer: ${customerUser.username} (${customerUser.name}) - จำนวน: ${lottobillsResult} บาท`);
                } else {
                  console.error(`❌ ไม่พบข้อมูล customer: ${bill.customerUsername}`);
                }
              } else if (bill.userId) {
                // กรณี 1: บันทึกปกติ - เพิ่มเงินให้กับ user ที่อยู่ใน session
                await updateUserCreditOnWin(
                  bill.userId,
                  bill._id,
                  lottobillsResult,
                  idld
                );
                console.log(`✅ เพิ่มเงินให้กับ user ใน session - จำนวน: ${lottobillsResult} บาท`);
              } else {
                console.error(`❌ ไม่พบ userId หรือ customerUsername สำหรับ Bill: ${bill._id}`);
              }
            }
          } else {
            await updateLottoBillDirect(bill._id, 0, 0);
          }
        }

        // สร้าง/อัพเดท LotteryBillSummaryNew
        await createOrUpdateLotteryBillSummaryNew(idld);

        res.json({ message: "success" });
      } else {
        console.log("⚠️ ไม่พบ Bills สำหรับ period นี้");
        res.json({ message: "success : no bill" });
      }



    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  },

  // Helper functions
  getTos: (number) => {
    const digits = number.split('');
    const permutations = [];

    // สร้างการเรียงสับเปลี่ยนทั้งหมด
    const permute = (arr, m = []) => {
      if (arr.length === 0) {
        permutations.push(m.join(''));
      } else {
        for (let i = 0; i < arr.length; i++) {
          let curr = arr.slice();
          let next = curr.splice(i, 1);
          permute(curr.slice(), m.concat(next));
        }
      }
    };

    permute(digits);

    // กรองเอาเฉพาะที่ไม่ซ้ำและไม่เหมือนกับเลขตั้งต้น
    return [...new Set(permutations)].filter(p => p !== number);
  },

  resetResultInternal: async (idld) => {
    try {
      console.log("Resetting summary for period:", idld);

      // รีเซ็ตผลลัพธ์ในรอบหวย
      await LotteryPeriod.updateOne(
        { _id: idld },
        {
          $set: {
            status: "open",
            result: null
          }
        }
      );

      // TODO: Implement lottery summary reset logic
      // เนื่องจากยังไม่มี LottoSummary model ให้ implement ในภายหลัง
      await resultController.resetsumary(idld);

      return { success: true, message: 'Reset completed' };
    } catch (err) {
      console.error("Reset error:", err);
      throw err;
    }
  },


  resetsumary: async (idld) => {
    try {
      console.log("------------------------------------------");
      console.log("use resetsumary idld-->" + idld);
      console.log("------------------------------------------");

      // ดึง Bills ทั้งหมดของ period นี้
      const bills = await LotteryBill.find({ lottoPeriodId: idld });

      if (bills && bills.length > 0) {
        // ประมวลผลแต่ละ Bill
        for (const bill of bills) {
          // ดึง LotteryBillDetail
          const billDetail = await LotteryBillDetail.findOne({ lottoBillId: bill._id });

          if (!billDetail || !billDetail.detail || billDetail.detail.length === 0) {
            console.log(`⚠️ ไม่พบ detail สำหรับ Bill: ${bill._id}`);
            continue;
          }

          // รีเซ็ต detail และ keeps
          for (let detailIndex = 0; detailIndex < billDetail.detail.length; detailIndex++) {
            const detail = billDetail.detail[detailIndex];

            // รีเซ็ต detail result และ refund
            await LotteryBillDetail.updateOne(
              { _id: billDetail._id },
              {
                $set: {
                  [`detail.${detailIndex}.result`]: 0,
                  [`detail.${detailIndex}.refund`]: 0,
                }
              }
            );

            // รีเซ็ต keeps bet_refund
            if (detail.keeps && detail.keeps.length > 0) {
              for (let keepIndex = 0; keepIndex < detail.keeps.length; keepIndex++) {
                await LotteryBillDetail.updateOne(
                  { _id: billDetail._id },
                  {
                    $set: {
                      [`detail.${detailIndex}.keeps.${keepIndex}.bet_refund`]: 0,
                    }
                  }
                );
              }
            }
          }

          // รีเซ็ต LotteryBill
          await LotteryBill.updateOne(
            { _id: bill._id },
            {
              $set: {
                status: "open",
                betResult: 0,
                betRefund: 0,
              }
            }
          );
        }

        // รีเซ็ต LotteryBillSummaryNew
        const summary = await LotteryBillSummaryNew.findOne({ lottoPeriodId: idld });
        if (summary) {
          await LotteryBillSummaryNew.updateOne(
            { lottoPeriodId: idld },
            {
              $set: { status: "open" }
            }
          );
        }

        console.log("✅ รีเซ็ตข้อมูลสำเร็จ");
        return { message: "success" };
      } else {
        console.log("⚠️ ไม่พบ Bills สำหรับ period นี้");
        return { message: "success", error: "ไม่มี Bills" };
      }
    } catch (error) {
      console.error("❌ เกิดข้อผิดพลาดในการรีเซ็ต:", error);
      throw error;
    }
  },

  // POST /api/results/reset - รีเซ็ตผลหวย (ทดแทน /resetaward)
  resetResult: async (req, res) => {
    try {
      const { idld } = req.body;

      if (!idld) {
        return res.status(400).json({
          message: 'ไม่พบ ID รอบหวย',
          missingField: 'idld',
          requiredFields: ['idld'],
          receivedData: {
            idld: idld || 'ไม่ระบุ'
          }
        });
      }

      const result = await resultController.resetResultInternal(idld);
      res.json({
        success: true,
        message: 'รีเซ็ตผลหวยสำเร็จ',
        result
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  },

  // POST /api/results/update - อัพเดทผลหวย (ทดแทน /updateresult)
  updateResult: async (req, res) => {
    try {
      const { periodId, resultData } = req.body;

      // ตรวจสอบข้อมูลที่จำเป็น
      const missingFields = [];

      if (!periodId) missingFields.push('periodId (ID รอบหวย)');
      if (!resultData) missingFields.push('resultData (ข้อมูลผลหวย)');

      if (missingFields.length > 0) {
        return res.status(400).json({
          message: 'ข้อมูลไม่ครบถ้วน',
          missingFields: missingFields,
          requiredFields: ['periodId', 'resultData'],
          receivedData: {
            periodId: periodId || 'ไม่ระบุ',
            resultData: resultData || 'ไม่ระบุ'
          }
        });
      }

      const result = await LotteryPeriod.updateOne(
        { _id: periodId },
        { $set: { result: resultData } }
      );

      if (result.modifiedCount > 0) {
        res.json({
          success: true,
          message: 'อัพเดทผลหวยสำเร็จ'
        });
      } else {
        res.status(404).json({ message: 'ไม่พบรอบหวยที่ต้องการอัพเดท' });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  }
};

// ==================== ฟังก์ชันใหม่สำหรับอัพเดท LotteryBillDetail ====================

/**
 * อัพเดท detail result และ refund ใน LotteryBillDetail
 */
async function updateBillDetailNew(billDetailId, detailIndex, result, refund) {
  try {
    const updateResult = await LotteryBillDetail.updateOne(
      { _id: billDetailId },
      {
        $set: {
          [`detail.${detailIndex}.result`]: result,
          [`detail.${detailIndex}.refund`]: refund,
        }
      }
    );

    if (updateResult.modifiedCount > 0) {
      console.log(`✅ อัพเดท BillDetail[${detailIndex}] สำเร็จ - result: ${result}, refund: ${refund}`);
      return { success: true, modifiedCount: updateResult.modifiedCount };
    } else {
      console.log(`⚠️ ไม่พบ BillDetail ที่ต้องการอัพเดท`);
      return { success: false, message: "ไม่พบข้อมูลที่ต้องการอัพเดท" };
    }
  } catch (error) {
    console.error("❌ เกิดข้อผิดพลาดในการอัพเดท BillDetail:", error);
    return { success: false, error: error.message };
  }
}

/**
 * อัพเดท keep bet_refund ใน LotteryBillDetail
 */
async function updateBillKeepNew(billDetailId, detailIndex, keepIndex, bet_refund) {
  try {
    const updateResult = await LotteryBillDetail.updateOne(
      { _id: billDetailId },
      {
        $set: {
          [`detail.${detailIndex}.keeps.${keepIndex}.bet_refund`]: bet_refund,
        }
      }
    );

    if (updateResult.modifiedCount > 0) {
      console.log(`✅ อัพเดท BillKeep[${detailIndex}][${keepIndex}] สำเร็จ - bet_refund: ${bet_refund}`);
      return { success: true, modifiedCount: updateResult.modifiedCount };
    } else {
      console.log(`⚠️ ไม่พบ BillKeep ที่ต้องการอัพเดท`);
      return { success: false, message: "ไม่พบข้อมูลที่ต้องการอัพเดท" };
    }
  } catch (error) {
    console.error("❌ เกิดข้อผิดพลาดในการอัพเดท BillKeep:", error);
    return { success: false, error: error.message };
  }
}

/**
 * สร้างหรืออัพเดท LotteryBillSummaryNew
 * สรุป keep จาก lotto_billdetails.detail[].keeps[] ทั้งหมด
 */
async function createOrUpdateLotteryBillSummaryNew(lottoPeriodId) {
  try {
    console.log(`🔄 กำลังสร้าง/อัพเดท LotteryBillSummaryNew สำหรับ period: ${lottoPeriodId}`);

    // ดึงข้อมูล period
    const period = await LotteryPeriod.findById(lottoPeriodId);
    if (!period) {
      console.error(`❌ ไม่พบ period: ${lottoPeriodId}`);
      return { success: false, message: "ไม่พบ period" };
    }

    // ดึง Bills ทั้งหมดของ period นี้
    const bills = await LotteryBill.find({ lottoPeriodId: lottoPeriodId });

    if (!bills || bills.length === 0) {
      console.log(`⚠️ ไม่พบ Bills สำหรับ period: ${lottoPeriodId}`);
      return { success: true, message: "ไม่มี Bills" };
    }

    // สร้าง lottobills array
    const lottobillsArray = [];

    for (const bill of bills) {
      // ดึง LotteryBillDetail
      const billDetail = await LotteryBillDetail.findOne({ lottoBillId: bill._id });

      if (!billDetail) {
        console.log(`⚠️ ไม่พบ detail สำหรับ Bill: ${bill._id}`);
        continue;
      }

      // สรุป keep จาก detail[].keeps[] ทั้งหมด
      const keepSummary = new Map(); // key: `${userId}_${order}`

      if (billDetail.detail && billDetail.detail.length > 0) {
        for (const detail of billDetail.detail) {
          if (detail.keeps && detail.keeps.length > 0) {
            for (const keep of detail.keeps) {
              const key = `${keep.userId}_${keep.order}`;

              if (!keepSummary.has(key)) {
                keepSummary.set(key, {
                  userId: keep.userId,
                  order: keep.order,
                  bet_keep: 0,
                  bet_discount: 0,
                  bet_refund: 0,
                  bet_receive: 0,
                  payRate: detail.payRate || 0 // ใช้ payRate จาก detail
                });
              }

              const summary = keepSummary.get(key);
              summary.bet_keep += keep.bet_keep || 0;
              summary.bet_discount += keep.bet_discount || 0;
              summary.bet_refund += keep.bet_refund || 0;
              summary.bet_receive += keep.bet_receive || 0;
            }
          }
        }
      }

      // แปลง Map เป็น Array และเรียงตาม order
      const keepArray = Array.from(keepSummary.values()).sort((a, b) => a.order - b.order);

      // สร้าง lottobill object
      lottobillsArray.push({
        lottoBillId: bill._id,
        buyer: bill.userId,
        betTotal: bill.betTotal || 0,
        betResult: bill.betResult || 0,
        betDiscount: bill.betDiscount || 0,
        betRefund: bill.betRefund || 0,
        status: bill.status || 'open',
        createdAt: bill.createdAt || new Date(),
        note: bill.note || '',
        keep: keepArray
      });
    }

    // หา LotteryBillSummaryNew ที่มีอยู่
    let summary = await LotteryBillSummaryNew.findOne({ lottoPeriodId: lottoPeriodId });

    const realLotteryId = period.lotteryId || period.lottoId || period.lottery_id || period.lottery;
    const periodName = period.name || {};
    const periodNameTh = typeof periodName === 'object' ? (periodName.th || periodName.name || '') : (periodName || '');
    const periodNameEn = typeof periodName === 'object' ? (periodName.en || periodName.name || '') : (periodName || '');

    if (!summary) {
      // สร้างใหม่
      summary = new LotteryBillSummaryNew({
        lottoPeriodId: lottoPeriodId,
        lottoId: realLotteryId,
        name: {
          th: periodNameTh,
          en: periodNameEn
        },
        status: period.status || 'closed',
        lottobills: lottobillsArray
      });
    } else {
      // อัพเดท
      summary.lottoId = realLotteryId;
      summary.name = {
        th: periodNameTh || summary.name?.th || '',
        en: periodNameEn || summary.name?.en || ''
      };
      summary.status = period.status || 'closed';
      summary.lottobills = lottobillsArray;
    }

    await summary.save();
    console.log(`✅ สร้าง/อัพเดท LotteryBillSummaryNew สำเร็จ - ${lottobillsArray.length} Bills`);

    return { success: true, billsCount: lottobillsArray.length };
  } catch (error) {
    console.error("❌ เกิดข้อผิดพลาดในการสร้าง/อัพเดท LotteryBillSummaryNew:", error);
    return { success: false, error: error.message };
  }
}

// ==================== ฟังก์ชันเดิม (เก็บไว้สำหรับ backward compatibility) ====================

// แยกฟังก์ชัน helper ออกมาเป็น standalone functions
async function updateLottoBill(idld, lottobill_id, betResult, betRefund) {
  // console.log("-------------------------------------------------");
  // console.log("updateLottoBill->idld-->", idld);
  // console.log("updateLottoBill->lottobill_id-->", lottobill_id);
  // console.log("updateLottoBill->betResult-->", betResult);
  // console.log("updateLottoBill->betRefund-->", betRefund);
  // console.log("-------------------------------------------------");

  try {
    const billresult = await LotteryBillSummary.updateOne(
      { lottoPeriodId: idld }, // Query condition
      {
        $set: {
          "lottobills.$[r].betResult": betResult,
          "lottobills.$[r].betRefund": betRefund,
          "lottobills.$[r].status": "closed",
        },
      },
      {
        arrayFilters: [{ "r._id": lottobill_id }],
      }
    );

    console.log("updateLottoBill->.doc-->", billresult);

    // ตรวจสอบผลลัพธ์การอัพเดท
    if (billresult.modifiedCount > 0) {
      console.log("✅ อัพเดท LottoBill สำเร็จ - แก้ไขแล้ว", billresult.modifiedCount, "รายการ");
      return { success: true, modifiedCount: billresult.modifiedCount };
    } else if (billresult.matchedCount > 0) {
      console.log("⚠️ พบข้อมูลแต่ไม่มีการเปลี่ยนแปลง - matchedCount:", billresult.matchedCount);
      return { success: false, message: "ไม่มีการเปลี่ยนแปลงข้อมูล", matchedCount: billresult.matchedCount };
    } else {
      console.log("❌ ไม่พบข้อมูลที่ต้องการอัพเดท");
      return { success: false, message: "ไม่พบข้อมูลที่ต้องการอัพเดท" };
    }
  } catch (error) {
    console.error("❌ เกิดข้อผิดพลาดในการอัพเดท LottoBill:", error);
    return { success: false, error: error.message };
  }
}

async function updateBillDetail(
  idld,
  lottobill_id,
  billdetail_id,
  result,
  refund
) {
  try {
    const udresult = await LotteryBillSummary.updateOne(
      { lottoPeriodId: idld }, // Query condition
      {
        $set: {
          "lottobills.$[r].detail.$[x].result": result,
          "lottobills.$[r].detail.$[x].refund": refund,
        },
      },
      {
        arrayFilters: [{ "r._id": lottobill_id }, { "x._id": billdetail_id }],
      }
    );

    console.log("updateBillDetail.doc-->", udresult);

    // ตรวจสอบผลลัพธ์การอัพเดท
    if (udresult.modifiedCount > 0) {
      console.log("✅ อัพเดท BillDetail สำเร็จ - แก้ไขแล้ว", udresult.modifiedCount, "รายการ");
      return { success: true, modifiedCount: udresult.modifiedCount };
    } else if (udresult.matchedCount > 0) {
      console.log("⚠️ พบข้อมูลแต่ไม่มีการเปลี่ยนแปลง - matchedCount:", udresult.matchedCount);
      return { success: false, message: "ไม่มีการเปลี่ยนแปลงข้อมูล", matchedCount: udresult.matchedCount };
    } else {
      console.log("❌ ไม่พบข้อมูลที่ต้องการอัพเดท");
      return { success: false, message: "ไม่พบข้อมูลที่ต้องการอัพเดท" };
    }
  } catch (error) {
    console.error("❌ เกิดข้อผิดพลาดในการอัพเดท BillDetail:", error);
    return { success: false, error: error.message };
  }
}

async function updateBillKeep(
  idld,
  lottobill_id,
  billdetail_id,
  keep_id,
  bet_refund
) {
  try {
    const result = await LotteryBillSummary.updateOne(
      {
        lottoPeriodId: idld,
      },
      {
        $set: {
          "lottobills.$[r].detail.$[x].keep.$[e].bet_refund": bet_refund,
        },
      },
      {
        arrayFilters: [
          { "r._id": lottobill_id },
          { "x._id": billdetail_id },
          { "e._id": keep_id },
        ],
      }
    );

    console.log("updateBillKeep.doc-->", result);

    // ตรวจสอบผลลัพธ์การอัพเดท
    if (result.modifiedCount > 0) {
      console.log("✅ อัพเดท BillKeep สำเร็จ - แก้ไขแล้ว", result.modifiedCount, "รายการ");
      return { success: true, modifiedCount: result.modifiedCount };
    } else if (result.matchedCount > 0) {
      console.log("⚠️ พบข้อมูลแต่ไม่มีการเปลี่ยนแปลง - matchedCount:", result.matchedCount);
      return { success: false, message: "ไม่มีการเปลี่ยนแปลงข้อมูล", matchedCount: result.matchedCount };
    } else {
      console.log("❌ ไม่พบข้อมูลที่ต้องการอัพเดท");
      return { success: false, message: "ไม่พบข้อมูลที่ต้องการอัพเดท" };
    }
  } catch (error) {
    console.error("❌ เกิดข้อผิดพลาดในการอัพเดท BillKeep:", error);
    return { success: false, error: error.message };
  }
}

// ฟังก์ชันใหม่สำหรับอัพเดท lotto_bills collection โดยตรง (ขั้นตอนที่ 3)
async function updateLottoBillDirect(lottoBillId, betResult, betRefund) {
  console.log("-------------------------------------------------");
  console.log("updateLottoBillDirect->lottoBillId-->", lottoBillId);
  console.log("updateLottoBillDirect->betResult-->", betResult);
  console.log("updateLottoBillDirect->betRefund-->", betRefund);
  console.log("-------------------------------------------------");

  try {
    const billresult = await LotteryBill.updateOne(
      { _id: lottoBillId }, // Query condition
      {
        $set: {
          betResult: betResult,
          betRefund: betRefund,
          status: "closed",
        },
      }
    );

    console.log("updateLottoBillDirect->result-->", billresult);

    // ตรวจสอบผลลัพธ์การอัพเดท
    if (billresult.modifiedCount > 0) {
      console.log("✅ อัพเดท LottoBill Direct สำเร็จ - แก้ไขแล้ว", billresult.modifiedCount, "รายการ");
      return { success: true, modifiedCount: billresult.modifiedCount };
    } else if (billresult.matchedCount > 0) {
      console.log("⚠️ พบข้อมูลแต่ไม่มีการเปลี่ยนแปลง - matchedCount:", billresult.matchedCount);
      return { success: false, message: "ไม่มีการเปลี่ยนแปลงข้อมูล", matchedCount: billresult.matchedCount };
    } else {
      console.log("❌ ไม่พบข้อมูลที่ต้องการอัพเดท");
      return { success: false, message: "ไม่พบข้อมูลที่ต้องการอัพเดท" };
    }
  } catch (error) {
    console.error("❌ เกิดข้อผิดพลาดในการอัพเดท LottoBill Direct:", error);
    return { success: false, error: error.message };
  }
}

// ฟังก์ชันสำหรับเพิ่มเงินให้ผู้ใช้และบันทึกประวัติเมื่อถูกรางวัล
async function updateUserCreditOnWin(userId, lottoBillId, winAmount, lottoPeriodId) {
  try {
    console.log("-------------------------------------------------");
    console.log("updateUserCreditOnWin->userId-->", userId);
    console.log("updateUserCreditOnWin->lottoBillId-->", lottoBillId);
    console.log("updateUserCreditOnWin->winAmount-->", winAmount);
    console.log("updateUserCreditOnWin->lottoPeriodId-->", lottoPeriodId);
    console.log("-------------------------------------------------");

    // ตรวจสอบว่า userId และ winAmount ถูกต้อง
    if (!userId || !winAmount || winAmount <= 0) {
      console.log("⚠️ ข้อมูลไม่ครบถ้วนหรือจำนวนเงินไม่ถูกต้อง");
      return { success: false, message: "ข้อมูลไม่ครบถ้วนหรือจำนวนเงินไม่ถูกต้อง" };
    }

    // ตรวจสอบว่ามีการบันทึกประวัติ win สำหรับ lottoBillId นี้แล้วหรือยัง (ป้องกันการเพิ่มเงินซ้ำ)
    const existingCredit = await UserCredit.findOne({
      lottoBillId: lottoBillId,
      transaction_type: 'win'
    });

    if (existingCredit) {
      console.log("⚠️ พบประวัติการถูกรางวัลสำหรับ bill นี้แล้ว - ข้ามการเพิ่มเงิน");
      return {
        success: true,
        message: "มีการบันทึกประวัติการถูกรางวัลแล้ว",
        skipped: true
      };
    }

    // ดึงข้อมูลผู้ใช้
    const user = await User.findById(userId);
    if (!user) {
      console.log("❌ ไม่พบข้อมูลผู้ใช้");
      return { success: false, message: "ไม่พบข้อมูลผู้ใช้" };
    }

    // ดึงข้อมูล lottery period เพื่อใช้ชื่อหวย
    let lottoname = {};
    try {
      const period = await LotteryPeriod.findById(lottoPeriodId);
      if (period && period.name) {
        lottoname = period.name;
      }
    } catch (error) {
      console.log("⚠️ ไม่สามารถดึงข้อมูล lottery period:", error.message);
    }

    // คำนวณเครดิตใหม่
    const oldCredit = user.remainCredit || 0;
    const newCredit = oldCredit + winAmount;

    // อัพเดทเครดิตใน users collection
    const updateResult = await User.updateOne(
      { _id: userId },
      {
        $inc: { remainCredit: winAmount }
      }
    );

    if (updateResult.modifiedCount > 0) {
      console.log("✅ อัพเดท remainCredit สำเร็จ - เพิ่มเงิน", winAmount, "บาท");
      console.log("   เครดิตเดิม:", oldCredit, "-> เครดิตใหม่:", newCredit);
    } else {
      console.log("⚠️ ไม่พบข้อมูลผู้ใช้ที่ต้องการอัพเดท");
      return { success: false, message: "ไม่พบข้อมูลผู้ใช้ที่ต้องการอัพเดท" };
    }

    // บันทึกประวัติใน user_credit_histories
    const userCredit = new UserCredit({
      actor: userId,
      actorUsername: user.username || '',
      target: userId,
      targetUsername: user.username || '',
      lottoBillId: lottoBillId,
      lottoname: lottoname,
      old_credit: oldCredit,
      new_credit: newCredit,
      change_credit: winAmount,
      note: "รางวัลหวย",
      timestamp: new Date(),
      transaction_type: 'win'
    });

    await userCredit.save();
    console.log("✅ บันทึกประวัติ user_credit_histories สำเร็จ");

    return {
      success: true,
      oldCredit: oldCredit,
      newCredit: newCredit,
      winAmount: winAmount
    };
  } catch (error) {
    console.error("❌ เกิดข้อผิดพลาดในการอัพเดทเครดิตผู้ใช้:", error);
    return { success: false, error: error.message };
  }
}

module.exports = resultController;
