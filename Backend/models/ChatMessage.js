const mongoose = require('mongoose');

// Schema สำหรับ chat_messages collection
const chatMessageSchema = new mongoose.Schema({
    // ข้อมูลผู้ใช้
    lineUserId: {
        type: String,
        required: true,
        index: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        index: true,
        sparse: true // อนุญาตให้เป็น null ได้
    },

    // ข้อมูลข้อความ
    messageType: {
        type: String,
        required: true,
        enum: ['text', 'image', 'video', 'audio', 'file', 'location', 'sticker', 'postback', 'follow', 'unfollow'],
        index: true
    },

    // ข้อความที่ผู้ใช้ส่ง (สำหรับ text message)
    userMessage: {
        type: String,
        default: null
    },

    // ข้อความที่ระบบตอบกลับ
    botReply: {
        type: mongoose.Schema.Types.Mixed, // เก็บ Flex Message, Text Message, หรือ message object
        default: null
    },

    // ข้อมูลเพิ่มเติม
    eventId: {
        type: String,
        index: true,
        sparse: true
    },
    replyToken: {
        type: String,
        default: null
    },

    // ข้อมูล context (สำหรับการติดตาม flow)
    context: {
        action: String, // เช่น 'bet_lottery', 'deposit', 'check_balance'
        metadata: mongoose.Schema.Types.Mixed // ข้อมูลเพิ่มเติม
    },

    // ข้อมูลการประมวลผล
    processed: {
        type: Boolean,
        default: false,
        index: true
    },
    processingTime: {
        type: Number, // เวลาในการประมวลผล (milliseconds)
        default: null
    },

    // ข้อมูลข้อผิดพลาด (ถ้ามี)
    error: {
        message: String,
        stack: String,
        timestamp: Date
    },

    // วันที่เวลาที่ส่งข้อความ (จาก LINE)
    messageTimestamp: {
        type: Date,
        required: true,
        index: true
    }
}, {
    timestamps: true, // สร้าง createdAt และ updatedAt อัตโนมัติ
    collection: 'chat_messages'
});

// Indexes สำหรับการค้นหาที่เร็วขึ้น
// 1. Index สำหรับค้นหาข้อความตามผู้ใช้และเวลา (ใช้บ่อยที่สุด)
chatMessageSchema.index({ lineUserId: 1, messageTimestamp: -1 });

// 2. Index สำหรับค้นหาตาม userId
chatMessageSchema.index({ userId: 1, messageTimestamp: -1 });

// 3. Index สำหรับค้นหาตาม messageType
chatMessageSchema.index({ messageType: 1, messageTimestamp: -1 });

// 4. Index สำหรับค้นหาตาม context.action
chatMessageSchema.index({ 'context.action': 1, messageTimestamp: -1 });

// 5. Compound index สำหรับการค้นหาข้อความที่ยังไม่ประมวลผล
chatMessageSchema.index({ processed: 1, messageTimestamp: 1 });

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

module.exports = ChatMessage;

