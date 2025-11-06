const mongoose = require('mongoose');

// Casino Gamelist Schema สำหรับเก็บข้อมูลรายการเกมคาสิโน
const casinoGamelistSchema = new mongoose.Schema({
    categories: {
        type: String,
        required: true,
        enum: ['egames', 'slots', 'live', 'sports', 'lottery'], // เพิ่ม enum ตามประเภทเกมที่มี
        default: 'egames'
    },
    productId: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    productName: {
        type: String,
        required: true,
        trim: true
    },
    Seamless: {
        type: Boolean,
        default: true
    },
    Transfer: {
        type: Boolean,
        default: false
    },
    active: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    collection: 'casino_gamelist', // ระบุชื่อ collection ที่ใช้จริง
    timestamps: false // ไม่ใช้ auto timestamps เพราะเรามี createdAt, updatedAt เอง
});

// Index สำหรับการค้นหาที่เร็วขึ้น (productId มี unique: true อยู่แล้ว)
casinoGamelistSchema.index({ categories: 1 });
casinoGamelistSchema.index({ active: 1 });

// Update updatedAt field before saving
casinoGamelistSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

module.exports = mongoose.model('CasinoGamelist', casinoGamelistSchema);