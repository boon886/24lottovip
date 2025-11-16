const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: String,
  name: String,
  username: String,
  password: String, // เพิ่ม password field
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
  },
  type: String,
  status: String,
  usedCredit: Number,
  remainCredit: Number,
  totalCredit: Number,
  // ข้อมูลจาก LINE OA
  pictureUrl: String, // URL รูปโปรไฟล์จาก LINE
  statusMessage: String, // ข้อความสถานะจาก LINE
  // เพิ่มข้อมูลบัญชีธนาคาร
  bankAccounts: [
    {
      bankName: String,
      accountNumber: String,
      accountName: String,
      isDefault: {
        type: Boolean,
        default: false
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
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

module.exports = mongoose.model('users', userSchema);
