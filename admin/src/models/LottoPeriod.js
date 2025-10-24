const mongoose = require('mongoose');

const lottoPeriodSchema = new mongoose.Schema({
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
  result: {
    type: Array,
    default: []
  },
  day_rounds: {
    type: String,
    default: () => require('moment-timezone').tz('Asia/Bangkok').format('YYYY-MM-DD')
  },
}, { timestamps: false });

// ใช้คอลเลกชัน 'lotto_periods' โดยตรง
const LottoPeriod = mongoose.model('LottoPeriod', lottoPeriodSchema, 'lotto_periods');

module.exports = { LottoPeriod };

