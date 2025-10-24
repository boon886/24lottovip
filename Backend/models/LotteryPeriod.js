const mongoose = require('mongoose');
const moment = require('moment-timezone');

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
  day_rounds: {
    type: String, // เปลี่ยนเป็น String เพื่อเก็บเฉพาะวันที่
    default: () => moment().tz('Asia/Bangkok').format('YYYY-MM-DD')
  },
});

module.exports = mongoose.model('lotto_periods', lottoDialySchema);
