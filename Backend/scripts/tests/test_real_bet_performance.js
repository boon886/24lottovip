const mongoose = require('mongoose');
const User = require('./models/User');
const LotteryPeriod = require('./models/LotteryPeriod');
const LotteryBill = require('./models/LotteryBill');
const LotteryBillSummary = require('./models/LotteryBillSummary');
const UserCredit = require('./models/UserCredit');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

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

// ฟังก์ชัน getUpline ที่ optimize แล้ว
async function getUpline(idu, idl) {
  const start = Date.now();
  console.log(`🔍 เริ่มต้น getUpline สำหรับ user: ${idu}, lottery: ${idl}`);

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
            if (PRTs[i].name.th == "บาทละ 95") {
              var lt = PRTs[i].lottos;
              for (let j = 0; j < lt.length; j++) {
                if (lt[j].lottoId == idl) {
                  PR = lt[j].rate;
                  CM = lt[j].commission;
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

    return upline;
  } catch (error) {
    const totalDuration = Date.now() - start;
    console.error(`❌ getUpline error (${totalDuration}ms):`, error);
    throw error;
  }
}

// ฟังก์ชัน savedataLogic ที่ optimize แล้ว
const savedataLogic = async (body) => {
  const start = Date.now();
  console.log('🔧 เริ่มต้น savedataLogic...');

  const nows = new Date();

  try {
    console.log('🔍 Debug savedataLogic input:', {
      idu: body.idu,
      idl: body.idl,
      idg: body.idg,
      idgType: typeof body.idg,
      isObjectId: mongoose.Types.ObjectId.isValid(body.idg)
    });

    // เรียกใช้ getUpline
    const { result: upline, duration: uplineDuration } = await measureTime('getUpline', async () => {
      return await getUpline(body.idu, body.idl);
    });

    // สร้าง UPdt
    await measureTime('สร้าง UPdt', async () => {
      var UPdt = [];
      let ord = 0;
      upline.forEach((up) => {
        UPdt.push({
          userId: up.id,
          username: up.username,
          betKeep: 0,
          betDiscount: 0,
          betRefund: 0,
          betExport: 0,
          betReceive: 0,
          payRate: 0,
          order: ord,
        });
        ord++;
      });
    });

    // คำนวณ totalBet
    const { result: totalBets } = await measureTime('คำนวณ totalBet', async () => {
      var totalBet = 0;
      const data = body["data"];
      for (let i = 0; i < data.length; i++) {
        totalBet += parseFloat(body["data"][i].price);
      }
      return totalBet;
    });

    // ตรวจสอบ period ID
    await measureTime('ตรวจสอบ period ID', async () => {
      if (!mongoose.Types.ObjectId.isValid(body.idg)) {
        throw new Error(`Invalid period ID: ${body.idg}`);
      }
    });

    // ค้นหา period
    const { result: lottodialy } = await measureTime('ค้นหา period', async () => {
      return await LotteryPeriod.findOne({ _id: body.idg }).lean();
    });

    // หักเครดิต
    const { result: creditResult } = await measureTime('หักเครดิต', async () => {
      // Optimize: ใช้ projection เพื่อเลือกเฉพาะฟิลด์ที่จำเป็น
      const user = await User.findById(body.idu)
        .select('_id username totalCredit usedCredit remainCredit')
        .lean();

      var totalCredit = user.totalCredit;

      var usedCredit = 0;
      if (user.usedCredit > 0) {
        usedCredit = user.usedCredit;
      }

      var remainCredit = 0;
      if (user.remainCredit > 0) {
        remainCredit = user.remainCredit;
      }

      if (totalCredit < totalBets) {
        throw new Error("not enough credit");
      } else if (remainCredit < totalBets) {
        throw new Error("not enough remain credit");
      } else {
        var usedCr = usedCredit + totalBets;
        var newTotalCredit = remainCredit - totalBets;
        var totalBet = -totalBets;

        // Optimize: ใช้ updateOne แทน findByIdAndUpdate เพื่อลดการโหลดข้อมูล
        await User.updateOne(
          { _id: body.idu },
          {
            $set: {
              remainCredit: newTotalCredit,
              usedCredit: usedCr
            }
          }
        );

        return { newTotalCredit, totalBet, user };
      }
    });

    // บันทึกข้อมูลลง Balance
    const { result: lottobillResult } = await measureTime('บันทึก LotteryBill', async () => {
      var lottobill = new LotteryBill({
        lottoId: body.idl,
        lottoPeriodId: body.idg,
        lottoname: lottodialy.name,
        buyer: body.idu,
        betTotal: totalBets,
        betResult: 0,
        betDiscount: 0,
        betRefund: 0,
        status: "open",
        createdAt: nows,
        note: "",
      });

      var lastId = "";
      await lottobill.save().then((doc) => {
        lastId = doc._id;
        console.log("lastId-> ", lastId);
      });

      return { lastId, lottobill };
    });

    // บันทึกประวัติเครดิต
    await measureTime('บันทึกประวัติเครดิต', async () => {
      var usercredit = new UserCredit({
        actor: body.idu,
        actorUsername: creditResult.user.username,
        target: body.idu,
        targetUsername: creditResult.user.username,
        lottoBillId: lottobillResult.lastId,
        lottoname: lottodialy ? lottodialy.name : "unknown",
        old_credit: creditResult.user.totalCredit,
        new_credit: creditResult.newTotalCredit,
        change_credit: creditResult.totalBet,
        note: "bet",
        timestamp: nows,
      });
      await usercredit.save();
    });

    // สร้าง lb object
    const lb = {
      lottoBillId: lottobillResult.lastId,
      buyer: body.idu,
      betTotal: totalBets,
      betResult: 0,
      betDiscount: 0,
      betRefund: 0,
      status: "open",
      createdAt: nows,
      note: "",
      detail: null,
    };

    // ประมวลผล detail
    await measureTime('ประมวลผล detail', async () => {
      var lottobilldetail = [];
      const data = body["data"];

      for (let i = 0; i < data.length; i++) {
        // แปลงประเภทการแทง
        switch (data[i].type) {
          case "3up":
            data[i].type = "3บน";
            break;
          case "3tos":
            data[i].type = "3โต้ด";
            break;
          case "3down":
            data[i].type = "3ล่าง";
            break;
          case "2up":
            data[i].type = "2บน";
            break;
          case "2down":
            data[i].type = "2ล่าง";
            break;
          case "runup":
            data[i].type = "วิ่งบน";
            break;
          case "rundown":
            data[i].type = "วิ่งล่าง";
            break;
        }

        var numb = data[i].number.toString();

        var ltdt = {
          typeofbet: data[i].type,
          betnumber: numb,
          price: parseFloat(data[i].price),
          payRate: parseFloat(data[i].payRate),
          discount: 0,
          result: 0,
          refund: 0,
          remark: "",
          keep: [],
        };

        // คำนวณ keep
        for (let j = 0; j < upline.length; j++) {
          var keep = upline[j].keep;
          var price = parseFloat(data[i].price);
          var keepPrice = (price * keep) / 100;
          upline[j].keepPrice = keepPrice;
        }

        // คำนวณ keepReceive
        upline.reverse();
        var keepPrice = parseFloat(data[i].price);
        for (let j = 0; j < upline.length; j++) {
          if (j == 0) {
            upline[j].keepReceive = keepPrice;
          } else {
            upline[j].keepReceive = keepPrice;
            var keep = upline[j].keepPrice;
            keepPrice = keepPrice - keep;
          }
        }
        upline.reverse();

        // คำนวณส่วนลด
        var totalDiscount = 0;
        for (let j = 0; j < upline.length; j++) {
          if (j < upline.length - 1) {
            var dis = (upline[j].keepReceive * data[i].commission) / 100;
            if (isNaN(dis)) {
              dis = 0;
            }
            totalDiscount += dis;
            dis = dis - dis * 2;
            upline[j].commission = dis;
          }
        }

        // สร้าง keep array
        for (let j = 0; j < upline.length; j++) {
          var keepData = {
            userId: upline[j].id,
            username: upline[j].username,
            betKeep: upline[j].keepPrice,
            betDiscount: upline[j].commission,
            betRefund: 0,
            betExport: 0,
            betReceive: upline[j].keepReceive,
            payRate: upline[j].payRates,
            order: upline[j].order,
          };
          ltdt.keep.push(keepData);
        }

        lottobilldetail.push(ltdt);
      }

      lb.detail = lottobilldetail;
    });

    // บันทึก LotteryBillSummary
    await measureTime('บันทึก LotteryBillSummary', async () => {
      if (lottodialy) {
        var lottobillsummary = new LotteryBillSummary({
          lottoId: body.idl,
          lottoPeriodId: body.idg,
          lottoname: lottodialy.name,
          buyer: body.idu,
          betTotal: totalBets,
          betResult: 0,
          betDiscount: 0,
          betRefund: 0,
          status: "open",
          createdAt: nows,
          note: "",
          detail: lb.detail,
        });
        await lottobillsummary.save();
      }
    });

    const totalDuration = Date.now() - start;
    console.log(`✅ savedataLogic เสร็จสิ้น: ${totalDuration}ms`);

    return {
      betId: lottobillResult.lastId,
      totalAmount: totalBets,
      newBalance: creditResult.newTotalCredit
    };

  } catch (error) {
    const totalDuration = Date.now() - start;
    console.error(`❌ savedataLogic error (${totalDuration}ms):`, error);
    throw error;
  }
};

const testRealBetPerformance = async () => {
  try {
    console.log('🚀 เริ่มต้นทดสอบการแทงหวยจริงหลัง Optimize...');

    // ดึงข้อมูลจริงจากฐานข้อมูล
    const user = await User.findOne({});
    const period = await LotteryPeriod.findOne({ status: "open" });

    if (!user || !period) {
      console.log('❌ ไม่พบข้อมูลผู้ใช้หรือ period ที่จำเป็น');
      return;
    }

    console.log(`👤 ผู้ใช้: ${user.username} (${user._id})`);
    console.log(`📅 Period: ${period.name} (${period._id})`);

    // ข้อมูลทดสอบการแทง
    const betData = {
      idu: user._id.toString(),
      idl: period.lottoId || "507f1f77bcf86cd799439011",
      idg: period._id.toString(),
      data: [
        {
          type: "2บน",
          number: "12",
          price: 100,
          payRate: 95,
          commission: 5
        },
        {
          type: "3บน",
          number: "123",
          price: 50,
          payRate: 95,
          commission: 5
        }
      ]
    };

    console.log('\n📊 ทดสอบการแทงหวยจริง...');
    const totalStart = Date.now();

    try {
      const result = await savedataLogic(betData);
      const totalTime = Date.now() - totalStart;

      console.log(`\n✅ การแทงหวยสำเร็จ!`);
      console.log(`📊 Bet ID: ${result.betId}`);
      console.log(`💰 จำนวนเงิน: ${result.totalAmount} บาท`);
      console.log(`💳 ยอดเงินใหม่: ${result.newBalance} บาท`);
      console.log(`⏱️ เวลารวมทั้งหมด: ${totalTime}ms`);

      // เปรียบเทียบกับเวลาก่อน optimize (ประมาณ 7174ms)
      const improvement = ((7174 - totalTime) / 7174 * 100).toFixed(1);
      console.log(`🚀 เร็วขึ้น: ${improvement}%`);

    } catch (error) {
      const totalTime = Date.now() - totalStart;
      console.error(`❌ การแทงหวยล้มเหลว (${totalTime}ms):`, error.message);
    }

    console.log('\n✅ การทดสอบการแทงหวยจริงเสร็จสิ้น');

  } catch (error) {
    console.error('❌ Error in real bet performance test:', error);
  } finally {
    mongoose.connection.close();
  }
};

// รันการทดสอบ
testRealBetPerformance(); 