const ChatMessage = require('../models/ChatMessage');
const moment = require('moment-timezone');

const chatMessagesController = {
  // GET /api/chat-messages - ดึงประวัติการสนทนา
  getChatMessages: async (req, res) => {
    try {
      const { startDate, endDate, lineUserId, userId, messageType, limit = 1000 } = req.query;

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

