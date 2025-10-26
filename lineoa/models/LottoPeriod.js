const mongoose = require('mongoose');
const moment = require('moment-timezone');

// Schema สำหรับ lotto_periods collection (โครงสร้างที่ถูกต้อง)
const lottoPeriodSchema = new mongoose.Schema({
    lottoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lottos",
    },
    name: Object,
    round: Number,
    status: String,
    openAt: Date,
    closeAt: Date,
    detail: {},
    limit: {},
    result: {},
    day_rounds: {
        type: String, // เปลี่ยนเป็น String เพื่อเก็บเฉพาะวันที่
        default: () => moment().tz('Asia/Bangkok').format('YYYY-MM-DD')
    },
}, {
    timestamps: true
});

// Index สำหรับการค้นหาที่เร็วขึ้น
lottoPeriodSchema.index({ day_rounds: 1 });
lottoPeriodSchema.index({ lottoId: 1 });

module.exports = mongoose.model('LottoPeriod', lottoPeriodSchema);
