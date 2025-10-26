const mongoose = require('mongoose');

// Schema สำหรับ lotto_periods collection
const lottoPeriodSchema = new mongoose.Schema({
    day_rounds: {
        type: String,
        required: true
    },
    lotteries: [{
        name: {
            type: String,
            required: true
        },
        type: {
            type: String,
            required: true
        },
        draw_time: {
            type: String,
            required: true
        },
        status: {
            type: String,
            enum: ['open', 'closed', 'drawing'],
            default: 'open'
        },
        min_bet: {
            type: Number,
            default: 1
        },
        max_bet: {
            type: Number,
            default: 10000
        }
    }],
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index สำหรับการค้นหาที่เร็วขึ้น (ใช้ schema.index แทน index: true)
lottoPeriodSchema.index({ day_rounds: 1 });

module.exports = mongoose.model('LottoPeriod', lottoPeriodSchema);
