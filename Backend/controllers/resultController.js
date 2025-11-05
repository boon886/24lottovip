const LotteryPeriod = require('../models/LotteryPeriod');
const LotteryBillSummary = require('../models/LotteryBillSummary'); // แก้ไขชื่อ model ให้ถูกต้อง
const Lottobill = require('../models/LotteryBill'); // เพิ่ม import LotteryBill
const mongoose = require('mongoose'); // เพิ่ม import mongoose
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


      //===================สรุปยอด===================================
      const lottosumary = await LotteryBillSummary.findOne({ lottoPeriodId: idld });

      if (lottosumary != null) {
        // ใช้ for...of แทน map เพื่อจัดการ async operations อย่างถูกต้อง
        for (const lsm of lottosumary.lottobills) {
          const lottobill_id = lsm._id;
          let haveResut = false;
          let lottobillsResult = 0;

          // console.log("========================================================");
          // console.log("lsm._id-> ", lottobill_id);
          // console.log("========================================================");

          for (const ud of lsm.detail) {
            const billdetail_id = ud._id;

            switch (ud.typeofbet) {
              case "3บน":
                if (ud.betnumber === aw_3up) {
                  ud.result = 1;
                }
                break;
              case "2บน":
                if (ud.betnumber === aw_2up) {
                  ud.result = 1;
                }
                break;
              case "3โต้ด":
                for (let i = 0; i < t3.length; i++) {
                  if (ud.betnumber === t3[i]) {
                    ud.result = 1;
                    break;
                  }
                }
                break;
              case "2ล่าง":
                if (ud.betnumber === aw_2down) {
                  ud.result = 1;
                }
                break;
              case "วิ่งบน":
                for (let i = 0; i < run1up.length; i++) {
                  if (ud.betnumber === run1up[i]) {
                    ud.result = 1;
                    break;
                  }
                }
                break;
              case "วิ่งล่าง":
                for (let i = 0; i < run1down.length; i++) {
                  if (ud.betnumber === run1down[i]) {
                    ud.result = 1;
                    break;
                  }
                }
                break;
            }

            if (ud.result === 1) {
              console.log("ud.result-->" + ud.result);

              haveResut = true;

              ud.refund = ud.price * ud.payRate;
              lottobillsResult += ud.refund;
              await updateBillDetail(idld, lottobill_id, billdetail_id, 1, ud.refund);

              //=====keep=======================
              let totalRefund = 0;
              let keepCount = ud.keep.length - 1;

              // ใช้ for...of แทน map เพื่อจัดการ async operations อย่างถูกต้อง
              for (const kp of ud.keep) {
                if (kp.bet_keep > 0) {
                  let bet_refund = kp.bet_keep * kp.payRate;
                  totalRefund += bet_refund;
                  bet_refund = bet_refund - bet_refund * 2;

                  await updateBillKeep(
                    idld,
                    lottobill_id,
                    billdetail_id,
                    kp._id,
                    bet_refund
                  );
                } else {
                  if (kp.order === keepCount) {
                    totalRefund = Math.abs(totalRefund);
                    await updateBillKeep(
                      idld,
                      lottobill_id,
                      billdetail_id,
                      kp._id,
                      totalRefund
                    );
                  }
                }
              }
              //=====keep=======================
            } else {
              // ปรับปรุงเป็น Closed
              await updateBillDetail(idld, lottobill_id, billdetail_id, 0, 0);
            }
          }

          //=====
          if (haveResut) {
            console.log("-------------------------------------------------");
            console.log("lottobillsResult-->", lottobillsResult);
            console.log("-------------------------------------------------");
            await updateLottoBill(idld, lottobill_id, 1, lottobillsResult);

            // อัพเดท lotto_bills collection โดยตรง (ขั้นตอนที่ 3)
            await updateLottoBillDirect(lsm.lottoBillId, 1, lottobillsResult);

            // เพิ่มเงินให้ผู้ใช้และบันทึกประวัติเมื่อถูกรางวัล
            if (lottobillsResult > 0 && lsm.buyer) {
              await updateUserCreditOnWin(
                lsm.buyer,
                lsm.lottoBillId,
                lottobillsResult,
                idld
              );
            }
          } else {
            await updateLottoBill(idld, lottobill_id, 0, 0);

            // อัพเดท lotto_bills collection โดยตรง (ขั้นตอนที่ 3)
            await updateLottoBillDirect(lsm.lottoBillId, 0, 0);
          }
        }

        res.json({ message: "success" });
      } else {
        console.log("lottosumary is null");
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

      const lottosumary = await LotteryBillSummary.findOne({ lottoPeriodId: idld });
      // console.log("------------------------------------------------");
      // console.log("lottosumary-->" + lottosumary);
      // console.log("------------------------------------------------");

      if (lottosumary != null) {
        // ใช้ for...of แทน forEach เพื่อจัดการ async operations อย่างถูกต้อง
        for (const lsm of lottosumary.lottobills) {
          const lottobill_id = lsm._id;
          // const ud = lsm.detail;

          // ใช้ for...of แทน forEach เพื่อจัดการ async operations อย่างถูกต้อง
          for (const ud of lsm.detail) {
            const udresult = await LotteryBillSummary.updateOne(
              { lottoPeriodId: idld }, // Query condition
              {
                $set: {
                  "lottobills.$[r].detail.$[x].result": 0, // แก้ไข array filters ให้ถูกต้อง
                  "lottobills.$[r].detail.$[x].refund": 0, // แก้ไข array filters ให้ถูกต้อง
                },
              },
              {
                arrayFilters: [
                  { "r._id": lottobill_id },
                  { "x._id": ud._id }
                ],
              }
            );
            //console.log("udresult-->", udresult);

            //==================================================
            //keep
            //==================================================
            // ใช้ for...of แทน forEach เพื่อจัดการ async operations อย่างถูกต้อง
            for (const kp of ud.keep) {
              const result = await LotteryBillSummary.updateOne(
                {
                  lottoPeriodId: idld,
                }, // Query condition
                {
                  $set: {
                    "lottobills.$[r].detail.$[x].keep.$[e].bet_refund": 0, // แก้ไข array filters ให้ถูกต้อง
                  },
                },
                {
                  arrayFilters: [
                    { "r._id": lottobill_id },
                    { "x._id": ud._id },
                    { "e._id": kp._id },
                  ],
                }
              );
              //console.log("result-->", result);
            }
          }

          //===================================================
          // สรุป detail เพื่อรวมยอดใน bill
          //===================================================
          const billupdate = await LotteryBillSummary.updateOne(
            {
              lottoPeriodId: idld,
            }, // Query condition
            {
              $set: {
                "lottobills.$[r].betResult": 0, // แก้ไข array filters ให้ถูกต้อง
                "lottobills.$[r].betRefund": 0, // แก้ไข array filters ให้ถูกต้อง
                "lottobills.$[r].status": "open", // แก้ไข array filters ให้ถูกต้อง
              },
            },
            {
              arrayFilters: [
                { "r._id": lottobill_id },
              ],
            }
          );

          // update ยอดใน lottobill
          //===================================================
          // console.log("lsm.lottoBillId-> ", lsm.lottoBillId);
          const query = { _id: lsm.lottoBillId };
          const update = {
            $set: {
              status: "open",
              betResult: 0,
            },
          };

          // console.log("billupdate-->", billupdate);

          //===================================================

          const result = await Lottobill.updateOne(query, update);
          // console.log("result-> ", result);
        }
        // console.log("update_lottosumary-->" + update_lottosumary);
        const update_lottosumary = await LotteryBillSummary.updateOne(
          {
            lottoPeriodId: idld,
          },
          {
            $set: { status: "open" },
          }
        );
        // return lottosumary;
        return { message: "success" };
      } else {
        console.log("lottosumary is null --> ไม่มีรายการแทง");
        let error = { message: "success", error: "lottosumary is null" };
        return error;
      }
    } catch (error) {
      console.error(error);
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
    const billresult = await Lottobill.updateOne(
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
