const mongoose = require('mongoose');

// Schema สำหรับ chat_messages collection (ตรงกับ lineoa)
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
        sparse: true
    },
    
    // ข้อมูลข้อความ
    messageType: {
        type: String,
        required: true,
        enum: ['text', 'image', 'video', 'audio', 'file', 'location', 'sticker', 'postback', 'follow', 'unfollow'],
        index: true
    },
    
    // ข้อความที่ผู้ใช้ส่ง
    userMessage: {
        type: String,
        default: null
    },
    
    // ข้อความที่ระบบตอบกลับ
    botReply: {
        type: mongoose.Schema.Types.Mixed,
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
    
    // ข้อมูล context
    context: {
        action: String,
        metadata: mongoose.Schema.Types.Mixed
    },
    
    // ข้อมูลการประมวลผล
    processed: {
        type: Boolean,
        default: false,
        index: true
    },
    processingTime: {
        type: Number,
        default: null
    },
    
    // ข้อมูลข้อผิดพลาด
    error: {
        message: String,
        stack: String,
        timestamp: Date
    },
    
    // วันที่เวลาที่ส่งข้อความ
    messageTimestamp: {
        type: Date,
        required: true,
        index: true
    }
}, {
    timestamps: true,
    collection: 'chat_messages'
});

// Indexes
chatMessageSchema.index({ lineUserId: 1, messageTimestamp: -1 });
chatMessageSchema.index({ userId: 1, messageTimestamp: -1 });
chatMessageSchema.index({ messageType: 1, messageTimestamp: -1 });
chatMessageSchema.index({ 'context.action': 1, messageTimestamp: -1 });
chatMessageSchema.index({ processed: 1, messageTimestamp: 1 });

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

module.exports = ChatMessage;

