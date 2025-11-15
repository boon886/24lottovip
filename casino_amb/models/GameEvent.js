const mongoose = require('mongoose');

// Schema สำหรับ Game Event (เก็บ events ต่างๆ จาก callback)
const gameEventSchema = new mongoose.Schema({
    // ข้อมูลผู้ใช้
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true
    },
    username: {
        type: String,
        required: true,
        index: true
    },

    // ประเภท Event
    eventType: {
        type: String,
        enum: ['checkBalance', 'placeBets', 'settleBets', 'refund', 'rollback'],
        required: true,
        index: true
    },

    // ข้อมูลเกม
    productId: {
        type: String,
        index: true
    },
    currency: {
        type: String,
        default: 'THB'
    },

    // ข้อมูลยอดเงิน (สำหรับ checkBalance)
    balance: {
        type: Number
    },

    // ข้อมูล Transaction (สำหรับ placeBets, settleBets)
    transactionsCount: {
        type: Number,
        default: 0
    },
    totalBetAmount: {
        type: Number,
        default: 0
    },
    totalPayoutAmount: {
        type: Number,
        default: 0
    },
    netChange: {
        type: Number,
        default: 0
    },
    balanceBefore: {
        type: Number
    },
    balanceAfter: {
        type: Number
    },

    // สถานะ
    status: {
        type: String,
        enum: ['success', 'failed', 'error'],
        default: 'success',
        index: true
    },
    statusCode: {
        type: Number,
        default: 0
    },
    errorMessage: {
        type: String
    },

    // Response ID จาก Provider
    responseId: {
        type: String
    },
    timestampMillis: {
        type: Number
    },

    // Raw data สำหรับ audit/debugging
    rawRequest: {
        type: mongoose.Schema.Types.Mixed
    },
    rawResponse: {
        type: mongoose.Schema.Types.Mixed
    },

    // ข้อมูลเพิ่มเติม
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
}, {
    collection: 'game_events',
    timestamps: true,
    strict: false
});

// Indexes สำหรับการค้นหาที่เร็วขึ้น
gameEventSchema.index({ userId: 1, createdAt: -1 });
gameEventSchema.index({ username: 1, createdAt: -1 });
gameEventSchema.index({ eventType: 1, createdAt: -1 });
gameEventSchema.index({ productId: 1, createdAt: -1 });
gameEventSchema.index({ status: 1, createdAt: -1 });
gameEventSchema.index({ createdAt: -1 });

// สร้าง Model
const GameEvent = mongoose.model('GameEvent', gameEventSchema);

module.exports = GameEvent;

