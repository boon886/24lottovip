const mongoose = require('mongoose');

/**
 * LotteryBillKeep Model
 * เก็บข้อมูลส่วนแบ่งของแต่ละสมาชิกในสายระดับชั้น
 * Collection: lotto_billkeeps
 */
const lottobillkeepSchema = new mongoose.Schema({
  lottoBillDetailId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LotteryBillDetail", // Reference to model name
    required: true,
    index: true
  },
  lottoBillId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LotteryBill", // Reference to model name
    required: true,
    index: true
  },
  lottoPeriodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lotto_periods",
    required: true,
    index: true
  },
  lottoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lottos",
    required: true,
    index: true
  },
  betnumber: {
    type: String,
    required: true
  },
  // เก็บ keep ทั้งหมดของ detail นี้เป็น array ใน 1 document
  keeps: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true
    },
    bet_keep: {
      type: Number,
      default: 0
    },
    bet_discount: {
      type: Number,
      default: 0
    },
    bet_refund: {
      type: Number,
      default: 0
    },
    bet_receive: {
      type: Number,
      default: 0
    },
    order: {
      type: Number,
      default: 0
    }
  }],
}, {
  timestamps: true,
  collection: 'lotto_billkeeps'
});

// Compound indexes for common queries
lottobillkeepSchema.index({ lottoBillDetailId: 1 }, { unique: true }); // 1 document per detail
lottobillkeepSchema.index({ lottoBillId: 1 });
lottobillkeepSchema.index({ lottoPeriodId: 1 });
lottobillkeepSchema.index({ 'keeps.userId': 1 }); // Index สำหรับ query ตาม userId ใน keeps array

module.exports = mongoose.model('LotteryBillKeep', lottobillkeepSchema);

