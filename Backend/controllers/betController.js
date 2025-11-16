const LotteryPeriod = require('../models/LotteryPeriod');
const LotteryBill = require('../models/LotteryBill');
const LotteryBet = require('../models/LotteryBet');
const User = require('../models/User');
const LotteryBillSummary = require('../models/LotteryBillSummary');
const PayRate = require('../models/PayRate');
const moment = require('moment-timezone');
const mongoose = require('mongoose');

// Import models สำหรับ savedata logic
const Usercredit = require('../models/UserCredit');

// Import new models สำหรับโครงสร้างใหม่
const LotteryBillDetail = require('../models/LotteryBillDetail');

// Helper functions สำหรับ lottery tickets API
const calculatePotentialWinnings = (details) => {
  if (!details || details.length === 0) return 0;

  return details.reduce((total, detail) => {
    const payRate = parseFloat(detail.payRate) || 0;
    const price = parseFloat(detail.price) || 0;
    return total + (price * payRate);
  }, 0);
};

const getBetTypesSummary = (details) => {
  if (!details || details.length === 0) return 'ไม่ทราบ';

  const types = [...new Set(details.map(d => d.typeofbet))];
  if (types.length === 1) return types[0];
  if (types.length <= 3) return types.join(', ');
  return `${types.slice(0, 2).join(', ')} และอีก ${types.length - 2} ประเภท`;
};

const extractNumbers = (details) => {
  if (!details || details.length === 0) return [];

  return details.map(detail => detail.betnumber).filter(Boolean);
};

const transformBetTypes = (details) => {
  if (!details || details.length === 0) return [];

  const groupedBets = {};

  details.forEach(detail => {
    const type = convertBetTypeToEnglish(detail.typeofbet);
    if (!groupedBets[type]) {
      groupedBets[type] = {
        type: type,
        numbers: [],
        amount: 0
      };
    }
    groupedBets[type].numbers.push(detail.betnumber);
    groupedBets[type].amount += parseFloat(detail.price) || 0;
  });

  return Object.values(groupedBets);
};

const convertBetTypeToEnglish = (thaiType) => {
  const typeMapping = {
    "2บน": "2up",
    "2ล่าง": "2down",
    "3บน": "3up",
    "3ล่าง": "3down",
    "3โต้ด": "3tod",
    "วิ่งบน": "runup",
    "วิ่งล่าง": "rundown"
  };
  return typeMapping[thaiType] || thaiType;
};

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

// ฟังก์ชันแปลงข้อมูลจาก frontend format เป็น savedata format
const transformBetData = async (frontendData) => {
  console.log('🔍 Debug transformBetData input:', {
    drawDate: frontendData.drawDate,
    drawDateType: typeof frontendData.drawDate,
    lotteryId: frontendData.lotteryId,
    customerUsername: frontendData.customerUsername, // เพิ่ม debug log
    customerUsernameType: typeof frontendData.customerUsername // เพิ่ม debug log
  });

  // ค้นหา period ID จากวันที่
  let periodId = frontendData.drawDate;

  // ถ้า drawDate เป็นวันที่ (ไม่ใช่ ObjectId) ให้ค้นหา period
  if (frontendData.drawDate && !mongoose.Types.ObjectId.isValid(frontendData.drawDate)) {
    try {
      // ค้นหา period ที่มี status "open" (ไม่จำกัด lotteryId)
      const period = await LotteryPeriod.findOne({
        status: "open"
      }).sort({ closeAt: 1 }); // เรียงตามวันที่ปิดที่ใกล้ที่สุด

      if (period) {
        periodId = period._id.toString();
        console.log(`🔍 ค้นหา period ID จากวันที่ ${frontendData.drawDate} ได้: ${periodId} (${period.name})`);
      } else {
        // ถ้าไม่พบ period ที่มี status "open" ให้ใช้ period ล่าสุด
        const latestPeriod = await LotteryPeriod.findOne({}).sort({ createdAt: -1 });
        if (latestPeriod) {
          periodId = latestPeriod._id.toString();
          console.log(`🔍 ใช้ period ล่าสุดแทน: ${periodId} (${latestPeriod.name})`);
        } else {
          throw new Error(`ไม่พบ period ใดๆ ในระบบ`);
        }
      }
    } catch (error) {
      console.error('Error finding period:', error);
      throw new Error(`ไม่สามารถค้นหา period สำหรับวันที่ ${frontendData.drawDate}`);
    }
  }

  // Debug: ตรวจสอบข้อมูล items ที่ส่งมาจาก frontend
  console.log('🔍 Debug frontend items:', frontendData.items.map(item => ({
    originalType: item.type,
    convertedType: convertBetType(item.type),
    number: item.number,
    amount: item.amount
  })));

  const result = {
    idu: frontendData.userId,
    idl: frontendData.lotteryId,
    idg: periodId, // period ID
    customerUsername: frontendData.customerUsername || null, // เพิ่ม customerUsername
    data: frontendData.items.map(item => ({
      type: convertBetType(item.type),
      number: item.number,
      price: item.amount,
      payRate: item.rate,
      commission: 100 - item.rate // คำนวณส่วนลด
    }))
  };

  // Debug: ตรวจสอบการแปลงข้อมูล
  const calculatedTotal = result.data.reduce((sum, item) => sum + parseFloat(item.price), 0);
  console.log('🔍 Debug transformBetData การแปลงข้อมูล:', {
    originalTotalAmount: frontendData.totalAmount,
    calculatedTotal: calculatedTotal,
    itemsCount: result.data.length,
    isMatch: Math.abs(calculatedTotal - frontendData.totalAmount) < 0.01,
    items: result.data.map(item => ({
      type: item.type,
      number: item.number,
      price: item.price,
      originalAmount: frontendData.items.find(i => i.number === item.number)?.amount
    }))
  });

  console.log('🔍 Debug transformBetData output:', {
    idg: result.idg,
    idgType: typeof result.idg,
    isObjectId: mongoose.Types.ObjectId.isValid(result.idg),
    customerUsername: result.customerUsername, // เพิ่ม debug log
    customerUsernameType: typeof result.customerUsername // เพิ่ม debug log
  });

  return result;
};

