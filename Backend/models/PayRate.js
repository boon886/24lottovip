const mongoose = require('mongoose');

const payRateSchema = new mongoose.Schema({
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
        "วิ่งบน": Number,
        "วิ่งล่าง": Number,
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
        "วิ่งบน": Number,
        "วิ่งล่าง": Number,
      },
    },
  ],
}, {
  timestamps: true,
  collection: 'pay_rates'
});

module.exports = mongoose.model('PayRate', payRateSchema); 