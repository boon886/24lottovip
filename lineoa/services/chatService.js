const mongoose = require('mongoose');
const config = require('../config');

// Lazy load ChatMessage model เพื่อหลีกเลี่ยงปัญหาเมื่อ database ยังไม่ connect
let ChatMessage = null;
function getChatMessageModel() {
    if (!ChatMessage) {
        ChatMessage = require('../models/ChatMessage');
    }
    return ChatMessage;
}

/**
 * บันทึกข้อความการสนทนา
 * @param {Object} data - ข้อมูลข้อความ
 * @param {string} data.lineUserId - LINE User ID
 * @param {string} data.messageType - ประเภทข้อความ (text, image, postback, etc.)
 * @param {string} data.userMessage - ข้อความที่ผู้ใช้ส่ง
 * @param {Object} data.botReply - ข้อความที่ระบบตอบกลับ
 * @param {Object} data.context - ข้อมูล context
 * @param {Date} data.messageTimestamp - เวลาที่ส่งข้อความ
 * @param {string} data.eventId - Event ID จาก LINE
 * @param {string} data.replyToken - Reply Token
 * @param {Object} data.error - ข้อมูลข้อผิดพลาด (ถ้ามี)
 * @param {number} data.processingTime - เวลาในการประมวลผล (milliseconds)
 * @returns {Promise<Object|null>} - ข้อมูลที่บันทึก หรือ null ถ้าบันทึกไม่สำเร็จ
 */
async function saveChatMessage(data) {
    try {
        // ตรวจสอบว่ามีข้อมูลที่จำเป็นหรือไม่
        if (!data.lineUserId || !data.messageType || !data.messageTimestamp) {
            console.warn('⚠️ Missing required fields for chat message:', {
                hasLineUserId: !!data.lineUserId,
                hasMessageType: !!data.messageType,
                hasMessageTimestamp: !!data.messageTimestamp
            });
            return null;
        }

        // สร้างข้อมูลสำหรับบันทึก
        const chatMessageData = {
            lineUserId: data.lineUserId,
            userId: data.userId ? new mongoose.Types.ObjectId(data.userId) : null,
            messageType: data.messageType,
            userMessage: data.userMessage || null,
            botReply: data.botReply || null,
            eventId: data.eventId || null,
            replyToken: data.replyToken || null,
            context: data.context || {},
            processed: data.processed !== undefined ? data.processed : true,
            processingTime: data.processingTime || null,
            messageTimestamp: new Date(data.messageTimestamp),
            error: data.error || null
        };

        // บันทึกข้อมูล
        const ChatMessageModel = getChatMessageModel();
        const chatMessage = new ChatMessageModel(chatMessageData);
        const savedMessage = await chatMessage.save();

        // Log ทุกครั้งเพื่อ debug (สามารถปิดได้ใน production)
        console.log('✅ Chat message saved:', {
            id: savedMessage._id,
            lineUserId: savedMessage.lineUserId,
            messageType: savedMessage.messageType,
            userMessage: savedMessage.userMessage ? savedMessage.userMessage.substring(0, 50) : null,
            timestamp: savedMessage.messageTimestamp
        });

        return savedMessage;
    } catch (error) {
        // ไม่ throw error เพราะการบันทึกไม่สำเร็จไม่ควรทำให้การตอบกลับผู้ใช้ล้มเหลว
        console.error('❌ Error saving chat message:', error.message);
        if (process.env.NODE_ENV === 'development') {
            console.error('❌ Full error:', error);
        }
        return null;
    }
}

/**
 * บันทึกข้อความแบบ async (ไม่รอผลลัพธ์)
 * ใช้เมื่อต้องการบันทึกโดยไม่บล็อกการทำงานหลัก
 * @param {Object} data - ข้อมูลข้อความ
 */
function saveChatMessageAsync(data) {
    // ใช้ setImmediate เพื่อให้บันทึกในรอบถัดไป (non-blocking)
    setImmediate(async () => {
        try {
            await saveChatMessage(data);
        } catch (error) {
            // Error ถูกจัดการใน saveChatMessage แล้ว
        }
    });
}

/**
 * ดึงประวัติการสนทนาของผู้ใช้
 * @param {string} lineUserId - LINE User ID
 * @param {Object} options - ตัวเลือกการค้นหา
 * @param {number} options.limit - จำนวนข้อความที่ต้องการ (default: 50)
 * @param {number} options.skip - จำนวนข้อความที่ต้องการข้าม (default: 0)
 * @param {Date} options.startDate - วันที่เริ่มต้น
 * @param {Date} options.endDate - วันที่สิ้นสุด
 * @param {string} options.messageType - ประเภทข้อความที่ต้องการกรอง
 * @returns {Promise<Array>} - รายการข้อความ
 */
