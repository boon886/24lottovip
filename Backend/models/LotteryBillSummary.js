const mongoose = require('mongoose');

// Schema สำหรับ keep array
const keepSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    },
    bet_keep: Number,
    bet_discount: Number,
    bet_refund: Number,
    bet_receive: Number,
    payRate: Number,
    order: Number
}, { _id: true });

// Schema สำหรับ detail array
const detailSchema = new mongoose.Schema({
    typeofbet: String,
    betnumber: String,
    price: Number,
    payRate: Number,
    discount: Number,
    result: Number,
    refund: Number,
    remark: String,
    keep: [keepSchema]
}, { _id: true });

// Schema สำหรับ lottobills array
const lottobillSchema = new mongoose.Schema({
    lottoBillId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'lotto_bills'
    },
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    },
    betTotal: Number,
    betResult: Number,
    betDiscount: Number,
    betRefund: Number,
    status: String,
    createdAt: Date,
    note: String,
    detail: [detailSchema]
}, { _id: true });

// Schema หลักสำหรับ lotto_billsumaries
const lottoBillSummarySchema = new mongoose.Schema({
    lottoPeriodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'lotto_periods'
    },
    lottoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'lottos'
    },
    status: String,
    lottobills: [lottobillSchema]
}, {
    timestamps: true,
    collection: 'lotto_billsumaries'
});

module.exports = mongoose.model('LottobillSchema', lottobillSchema);
module.exports = mongoose.model('LotteryBillSummary', lottoBillSummarySchema); 