// ฟังก์ชันแปลงประเภทการแทง
const convertBetType = (frontendType) => {
  // Mapping จากภาษาไทยเป็นภาษาอังกฤษ (สำหรับ transformBetData)
  const thToEnMapping = {
    "2บน": "2up",
    "2ล่าง": "2down",
    "3บน": "3up",
    "3ล่าง": "3down",
    "3โต้ด": "3tos",
    "วิ่งบน": "runup",
    "วิ่งล่าง": "rundown"
  };

  // Mapping จากภาษาอังกฤษเป็นภาษาไทย (สำหรับกรณีที่ frontend ส่งภาษาอังกฤษมา)
  const enToThMapping = {
    "2-digit-top": "2บน",
    "2-digit-bottom": "2ล่าง",
    "3-digit-top": "3บน",
    "3-digit-bottom": "3ล่าง",
    "3-digit-tod": "3โต้ด",
    "run-top": "วิ่งบน",
    "run-bottom": "วิ่งล่าง",
    "2up": "2บน",
    "2down": "2ล่าง",
    "3up": "3บน",
    "3down": "3ล่าง",
    "3tos": "3โต้ด",
    "runup": "วิ่งบน",
    "rundown": "วิ่งล่าง"
  };

  // ตรวจสอบว่าเป็นภาษาไทยหรือภาษาอังกฤษ
  if (thToEnMapping[frontendType]) {
    // ถ้าเป็นภาษาไทย ให้แปลงเป็นภาษาอังกฤษ
    return thToEnMapping[frontendType];
  } else if (enToThMapping[frontendType]) {
    // ถ้าเป็นภาษาอังกฤษ ให้แปลงเป็นภาษาไทย
    return enToThMapping[frontendType];
  } else {
    // ถ้าไม่พบ mapping ให้ส่งคืนค่าเดิม
    console.log(`⚠️ ไม่พบ mapping สำหรับ bet type: ${frontendType}`);
    return frontendType;
  }
};

