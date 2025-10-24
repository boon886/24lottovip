//"mongodb://root:root@217.15.165.186:27017/mglotto?authSource=admin"

const express = require("express");
const mongoose = require("mongoose");
const { Types } = require("mongoose");
const schemas = require("./schema");
const moment = require("moment-timezone");
const { reset } = require("nodemon");
const axios = require("axios");

// เชื่อมต่อ MongoDB
const nows = new Date();

mongoose
  .connect(
    "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017", { 'dbName': 'mglotto' })
  .then(() => console.log("MongoDB connected!-->" + nows))
  .catch((err) => console.error("MongoDB connection error:", err));



const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  next();
});
app.use(express.json());

const Lotto_period_bet = mongoose.model(
  "lotto_period_bets",
  schemas.lotto_period_betSchema
);

// =================================================================================
// สร้าง Schema และ Model
const lottoDialySchema = new mongoose.Schema({
  lottoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lottos",
  },
  name: Object,
  round: Number,
  status: String,
  openAt: Date,
  closeAt: Date,
  detail: {},
  limit: {},
  result: {},
});

const Lottodialy = mongoose.model("lotto_periods", lottoDialySchema);
//==================================================================================

//------------------------------------------------------------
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

const Lotto = mongoose.model("lottos", lottoSchema);

//------------------------------------------------------------
const userSchema = new mongoose.Schema({
  id: String,
  name: String,
  username: String,
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
  },
  type: String,
  status: String,
  usedCredit: Number,
  remainCredit: Number,
  totalCredit: Number,
  shareRates: [
    {
      lottoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lottos",
      },
      enabled: Boolean,
      receive_rate: Number,
      keep_rate: Number,
      downline_rate: Number,
    },
  ],
  payRates: [
    {
      rateId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "pay_rates",
      },
      name: {
        th: String,
        en: String,
      },
      default: Boolean,
      enabled: Boolean,
      lottos: [
        {
          lottoId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "lottos",
          },
          enabled: Boolean,
          rate: {
            "4บน": Number,
            "4ล่าง": Number,
            "4โต้ด": Number,
            "3บน": Number,
            "3โต้ด": Number,
            "3ล่าง": Number,
            "2บน": Number,
            "2ล่าง": Number,
            "2โต้ด": Number,
            วิ่งบน: Number,
            วิ่งล่าง: Number,
          },
          commission: {
            "4บน": Number,
            "4ล่าง": Number,
            "4โต้ด": Number,
            "3บน": Number,
            "3โต้ด": Number,
            "3ล่าง": Number,
            "2บน": Number,
            "2ล่าง": Number,
            "2โต้ด": Number,
            วิ่งบน: Number,
            วิ่งล่าง: Number,
          },
        },
      ],
    },
  ],
});
const User = mongoose.model("users", userSchema);
//------------------------------------------------------------
const lottobillSchema = new mongoose.Schema({
  lottoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lottos",
  },
  lottoPeriodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lotto_periods",
  },
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
  },
  lottoname: Object,
  betTotal: Number,
  betResult: Number,
  betDiscount: Number,
  betRefund: Number,
  status: String,
  createdAt: Date,
  note: String,
});
const Lottobill = mongoose.model("lotto_bills", lottobillSchema);
//------------------------------------------------------------

//------------------------------------------------------------
const lottosumarySchema = new mongoose.Schema({
  lottoPeriodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lotto_periods",
  },
  lottoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lottos",
  },
  name: {
    th: String,
    en: String,
  },
  status: String,
  lottobills: [
    {
      lottoBillId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lotto_bills",
      },
      buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
      },
      betTotal: Number,
      betResult: Number,
      betDiscount: Number,
      betRefund: Number,
      status: String,
      createdAt: Date,
      note: String,
      detail: [
        {
          typeofbet: String,
          betnumber: String,
          price: Number,
          payRate: Number,
          discount: Number,
          result: Number,
          refund: Number,
          remark: String,
          keep: [
            {
              userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "users",
              },
              bet_keep: Number,
              bet_discount: Number,
              bet_refund: Number,
              bet_receive: Number,
              payRate: Number,
              order: Number,
            },
          ],
        },
      ],
    },
  ],
});
const Lottosumary = mongoose.model("lotto_billsumaries", lottosumarySchema);

//================================================================

//------------------------------------------------------------
const usercreditSchema = new mongoose.Schema({
  actor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
  },
  actorUsername: String,
  target: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
  },
  lottoBillId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lotto_bills",
  },
  lottoname: Object,
  targetUsername: String,
  old_credit: Number,
  new_credit: Number,
  change_credit: Number,
  note: String,
  timestamp: Date,
});
const Usercredit = mongoose.model("user_credit_histories", usercreditSchema);

const lottoCatSchema = new mongoose.Schema({
  name: Object,
  sortOrder: Number,
  items: [],
});
const LottoCat = mongoose.model("lotto_categories", lottoCatSchema);

//----------------------------------------------------------------------------------

//==================================================================================
// API แสดงรายชื่อผู้ใช้งานทั้งหมด
//==================================================================================

app.get("/hello", (req, res) => {
  console.log("hello");
  res.send("Hello World!");

});

