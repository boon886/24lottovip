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

// CORS Configuration
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});
app.use(express.json());

// เพิ่ม MVC Routes
const lotteryRoutes = require('./routes/lotteryRoutes');
const betRoutes = require('./routes/betRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const resultRoutes = require('./routes/resultRoutes');

// ใช้ Routes
app.use('/api/lottery', lotteryRoutes);
app.use('/api/bets', betRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/results', resultRoutes);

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

// เพิ่ม API endpoint สำหรับ Frontend
app.get("/api/lotteries", async (req, res) => {
  try {
    // Use the same successful query pattern as /api/lottery/today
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

    // Transform data to match frontend expectations
    const transformedData = l.map(lottery => ({
      id: lottery._id,
      name: lottery.name || 'Unknown Lottery',
      status: lottery.status || 'unknown',
      openAt: lottery.openAt,
      closeAt: lottery.closeAt,
      drawDate: lottery.closeAt,
      participants: 0,
      totalAmount: 0,
      category: lottery.category || 'general'
    }));

    res.json({ lotteries: transformedData });
  } catch (err) {
    console.error('Error in /api/lotteries:', err);
    res.status(500).json({ message: err.message, error: 'Failed to fetch lottery data' });
  }
});

// เพิ่ม API endpoint สำหรับ Yeekee rounds
app.get("/api/yeekee/rounds", async (req, res) => {
  try {
    // สร้างข้อมูล mock สำหรับ Yeekee rounds
    const rounds = [];
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(6, 0, 0, 0); // เริ่มจาก 06:00 น.

    for (let i = 0; i < 88; i++) {
      const roundNumber = i + 1;
      const startTime = new Date(todayStart.getTime() + i * 15 * 60 * 1000); // ทุก 15 นาที
      const endTime = new Date(startTime.getTime() + 15 * 60 * 1000);
      const drawingEndTime = new Date(endTime.getTime() + 1 * 60 * 1000); // 1 นาทีสำหรับออกผล

      let status = "upcoming";
      let timeLeftDisplay = undefined;
      let progress = undefined;
      let result = null;

      if (now < startTime) {
        status = "upcoming";
      } else if (now >= startTime && now < endTime) {
        status = "open";
        const remainingMs = endTime.getTime() - now.getTime();
        const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        timeLeftDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        progress = ((15 * 60 * 1000 - remainingMs) / (15 * 60 * 1000)) * 100;
      } else if (now >= endTime && now < drawingEndTime) {
        status = "drawing";
        const remainingDrawingMs = drawingEndTime.getTime() - now.getTime();
        progress = ((1 * 60 * 1000 - remainingDrawingMs) / (1 * 60 * 1000)) * 100;
      } else {
        status = "completed";
        result = {
          top3: Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
          bottom2: Math.floor(Math.random() * 100).toString().padStart(2, '0')
        };
      }

      rounds.push({
        id: roundNumber,
        roundNumber,
        startTime: startTime.toLocaleTimeString('th-TH', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Bangkok'
        }),
        endTime: endTime.toLocaleTimeString('th-TH', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Bangkok'
        }),
        status,
        participants: Math.floor(Math.random() * 100) + 50,
        timeLeftDisplay,
        progress,
        result
      });
    }

    res.json({ rounds });
  } catch (err) {
    console.error('Error in /api/yeekee/rounds:', err);
    res.status(500).json({ message: err.message, error: 'Failed to fetch Yeekee rounds' });
  }
});

// เพิ่ม API endpoint สำหรับ lottery/today
app.get("/api/lottery/today", async (req, res) => {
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
    console.error('Error in /api/lottery/today:', err);
    res.status(500).json({ message: err.message });
  }
});

// ...existing code...

// เริ่มต้น Server
const PORT = process.env.PORT || 4001;
app.listen(PORT, () => {
  console.log(`Backend backend.ezlot.uk  Server is running on port ${PORT}`);
});
