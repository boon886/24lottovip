const mongoose = require('mongoose');

/**
 * LotteryBill Model
 * เก็บข้อมูลหลักของแต่ละรายการแทง
 * Collection: lotto_bills
 */
const lottobillSchema = new mongoose.Schema({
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
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
    required: true,
    index: true
  },
  lottoname: {
    type: Array,
    default: []
  },
  betTotal: {
    type: Number,
    default: 0
  },
  betResult: {
    type: Number,
    default: 0
  },
  betDiscount: {
    type: Number,
    default: 0
  },
  betRefund: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['open', 'closed'],
    default: 'open',
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  note: {
    type: String,
    default: ''
  },
  customerUsername: {
    type: String,
    default: null,
    index: true
  }
}, {
  timestamps: true,
  collection: 'lotto_bills'
});

// Compound indexes for common queries
lottobillSchema.index({ lottoPeriodId: 1, userId: 1 });
lottobillSchema.index({ lottoPeriodId: 1, status: 1 });
lottobillSchema.index({ userId: 1, status: 1 });
lottobillSchema.index({ createdAt: -1 });

module.exports = mongoose.model('LotteryBill', lottobillSchema);
