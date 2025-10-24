const mongoose = require("mongoose");

const schemas = {
  lotto_period_betSchema: new mongoose.Schema({
    lottoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "lottos",
    },
    lottoPeriodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "lotto_periods",
    },
    name: [
      {
        th: String,
        en: String,
      },
    ],
    status: String,
    result: Array,
    sumary: Array,
    lottobill: Array,
  }),

  lottodialySchema: new mongoose.Schema({
    lottoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "lottos",
    },
    name: [
      {
        th: String,
        en: String,
      },
    ],
    round: Number,
    status: String,
    openAt: Date,
    closeAt: {
      type: Date,
      default: Date.now,
    },
    result: Array,
    sumary: Array,
    detail: Array,
  }),
};

module.exports = schemas;
