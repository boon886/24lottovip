const express = require('express');
const { requireAuth } = require('../middleware/auth');
const ChatMessage = require('../models/ChatMessage');
const { User } = require('../models/User');
const moment = require('moment-timezone');

const router = express.Router();

/**
 * หน้าแสดงประวัติการสนทนา
 */
router.get('/', requireAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        
        // ตัวกรอง
        const search = req.query.search || '';
        const lineUserId = req.query.lineUserId || '';
        const messageType = req.query.messageType || '';
        const action = req.query.action || '';
        const startDate = req.query.startDate || '';
        const endDate = req.query.endDate || '';

        // สร้าง query
        let query = {};

        // ค้นหาตาม lineUserId หรือ userMessage
        if (search) {
            query.$or = [
                { lineUserId: { $regex: search, $options: 'i' } },
                { userMessage: { $regex: search, $options: 'i' } }
            ];
        }

        // กรองตาม lineUserId
        if (lineUserId) {
            query.lineUserId = lineUserId;
        }

        // กรองตาม messageType
        if (messageType) {
            query.messageType = messageType;
        }

        // กรองตาม action
        if (action) {
            query['context.action'] = action;
        }

        // กรองตามวันที่
        if (startDate || endDate) {
            query.messageTimestamp = {};
            if (startDate) {
                query.messageTimestamp.$gte = moment.tz(startDate, 'Asia/Bangkok').startOf('day').toDate();
            }
            if (endDate) {
                query.messageTimestamp.$lte = moment.tz(endDate, 'Asia/Bangkok').endOf('day').toDate();
            }
        }

        // ดึงข้อมูล
        const [messages, totalMessages] = await Promise.all([
            ChatMessage.find(query)
                .sort({ messageTimestamp: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            ChatMessage.countDocuments(query)
        ]);

        // ดึงข้อมูลผู้ใช้สำหรับ lineUserId ที่พบ
        const lineUserIds = [...new Set(messages.map(m => m.lineUserId))];
        const users = await User.find({ username: { $in: lineUserIds } })
            .select('username email')
            .lean();
        
        const userMap = {};
        users.forEach(user => {
            userMap[user.username] = user;
        });

        // เพิ่มข้อมูลผู้ใช้ให้กับ messages
        const messagesWithUser = messages.map(msg => ({
            ...msg,
            user: userMap[msg.lineUserId] || null
        }));

        // สถิติ
        const stats = await ChatMessage.aggregate([
            { $match: query },
            {
                $group: {
                    _id: '$messageType',
                    count: { $sum: 1 }
                }
            }
        ]);

        const messageTypeStats = {};
        stats.forEach(stat => {
            messageTypeStats[stat._id] = stat.count;
        });

        // ดึง unique lineUserIds สำหรับ dropdown
        const uniqueLineUserIds = await ChatMessage.distinct('lineUserId', query);

        const totalPages = Math.ceil(totalMessages / limit);

        return res.render('chat-messages', {
            username: req.user.username,
            messages: messagesWithUser,
            totalMessages,
            currentPage: page,
            totalPages,
            limit,
            search,
            lineUserId,
            messageType,
            action,
            startDate,
            endDate,
            messageTypeStats,
            uniqueLineUserIds: uniqueLineUserIds.slice(0, 100), // จำกัด 100 รายการ
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
            nextPage: page + 1,
            prevPage: page - 1,
            moment
        });
    } catch (err) {
        console.error('Chat messages page error:', err);
        return res.status(500).send('เกิดข้อผิดพลาดในการโหลดหน้าประวัติการสนทนา');
    }
});

/**
 * API สำหรับดึงประวัติการสนทนาของผู้ใช้เฉพาะ
 */
router.get('/user/:lineUserId', requireAuth, async (req, res) => {
    try {
        const { lineUserId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;

        const [messages, totalMessages] = await Promise.all([
            ChatMessage.find({ lineUserId })
                .sort({ messageTimestamp: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            ChatMessage.countDocuments({ lineUserId })
        ]);

        return res.json({
            success: true,
            messages,
            totalMessages,
            currentPage: page,
            totalPages: Math.ceil(totalMessages / limit)
        });
    } catch (err) {
        console.error('Get user chat messages error:', err);
        return res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูล'
        });
    }
});

/**
 * API สำหรับดึงสถิติการสนทนา
 */
router.get('/stats', requireAuth, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const matchStage = {};
        if (startDate || endDate) {
            matchStage.messageTimestamp = {};
            if (startDate) {
                matchStage.messageTimestamp.$gte = moment.tz(startDate, 'Asia/Bangkok').startOf('day').toDate();
            }
            if (endDate) {
                matchStage.messageTimestamp.$lte = moment.tz(endDate, 'Asia/Bangkok').endOf('day').toDate();
            }
        }

        const stats = await ChatMessage.aggregate([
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

        const totalMessages = await ChatMessage.countDocuments(matchStage);
        const uniqueUsers = await ChatMessage.distinct('lineUserId', matchStage);

        return res.json({
            success: true,
            stats: {
                totalMessages,
                uniqueUsers: uniqueUsers.length,
                byMessageType: stats
            }
        });
    } catch (err) {
        console.error('Get chat stats error:', err);
        return res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงสถิติ'
        });
    }
});

module.exports = router;

