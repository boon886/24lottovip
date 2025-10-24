const mongoose = require('mongoose');
const User = require('./models/User');
const LotteryPeriod = require('./models/LotteryPeriod');

// เชื่อมต่อฐานข้อมูล
mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const testBetPerformance = async () => {
    try {
        console.log('🚀 เริ่มต้นทดสอบ Performance การแทงหวย...');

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
            lotteryId: period.lottoId || "507f1f77bcf86cd799439011",
            lotteryName: "หวยรัฐบาล",
            drawDate: "2025-01-15",
            items: [
                {
                    type: "2บน",
                    number: "12",
                    amount: 100,
                    rate: 95
                },
                {
                    type: "3บน",
                    number: "123",
                    amount: 50,
                    rate: 95
                }
            ],
            totalAmount: 150,
            potentialWinnings: 2850,
            userId: user._id.toString()
        };

        console.log('\n📊 ทดสอบการแปลงข้อมูล...');
        const transformStart = Date.now();

        // ทดสอบการแปลงข้อมูล
        const transformBetData = async (frontendData) => {
            console.log('🔍 Debug transformBetData input:', {
                drawDate: frontendData.drawDate,
                drawDateType: typeof frontendData.drawDate,
                lotteryId: frontendData.lotteryId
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

            const result = {
                idu: frontendData.userId,
                idl: frontendData.lotteryId,
                idg: periodId, // period ID
                data: frontendData.items.map(item => ({
                    type: item.type,
                    number: item.number,
                    price: item.amount,
                    payRate: item.rate,
                    commission: 100 - item.rate // คำนวณส่วนลด
                }))
            };

            return result;
        };

        const transformedData = await transformBetData(betData);
        const transformTime = Date.now() - transformStart;
        console.log(`⏱️ แปลงข้อมูล: ${transformTime}ms`);

        console.log('\n📊 ทดสอบการค้นหา upline...');
        const uplineStart = Date.now();

        // ทดสอบการค้นหา upline
        const getUpline = async (idu, idl) => {
            const upline = [];
            const LD = await User.findById(idu);

            if (LD !== null) {
                var parent = LD.parent;
                var SRT = LD.shareRates;
                var SR = [];
                var PRT = LD.payRates;
                var PR = [];
                var CM = [];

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

                upline.push({
                    order: 0,
                    id: LD._id,
                    username: LD.username,
                    name: LD.name,
                    type: LD.type,
                    totalCredit: LD.totalCredit,
                    status: LD.status,
                    shareRates: SR,
                    payRates: PR,
                    commission: CM,
                    keep: 0 // เพิ่มค่าเริ่มต้น
                });

                var t = true;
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

                    var ids = up._id;
                    var type = up.type;
                    var SRT = up.shareRates;
                    var SR = [];
                    var PRTs = LD.payRates;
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
                        order: upline.length,
                        id: up._id,
                        username: up.username,
                        name: up.name,
                        type: up.type,
                        totalCredit: up.totalCredit,
                        status: up.status,
                        shareRates: SR,
                        payRates: PR,
                        commission: CM,
                        keep: 0 // เพิ่มค่าเริ่มต้น
                    });

                    parent = up.parent;
                    if (parent == null || parent == undefined) {
                        t = false;
                    }
                } while (t);
            }

            return upline;
        };

        const upline = await getUpline(transformedData.idu, transformedData.idl);
        const uplineTime = Date.now() - uplineStart;
        console.log(`⏱️ ค้นหา upline: ${uplineTime}ms (พบ ${upline.length} คน)`);

        console.log('\n📊 ทดสอบการประมวลผล detail...');
        const detailStart = Date.now();

        // ทดสอบการประมวลผล detail
        const data = transformedData.data;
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
                var keep = upline[j].keep || 0;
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
        }

        const detailTime = Date.now() - detailStart;
        console.log(`⏱️ ประมวลผล detail: ${detailTime}ms`);

        const totalTime = Date.now() - transformStart;
        console.log(`\n⏱️ เวลารวมทั้งหมด: ${totalTime}ms`);

        console.log('\n✅ การทดสอบ Performance การแทงหวยเสร็จสิ้น');

    } catch (error) {
        console.error('❌ Error in bet performance test:', error);
    } finally {
        mongoose.connection.close();
    }
};

// รันการทดสอบ
testBetPerformance(); 