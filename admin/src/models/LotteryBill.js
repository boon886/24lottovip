const mongoose = require('mongoose');

const lotteryBillSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    lottoPeriodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LottoPeriod',
        required: true
    },
    totalAmount: {
        type: Number,
        required: true
    },
    result: {
        type: Number,
        default: 0 // 0 = ไม่ชนะ, 1 = ชนะ
    },
    refund: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'cancelled'],
        default: 'pending'
    },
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
lotteryBillSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

const LotteryBill = mongoose.model('LotteryBill', lotteryBillSchema);

module.exports = { LotteryBill };
