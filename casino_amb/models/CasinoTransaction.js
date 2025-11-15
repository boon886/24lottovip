const mongoose = require('mongoose');

// Schema สำหรับ Casino Transaction (เก็บข้อมูลการเดิมพันแต่ละรายการ)
const casinoTransactionSchema = new mongoose.Schema({
    // ข้อมูลผู้ใช้
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    username: {
        type: String,
        required: true,
        index: true
    },

    // ข้อมูลเกม
    productId: {
        type: String,
        required: true,
        index: true
    },
    gameCode: {
        type: String,
        default: ''
    },
    currency: {
        type: String,
        default: 'THB'
    },

    // ข้อมูล Transaction จาก Provider
    transactionId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    roundId: {
        type: String,
        default: ''
    },
    betId: {
        type: String,
        default: ''
    },

    // ข้อมูลการเดิมพัน
    betAmount: {
        type: Number,
        default: 0,
        required: true
    },
    payoutAmount: {
        type: Number,
        default: 0
    },
    netChange: {
        type: Number,
        default: 0
    },

    // สถานะ
    status: {
        type: String,
        enum: ['OPEN', 'CLOSED', 'CANCELLED', 'VOIDED'],
        default: 'OPEN',
        index: true
    },
    isSingleState: {
        type: Boolean,
        default: false
    },
    skipBalanceUpdate: {
        type: Boolean,
        default: false
    },

    // ข้อมูลยอดเงิน
    balanceBefore: {
        type: Number,
        default: 0
    },
    balanceAfter: {
        type: Number,
        default: 0
    },

    // ประเภท Transaction
    transactionType: {
        type: String,
        enum: ['placeBet', 'settleBet', 'refund', 'rollback'],
        required: true,
        index: true
    },

    // ข้อมูลเพิ่มเติม
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },

    // Raw data สำหรับ audit
    rawRequest: {
        type: mongoose.Schema.Types.Mixed
    },
    rawResponse: {
        type: mongoose.Schema.Types.Mixed
    }
}, {
    collection: 'casino_transactions',
    timestamps: true,
    strict: false
});

// Indexes สำหรับการค้นหาที่เร็วขึ้น
casinoTransactionSchema.index({ userId: 1, createdAt: -1 });
casinoTransactionSchema.index({ username: 1, createdAt: -1 });
casinoTransactionSchema.index({ productId: 1, createdAt: -1 });
casinoTransactionSchema.index({ transactionType: 1, status: 1 });
casinoTransactionSchema.index({ transactionId: 1 });
casinoTransactionSchema.index({ createdAt: -1 });

// สร้าง Model
const CasinoTransaction = mongoose.model('CasinoTransaction', casinoTransactionSchema);

module.exports = CasinoTransaction;