async function getChatHistory(lineUserId, options = {}) {
    try {
        const {
            limit = 50,
            skip = 0,
            startDate = null,
            endDate = null,
            messageType = null
        } = options;

        // สร้าง query
        const query = { lineUserId };

        // เพิ่มเงื่อนไขวันที่
        if (startDate || endDate) {
            query.messageTimestamp = {};
            if (startDate) {
                query.messageTimestamp.$gte = new Date(startDate);
            }
            if (endDate) {
                query.messageTimestamp.$lte = new Date(endDate);
            }
        }

        // เพิ่มเงื่อนไขประเภทข้อความ
        if (messageType) {
            query.messageType = messageType;
        }

        // ดึงข้อมูล
        const ChatMessageModel = getChatMessageModel();
        const messages = await ChatMessageModel.find(query)
            .sort({ messageTimestamp: -1 }) // เรียงจากใหม่ไปเก่า
            .limit(limit)
            .skip(skip)
            .lean(); // ใช้ lean() เพื่อเพิ่มประสิทธิภาพ

        return messages;
    } catch (error) {
        console.error('❌ Error fetching chat history:', error);
        return [];
    }
}

/**
 * นับจำนวนข้อความของผู้ใช้
 * @param {string} lineUserId - LINE User ID
 * @param {Object} options - ตัวเลือกการค้นหา
 * @returns {Promise<number>} - จำนวนข้อความ
 */
async function countChatMessages(lineUserId, options = {}) {
    try {
        const { startDate = null, endDate = null, messageType = null } = options;

        const query = { lineUserId };

        if (startDate || endDate) {
            query.messageTimestamp = {};
            if (startDate) {
                query.messageTimestamp.$gte = new Date(startDate);
            }
            if (endDate) {
                query.messageTimestamp.$lte = new Date(endDate);
            }
        }

        if (messageType) {
            query.messageType = messageType;
        }

        const ChatMessageModel = getChatMessageModel();
        return await ChatMessageModel.countDocuments(query);
    } catch (error) {
        console.error('❌ Error counting chat messages:', error);
        return 0;
    }
}

/**
 * ลบข้อความเก่าที่เกินอายุ (ใช้เมื่อต้องการลบก่อน TTL)
 * @param {number} daysOld - จำนวนวันที่ต้องการลบ (default: 90)
 * @returns {Promise<Object>} - ผลลัพธ์การลบ
 */
async function deleteOldMessages(daysOld = 90) {
    try {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);

        const ChatMessageModel = getChatMessageModel();
        const result = await ChatMessageModel.deleteMany({
            createdAt: { $lt: cutoffDate }
        });

        console.log(`✅ Deleted ${result.deletedCount} old chat messages`);
        return result;
    } catch (error) {
        console.error('❌ Error deleting old messages:', error);
        throw error;
    }
}

/**
 * ดึงสถิติการสนทนา
 * @param {Object} options - ตัวเลือก
 * @param {Date} options.startDate - วันที่เริ่มต้น
 * @param {Date} options.endDate - วันที่สิ้นสุด
 * @returns {Promise<Object>} - สถิติ
 */
async function getChatStatistics(options = {}) {
    try {
        const { startDate = null, endDate = null } = options;

        const matchStage = {};
        if (startDate || endDate) {
            matchStage.messageTimestamp = {};
            if (startDate) {
                matchStage.messageTimestamp.$gte = new Date(startDate);
            }
            if (endDate) {
                matchStage.messageTimestamp.$lte = new Date(endDate);
            }
        }

        const ChatMessageModel = getChatMessageModel();
        const stats = await ChatMessageModel.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: '$messageType',
                    count: { $sum: 1 },
                    uniqueUsers: { $addToSet: '$lineUserId' }
                }
            },
            {
                $project: {
                    messageType: '$_id',
                    count: 1,
                    uniqueUsersCount: { $size: '$uniqueUsers' }
                }
            }
        ]);

        const totalMessages = await ChatMessageModel.countDocuments(matchStage);
        const uniqueUsers = await ChatMessageModel.distinct('lineUserId', matchStage);

        return {
            totalMessages,
            uniqueUsers: uniqueUsers.length,
            byMessageType: stats
        };
    } catch (error) {
        console.error('❌ Error getting chat statistics:', error);
        return {
            totalMessages: 0,
            uniqueUsers: 0,
            byMessageType: []
        };
    }
}

module.exports = {
    saveChatMessage,
    saveChatMessageAsync,
    getChatHistory,
    countChatMessages,
    deleteOldMessages,
    getChatStatistics
};

