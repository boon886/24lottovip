const mongoose = require('mongoose');

// Schema สำหรับรายการแทงแต่ละรายการ
const BetItemSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: [
            // 2 ตัว
            '2-digit-top', '2-digit-under', '2-digit-top-reverse', '2-digit-under-reverse',
            '2-digit-top-under', '2-digit-top-under-reverse',
            // 3 ตัว
            '3-digit-top', '3-digit-tod', '3-digit-reverse', '3-digit-top-tod',
            // วิ่ง/รูด
            'run-top', 'run-under', 'front-run', 'back-run',
            // ประตู
            '19-door', '19-door-under',
            // อื่นๆ
            'high-low'
        ]
    },
    number: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 1
    },
    category: {
        type: String,
        required: true
    },
    label: {
        type: String,
        required: true
    },
    potentialWinning: {
        type: Number,
        required: true
    },
    rate: {
        type: Number,
        required: true
    }
});

// Schema หลักสำหรับการแทงหวย
const LotteryBetSchema = new mongoose.Schema({
    // ข้อมูลผู้ใช้
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    // ข้อมูลหวย
    lotteryId: {
        type: String,
        required: true
    },
    lotteryName: {
        type: String,
        required: true
    },
    drawDate: {
        type: String,
        required: true
    },

    // รายการแทงทั้งหมด
    items: [BetItemSchema],

    // ข้อมูลสรุป
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    potentialWinnings: {
        type: Number,
        required: true,
        min: 0
    },

    // หมายเลขสลาก (สร้างอัตโนมัติ)
    betId: {
        type: String,
        unique: true,
        required: true
    },

    // สถานะการแทง
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'winning', 'losing'],
        default: 'pending'
    },

    // ข้อมูลเวลา
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },

    // ข้อมูลเพิ่มเติม
    ipAddress: String,
    userAgent: String
}, {
    timestamps: true
});

// Index สำหรับค้นหาข้อมูลได้เร็วขึ้น
LotteryBetSchema.index({ userId: 1, createdAt: -1 });
LotteryBetSchema.index({ lotteryId: 1, createdAt: -1 });
// betId มี unique: true อยู่แล้ว ไม่ต้องสร้าง index เพิ่ม
LotteryBetSchema.index({ status: 1 });

// Method สำหรับสร้าง betId
LotteryBetSchema.statics.generateBetId = function () {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return 'LT' + timestamp.toString().slice(-8) + random;
};

// Method สำหรับคำนวณยอดรวม
LotteryBetSchema.methods.calculateTotals = function () {
    this.totalAmount = this.items.reduce((sum, item) => sum + item.amount, 0);
    this.potentialWinnings = this.items.reduce((sum, item) => sum + item.potentialWinning, 0);
};

// Pre-save middleware
LotteryBetSchema.pre('save', function (next) {
    this.updatedAt = Date.now();

    // สร้าง betId ถ้ายังไม่มี
    if (!this.betId) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        this.betId = 'LT' + timestamp.toString().slice(-8) + random;
        console.log('🔢 Generated betId:', this.betId);
    }

    // คำนวณยอดรวมใหม่
    this.calculateTotals();

    next();
});

module.exports = mongoose.model('LotteryBet', LotteryBetSchema); 