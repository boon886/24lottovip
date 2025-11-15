const mongoose = require('mongoose');

// Schema สำหรับ banks collection
const bankSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    nameTh: {
        type: String,
        required: true
    },
    nameEn: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['bank', 'promptpay', 'ewallet', 'merchant'],
        default: 'bank'
    }
}, {
    timestamps: true,
    collection: 'banks'
});

// Index สำหรับการค้นหาที่เร็วขึ้น
bankSchema.index({ code: 1 });
bankSchema.index({ type: 1 });

module.exports = mongoose.model('Bank', bankSchema);

