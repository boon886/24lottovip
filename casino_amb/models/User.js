const mongoose = require('mongoose');

// User Schema - ใช้ collection 'users' ที่มีอยู่แล้ว
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        index: true
    },
    password: {
        type: String,
        required: false
    },
    name: {
        type: String,
        required: false
    },
    phoneNumber: {
        type: String,
        required: false
    },
    status: {
        type: String,
        default: 'normal'
    },
    usedCredit: {
        type: Number,
        default: 0
    },
    remainCredit: {
        type: Number,
        default: 0
    },
    totalCredit: {
        type: Number,
        default: 0
    },
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: false
    },
    role: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'roles',
        required: false
    },
    type: {
        type: String,
        default: 'member'
    },
    bankAccount: {
        bankName: String,
        accountName: String,
        accountNumber: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: null
    },
    lastLogin: {
        type: Date,
        default: null
    }
}, {
    collection: 'users',  // ระบุชื่อ collection
    strict: false         // อนุญาตให้มี fields อื่นๆ ที่ไม่ได้กำหนดใน schema
});

// สร้าง Model
const User = mongoose.model('User', userSchema);

module.exports = User;

