const moment = require('moment-timezone');

const helpers = {
  // สร้างช่วงเวลาสำหรับวันปัจจุบัน (Thailand timezone)
  getTodayDateRange: () => {
    const today = moment.tz("Asia/Bangkok").startOf("day").utc().toDate();
    const endOfDay = moment.tz("Asia/Bangkok").add(1, 'day').startOf("day").utc().toDate();
    return { today, endOfDay };
  },

  // ตรวจสอบว่าเวลาปัจจุบันเกิน closeAt หรือไม่
  isExpired: (closeAt) => {
    const closeAtTimestamp = moment(closeAt).tz("Asia/Bangkok").valueOf();
    const nowTimestamp = moment().tz("Asia/Bangkok").valueOf();
    return closeAtTimestamp < nowTimestamp;
  },

  // จัดเรียงหวยตาม status และ closeAt
  sortLotteries: (lotteries) => {
    return lotteries.sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === "open" ? -1 : 1;
      }
      if (a.status === "open" && b.status === "open") {
        return new Date(a.close_at) - new Date(b.close_at);
      }
      return 0;
    });
  },

  // Response helper
  successResponse: (res, data, message = 'สำเร็จ') => {
    return res.json({
      success: true,
      message,
      data
    });
  },

  errorResponse: (res, error, statusCode = 500) => {
    return res.status(statusCode).json({
      success: false,
      message: error.message || 'เกิดข้อผิดพลาด',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
};

module.exports = helpers;