// ฟังก์ชัน getUpline จาก app copy.js (optimized)
async function getUpline(idu, idl) {


  try {
    const upline = [];
    const LD = await User.findById(idu);
    var a = 0;
    if (LD !== null) {
      var parent = LD.parent;
      var SRT = LD.shareRates;
      var string = [];
      var SR = [];
      var PRT = LD.payRates;
      var PR = [];
      var CM = [];

      for (let i = 0; i < SRT.length; i++) {
        const isMatch = SRT[i].lottoId.toString() === idl.toString();
        if (isMatch) {
          SR = SRT[i];
          break;
        }
      }

      if (SR.length != 0) {
        SR["keep_rate"] = 0;  // บังคับให้ member มี keep = 0
        SR["receive_rate"] = 0;
      }

      for (let i = 0; i < PRT.length; i++) {
        if (PRT[i].name.th == "บาทละ 95") {
          var lt = PRT[i].lottos;
          for (let j = 0; j < lt.length; j++) {
            if (lt[j].lottoId.toString() === idl.toString()) {
              PR = lt[j].rate;
              CM = lt[j].commission;
              break;
            }
          }
        }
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


      var t = true;
      do {
        const up = await User.findById(parent);
        var ids = up._id;
        var type = up.type;
        var SRT = up.shareRates;
        var SR = [];
        var PRT = LD.payRates;
        var PR = [];
        var CM = 0;

        for (let i = 0; i < SRT.length; i++) {
          const isMatch = SRT[i].lottoId.toString() === idl.toString();
          if (isMatch) {
            SR = SRT[i];
            break;
          }
        }

        for (let i = 0; i < PRT.length; i++) {
          if (PRT[i].name.th == "บาทละ 95") {
            var lt = PRT[i].lottos;
            for (let j = 0; j < lt.length; j++) {
              if (lt[j].lottoId.toString() === idl.toString()) {
                PR = lt[j].rate;
                CM = lt[j].commission;
                break;
              }
            }
          }
        }

        parent = up.parent;
        if (!parent) {
          upline.push({
            order: a,
            id: ids,
            username: up.username,
            name: up.name,
            type: type,
            status: up.status,
            shareRates: SR,
            payRates: PR,
            commission: CM,
          });
          a++;
          t = false;
        } else {
          upline.push({
            order: a,
            id: ids,
            username: up.username,
            name: up.name,
            type: type,
            status: up.status,
            shareRates: SR,
            payRates: PR,
            commission: CM,
          });
          a++;
        }
      } while (t);

      upline.reverse();

      //----------------------------------------------
      var totalKeep = 0;
      for (let i = 0; i < upline.length; i++) {
        if (!upline[i].shareRates.keep_rate) {
          upline[i].keep = 0;

          const nsr = [];
          nsr.push({
            lottoId: idl.toString(),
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

      //====ผลรวม keep ต้องเป็น 100% ถ้าขาดอีกเท่าไหร่ก็เพิ่มให้ user แรก ==== 
      if (totalKeep != 100) {
        var remineKeep = 100 - totalKeep;
        upline[0].keep += remineKeep;  // เพิ่มส่วนที่เหลือให้ user แรก
      }
      //----------------------------------------------


      return upline;
    } else {
      return null;
    }
  } catch (err) {
    console.log(err);
  }
}

// ฟังก์ชันหลักสำหรับบันทึกการแทง (ปรับปรุงจาก savedata)
const savedataLogic = async (body) => {
  try {
    // 1. ค้นหา lottery period เพื่อหา lotteryId ที่แท้จริง
    const period = await LotteryPeriod.findById(body.idl);
    if (!period) {
      throw new Error(`ไม่พบข้อมูล period: ${body.idl}`);
    }

    // ลองหาชื่อ field ที่ถูกต้อง
    const realLotteryId = period.lotteryId || period.lottoId || period.lottery_id || period.lottery;
    const periodName = period.name || period.title || period.periodName || 'Unknown Period';

    // 2. เรียกใช้ getUpline ด้วย lotteryId ที่แท้จริง (เพื่อเปรียบเทียบกับ shareRates.lottoId)
    const upline = await getUpline(body.idu, realLotteryId);
    if (!upline) {
      throw new Error('ไม่พบข้อมูล upline');
    }

    // 3. คำนวณ totalBet
    let totalBet = 0;
    const data = body.data;
    for (let i = 0; i < data.length; i++) {
      totalBet += parseFloat(data[i].price);
    }

    // 4. ตรวจสอบและจัดการ customer (มี 2 กรณี)
    // กรณี 1: บันทึกปกติ - หักเครดิตจาก user ที่อยู่ใน session (body.idu)
    // กรณี 2: มี customerUsername - หักเครดิตจาก customer (ไม่ใช่ user ที่อยู่ใน session)

    // Debug: ตรวจสอบ customerUsername ที่ได้รับ
    console.log('🔍 Debug savedataLogic - customerUsername:', {
      customerUsername: body.customerUsername,
      customerUsernameType: typeof body.customerUsername,
      hasCustomerUsername: !!body.customerUsername,
      bodyKeys: Object.keys(body)
    });

    // ดึงข้อมูลผู้ใช้ที่แทง (user ที่อยู่ใน session)
    const user = await User.findById(body.idu);
    if (!user) {
      throw new Error('ไม่พบข้อมูลผู้ใช้');
    }

    let customerUser = null;
    let creditUser = null; // ผู้ใช้ที่จะหักเครดิต

    // ตรวจสอบว่ามี customerUsername หรือไม่
    if (body.customerUsername) {
      // ===== กรณี 2: มี customerUsername =====
      // หา customer user จาก username
      customerUser = await User.findOne({ username: body.customerUsername });
      if (!customerUser) {
        throw new Error(`ไม่พบข้อมูลลูกค้า: ${body.customerUsername}`);
      }
      // หักเครดิตจาก customer (ไม่ใช่ user ที่อยู่ใน session)
      creditUser = customerUser;
      console.log(`👤 กรณี 2 - พบลูกค้า: ${customerUser.username} (${customerUser.name}) - จะหักเครดิตจากลูกค้านี้`);
    } else {
      // ===== กรณี 1: บันทึกปกติ =====
      // หักเครดิตจาก user ที่อยู่ใน session
      creditUser = user;
      console.log(`👤 กรณี 1 - บันทึกปกติ - จะหักเครดิตจาก user ใน session: ${user.username} (${user.name})`);
    }

    // 5. ตรวจสอบเครดิตของผู้ใช้ที่จะหัก
    var totalCredit = creditUser.totalCredit;
    var usedCredit = creditUser.usedCredit || 0;
    var remainCredit = creditUser.remainCredit || 0;

    if (remainCredit < totalBet) {
      throw new Error("not enough remain credit");
    }

    // 6. หักเครดิต
    var newUsedCredit = usedCredit + totalBet;
    var newRemainCredit = remainCredit - totalBet;

    await User.updateOne(
      { _id: creditUser._id },
      {
        $set: {
          remainCredit: newRemainCredit,
          usedCredit: newUsedCredit
        }
      }
    );

    // 7. ใช้ข้อมูล period ที่ค้นหาไว้แล้ว
    const lottodialy = period; // ใช้ period ที่ค้นหาไว้แล้วจากขั้นตอนที่ 1

    // 8. สร้างและบันทึก LotteryBill (lotto_bills collection)
    // Debug: ตรวจสอบ customerUsername ก่อนบันทึก
    console.log('🔍 Debug savedataLogic - ก่อนบันทึก LotteryBill:', {
      customerUsername: body.customerUsername,
      customerUsernameType: typeof body.customerUsername,
      hasCustomerUsername: !!body.customerUsername,
      willSave: body.customerUsername || null
    });

    const lottobill = new LotteryBill({
      lottoId: realLotteryId, // ใช้ lotteryId ที่แท้จริง
      lottoPeriodId: body.idl, // period id
      userId: body.idu, // ✅ user ที่อยู่ใน session (ผู้ใช้ที่แทง)
      customerUsername: body.customerUsername || null, // ✅ บันทึก customerUsername (กรณี 2 เท่านั้น)
      lottoname: Array.isArray(lottodialy?.name) ? lottodialy.name : (lottodialy?.name ? [lottodialy.name] : []), // ✅ ใช้ Array
      betTotal: totalBet,
      betResult: 0,
      betDiscount: 0,
      betRefund: 0,
      status: "open",
      createdAt: new Date(),
      note: "",
    });

    const savedBill = await lottobill.save();

    // Debug: ตรวจสอบ customerUsername หลังบันทึก
    console.log('🔍 Debug savedataLogic - หลังบันทึก LotteryBill:', {
      billId: savedBill._id,
      customerUsername: savedBill.customerUsername,
      customerUsernameType: typeof savedBill.customerUsername
    });

    if (body.customerUsername) {
      console.log(`✅ บันทึก LotteryBill: ${savedBill._id} (กรณี 2 - ลูกค้า: ${body.customerUsername})`);
    } else {
      console.log(`✅ บันทึก LotteryBill: ${savedBill._id} (กรณี 1 - บันทึกปกติ)`);
    }

    // 9. บันทึกประวัติเครดิต
    // กรณี 1: บันทึกประวัติเครดิตของ user ที่อยู่ใน session (body.idu)
    // กรณี 2: บันทึกประวัติเครดิตของ customer (creditUser = customerUser)
    const usercredit = new Usercredit({
      actor: body.idu, // ผู้ใช้ที่แทง (actor = user ที่อยู่ใน session)
      actorUsername: user.username,
      target: creditUser._id, // ผู้ใช้ที่หักเครดิต
      // กรณี 1: target = user ที่อยู่ใน session (body.idu)
      // กรณี 2: target = customer (ไม่ใช่ user ที่อยู่ใน session)
      targetUsername: creditUser.username,
      lottoBillId: savedBill._id,
      lottoname: lottodialy?.name || '',
      old_credit: totalCredit,
      new_credit: newRemainCredit,
      change_credit: -totalBet,
      note: body.customerUsername ? `bet (ลูกค้า: ${body.customerUsername})` : "bet",
      timestamp: new Date(),
      transaction_type: 'betting'
    });
    await usercredit.save();

    if (body.customerUsername) {
      console.log(`✅ บันทึกประวัติเครดิต (กรณี 2): ${creditUser.username} (customer) - หัก ${totalBet} บาท`);
    } else {
      console.log(`✅ บันทึกประวัติเครดิต (กรณี 1): ${creditUser.username} (user ใน session) - หัก ${totalBet} บาท`);
    }

    // 10. ประมวลผล detail ทั้งหมดและบันทึกลง lotto_billdetails เป็น 1 document
    const detailArray = [];

    for (let i = 0; i < data.length; i++) {
      // แปลงประเภทการแทง
      let betType = data[i].type;
      switch (betType) {
        case "3up": betType = "3บน"; break;
        case "3tos": betType = "3โต้ด"; break;
        case "3down": betType = "3ล่าง"; break;
        case "2up": betType = "2บน"; break;
        case "2down": betType = "2ล่าง"; break;
        case "runup": betType = "วิ่งบน"; break;
        case "rundown": betType = "วิ่งล่าง"; break;
      }

      const price = parseFloat(data[i].price);
      const betnumber = data[i].number.toString();
      const keepArray = [];

      // คำนวณการแบ่งยอดตาม keep percentage
      let currentReceive = price; // ยอดที่ไหลผ่านแต่ละ level
      let totalDiscountAmount = 0; // รวม discount ทั้งหมด (ยอดติดลบ)
      const commission = parseFloat(data[i].commission || 0); // อัตรา commission

      // คำนวณ discount ของแต่ละ user ก่อน
      const tempKeepArray = [];
      for (let j = 0; j < upline.length; j++) {
        const keep = upline[j].keep;
        const isPlayer = upline[j].order === 0; // คนแทง

        // bet_keep: ส่วนที่ user ได้ตามอัตราส่วน keep
        const keepAmount = isPlayer ? 0 : (price * keep) / 100;

        // bet_discount: ใครที่มี keep > 0 ต้องจ่าย discount (ยอดติดลบ)
        const discount = keepAmount > 0 ? -((keepAmount * commission) / 100) : 0;
        totalDiscountAmount += discount; // รวมยอดติดลบ

        tempKeepArray.push({
          keepAmount,
          discount,
          isPlayer,
          userIndex: j
        });
      }

      // สร้าง keep array โดยเรียงจาก order สูงไปต่ำ
      for (let j = upline.length - 1; j >= 0; j--) {
        const tempData = tempKeepArray.find(item => item.userIndex === j);
        const keepAmount = tempData.keepAmount;
        const isPlayer = tempData.isPlayer;

        // bet_discount: order 0 ได้รับเป็นยอดบวก (เท่ากับผลรวมที่ติดลบ แต่เป็นบวก)
        const discount = isPlayer ? Math.abs(totalDiscountAmount) : tempData.discount;

        keepArray.push({
          userId: upline[j].id,
          bet_keep: keepAmount,
          bet_discount: discount,
          bet_refund: 0,
          bet_receive: currentReceive, // ยอดที่ user นี้ได้รับ
          order: upline[j].order || 0
        });

        // ลดยอดที่จะส่งต่อไปยัง level ถัดไป
        currentReceive -= keepAmount;
      }

      // เรียงลำดับ keep array ตาม order
      keepArray.sort((a, b) => a.order - b.order);

      // เพิ่ม detail เข้า array (รวม keeps ไว้ใน detail)
      detailArray.push({
        typeofbet: betType,
        betnumber: betnumber,
        price: price,
        payRate: parseFloat(data[i].payRate),
        discount: 0,
        result: 0,
        refund: 0,
        remark: "",
        keeps: keepArray // ✅ เก็บ keeps ไว้ใน detail
      });
    }

    // 11. สร้างและบันทึก LotteryBillDetail 1 document สำหรับ detail ทั้งหมด (lotto_billdetails collection)
    const billDetail = new LotteryBillDetail({
      lottoBillId: savedBill._id,
      lottoId: realLotteryId,
      lottoPeriodId: body.idl,
      detail: detailArray // ✅ เก็บ detail ทั้งหมดเป็น array ใน 1 document
    });

    const savedDetail = await billDetail.save();
    console.log(`✅ บันทึก LotteryBillDetail: ${savedDetail._id} (${detailArray.length} รายการ detail)`);

    console.log(`✅ บันทึกการแทงสำเร็จ:`);
    console.log(`   📦 LotteryBill: ${savedBill._id}`);
    console.log(`   📋 LotteryBillDetail: ${savedDetail._id} (${detailArray.length} รายการ)`);
    console.log(`   💰 ยอด: ${totalBet} บาท | เหลือ: ${newRemainCredit} บาท`);

    return {
      betId: savedBill._id,
      totalAmount: totalBet,
      newBalance: newRemainCredit,
      detailsCount: detailArray.length
    };

  } catch (error) {
    console.error('❌ Error in savedataLogic:', error);
    throw error;
  }
};

const betController = {
  // POST /api/bets - สร้างการเดิมพันใหม่ (ใช้ savedata logic)
  createBet: async (req, res) => {
    const totalStart = Date.now();
    console.log('🚀 เริ่มต้นการแทงหวย...');

    try {
      const {
        lotteryId,
        lotteryName,
        drawDate,
        items,
        totalAmount,
        potentialWinnings,
        userId,
        customerUsername // เพิ่ม customerUsername ใน destructuring
      } = req.body;

      // Debug: ตรวจสอบ customerUsername ที่ได้รับจาก request
      console.log('🔍 Debug createBet - Request body:', {
        hasCustomerUsername: !!req.body.customerUsername,
        customerUsername: req.body.customerUsername,
        customerUsernameType: typeof req.body.customerUsername,
        allBodyKeys: Object.keys(req.body)
      });

      // ตรวจสอบข้อมูลจำเป็น
      await measureTime('ตรวจสอบข้อมูลจำเป็น', async () => {
        if (!lotteryId || !lotteryName || !drawDate || !items || !Array.isArray(items) || items.length === 0) {
          throw new Error('ข้อมูลไม่ครบถ้วน กรุณาตรวจสอบข้อมูลการแทงหวย');
        }

        if (!userId) {
          throw new Error('ไม่พบข้อมูลผู้ใช้งาน');
        }

        // ตรวจสอบรูปแบบ drawDate
        if (!/^\d{4}-\d{2}-\d{2}$/.test(drawDate)) {
          throw new Error('รูปแบบวันที่ไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)');
        }

        // ตรวจสอบว่า totalAmount ตรงกับยอดรวมของ items
        const calculatedTotal = items.reduce((sum, item) => sum + (item.amount || 0), 0);
        console.log('🔍 Debug ตรวจสอบยอดรวม:', {
          calculatedTotal: calculatedTotal,
          totalAmount: totalAmount,
          difference: Math.abs(calculatedTotal - totalAmount),
          isMatch: Math.abs(calculatedTotal - totalAmount) < 0.01
        });

        if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
          throw new Error(`ยอดรวมไม่ถูกต้อง คำนวณได้ ${calculatedTotal} บาท แต่ระบุ ${totalAmount} บาท`);
        }

        // ตรวจสอบข้อมูลรายการแทงแต่ละรายการ
        for (const item of items) {
          if (!item.type || !item.number || !item.amount || item.amount <= 0) {
            throw new Error('ข้อมูลรายการแทงไม่ถูกต้อง');
          }

          // ตรวจสอบขอบเขตการแทง
          if (item.amount < 1 || item.amount > 500) {
            throw new Error(`จำนวนเงินแทงต้องอยู่ระหว่าง 1-500 บาท (พบ: ${item.amount} บาท)`);
          }
        }
      });

      // ตรวจสอบว่าผู้ใช้มีอยู่จริง
      const { result: user } = await measureTime('ค้นหาข้อมูลผู้ใช้', async () => {
        const user = await User.findById(userId);
        if (!user) {
          throw new Error('ไม่พบผู้ใช้งานในระบบ');
        }

        console.log('🔍 Debug ข้อมูลผู้ใช้:', {
          userId: user._id,
          username: user.username,
          totalCredit: user.totalCredit,
          usedCredit: user.usedCredit,
          remainCredit: user.remainCredit
        });

        return user;
      });

      // ตรวจสอบยอดเงิน (ถ้ามี customerUsername ให้ตรวจสอบยอดเงินของ customer แทน)
      await measureTime('ตรวจสอบยอดเงินเบื้องต้น', async () => {
        let creditUser = user; // ผู้ใช้ที่จะตรวจสอบยอดเงิน

        // ถ้ามี customerUsername ให้ตรวจสอบยอดเงินของ customer
        if (req.body.customerUsername) {
          const customerUser = await User.findOne({ username: req.body.customerUsername });
          if (!customerUser) {
            throw new Error(`ไม่พบข้อมูลลูกค้า: ${req.body.customerUsername}`);
          }
          creditUser = customerUser;
          console.log('🔍 Debug ยอดเงินลูกค้า:', {
            customerUsername: customerUser.username,
            remainCredit: customerUser.remainCredit,
            totalAmount: totalAmount,
            isEnough: customerUser.remainCredit >= totalAmount
          });
        } else {
          console.log('🔍 Debug ยอดเงินผู้ใช้:', {
            remainCredit: user.remainCredit,
            totalAmount: totalAmount,
            isEnough: user.remainCredit >= totalAmount
          });
        }

        // ตรวจสอบเบื้องต้นว่ายอดเงินเพียงพอหรือไม่
        if (creditUser.remainCredit < totalAmount) {
          throw new Error('ยอดเงินไม่เพียงพอ');
        }
      });

      // แปลงข้อมูลจาก frontend format เป็น savedata format
      const { result: transformedData } = await measureTime('แปลงข้อมูล', async () => {
        return await transformBetData(req.body);
      });

      // เรียกใช้ savedata logic
      const { result: result, duration: savedataDuration } = await measureTime('บันทึกข้อมูล (savedataLogic)', async () => {
        return await savedataLogic(transformedData);
      });

      // ส่ง response กลับ
      await measureTime('ส่ง response', async () => {
        res.json({
          success: true,
          message: "แทงหวยสำเร็จ",
          data: {
            betId: result.betId,
            totalAmount: result.totalAmount,
            potentialWinnings: potentialWinnings,
            itemsCount: items.length,
            status: 'pending',
            createdAt: new Date().toISOString(),
            newBalance: result.newBalance
          }
        });
      });

      const totalDuration = Date.now() - totalStart;
      console.log(`✅ บันทึกการแทงหวยสำเร็จ: ${result.betId} | ผู้ใช้: ${user.username} | จำนวน: ${result.totalAmount} บาท`);
      console.log(`⏱️ เวลารวมทั้งหมด: ${totalDuration}ms (savedataLogic: ${savedataDuration}ms)`);

    } catch (error) {
      const totalDuration = Date.now() - totalStart;
      console.error(`❌ Error creating bet (${totalDuration}ms):`, error);

      // แสดงข้อความข้อผิดพลาดให้เหมาะสมกับแต่ละสถานการณ์
      if (error.message?.includes("not enough credit")) {
        res.status(400).json({
          success: false,
          message: "ยอดเงินไม่เพียงพอ กรุณาเติมเงินเพื่อทำรายการแทงหวย"
        });
      } else if (error.message?.includes("not enough remain credit")) {
        res.status(400).json({
          success: false,
          message: "ยอดเงินคงเหลือไม่เพียงพอ"
        });
      } else {
        res.status(500).json({
          success: false,
          message: error.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูลการแทงหวย"
        });
      }
    }
  },

  // GET /api/bets/balance - ดึงยอดเงินคงเหลือ
  getBalance: async (req, res) => {
    try {
      const { userId } = req.query;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'ไม่พบข้อมูลผู้ใช้งาน'
        });
      }

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบผู้ใช้งานในระบบ'
        });
      }

      res.json({
        success: true,
        data: {
          balance: user.remainCredit,
          remainCredit: user.remainCredit,
          usedCredit: user.usedCredit || 0,
          totalCredit: user.totalCredit,
          userId: user._id,
          username: user.username,
          name: user.name
        }
      });

    } catch (error) {
      console.error('Error fetching balance:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูลยอดเงิน'
      });
    }
  },

  // GET /api/bets/user/:userId - ดึงรายการแทงของผู้ใช้
  getUserBets: async (req, res) => {
    try {
      const { userId } = req.params;
      const { page = 1, limit = 10, status } = req.query;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'ไม่พบข้อมูลผู้ใช้งาน'
        });
      }

      // ตรวจสอบ user
      const userObjectId = new mongoose.Types.ObjectId(userId);
      const user = await User.findById(userObjectId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบผู้ใช้งานในระบบ'
        });
      }

      // 1. ค้นหา lotto_periods โดยใช้ day_round = วันปัจจุบัน
      const today = moment.tz('Asia/Bangkok').format('YYYY-MM-DD');
      const { date, allDates } = req.query; // Optional: filter by specific date or allDates=true

      let periods = [];

      if (allDates === 'true' || allDates === true) {
        // ดึงข้อมูลทั้งหมด (สำหรับ pagination หรือดูประวัติ)
        console.log('🔍 Searching all periods');
        periods = await LotteryPeriod.find({})
          .select('_id lottoId name status day_round day_rounds')
          .sort({ day_round: -1, day_rounds: -1, createdAt: -1 })
          .limit(1000); // จำกัดไว้ 1000 periods เพื่อประสิทธิภาพ
      } else {
        // เริ่มจากวันที่ปัจจุบัน - ค้นหาด้วย day_round ก่อน
        const searchDate = date || today;
        console.log('🔍 Searching periods for date:', searchDate, '(using day_round)');

        // ลองค้นหาด้วย day_round ก่อน
        periods = await LotteryPeriod.find({
          day_round: searchDate
        }).select('_id lottoId name status day_round day_rounds');

        // ถ้าไม่พบด้วย day_round ให้ลอง day_rounds เป็น fallback
        if (periods.length === 0) {
          console.log('⚠️ No periods found with day_round, trying day_rounds...');
          periods = await LotteryPeriod.find({
            day_rounds: searchDate
          }).select('_id lottoId name status day_round day_rounds');
        }

        // ถ้าไม่มีข้อมูลวันนี้และไม่ได้ระบุวันที่ ให้ลองดูวันล่าสุดที่มีข้อมูล
        if (periods.length === 0 && !date) {
          console.log('⚠️ No periods found for today, searching recent periods...');
          const recentPeriod = await LotteryPeriod.findOne({})
            .select('_id lottoId name status day_round day_rounds')
            .sort({ day_round: -1, day_rounds: -1, createdAt: -1 });

          if (recentPeriod) {
            const recentDate = recentPeriod.day_round || recentPeriod.day_rounds;
            console.log('📅 Found recent period date:', recentDate);
            periods = await LotteryPeriod.find({
              $or: [
                { day_round: recentDate },
                { day_rounds: recentDate }
              ]
            }).select('_id lottoId name status day_round day_rounds');
          }
        }
      }

      if (!periods || periods.length === 0) {
        console.log('⚠️ No periods found');
        return res.json({
          success: true,
          data: {
            bets: [],
            pagination: {
              current: parseInt(page),
              pages: 0,
              total: 0
            }
          }
        });
      }

      const periodIds = periods.map(p => p._id);
      console.log('📋 Found periods:', periodIds.length, 'periods');

      // 2. ค้นหาใน lotto_bills โดยใช้ 2 เงื่อนไข:
      //    - lotto_bills.buyer = userId
      //    - lotto_bills.lottoPeriodId = period._id
      const bills = await LotteryBill.find({
        buyer: userObjectId,
        lottoPeriodId: { $in: periodIds }
      })
        .populate('lottoId', 'name')
        .populate('lottoPeriodId', 'name day_round day_rounds status')
        .sort({ createdAt: -1 })
        .lean();

      console.log('📊 Found lotto_bills:', bills.length);

      // 3. ดึง detail จาก lottery_billsumaries เพื่อหา detail ของแต่ละ bill
      const billIds = bills.map(b => b._id);
      const billSummaries = await LotteryBillSummary.find({
        lottoPeriodId: { $in: periodIds },
        'lottobills.lottoBillId': { $in: billIds }
      })
        .populate('lottoId', 'name')
        .lean();

      // สร้าง map สำหรับดึง detail จาก billSummaries
      const billDetailMap = {};
      billSummaries.forEach(summary => {
        if (!summary.lottobills || summary.lottobills.length === 0) return;
        summary.lottobills.forEach(bill => {
          const billIdStr = (bill.lottoBillId || bill._id)?.toString();
          if (billIdStr && bill.detail) {
            billDetailMap[billIdStr] = {
              detail: bill.detail,
              summary: summary
            };
          }
        });
      });

      // 4. แปลงข้อมูล bills เป็น format ที่ต้องการ
      const allBets = [];

      bills.forEach(bill => {
        const billIdStr = bill._id.toString();

        // กรองตาม status ถ้ามี
        if (status) {
          const billStatus = bill.status?.toLowerCase();
          const filterStatus = status.toLowerCase();
          if (billStatus !== filterStatus &&
            !(filterStatus === 'pending' && (billStatus === 'open' || billStatus === 'pending')) &&
            !(filterStatus === 'winning' && billStatus === 'close' && bill.betResult > 0) &&
            !(filterStatus === 'losing' && billStatus === 'close' && bill.betResult === 0)) {
            return;
          }
        }

        // ดึง detail จาก billDetailMap
        const billDetail = billDetailMap[billIdStr];
        const items = [];

        if (billDetail && billDetail.detail && billDetail.detail.length > 0) {
          billDetail.detail.forEach(detail => {
            items.push({
              type: detail.typeofbet || 'unknown',
              number: detail.betnumber || '-',
              amount: detail.price || 0,
              category: detail.typeofbet || '',
              label: detail.typeofbet || '',
              potentialWinning: (detail.price || 0) * (detail.payRate || 0),
              rate: detail.payRate || 0
            });
          });
        }

        // ถ้าไม่มี items ให้สร้างจาก billTotal
        if (items.length === 0) {
          items.push({
            type: 'unknown',
            number: '-',
            amount: bill.betTotal || 0,
            category: '',
            label: '',
            potentialWinning: bill.betResult || 0,
            rate: 0
          });
        }

        // กำหนด status
        let betStatus = 'pending';
        if (bill.status === 'close') {
          betStatus = bill.betResult > 0 ? 'winning' : 'losing';
        } else if (bill.status) {
          betStatus = bill.status.toLowerCase();
        }

        // แปลง lotteryName ให้รองรับทั้ง array และ object
        let lotteryName = 'ไม่ระบุ';
        const lottoNameSource = bill.lottoname || bill.lottoId?.name || billDetail?.summary?.lottoId?.name;

        if (lottoNameSource) {
          if (Array.isArray(lottoNameSource)) {
            const nameObj = lottoNameSource.find(n => n && (n.th || n.en)) || lottoNameSource[0];
            lotteryName = nameObj?.th || nameObj?.en || nameObj || 'ไม่ระบุ';
          } else if (typeof lottoNameSource === 'object') {
            lotteryName = lottoNameSource.th || lottoNameSource.en || 'ไม่ระบุ';
          } else {
            lotteryName = lottoNameSource;
          }
        }

        const period = bill.lottoPeriodId || periods.find(p => p._id.toString() === bill.lottoPeriodId?.toString());
        const drawDate = period?.day_round || period?.day_rounds || today;

        allBets.push({
          _id: bill._id,
          betId: bill._id.toString(),
          userId: userObjectId,
          lotteryId: bill.lottoId?._id?.toString() || '',
          lotteryName: lotteryName,
          drawDate: drawDate,
          items: items,
          totalAmount: bill.betTotal || 0,
          potentialWinnings: items.reduce((sum, item) => sum + item.potentialWinning, 0),
          status: betStatus,
          betResult: bill.betResult || 0,
          betDiscount: bill.betDiscount || 0,
          betRefund: bill.betRefund || 0,
          createdAt: bill.createdAt || new Date(),
          updatedAt: new Date()
        });
      });

      // เรียงลำดับตาม createdAt (ใหม่สุดก่อน)
      allBets.sort((a, b) => {
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        return dateB - dateA;
      });

      // Pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      const paginatedBets = allBets.slice(skip, skip + parseInt(limit));
      const total = allBets.length;

      console.log('✅ Returning bets:', paginatedBets.length, 'out of', total);

      res.json({
        success: true,
        data: {
          bets: paginatedBets,
          pagination: {
            current: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            total: total
          }
        }
      });

    } catch (error) {
      console.error('Error fetching user bets:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงรายการแทง',
        error: error.message
      });
    }
  },

  // GET /api/bets/:betId - ดึงข้อมูลการแทงตาม betId
  getBetById: async (req, res) => {
    try {
      const { betId } = req.params;

      if (!betId) {
        return res.status(400).json({
          success: false,
          message: 'ไม่พบข้อมูล betId'
        });
      }

      const bet = await LotteryBet.findById(betId);
      if (!bet) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบข้อมูลการแทง'
        });
      }

      res.json({
        success: true,
        data: bet
      });

    } catch (error) {
      console.error('Error fetching bet by ID:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูลการแทง'
      });
    }
  },

  // GET /api/bets/bills - ดึงใบเสร็จ
  getBills: async (req, res) => {
    try {
      const { userId, billId } = req.query;

      let query = {};
      if (userId) query.userId = userId;
      if (billId) query.billId = billId;

      const bills = await LotteryBill.find(query).sort({ createdAt: -1 });

      res.json({
        success: true,
        data: bills
      });

    } catch (error) {
      console.error('Error fetching bills:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงใบเสร็จ'
      });
    }
  },

  // GET /api/bets/test/upline - ทดสอบฟังก์ชัน getUpline
  testGetUpline: async (req, res) => {
    const start = Date.now();
    console.log('🧪 เริ่มต้นทดสอบ getUpline...');

    try {
      const { userId, lotteryId } = req.query;

      // ตรวจสอบข้อมูลจำเป็น
      if (!userId || !lotteryId) {
        return res.status(400).json({
          success: false,
          message: 'กรุณาระบุ userId และ lotteryId',
          example: {
            userId: '507f1f77bcf86cd799439011',
            lotteryId: '507f1f77bcf86cd799439012'
          }
        });
      }

      // ตรวจสอบว่า userId เป็น ObjectId ที่ถูกต้อง
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
          success: false,
          message: 'userId ไม่ถูกต้อง (ต้องเป็น ObjectId)',
          provided: userId
        });
      }

      // ตรวจสอบว่า lotteryId เป็น ObjectId ที่ถูกต้อง
      if (!mongoose.Types.ObjectId.isValid(lotteryId)) {
        return res.status(400).json({
          success: false,
          message: 'lotteryId ไม่ถูกต้อง (ต้องเป็น ObjectId)',
          provided: lotteryId
        });
      }

      console.log(`🔍 ทดสอบ getUpline สำหรับ user: ${userId}, lottery: ${lotteryId}`);

      // เรียกใช้ฟังก์ชัน getUpline
      const upline = await getUpline(userId, lotteryId);

      const duration = Date.now() - start;
      console.log(`✅ ทดสอบ getUpline เสร็จสิ้น: ${duration}ms`);

      // ส่งผลลัพธ์กลับ
      res.json({
        success: true,
        message: 'ทดสอบ getUpline สำเร็จ',
        data: {
          userId: userId,
          lotteryId: lotteryId,
          uplineCount: upline.length,
          duration: `${duration}ms`,
          upline: upline.map((up, index) => ({
            order: up.order,
            userId: up.id,
            username: up.username,
            name: up.name,
            type: up.type,
            totalCredit: up.totalCredit,
            status: up.status,
            shareRates: up.shareRates,
            payRates: up.payRates,
            commission: up.commission,
            keep: up.keep
          }))
        }
      });

    } catch (error) {
      const duration = Date.now() - start;
      console.error(`❌ ทดสอบ getUpline error (${duration}ms):`, error);

      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการทดสอบ getUpline',
        error: error.message,
        duration: `${duration}ms`
      });
    }
  },

  // GET /api/bets/test/payrates - ดึงข้อมูล pay_rates
  getPayRates: async (req, res) => {
    try {
      console.log('🔍 ดึงข้อมูล pay_rates...');

      const payRates = await PayRate.find({}).lean();

      console.log(`✅ ดึงข้อมูล pay_rates สำเร็จ: ${payRates.length} รายการ`);

      res.json({
        success: true,
        message: 'ดึงข้อมูล pay_rates สำเร็จ',
        data: {
          count: payRates.length,
          payRates: payRates.map(pr => ({
            _id: pr._id,
            name: pr.name,
            default: pr.default,
            enabled: pr.enabled,
            lottosCount: pr.lottos ? pr.lottos.length : 0,
            lottos: pr.lottos ? pr.lottos.map(lotto => ({
              lottoId: lotto.lottoId,
              enabled: lotto.enabled,
              rate: lotto.rate,
              commission: lotto.commission
            })) : []
          }))
        }
      });

    } catch (error) {
      console.error('❌ Error fetching pay_rates:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูล pay_rates',
        error: error.message
      });
    }
  },

  // GET /api/bets/test/users - ดึงข้อมูล users พร้อม payRates
  getUsers: async (req, res) => {
    try {
      console.log('🔍 ดึงข้อมูล users...');

      const users = await User.find({})
        .select('_id username name type status parent payRates shareRates totalCredit remainCredit usedCredit')
        .lean();

      console.log(`✅ ดึงข้อมูล users สำเร็จ: ${users.length} รายการ`);

      res.json({
        success: true,
        message: 'ดึงข้อมูล users สำเร็จ',
        data: {
          count: users.length,
          users: users.map(user => ({
            _id: user._id,
            username: user.username,
            name: user.name,
            type: user.type,
            status: user.status,
            parent: user.parent,
            totalCredit: user.totalCredit,
            remainCredit: user.remainCredit,
            usedCredit: user.usedCredit,
            payRatesCount: user.payRates ? user.payRates.length : 0,
            shareRatesCount: user.shareRates ? user.shareRates.length : 0,
            payRates: user.payRates ? user.payRates.map(pr => ({
              rateId: pr.rateId,
              name: pr.name,
              default: pr.default,
              enabled: pr.enabled,
              lottosCount: pr.lottos ? pr.lottos.length : 0
            })) : [],
            shareRates: user.shareRates ? user.shareRates.map(sr => ({
              lottoId: sr.lottoId,
              enabled: sr.enabled,
              receive_rate: sr.receive_rate,
              keep_rate: sr.keep_rate,
              downline_rate: sr.downline_rate
            })) : []
          }))
        }
      });

    } catch (error) {
      console.error('❌ Error fetching users:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูล users',
        error: error.message
      });
    }
  },

  // GET /api/bets/tickets - ดึงรายการโพยหวย (lottery tickets) ของผู้ใช้
  getLotteryTickets: async (req, res) => {
    try {
      const { userId, page = 1, limit = 20 } = req.query;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'ไม่พบข้อมูลผู้ใช้งาน'
        });
      }

      // ตรวจสอบและแปลง page และ limit เป็นตัวเลข
      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 20;
      const skip = (pageNum - 1) * limitNum;

      // ตรวจสอบว่า userId เป็น ObjectId หรือ username (LINE user ID)
      let userObjectId;
      if (mongoose.Types.ObjectId.isValid(userId)) {
        // ถ้าเป็น ObjectId ให้ใช้ตรงๆ
        userObjectId = new mongoose.Types.ObjectId(userId);
        console.log('🎫 ดึงรายการโพยหวยจาก lotto_bills สำหรับผู้ใช้ (ObjectId):', userId, `(หน้า ${pageNum}, ${limitNum} รายการต่อหน้า)`);
      } else {
        // ถ้าไม่ใช่ ObjectId ให้ค้นหาจาก username (LINE user ID)
        console.log('🔍 ค้นหาผู้ใช้จาก username (LINE user ID):', userId);
        const user = await User.findOne({ username: userId }).lean();
        if (!user) {
          return res.status(404).json({
            success: false,
            message: 'ไม่พบข้อมูลผู้ใช้'
          });
        }
        userObjectId = new mongoose.Types.ObjectId(user._id);
        console.log('✅ พบผู้ใช้:', user._id, `(username: ${user.username})`);
        console.log('🎫 ดึงรายการโพยหวยจาก lotto_bills สำหรับผู้ใช้ (username):', userId, `→ ${user._id} (หน้า ${pageNum}, ${limitNum} รายการต่อหน้า)`);
      }

      // สร้าง query สำหรับค้นหา (ใช้ userId แทน buyer ตาม schema ใหม่)
      const query = {
        userId: userObjectId
      };

      // นับจำนวนทั้งหมดก่อน pagination
      const total = await LotteryBill.countDocuments(query);

      // ค้นหาข้อมูลจาก lotto_bills โดยค้นหาจาก userId พร้อม pagination
      const lottoBills = await LotteryBill.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean();

      console.log(`📊 พบข้อมูลใน lotto_bills: ${lottoBills.length}/${total} รายการ (หน้า ${pageNum})`);

      // คำนวณจำนวนหน้าทั้งหมด
      const totalPages = Math.ceil(total / limitNum);

      // ส่งผลเป็น JSON พร้อม pagination
      res.json({
        success: true,
        data: {
          tickets: lottoBills,
          pagination: {
            current: pageNum,
            pages: totalPages,
            total: total,
            limit: limitNum
          }
        },
        count: lottoBills.length
      });

    } catch (error) {
      console.error('❌ Error fetching lottery tickets from lotto_bills:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูลโพยหวยจาก lotto_bills',
        error: error.message
      });
    }
  },

  // GET /api/bets/tickets/:billId/details - ดึงรายละเอียดรายการแทงจาก LotteryBill และ LotteryBillDetail
  getTicketDetails: async (req, res) => {
    try {
      const { billId } = req.params;

      if (!billId) {
        return res.status(400).json({
          success: false,
          message: 'ไม่พบ billId'
        });
      }

      // ตรวจสอบว่า billId เป็น ObjectId ที่ถูกต้อง
      if (!mongoose.Types.ObjectId.isValid(billId)) {
        return res.status(400).json({
          success: false,
          message: 'billId ไม่ถูกต้อง'
        });
      }

      console.log('🔍 ดึงรายละเอียดรายการแทงจาก LotteryBill และ LotteryBillDetail สำหรับ billId:', billId);

      // ดึงข้อมูลจาก LotteryBill
      const bill = await LotteryBill.findById(billId).lean();

      if (!bill) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบรายการแทง'
        });
      }

      // ดึงข้อมูล detail จาก LotteryBillDetail
      const billDetail = await LotteryBillDetail.findOne({
        lottoBillId: new mongoose.Types.ObjectId(billId)
      }).lean();

      if (!billDetail) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบรายละเอียดรายการแทง'
        });
      }

      console.log(`📊 พบรายละเอียดรายการแทง: ${billDetail.detail?.length || 0} รายการ`);

      // ส่งผลเป็น JSON (ใช้ข้อมูลจาก LotteryBill และ LotteryBillDetail)
      res.json({
        success: true,
        data: {
          billId: billId,
          details: billDetail.detail || [], // ✅ ใช้ detail จาก LotteryBillDetail
          betTotal: bill.betTotal || 0,
          betResult: bill.betResult || 0,
          betDiscount: bill.betDiscount || 0,
          betRefund: bill.betRefund || 0,
          status: bill.status || '',
          note: bill.note || '',
          createdAt: bill.createdAt
        },
        count: billDetail.detail?.length || 0
      });

    } catch (error) {
      console.error('❌ Error fetching ticket details:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูลรายละเอียดรายการแทง',
        error: error.message
      });
    }
  },

  // GET /api/bets/categories - ดึงกลุ่มหวย (lottery categories)
  getCategories: async (req, res) => {
    try {
      console.log('🔍 ดึงข้อมูลกลุ่มหวย...');

      const LotteryCategory = require('../models/LotteryCategory');

      const categories = await LotteryCategory.find({})
        .sort({ sortOrder: 1 })
        .lean();

      console.log(`✅ ดึงข้อมูลกลุ่มหวยสำเร็จ: ${categories.length} รายการ`);

      // Transform ข้อมูลให้เป็นรูปแบบที่ frontend ต้องการ
      const transformedCategories = [
        {
          id: "all",
          name: { th: "ทั้งหมด", en: "All" },
          sortOrder: 0,
          itemsCount: 0
        },
        ...categories.map(cat => ({
          id: cat._id.toString(),
          name: cat.name,
          sortOrder: cat.sortOrder || 999,
          itemsCount: cat.items ? cat.items.length : 0,
          items: cat.items || []
        }))
      ].sort((a, b) => a.sortOrder - b.sortOrder);

      res.json({
        success: true,
        message: 'ดึงข้อมูลกลุ่มหวยสำเร็จ',
        data: {
          count: transformedCategories.length,
          categories: transformedCategories
        }
      });

    } catch (error) {
      console.error('❌ Error fetching lottery categories:', error);
      res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูลกลุ่มหวย',
        error: error.message
      });
    }
  }
};

module.exports = betController;
