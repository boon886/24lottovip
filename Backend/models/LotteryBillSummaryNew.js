const mongoose = require('mongoose');

/**
 * LotteryBillSummary Model (New Structure)
 * รวบรวมสรุปรายการจาก lottobillkeep collection
 * เกิดขึ้นเมื่อมีการตรวจผลหวย
 * Collection: lotto_billsumaries
 */
const lottosumarySchema = new mongoose.Schema({
  lottoPeriodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lotto_periods",
    required: true,
    index: true,
    unique: true
  },
  lottoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lottos",
    required: true,
    index: true
  },
  name: {
    th: {
      type: String,
      default: ''
    },
    en: {
      type: String,
      default: ''
    }
  },
  status: {
    type: String,
    enum: ['open', 'closed'],
    default: 'open',
    index: true
  },
  lottobills: [{
    lottoBillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "lotto_bills",
      required: true
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true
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
      default: 'open'
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    note: {
      type: String,
      default: ''
    },
    detail: [{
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
      },
      keep: [{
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
        payRate: {
          type: Number,
          default: 0
        },
        order: {
          type: Number,
          default: 0
        }
      }]
    }]
  }]
}, {
  timestamps: true,
  collection: 'lotto_billsumaries'
});

// Indexes
lottosumarySchema.index({ lottoId: 1, status: 1 });
lottosumarySchema.index({ createdAt: -1 });

module.exports = mongoose.model('LotteryBillSummaryNew', lottosumarySchema);