app.get("/startlotto", async (req, res) => {
  //const l = await Lotto.find().sort({ timeclose:e 1 });

  const lot1 = '679732143f9766b88b3aaa74'; //ฮานอยพิเศษ
  const lot2 = '679732143f9766b88b3aaa7c'; //ฮานอยวีไอพี

  const l = await Lotto.find({ _id: { $in: [lot1, lot2] } });

  const today = new Date();
  let dayofweek = today.getDay();
  l.forEach((e) => {
    switch (e.interval) {
      case "m116":
        const targetDate = new Date();
        targetDate.setDate(today.getDate() + 3); // บวกวันนี้ไปอีก 3 วัน
        const dayOfMonth = targetDate.getDate(); // หาวันที่ของ targetDate

        if (dayOfMonth === 1 || dayOfMonth === 16) {
          let d = new Date();
          d.setHours(4, 0, 0, 0);
          let tc = e.timeclose.split(":");
          console.log("272-lotto116.tc-> ", tc);
          const now = moment();

          let c = now.set({
            hour: tc[0],
            minute: tc[1],
            second: 0,
            millisecond: 0,
          });
          c.add(3, "days"); // เพิ่มวันอีก 3 วัน
          c = c.utc().toDate(); // แปลงเป็น UTC
          let c1 = moment(c).tz("Asia/Bangkok").toDate();
          console.log("c->" + c + ",c1->" + c1);

          let l = new Lottodialy({
            lottoId: e._id,
            name: {
              th: e.name[0]["th"],
              en: e.name[0]["en"],
            },
            round: 1,
            status: "open",
            openAt: d,
            closeAt: c,
            createdAt: new Date(),
          });
          l.save().then((doc) => {
            console.log("doc-> ", doc);
          });
        }

        break;
      case "w12345":
        if (dayofweek >= 1 && dayofweek <= 5) {
          let d = new Date();
          d.setHours(4, 0, 0, 0);
          let tc = e.timeclose.split(":");
          console.log("307-w12345.tc-> ", tc);
          const now = moment();

          let c = now.set({
            hour: tc[0],
            minute: tc[1],
            second: 0,
            millisecond: 0,
          });
          c = c.utc().format(); // แปลงเป็น UTC
          let c1 = moment(c).tz("Asia/Bangkok").toDate();
          console.log("c->" + c + ",c1->" + c1);

          let l = new Lottodialy({
            lottoId: e._id,
            name: {
              th: e.name[0]["th"],
              en: e.name[0]["en"],
            },
            round: 1,
            status: "open",
            openAt: d,
            closeAt: c,
            createdAt: new Date(),
          });
          l.save().then((doc) => {
            console.log("doc-> ", doc);
          });
        }
        break;
      case "w135":
        if (dayofweek == 1 || dayofweek == 3 || dayofweek == 5) {
          let d = new Date();
          d.setHours(4, 0, 0, 0);

          let tc = e.timeclose.split(":");
          console.log("341.w135.tc-> ", tc);
          const now = moment();

          let c = now.set({
            hour: tc[0],
            minute: tc[1],
            second: 0,
            millisecond: 0,
          });
          c = c.utc().format(); // แปลงเป็น UTC
          let c1 = moment(c).tz("Asia/Bangkok").toDate();
          console.log("c->" + c + ",c1->" + c1);

          let l = new Lottodialy({
            lottoId: e._id,
            name: {
              th: e.name[0]["th"],
              en: e.name[0]["en"],
            },
            round: 1,
            status: "open",
            openAt: d,
            closeAt: c,
            createdAt: new Date(),
          });
          l.save().then((doc) => {
            console.log("doc-> ", doc);
          });
        }
        break;
      case "dialy":
        console.log("dialy->" + e.name[0]["th"]);
        let d = new Date();
        d.setHours(4, 0, 0, 0);

        let tc = e.timeclose.split(":");
        // console.log("374.dialy.tc-> ", tc);
        const now = moment();
        let c = now.set({
          hour: tc[0],
          minute: tc[1],
          second: 0,
          millisecond: 0,
        });
        c = c.utc().format(); // แปลงเป็น UTC
        let c1 = moment(c).tz("Asia/Bangkok").toDate();
        // console.log("c->" + c + ",c1->" + c1);

        let l = new Lottodialy({
          lottoId: e._id,
          name: {
            th: e.name[0]["th"],
            en: e.name[0]["en"],
          },
          round: 1,
          status: "open",
          openAt: d,
          closeAt: c,
          createdAt: new Date(),
        });
        l.save().then((doc) => {
          console.log("doc-> ", doc);
        });

        break;
    }
  });

  // res.json(l);

  let lotto = await Lottodialy.find({ status: "open" });
  res.json(lotto);
});

