const mongoose = require('mongoose');

const lotteryBillSchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
  },
  lottoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lottos",
  },
  lottoPeriodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "lotto_periods",
  },
  lottoname: Object,
  betTotal: Number,
  betResult: Number,
  betDiscount: Number,
  betRefund: Number,
  note: String,
  status: String,
  createdAt: Date,
});

module.exports = mongoose.model('lotto_bills', lotteryBillSchema);
