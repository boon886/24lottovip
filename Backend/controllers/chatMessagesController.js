const ChatMessage = require('../models/ChatMessage');
const User = require('../models/User');
const moment = require('moment-timezone');
const mongoose = require('mongoose');

const chatMessagesController = {
  // GET /api/chat-messages - ดึงประวัติการสนทนา
  // รองรับ parent parameter เพื่อค้นหา users ที่มี parent เดียวกันและสนทนาไม่เกิน 2 ชั่วโมง
  getChatMessages: async (req, res) => {
    try {
      const { startDate, endDate, lineUserId, userId, messageType, parent, limit = 1000 } = req.query;

      // ถ้ามี parent parameter ให้ค้นหา users ที่มี parent เดียวกันและสนทนาไม่เกิน 2 ชั่วโมง
      if (parent) {
        // ตรวจสอบว่า parent เป็น ObjectId ที่ valid หรือไม่
        if (!mongoose.Types.ObjectId.isValid(parent)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid parent ID format'
          });
        }

        // คำนวณเวลา 2 ชั่วโมงที่ผ่านมา (ถ้าไม่มี startDate)
        const twoHoursAgo = startDate
          ? moment.tz(startDate, 'Asia/Bangkok').toDate()
          : new Date(Date.now() - 2 * 60 * 60 * 1000);

        // 1. ดึง chat messages ที่มี messageTimestamp ภายใน 2 ชั่วโมงที่ผ่านมา
        const recentMessages = await ChatMessage.find({
          messageTimestamp: { $gte: twoHoursAgo }
        })
          .select('lineUserId userId')
          .lean();

        // 2. เก็บ unique userIds และ lineUserIds ที่มี chat messages
        const activeUserIds = new Set();
        const activeLineUserIds = new Set();

        recentMessages.forEach((msg) => {
          if (msg.userId) {
            activeUserIds.add(msg.userId.toString());
          }
          if (msg.lineUserId) {
            activeLineUserIds.add(msg.lineUserId);
          }
        });

        // ถ้าไม่มี active users ให้ return empty array
        if (activeUserIds.size === 0 && activeLineUserIds.size === 0) {
          return res.json({
            success: true,
            data: [],
            count: 0
          });
        }

        // 3. ดึง users ที่มี parent เดียวกันและมี credit > 0
        const users = await User.find({
          parent: new mongoose.Types.ObjectId(parent),
          $or: [
            { remainCredit: { $gt: 0 } },
            { totalCredit: { $gt: 0 } }
          ]
        })
          .select('_id username name pictureUrl remainCredit totalCredit')
          .lean();

        // 4. กรอง users ที่มี chat messages และมี credit
        const filteredUsers = users.filter((user) => {
          const userIdStr = user._id.toString();
          const hasActiveChat = activeUserIds.has(userIdStr) || activeLineUserIds.has(user.username);
          const hasCredit = (user.remainCredit && user.remainCredit > 0) || (user.totalCredit && user.totalCredit > 0);
          return hasActiveChat && hasCredit;
        });

        // Debug: ตรวจสอบข้อมูล user ที่ดึงมา
        if (filteredUsers.length > 0) {
          console.log('🔍 Debug - User data sample:', {
            username: filteredUsers[0].username,
            name: filteredUsers[0].name,
            nameType: typeof filteredUsers[0].name,
            hasName: !!filteredUsers[0].name,
            allFields: Object.keys(filteredUsers[0])
          });
        }

        // 5. สร้าง response แบบสั้นๆ
        const result = filteredUsers.map((user) => {
          // ใช้ name ถ้ามี ถ้าไม่มีให้ใช้ username
          const displayName = user.name && user.name.trim() !== ''
            ? user.name
            : (user.username || '');

          return {
            id: user._id || '',
            lineUserId: user.username || '',
            Name: displayName,
            imageUrl: user.pictureUrl || '',
            credit: user.remainCredit || user.totalCredit || 0
          };
        });

        return res.json({
          success: true,
          data: result,
          count: result.length
        });
      }

      // ถ้าไม่มี parent parameter ให้ทำงานแบบเดิม
      // สร้าง query
      const query = {};

      // กรองตาม lineUserId
      if (lineUserId) {
        query.lineUserId = lineUserId;
      }

      // กรองตาม userId
      if (userId) {
        query.userId = userId;
      }

      // กรองตาม messageType
      if (messageType) {
        query.messageType = messageType;
      }

      // กรองตามวันที่
      if (startDate || endDate) {
        query.messageTimestamp = {};
        if (startDate) {
          query.messageTimestamp.$gte = moment.tz(startDate, 'Asia/Bangkok').toDate();
        }
        if (endDate) {
          query.messageTimestamp.$lte = moment.tz(endDate, 'Asia/Bangkok').toDate();
        }
      }

      // ดึงข้อมูล
      const messages = await ChatMessage.find(query)
        .sort({ messageTimestamp: -1 })
        .limit(parseInt(limit))
        .lean();

      return res.json({
        success: true,
        messages: messages,
        count: messages.length
      });
    } catch (error) {
      console.error('Error fetching chat messages:', error);
      return res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูลการสนทนา',
        error: error.message
      });
    }
  },

  // GET /api/chat-messages/stats - ดึงสถิติการสนทนา
  getChatStats: async (req, res) => {
    try {
      const { startDate, endDate } = req.query;

      const matchStage = {};
      if (startDate || endDate) {
        matchStage.messageTimestamp = {};
        if (startDate) {
          matchStage.messageTimestamp.$gte = moment.tz(startDate, 'Asia/Bangkok').toDate();
        }
        if (endDate) {
          matchStage.messageTimestamp.$lte = moment.tz(endDate, 'Asia/Bangkok').toDate();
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
    } catch (error) {
      console.error('Error fetching chat stats:', error);
      return res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงสถิติ',
        error: error.message
      });
    }
  }
};

module.exports = chatMessagesController;