app.get("/getsiamapi", async (req, res) => {
  const url = "https://api.lotto24hr.com/api/game/rounds";

  axios
    .get(url)
    .then((response) => {
      let data = response.data["data"];
      let ndata = [];
      data.forEach((dt) => {
        let name = dt["name"];
        let types = dt["types"];
        // console.log("name-> ", name, " ,types-> ", types);

        types.forEach(async (t) => {
          let nName = t["rounds"][0]["type_name"].replace("หวย", "");

          let openAt = new Date(t["rounds"][0]["open_at"] * 1000).toISOString();
          let closeAt = new Date(
            t["rounds"][0]["close_at"] * 1000
          ).toISOString();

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

      (async () => {
        const promises = ndata.map(async (item) => {
          const l = await Lotto.find({ "name.th": item.type_name });
          if (l && l.length > 0) {
            item["lottoid"] = l[0]["_id"].toString();
            console.log("th->" + l[0]["name"]);
            item["name"] = l[0]["name"];

            //=================================================
            //เพิ่มใน db
            //=================================================
            let newLotto = new Lottodialy({
              lottoId: l[0]._id.toString(),
              name: l[0].name,
              round: 1,
              status: "open",
              openAt: item.open_at,
              closeAt: item.close_at,
              createdAt: new Date(),
              detail: item.detail,
            });

            newLotto.save().then((doc) => {
              console.log("doc-> ", doc);
            });
          }
        });

        await Promise.all(promises);

        res.json(ndata);
      })().catch((error) => {
        console.error("Error fetching data:", error);
      });
    })
    .catch((error) => {
      console.error("Error fetching data:", error);
    });
});


app.get("/getsiamlimit", async (req, res) => {
  let urllimit = "https://api.lotto24hr.com/api/lotto/fullnumber?round_id=";

  try {
    const l = await Lottodialy.find({ status: "open" });
    for (const e of l) {
      console.log("l->", e['detail'][0]['id']);
      const response = await axios.get(urllimit + e['detail'][0]['id']);
      let data = response.data["data"];
      // console.log("data-> ", data);

      const ld = await Lottodialy.updateOne(
        { _id: e._id },
        { $set: { limit: data } }
      );

      console.log(ld);
    }
    res.status(200).send("Data fetched successfully");
  } catch (error) {
    console.error("Error fetching data:", error);
    res.status(500).send("Error fetching data");
  }
});


app.get("/lottodialy", async (req, res) => {
  try {
    const LD = await Lottodialy.find({ status: "open" });

    for (const e of LD) {
      const closeAtBangkok = moment(e.closeAt).tz("Asia/Bangkok").toDate();
      if (closeAtBangkok < Date.now()) {
        e.status = "closed";
        await e.save();
      }
    }

    const lottodialy = await Lottodialy.find({ status: "open" });

    // เปลี่ยน timezone ของ closeAt เป็น Bangkok
    const ld = [];
    lottodialy.forEach((e) => {
      let open_At = moment.tz(e.openAt, "UTC").tz("Asia/Bangkok").format();
      let close_At = moment.tz(e.closeAt, "UTC").tz("Asia/Bangkok").format();

      ld.push({
        _id: e._id,
        lottoId: e.lottoId,
        name: e.name,
        round: e.round,
        status: e.status,
        openAt: open_At,
        closeAt: close_At,
        openAt_old: e.openAt,
        colseAt_old: e.closeAt,
        detail: e.detail,
      });
    });

    res.json(ld);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
});

app.get("/lottodialy1", async (req, res) => {
  try {

    const LDs = await Lottodialy.find({ status: "open" });
    for (const e of LDs) {
      const closeAtTimestamp = moment(e.closeAt).tz("Asia/Bangkok").valueOf();
      const nowTimestamp = moment().tz("Asia/Bangkok").valueOf();
      if (closeAtTimestamp < nowTimestamp) {
        e.status = "closed";
        await e.save();
      }
    }




    const lottoCat = await LottoCat.find().sort({ sortOrder: 1 });

    const data = [];
    const promises = lottoCat.map(async (lc) => {
      const dt = {};
      const items = lc.items;
      // console.log("items-> ", items.length);
      if (items.length > 0) {
        dt.name = lc.name.th;
        const lottodialy = [];
        const lottoId = [];
        for (let i = 0; i < items.length; i++) {
          lottoId.push(items[i]._id);
        }

        // const l = await Lottodialy.find({
        //   lottoId: { $in: lottoId },
        //   status: "open",
        // }).sort({ closeAt: 1 });

        const today = moment.tz("Asia/Bangkok").startOf("day").utc().toDate();
        const endOfDay = moment.tz("Asia/Bangkok").add(1, 'day').startOf("day").utc().toDate();

        const l = await Lottodialy.find({
          lottoId: { $in: lottoId },
          openAt: {
            $gte: today,
            $lt: endOfDay,
          },
        });


        if (l.length > 0) {
          l.forEach((e) => {
            const detail = e["detail"][0];

            const img = detail["img_link"];
            const open_at = detail["open_at"];
            const close_at = detail["close_at"];
            const dmy = detail["name"];
            const lottoName = detail["type_name"];
            const status = e["status"];

            const lotdetail = {};
            lotdetail._id = e._id;
            lotdetail.lottoId = e["lottoId"];
            lotdetail.dmy = dmy;
            lotdetail.lottoName = lottoName;
            lotdetail.open_at = open_at;
            lotdetail.close_at = close_at;
            lotdetail.status = status;

            switch (lottoName) {
              case "แม่โขงทูเดย์":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/01%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B8%97%E0%B8%B9%E0%B9%80%E0%B8%94%E0%B8%A2%E0%B9%8C.jpg";
                break;
              case "แม่โขง HD":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/02%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87HD.jpg";
                break;
              case "แม่โขงเมก้า":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/03%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B9%80%E0%B8%A1%E0%B8%81%E0%B9%89%E0%B8%B2.jpg";
                break;
              case "แม่โขงสตาร์":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/04%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B8%AA%E0%B8%95%E0%B8%B2.jpg";
                break;
              case "แม่โขงพลัส":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/05%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B8%9E%E0%B8%A5%E0%B8%B1%E0%B8%AA.jpg";
                break;
              case "แม่โขงพิเศษ":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/05%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B8%9E%E0%B8%A5%E0%B8%B1%E0%B8%AA.jpg";
                break;
              case "แม่โขง ปกติ":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/07%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87.jpg";
                break;
              case "แม่โขง VIP":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/08%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87vip.jpg";
                break;
              case "แม่โขงพัฒนา":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/09%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B8%9E%E0%B8%B1%E0%B8%92%E0%B8%99%E0%B8%B2.jpg";
                break;
              case "แม่โขงโกลด์":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/10%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B9%82%E0%B8%81%E0%B8%A5%E0%B8%94%E0%B9%8C.jpg";
                break;
              case "แม่โขงไนท์":
                lotdetail.img = "https://storage.googleapis.com/siam/all%20flag/%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87/11%E0%B9%81%E0%B8%A1%E0%B9%88%E0%B9%82%E0%B8%82%E0%B8%87%E0%B9%84%E0%B8%99%E0%B8%97%E0%B9%8C.jpg";
                break;
              default:
                lotdetail.img = img;
                break;
            }



            lottodialy.push(lotdetail);
          });
        }

        dt.lottodialy = lottodialy;
        data.push(dt);
      }
    });

    await Promise.all(promises);

    // จัดเรียง: open ก่อน closed และถ้าเป็น open ให้เรียงตาม closeAt
    // data.sort((a, b) => {
    //   // ถ้า status ไม่เท่ากัน ให้ open มาก่อน
    //   if (
    //     a.lottodialy.length > 0 &&
    //     b.lottodialy.length > 0 &&
    //     a.lottodialy[0].status !== b.lottodialy[0].status
    //   ) {
    //     return a.lottodialy[0].status === "open" ? -1 : 1;
    //   }
    //   // ถ้าเป็น open เหมือนกัน ให้เรียงตาม closeAt
    //   if (
    //     a.lottodialy.length > 0 &&
    //     b.lottodialy.length > 0 &&
    //     a.lottodialy[0].status === "open" &&
    //     b.lottodialy[0].status === "open"
    //   ) {
    //     return new Date(a.lottodialy[0].close_at) - new Date(b.lottodialy[0].close_at);
    //   }
    //   return 0;
    // });

    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
});

app.get("/getlotto/:id", async (req, res) => {
  const id = req.params.id;
  console.log(" getlotto.id-> ", id);
  const LD = await Lottodialy.findOne({ _id: id });
  res.json(LD);
});

app.get("/lottotoday", async (req, res) => {
  try {
    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let endday = new Date();
    endday.setHours(23, 59, 59, 999);

    const l = await Lottodialy.find({
      closeAt: {
        $gte: today,
        $lt: endday,
      },
    }).sort({ closeAt: 1 });
    res.json(l);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/getidldbyidty", async (req, res) => {
  const idty = req.query.idty;
  let dmy = req.query.dmy;

  try {
    // const today = new Date(dmy);
    // today.setHours(0, 0, 0, 0);
    // const l = await Lottodialy.find({
    //   lottoId: idty,
    //   status: "open",
    // });

    const today = moment.tz(dmy, "Asia/Bangkok").startOf("day").utc().toDate();
    const l = await Lottodialy.find({
      lottoId: idty,
      status: "open",
    });

    res.json(l);
  } catch (error) {
    console.error(error);
  }
});

//==================================================================================

app.get("/getuser/:id", async (req, res) => {
  const id = req.params.id;
  console.log("getuser.id-> ", id);
  const LD = await User.findOne({ _id: id });
  res.json(LD);
});

app.get("/updateuser/:id", async (req, res) => {
  const idmb = req.params.id;
  const parent = await User.findOne({ _id: "6819cef9729263cda9d39887" }); //เป็น admink
  const query = { _id: idmb };
  const shareRates = [];
  const payRates = [];

  console.log("---------------------------------------------");
  console.log("parent-->", parent);
  console.log("---------------------------------------------");

  parent.shareRates.forEach((element) => {
    shareRates.push({
      lottoId: element.lottoId,
      enabled: element.enabled,
      receive_rate: element.receive_rate,
      keep_rate: element.keep_rate,
      downline_rate: element.downline_rate,
    });
  });

  // console.log("parent.payRates-> ", parent.payRates);

  parent.payRates.forEach((payR) => {
    var lt = payR.lottos;
    console.log("----------------------------------------");
    // console.log("lt->" + lt);
    // console.log("----------------------------------------");
    // console.log("lt.len->" + lt.length);
    // console.log("----------------------------------------");

    const Lottos = [];
    lt.forEach((lts) => {
      var rate = lts.rate;
      var commission = lts.commission;

      Lottos.push({
        lottoId: lts.lottoId,
        enabled: lts.enabled,
        rate: {
          "4บน": rate["4บน"],
          "4ล่าง": rate["4ล่าง"],
          "4โต้ด": rate["4โต้ด"],
          "3บน": rate["3บน"],
          "3โต้ด": rate["3โต้ด"],
          "3ล่าง": rate["3ล่าง"],
          "2บน": rate["2บน"],
          "2ล่าง": rate["2ล่าง"],
          "2โต้ด": rate["2โต้ด"],
          วิ่งบน: rate["วิ่งบน"],
          วิ่งล่าง: rate["วิ่งล่าง"],
        },
        commission: {
          "4บน": commission["4บน"],
          "4ล่าง": commission["4ล่าง"],
          "4โต้ด": commission["4โต้ด"],
          "3บน": commission["3บน"],
          "3โต้ด": commission["3โต้ด"],
          "3ล่าง": commission["3ล่าง"],
          "2บน": commission["2บน"],
          "2ล่าง": commission["2ล่าง"],
          "2โต้ด": commission["2โต้ด"],
          วิ่งบน: commission["วิ่งบน"],
          วิ่งล่าง: commission["วิ่งล่าง"],
        },
      });
    });

    payRates.push({
      rateId: payR.rateId,
      name: payR.name,
      default: payR.default,
      enabled: payR.enabled,
      lottos: Lottos,
    });
  });

  const update = {
    $set: {
      parent: parent._id,
      shareRates: shareRates,
      payRates: payRates,
    },
  };

  // console.log("update-> ", update);

  let status = "";
  const result = await User.updateOne(query, update, { new: true })
    .then((updatedDocument) => {
      console.log("Updated Document:", updatedDocument);
      status = "success";
    })
    .catch((err) => {
      console.error("Error updating document:", err);
      status = "error";
    });

  res.json(status);
});

//==================================================================================
// User
//==================================================================================

app.get("/getmember", async (req, res) => {
  const LD = await User.aggregate([
    { $match: { type: "member" } }, // กรองเฉพาะ type 'memberr'
    { $sample: { size: 1 } }, // สุ่มเลือก 1 document
  ]);
  res.json(LD);
});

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
        if (SRT[i].lottoId == idl) {
          SR = SRT[i];
          break;
        }
      }

      if (SR.length != 0) {
        SR["keep_rate"] = 0;
        SR["receive_rate"] = 0;
      }
      // console.log("---------------------------------------------------------");
      // console.log("PRT-> ", PRT);
      // console.log("---------------------------------------------------------");

      let y = false;
      for (let i = 0; i < PRT.length; i++) {

        if (PRT[i].name.th == "บาทละ 95") {
          // console.log("812.PRT[i].name.th-> ", PRT[i].name.th);
          // console.log("814.************************************");
          var lt = PRT[i].lottos;
          for (let j = 0; j < lt.length; j++) {

            if (lt[j].lottoId == idl) {
              // console.log("818.lt[j].lottoId-> " + lt[j].lottoId + " idl-> " + idl);
              // console.log("rate->" + lt[j].rate);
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
      // console.log("---------------------------------------------------------");
      // console.log("upline.1-> ", upline);
      // console.log("---------------------------------------------------------");

      var t = true;
      do {
        const up = await User.findById(parent);
        // console.log("--------------------------------------------");
        // console.log("up-> ", up);
        // console.log("--------------------------------------------");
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

          if (PRT[i].name.th == "บาทละ 95") {
            // console.log("865.PRTs[i].name.th-> ", PRTs[i].name.th);
            // console.log("867.*******************************************************");
            var lt = PRTs[i].lottos;
            for (let j = 0; j < lt.length; j++) {

              if (lt[j].lottoId == idl) {
                // console.log("873.lt[j].lottoId-> " + lt[j].lottoId + " idl-> " + idl);
                // console.log("rate->" + lt[j].rate);
                PR = lt[j].rate;
                CM = lt[j].commission;
                break;
              }
            }
          }
        }

        parent = up.parent;
        // console.log("--------------------------------------------");
        // console.log("parent-> ", parent);
        // console.log("--------------------------------------------");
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
      // console.log("---------------------------------------------------------");
      // console.log("upline.2-> ", upline);
      // console.log("---------------------------------------------------------");

      //----------------------------------------------
      var totalKeep = 0;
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
        remineKeep = 100 - totalKeep;
        upline[0].keep += remineKeep;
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

//==================================================================================
app.get("/getupline", async (req, res) => {
  const idu = req.query.idu;
  const idl = req.query.idl;

  var upline = await getUpline(idu, idl);

  try {
    res.json(upline);
  } catch (err) {
    console.log(err);
  }
});

//==================================================================================
app.post("/savedata", async (req, res) => {
  const body = req.body;

  // console.log("--------------------------------------------");
  // console.log("body-> ", body);
  // console.log("--------------------------------------------");

  try {
    var upline = await getUpline(body.idu, body.idl);

    // console.log("--------------------------------------------");
    // console.log("upline-> ", upline);
    // console.log("--------------------------------------------");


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

    var totalBet = 0;
    const data = body["data"];
    for (let i = 0; i < data.length; i++) {
      totalBet += parseFloat(body["data"][i].price);
    }
    let totalBets = totalBet;

    var lottodialy = await Lottodialy.findOne({ _id: body.idg });



    //======หักเครดิท==========================================
    const user = await User.findById(body.idu);
    var totalCredit = user.totalCredit;

    var usedCredit = 0;
    if (user.usedCredit > 0) {
      usedCredit = user.usedCredit;
    }

    var remainCredit = 0;
    if (user.remainCredit > 0) {
      remainCredit = user.remainCredit;
    }

    if (totalCredit < totalBet) {
      res.json({ message: "not enough credit" });
      return;
    } else if (remainCredit < totalBet) {
      res.json({ message: "not enough remain credit" });
      return;
    } else {
      var usedCr = usedCredit + totalBet;
      var newTotalCredit = remainCredit - totalBet;
      totalBet = -totalBet;
      await User.findByIdAndUpdate(body.idu, { remainCredit: newTotalCredit, usedCredit: usedCr });
    }

    //======บันทึกข้อมูลลง Balance==============================
    var usercredit = new Usercredit({
      actor: body.idu,
      actorUsername: user.username,
      target: body.idu,
      targetUsername: user.username,
      lottoBillId: lastId,
      lottoname: lottodialy ? lottodialy.name : "unknown",
      old_credit: totalCredit,
      new_credit: newTotalCredit,
      change_credit: totalBet,
      note: "bet",
      timestamp: nows,
    });
    await usercredit.save();
    //=======================================================

    var lb = {
      lottoBillId: null,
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

    var lottobill = new Lottobill({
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

    lb.lottoBillId = lastId;

    var lottobilldetail = [];
    for (let i = 0; i < data.length; i++) {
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

      // console.log("--------------------------------------");
      // console.log("numb-->", numb);
      // console.log("--------------------------------------");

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

      ///===== lottokeep
      for (let j = 0; j < upline.length; j++) {
        var keep = upline[j].keep;
        var price = parseFloat(data[i].price);
        var keepPrice = (price * keep) / 100;
        upline[j].keepPrice = keepPrice;
      }

      //-----------------------------------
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
      //-----------------------------------
      upline.reverse();
      // -----------------------------------
      // คิดส่วนลด
      // -----------------------------------
      var totalDiscount = 0;
      for (let j = 0; j < upline.length; j++) {
        if (j < upline.length - 1) {
          var dis = (upline[j].keepReceive * data[i].commission) / 100;
          console.log("keep-->" + upline[j].keep + " ,com-->" + data[i].commission + " , dis-------> ", dis);
          console.log("totalDiscount-->", totalDiscount);
          if (isNaN(dis)) {
            dis = 0;
          }
          totalDiscount += dis;
          dis = dis - dis * 2;
          upline[j].commission = dis;
        } else {
          upline[j].commission = totalDiscount;
        }
      }

      for (let i1 = 0; i1 < upline.length; i1++) {
        for (let j = 0; j < UPdt.length; j++) {
          if (UPdt[j].userId == upline[i1].id) {
            UPdt[j].betKeep += upline[i1].keepPrice;
            UPdt[j].betDiscount += upline[i1].commission;
            UPdt[j].betRefund += 0;
            if (j == UPdt.length - 1) {
              UPdt[j].betReceive = 0;
              let x = upline[i1].keepReceive;
              x = x - x * 2;
              UPdt[j].betExport = x;
            } else {
              UPdt[j].betReceive += upline[i1].keepReceive;
              let x = upline[i1].keepReceive - upline[i1].keepPrice;
              x = x - x * 2;
              UPdt[j].betExport += x;
            }
          }
        }
      }

      // console.log("-------------------------------------------");
      // console.log("UPdt-> ", UPdt);
      // console.log("-------------------------------------------");

      // upline.reverse();
      var ltkeep = [];
      for (let j = 0; j < upline.length; j++) {
        var disc = upline[j].commission;
        var keep = upline[j].keep;

        var ltkep = {
          userId: upline[j].id,
          bet_keep: upline[j].keepPrice,
          bet_discount: upline[j].commission,
          bet_refund: 0,
          bet_receive: upline[j].keepReceive,
          payRate: upline[j].payRates[data[i].type],
          order: j,
        };
        //var result = await lottobillkeep.save().then((doc) => {});
        ltkeep.push(ltkep);

        // console.log("-------------------------------------------");
        // console.log("ltkeep-> ", ltkeep);
        // console.log("-------------------------------------------");
      }

      ltdt.keep = ltkeep;
      lottobilldetail.push(ltdt);

      // console.log("-------------------------------------------");
      // console.log("lottobilldetail-> ", lottobilldetail);
      // console.log("-------------------------------------------");
    }

    lb.detail = lottobilldetail;

    // console.log("-------------------------------------------");
    // console.log(JSON.stringify(lb, null, 2));
    // console.log("-------------------------------------------");

    var lottosumary = [];
    var lottoPeriodId = body.idg;
    var lpd = await Lottodialy.findOne({ _id: lottoPeriodId });
    if (lpd != null) {
      var lottoId = lpd.lottoId;
      var lpdname = lpd.name;

      //================================================================================================
      // ค้นหา  ถ้าเจอให้ update  ถ้าไม่เจอให้ insert
      //================================================================================================

      var lsm = await Lottosumary.find({ lottoPeriodId: lottoPeriodId });
      if (lsm.length == 0) {
        var smry = new Lottosumary({
          lottoPeriodId: lottoPeriodId,
          lottoId: lottoId,
          name: lpdname,
          status: "open",
          lottobills: lb,
        });

        await smry.save().then((doc) => { });

        //================================================================================================
      } else {
        //================================================================================================

        // บันทึกค่าใหม่เข้าไป
        const query = { lottoPeriodId: lottoPeriodId };
        const update = {
          $push: {
            lottobills: lb,
          },
        };
        await Lottosumary.updateOne(query, update).then((doc) => { });
      }
    }
    res.json({ message: "success" });
  } catch (err) {
    console.log(err);
    res.json({ message: "unsuccess" });
  }
});

//==================================================================================
// ส่วนของตัดผลหวย
//==================================================================================
app.get("/getbalance", async (req, res) => {
  const id = req.query.idu;
  const today = Number(req.query.today);

  console.log("id-> " + id + " today-> " + today);

  if (today == 1) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0); // ตั้งเวลาเริ่มต้นของวัน

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    console.log("startOfDay-> ", startOfDay);
    console.log("endOfDay-> ", endOfDay);

    const LD = await Usercredit.find({
      actor: id,
      timestamp: {
        $gte: startOfDay,
        $lt: endOfDay,
      },
    });
    LD.reverse();
    res.json(LD);
  } else {
    console.log("today->", today);
    const LD = await Usercredit.find({
      actor: id,
      timestamp: { $lt: new Date() },
    });

    console.log("LD-> ", LD);
    LD.reverse();
    res.json(LD);
  }
});
//==================================================================================

app.get("/getlottobill", async (req, res) => {
  console.log("getlottobill");
  const id = req.query.idu;
  const today = req.query.today;
  const all = req.query.all;
  const status = req.query.status;

  console.log("user.id-> " + id + " stuts-> " + status);

  var dmy = new Date();
  if (status == "open") {
    console.log("this is open");
    const LD = await Lottobill.find({
      buyer: id,
      status: "open",
    });
    LD.reverse();
    res.json(LD);
  } else if (status == "closed") {
    console.log("this is closed");
    const LD = await Lottobill.find({
      userId: id,
      status: "closed",
    });
    LD.reverse();
    res.json(LD);
  } else {
    const LD = await Lottobill.find({
      userId: id,
      createdAt: { $lt: new Date() },
    });
    LD.reverse();
    res.json(LD);
  }
});

//==================================================================================
//  ตัดผลหวย
// //==================================================================================

app.get("/getlottodialy", async (req, res) => {
  const idty = req.query.idty;
  let dmy = req.query.dmy;

  const startOfDay = new Date(dmy);
  startOfDay.setHours(0, 0, 0, 0); // ตั้งเวลาเริ่มต้นของวัน

  const endOfDay = new Date(dmy);
  endOfDay.setHours(23, 59, 59, 999);

  console.log("idty-> " + idty + " dmy-> " + dmy);

  try {
    const l = await Lottodialy.aggregate([
      {
        $match: {
          lottoId: Types.ObjectId.createFromHexString(idty),
          closeAt: {
            $gte: new Date(startOfDay),
            $lt: new Date(endOfDay),
          },
        },
      },
    ]);

    if (l.length == 0) {
      let msg = [{ message: "not found", idty: idty, dmy: dmy }];
      console.log("msg-> ", msg);
      res.json(msg);
    } else {
      let ids = l[0]._id;
      res.json(ids);
    }

    // console.log("l-> ", l);
  } catch (error) {
    console.error(error);
  }
});

function getTos(t) {
  let tArray = t.toString().split("");
  // console.log("tArray-> ", tArray);

  // สร้างฟังก์ชันเพื่อหาการสลับตำแหน่งที่ไม่ซ้ำกัน
  function permute(array) {
    let result = [];

    if (array.length === 1) {
      return [array];
    }

    for (let i = 0; i < array.length; i++) {
      // ตัวแรกที่นำออกมา
      const currentNum = array[i];
      // สร้าง array ใหม่ที่ไม่มีตัวปัจจุบัน
      const remainingNums = array.slice(0, i).concat(array.slice(i + 1));
      // หาผลลัพธ์ของการสลับตำแหน่งที่เหลือ
      const remainingPermutations = permute(remainingNums);
      for (let perm of remainingPermutations) {
        result.push([currentNum].concat(perm));
      }
    }
    return result;
  }

  // หาการสลับตำแหน่งทั้งหมดของ array
  let permutations = permute(tArray);

  // แปลงกลับเป็น string แล้วเป็นตัวเลข พร้อมกรองไม่ให้ซ้ำ
  let uniquePermutations = Array.from(
    new Set(permutations.map((p) => p.join("")))
  ).map(Number);

  // console.log(uniquePermutations); // Output: [345, 354, 435, 453, 534, 543]
  return uniquePermutations;
}

//==============================================================
app.get("/inputaward", async (req, res) => {
  const idld = req.query.idld;
  const dmy = req.query.dmy;
  const aw_3up = req.query.aw_3up;
  const aw_2up = req.query.aw_2up;
  const aw_2down = req.query.aw_2down;
  const tk = req.query.tk;
  const ru = aw_3up.split("");
  const run1up = ru.join(",");
  const rd = aw_2down.split("");
  const run1down = rd.join(",");
  const t3 = getTos(aw_3up);
  const aw_3tos = t3.join(",");

  // console.log("idld-> " + idld + " dmy-> " + dmy);
  await resetsumary(idld);
  await sleep(5000);

  try {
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
    const result = await Lottodialy.updateOne(query, update);

    //===================สรุปยอด===================================
    const lottosumary = await Lottosumary.findOne({ lottoPeriodId: idld });

    if (lottosumary != null) {
      // let lottobill = lottosumary.lottobills;

      lottosumary.lottobills.forEach(async (lsm) => {
        const lottobill_id = lsm._id;
        let haveResut = false;
        let lottobillsResult = 0;

        // console.log("========================================================");
        // console.log("lsm._id-> ", lottobill_id);
        // console.log("========================================================");

        lsm.detail.forEach(async (ud) => {
          const billdetail_id = ud._id;

          switch (ud.typeofbet) {
            case "3บน":
              if (ud.betnumber == aw_3up) {
                ud.result = 1;
              }
              break;
            case "2บน":
              if (ud.betnumber == aw_2up) {
                ud.result = 1;
              }
              break;
            case "3โต้ด":
              for (let i = 0; i < t3.length; i++) {
                if (ud.betnumber == t3[i]) {
                  ud.result = 1;
                  break;
                }
              }
              break;
            case "2ล่าง":
              if (ud.betnumber == aw_2down) {
                ud.result = 1;
              }
              break;
            case "วิ่งบน":
              for (let i = 0; i < run1up.length; i++) {
                if (ud.betnumber == run1up[i]) {
                  ud.result = 1;
                  break;
                }
              }
              break;
            case "วิ่งล่าง":
              for (let i = 0; i < run1down.length; i++) {
                if (ud.betnumber == run1down[i]) {
                  ud.result = 1;
                  break;
                }
              }
              break;
          }

          if (ud.result == 1) {
            console.log("ud.result-->" + ud.result);

            haveResut = true;

            ud.refund = ud.price * ud.payRate;
            lottobillsResult += ud.refund;
            updateBillDetail(idld, lottobill_id, billdetail_id, 1, ud.refund);

            //=====keep=======================
            let totalRefund = 0;
            let keepCount = ud.keep.length - 1;

            ud.keep.forEach(async (kp) => {
              if (kp.bet_keep > 0) {
                let bet_refund = kp.bet_keep * kp.payRate;
                totalRefund += bet_refund;
                bet_refund = bet_refund - bet_refund * 2;

                updateBillKeep(
                  idld,
                  lottobill_id,
                  billdetail_id,
                  kp._id,
                  bet_refund
                );
              } else {
                if ((kp.order = keepCount)) {
                  totalRefund = Math.abs(totalRefund);
                  updateBillKeep(
                    idld,
                    lottobill_id,
                    billdetail_id,
                    kp._id,
                    totalRefund
                  );
                }
              }
            });
            //=====keep=======================
          } else {
            // ปรับปรุงเป็น Closed
            updateBillDetail(idld, lottobill_id, billdetail_id, 0, 0);
          }
        });

        //=====
        if (haveResut) {
          console.log("-------------------------------------------------");
          console.log("lottobillsResult-->", lottobillsResult);
          console.log("-------------------------------------------------");
          updateLottoBill(idld, lottobill_id, 1, lottobillsResult);
        } else {
          updateLottoBill(idld, lottobill_id, 0, 0);
        }
      });

      const query1 = { lottoPeriodId: idld };
      const update1 = {
        $set: {
          status: "closed",
        },
        $push: {
          result: {
            "3บน": aw_3up,
            "3โต้ด": aw_3tos,
            "2ล่าง": aw_2down,
            วิ่งบน: run1up,
            วิ่งล่าง: run1down,
          },
        },
      };
      const sumaryResult = await Lottosumary.updateOne(query1, update1);
      // res.json(sumaryResult);
      res.json({ message: "success" });
    } else {
      console.log("lottosumary is null");
      res.json({ message: "success : no bill" });
    }
  } catch (err) {
    console.log(err);
  }
});

async function updateLottoBill(idld, lottobill_id, betResult, betRefund) {
  const billresult = await Lottosumary.updateOne(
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
  ).then((doc) => {
    // console.log("updateLottoBill->.doc-->", doc);
  });
}

async function updateBillDetail(
  idld,
  lottobill_id,
  billdetail_id,
  result,
  refund
) {
  const udresult = await Lottosumary.updateOne(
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
  ).then((doc) => {
    // console.log("updateBillDetail.doc-->", doc);
  });
}

async function updateBillKeep(
  idld,
  lottobill_id,
  billdetail_id,
  keep_id,
  bet_refund
) {
  const result = await Lottosumary.updateOne(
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
  ).then((doc) => {
    // console.log("updateBillKeep.doc-->", doc);
  });
}

//====================================================
// test
//====================================================
app.get("/test", async (req, res) => {
  // const idld = req.query.idld;
  const idld = "678acbdb2ec5ff1d16c16e93";
  const lottobill_id = "678b69222ec5ff1d16d5220c";
  const iddetail = "678b69222ec5ff1d16d52213";
  const keep_id = "678b69222ec5ff1d16d52215";
  const betRefund = 1999;
  const betResult = 1;

  // await resetsumary(idld);
  // // Sleep for 2 seconds
  // await sleep(5000);

  // const result = updateBillDetail(
  //   idld,
  //   lottobill_id,
  //   iddetail,
  //   betRefund,
  //   betResult
  // );
  // const result1 = updateLottoBill(idld, lottobill_id, betResult, betRefund);
  // const result2 = updateBillKeep(
  //   idld,
  //   lottobill_id,
  //   iddetail,
  //   keep_id,
  //   betRefund
  // );
  // res.json(result);

  const query1 = { lottoPeriodId: idld };
  const update1 = {
    $set: {
      status: "closed",
    },
    $push: {
      result: {
        "3บน": "937",
        "3โต้ด": "937,973,397,379,793,739",
        "2ล่าง": "78",
        วิ่งบน: "9,3,7",
        วิ่งล่าง: "7,8",
      },
    },
  };

  try {
    const sumaryResult = await Lottosumary.updateOne(query1, update1);
    console.log("sumaryResult-->", sumaryResult);
    res.json(sumaryResult);
  } catch (error) {
    console.error("Error updating document:", error);
    res.status(500).json({ error: "Failed to update document" });
  }
});

//==============================================================


//----------------------------------------------------------------------------------

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

app.get("/resetaward", async (req, res) => {
  const idld = req.query.idld;
  let sx = resetsumary(idld);
  res.json(sx);
});

async function resetsumary(idld) {
  try {
    console.log("------------------------------------------");
    console.log("use resetsumary idld-->" + idld);
    console.log("------------------------------------------");

    const lottosumary = await Lottosumary.findOne({ lottoPeriodId: idld });
    // console.log("------------------------------------------------");
    // console.log("lottosumary-->" + lottosumary);
    // console.log("------------------------------------------------");

    if (lottosumary != null) {
      lottosumary.lottobills.forEach(async (lsm) => {
        const lottobill_id = lsm._id;
        // const ud = lsm.detail;
        lsm.detail.forEach(async (ud) => {
          const udresult = await Lottosumary.updateOne(
            { "lottobills.detail._id": ud._id }, // Query condition
            {
              $set: {
                "lottobills.$[].detail.$[elem].result": 0, // Update betRefund to 50
                "lottobills.$[].detail.$[elem].refund": 0, // Update betRefund to 50
              },
            },
            {
              arrayFilters: [{ "elem._id": ud._id }],
            }
          );
          //console.log("udresult-->", udresult);

          //==================================================
          //keep
          //==================================================
          ud.keep.forEach(async (kp) => {
            const result = await Lottosumary.updateOne(
              {
                "lottobills.detail.keep._id": new mongoose.Types.ObjectId(
                  kp._id
                ),
              }, // Query condition
              {
                $set: {
                  "lottobills.$[].detail.$[].keep.$[elem].bet_refund": 0, // Update betRefund to 50
                },
              },
              {
                arrayFilters: [
                  { "elem._id": new mongoose.Types.ObjectId(kp._id) },
                ],
              }
            );
            //console.log("result-->", result);
          });
        });

        //===================================================
        // สรุป detail เพื่อรวมยอดใน bill
        //===================================================
        const billupdate = await Lottosumary.updateOne(
          {
            "lottobills._id": new mongoose.Types.ObjectId(lottobill_id),
          }, // Query condition
          {
            $set: {
              "lottobills.$[].betResult": 0,
              "lottobills.$[].betRefund": 0,
              "lottobills.$[].status": "open",
            },
          },
          {
            arrayFilters: [
              { "elem._id": new mongoose.Types.ObjectId(lottobill_id) },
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
      });
      // console.log("update_lottosumary-->" + update_lottosumary);
      const update_lottosumary = await Lottosumary.updateOne(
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
}

//----------------------------------------------------------------------------------

app.get("/updateresult", async (req, res) => {
  const idty = req.query.idty;
  let dmy = req.query.dmy;

  console.log("idty-> " + idty + " dmy-> " + dmy);
  try {
    const today = new Date(dmy);
    today.setHours(0, 0, 0, 0);
    const l = await Lottodialy.find({
      lottoId: idty,
      openAt: {
        $gte: today,
      },
    });

    const b = await lottobill.find({
      lottoPeriodId: l[0]._id,
    });

    res.json(b);
  } catch (error) {
    if (error != null) {
      console.error(error);
    }
  }
});

//==================================================================================

//==================================================================================

app.get("/getlottoresult", async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0); // ตั้งเวลาเริ่มต้นของวัน

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    const l = await Lottodialy.find({
      closeAt: {
        $gte: startOfDay,
        $lt: endOfDay,
      },
    });

    const lottoresult = [];
    l.forEach(async (ld) => {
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
  } catch (error) {
    console.error(error);
  }
});

//====================================================================
async function getuserchian(userId) {
  console.log("userID->" + userId);

  try {
    const result = await User.aggregate([
      {
        $match: {
          _id: Types.ObjectId.createFromHexString(userId),
        },
      },
      {
        $graphLookup: {
          from: "users",
          startWith: "$parent",
          connectFromField: "parent",
          connectToField: "_id",
          as: "upline",
          depthField: "level",
        },
      },
      {
        $graphLookup: {
          from: "users",
          startWith: "$_id",
          connectFromField: "_id",
          connectToField: "parent",
          as: "downline",
          depthField: "level",
        },
      },
      {
        $project: {
          _id: 1,
          username: 1,
          upline: {
            $sortArray: {
              input: "$upline",
              sortBy: {
                level: 1,
              },
            },
          },
          downline: {
            $sortArray: {
              input: "$downline",
              sortBy: {
                level: 1,
              },
            },
          },
        },
      },
    ]);

    return result;
  } catch (error) {
    console.error("❌ เกิดข้อผิดพลาด:", error);
  }
}

function getlottobillbyMember(members, lottoPeriodId) {
  try {
    const pipeline = [
      {
        $match: {
          lottoPeriodId: Types.ObjectId.createFromHexString(lottoPeriodId),
          userId: {
            $nin: [members],
          },
        },
      },
      {
        $project: {
          _id: 1,
        },
      },
    ];

    const result = Lottobill.aggregate(pipeline);

    return result;
  } catch (err) {
    console.error("Error finding lotto bills:", err);
    throw err;
  }
}

function getbilldetailbyidlb(lbs) {
  try {
    const pipeline = [
      {
        $match: {
          lottoBillId: {
            $nin: [lbs],
          },
        },
      },
      {
        $project: {
          _id: 1,
        },
      },
    ];

    const result = Lottobilldetail.aggregate(pipeline);

    return result;
  } catch (err) {
    console.error("Error finding lotto bills:", err);
    throw err;
  }
}

function sumary_keep_byidmb(qry, users) {
  try {
    const pipeline = [
      {
        $match: {
          lottoBillDetailId: {
            $nin: [qry],
          },
          userId: {
            $nin: [users],
          },
        },
      },
      {
        $group: {
          _id: "$typeofbet",
          bet_keep: {
            $sum: "$bet_keep",
          },
        },
      },
    ];

    const result = Lottobillkeep.aggregate(pipeline);

    return result;
  } catch (err) {
    console.error("Error finding lotto bills:", err);
    throw err;
  }
}

//=============================================
// ส่วนนี้สร้างเพื่อแสดงผล  เพื่อทดสอบระบบ
//=============================================
app.get("/getlistlottodialy", async (req, res) => {
  const dmy = req.query.dmy;

  const startOfDay = new Date(dmy);
  startOfDay.setHours(0, 0, 0, 0); // ตั้งเวลาเริ่มต้นของวัน

  const endOfDay = new Date(dmy);
  endOfDay.setHours(23, 59, 59, 999);
  const lottodialy = await Lottodialy.find({
    closeAt: {
      $gte: startOfDay,
      $lt: endOfDay,
    },
  }).sort({ closeAt: 1 });

  res.json(lottodialy);
});

app.get("/getlistlottobill", async (req, res) => {
  const idld = req.query.idld;

  const lottosumary = await Lottosumary.find({
    lottoPeriodId: idld,
  });

  res.json(lottosumary);
});

app.get("/timezone", async (req, res) => {
  // 1. ดึงวันเวลาปัจจุบัน
  const now = moment();

  // 2. เปลี่ยนเวลาเป็น 22:45
  const modifiedTime = now.set({
    hour: 22,
    minute: 45,
    second: 0,
    millisecond: 0,
  });

  // 3. แปลงเป็น UTC+0
  const utcTime = modifiedTime.utc().format();

  // 4. สร้างตัวแปรใหม่เป็น UTC+7
  const utcPlus7Time = moment.tz(utcTime, "UTC").tz("Asia/Bangkok").format();

  console.log("UTC+0 Time:", utcTime);
  console.log("UTC+7 Time:", utcPlus7Time);
});





// เริ่มต้น Server
const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`Backend backend.ezlot.uk  Server is running on port ${PORT}`);
});
