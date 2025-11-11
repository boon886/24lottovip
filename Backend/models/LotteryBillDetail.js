const mongoose = require('mongoose');

/**
 * LotteryBillDetail Model
 * เก็บรายละเอียดของแต่ละรายการแทง (เลขที่แทง, จำนวนเงิน, อัตราจ่าย)
 * Collection: lotto_billdetails
 */
const lottobilldetailSchema = new mongoose.Schema({
  lottoBillId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LotteryBill", // Reference to model name
    required: true,
    index: true
  },
  lottoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lottos",
    required: true,
    index: true
  },
  lottoPeriodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lotto_periods",
    required: true,
    index: true
  }, detail: [{
    typeofbet: {
      type: String,
      required: true
    },
    betnumber: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      default: 0
    },
    payRate: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    result: {
      type: Number,
      default: 0
    },
    refund: {
      type: Number,
      default: 0
    },
    remark: {
      type: String,
      default: ''
    }, keeps: [{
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
  }]
}, {
  timestamps: true,
  collection: 'lotto_billdetails'
});

// Compound indexes for common queries
lottobilldetailSchema.index({ lottoBillId: 1, createdAt: -1 });
lottobilldetailSchema.index({ lottoPeriodId: 1, lottoId: 1 });
lottobilldetailSchema.index({ lottoBillId: 1, typeofbet: 1 });

module.exports = mongoose.model('LotteryBillDetail', lottobilldetailSchema);

