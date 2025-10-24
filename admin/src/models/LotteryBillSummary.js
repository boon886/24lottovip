const mongoose = require('mongoose');

const lotteryBillSummarySchema = new mongoose.Schema({
    lottoPeriodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LottoPeriod',
        required: true
    },
    lottobills: [{
        _id: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },
        lottoBillId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'LotteryBill',
            required: true
        },
        result: {
            type: Number,
            default: 0
        },
        refund: {
            type: Number,
            default: 0
        },
        detail: [{
            _id: {
                type: mongoose.Schema.Types.ObjectId,
                required: true
            },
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
                required: true
            },
            payRate: {
                type: Number,
                required: true
            },
            result: {
                type: Number,
                default: 0
            },
            refund: {
                type: Number,
                default: 0
            },
            keep: [{
                _id: {
                    type: mongoose.Schema.Types.ObjectId,
                    required: true
                },
                bet_keep: {
                    type: Number,
                    default: 0
                },
                payRate: {
                    type: Number,
                    required: true
                },
                order: {
                    type: Number,
                    required: true
                },
                refund: {
                    type: Number,
                    default: 0
                }
            }]
        }]
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// อัพเดท updatedAt เมื่อมีการแก้ไข
lotteryBillSummarySchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

const LotteryBillSummary = mongoose.model('LotteryBillSummary', lotteryBillSummarySchema);

module.exports = { LotteryBillSummary };
